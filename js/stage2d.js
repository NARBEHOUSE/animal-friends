/**
 * NARBE Animal Friends - the DOM-only renderer.
 *
 * This is the Simple visual preset and the fallback when WebGL cannot start.
 * A shared canvas painter gives the aquarium the same ocean on both stages.
 *
 * It implements exactly the same interface as stage3d.js. reveal.js drives both
 * through that interface and knows nothing about either.
 *
 * Land animals approach the doorway on foot. The same portrait baseline as
 * the WebGL stage keeps them planted when they stop, breathe or make a call.
 */

window.NAF = window.NAF || {};

// Both renderers load this before mounting. Measure one eight-pose cycle
// in the artists' 256-unit square, independent of screen size and zoom.
NAF.Footsteps = (() => {
    'use strict';
    // Pasture and Woodland plant for half a cycle: 4 * paw reach.
    // Savanna uses actual rearward travel / fraction of the cycle planted.
    const length = {
        horse:72, zebra:72, pig:48,
        mouse:70, squirrel:72, hedgehog:44, monkey:92, gorilla:84,
        crocodile:35.2, lizard:44, snake:88,
        elephant:42/.675, rhino:40/.66, hippo:34/.655, giraffe:43/.70, camel:38/.66
    };
    const birdReach = {duck:21, rooster:25, turkey:25, peacock:23, flamingo:30};
    // Signed distance from the resting point is negative on approach and
    // positive on departure. Use the same standing phase at both boundaries.
    function walk(id, offset, portraitWidth) {
        const units = 256 * offset / portraitWidth;
        const reach = birdReach[id];
        if (reach) {
            // Each bird's planted ankle traces a cosine. Invert that curve to
            // follow the floor at constant speed. Friends draws birds at .945.
            const half = units / (2 * reach * .945) + (1 + Math.SQRT1_2)/2;
            const step = Math.floor(half);
            const pose = 4 * Math.acos(1 - 2*(half-step)) / Math.PI;
            return (step*4 + Math.round(pose)) & 7;
        }
        return Math.round(3 + units * 8 / (length[id] || 64)) & 7;
    }

    // The first and last poses are planted. Advance horizontally and in
    // depth only between push-off and touchdown, with the tuck at the apex.
    function hop(progress, leaving) {
        const count = leaving ? 4 : 2;
        const index = Math.min(count-1, Math.floor(progress*count));
        const phase = progress*count-index;
        const flight = Math.min(1,Math.max(0,(phase*8-1)/6));
        return {
            stride: Math.min(7, Math.floor(phase*8)),
            distance: (index+flight)/count,
            lift: 4*flight*(1-flight)
        };
    }
    // Front-facing visitors travel along the depth of the doorway. Preserve
    // the selected left/right stop outside, but always pass through the center.
    // The frog's two hops run forward in time even when travelling back.
    function doorway(progress, leaving, gait, motion) {
        const still = motion === 'still';
        const jump = gait === 'hop' && !still ? hop(progress, false) : null;
        const distance = still ? 1 : jump ? jump.distance : progress;
        const p = leaving ? 1-distance : distance;
        const depth = p*p*(3-2*p);
        const atStop = Math.max(0, (depth-.64)/.36);
        return {depth, offset:atStop*atStop*(3-2*atStop), jump};
    }
    return {walk, hop, doorway};
})();

NAF.Stage2D = (function () {
    'use strict';

    let root = null;
    let el = {};
    let preset = 'simple';
    let motion = 'lively';
    let animal = null;
    let poseSrc = {};
    let padding = {};
    let gait = 'walk', pose = 'idle';
    let sideView = false, throughDoor = false;
    let frameId = 0, travelStart = 0, travelMs = 1;
    let edgeDistance = 0, edgeFraction = 0;
    let profileWidth = 1, barnWidth = 0;
    const flashes = new Map();
    let animalOut = false;
    let gateTimer = 0;
    let zone = NAF.Zones.byId('barn');

    /** Doubles every animal's on-screen size once revealed, for low vision -
     *  see the matching constant and its note in stage3d.js. Applied on top
     *  of the per-animal --animal-scale rather than replacing it. */
    const REVEAL_SCALE = 2;

    function make(cls, parent) {
        const d = document.createElement('div');
        d.className = cls;
        (parent || root).appendChild(d);
        return d;
    }

    function mount(container) {
        destroy();
        zone = NAF.Zones.current();
        root = document.createElement('div');
        root.className = 's2d';
        container.appendChild(root);

        el.sky = make('s2d-sky');
        el.ground = make('s2d-ground');
        el.barn = make('s2d-barn');
        el.interior = make('s2d-interior', el.barn);
        el.shaft = make('s2d-shaft', el.barn);
        el.animalWrap = make('s2d-animal-wrap', el.barn);
        el.animal = document.createElement('img');
        el.animal.className = 's2d-animal';
        el.animal.alt = '';
        el.animalWrap.appendChild(el.animal);
        el.seam = make('s2d-seam', el.barn);
        el.doorL = make('s2d-door s2d-door-l', el.barn);
        el.doorR = make('s2d-door s2d-door-r', el.barn);
        el.facade = make('s2d-facade', el.barn);

        setPreset(preset);
        setMotion(motion);
        return true;
    }

    function destroy() {
        reset();
        if (root && root.parentNode) root.parentNode.removeChild(root);
        root = null;
        el = {};
        poseSrc = {};
        animal = null;
        sideView = false;
        throughDoor = false;
    }

    function setPreset(p) {
        preset = p;
        if (!root) return;
        root.className = 's2d s2d-preset-' + p;
        // className was just rewritten, so the zone has to go back on.
        applyZone();
    }

    // Stop any unfinished crossing before switching habitats.
    function setZone(z) {
        if (root && z !== zone) reset();
        zone = z || NAF.Zones.byId('barn');
        applyZone();
    }

    function applyZone() {
        if (!root) return;
        const t = zone.theme;
        root.dataset.doors = zone.doors;
        // The backdrop and the animated stage share a palette.
        const vars = {
            '--s2d-sky-top': t.sky[0],
            '--s2d-sky-mid': t.sky[1],
            '--s2d-sky-low': t.sky[2],
            '--s2d-ground-far': t.ground[0],
            '--s2d-ground-near': t.ground[2],
            '--s2d-wall': t.wall,
            '--s2d-wall-edge': t.wallEdge,
            '--s2d-trim': t.trim,
            '--s2d-door': t.door,
            '--s2d-interior': t.interior[0],
            '--s2d-shaft': t.shaft[0],
            '--s2d-shaft-out': t.shaft[2],
            '--s2d-seam': '#' + ('000000' + t.seam.toString(16)).slice(-6)
        };
        Object.keys(vars).forEach(function (k) { root.style.setProperty(k, vars[k]); });

        paintReef();
    }

    // The two renderers share the same open ocean. Match the sand to the
    // lower edge of the accessible play band where crabs plant their feet.
    function paintReef() {
        if (zone.doors !== 'swim' || !NAF.Scenery?.underwater || preset === 'contrast') return;
        const w = root.clientWidth, h = root.clientHeight;
        if (!w || !h) return;
        const y = Math.round(el.sandY ?? h*.75);
        const bright = preset === 'bright';
        const key = w+'x'+h+'@'+y+'-'+bright;
        if (el.reefSize === key) return;
        const canvas = NAF.Scenery.underwater(zone.theme,w,h,Math.max(0,Math.min(1,y/h)),bright);
        canvas.className = 's2d-reef';
        el.sky.replaceChildren(canvas);
        el.reefSize = key;
    }

    function setMotion(m) {
        motion = m;
        if (!root) return;
        root.dataset.moves = m;
        if (m === 'still') {
            if (animalOut) stopMovement();
            else hideAnimal();
            clearFlashes();
            if (throughDoor && animalOut) followDoor(1);
            else if (sideView && animalOut) crossDoor(1);
        }
    }

    function setPosition(where) {
        if (!root) return;
        root.classList.remove('s2d-at-left', 's2d-at-right', 's2d-at-middle');
        root.classList.add('s2d-at-' + (where || 'middle'));
        if (sideView && animalOut && !throughDoor) crossDoor(1);
    }

    // Draw native frames directly. Encoding 11 PNGs and then decoding
    // them back into the same <img> can stall a reveal on slower devices.
    // Keep the URL path available for separately supplied artwork.
    function setAnimal(a) {
        animal = a;
        poseSrc = {};
        padding = {};
        if (!a) return;
        const drawn = NAF.Friends?.has(a.id) && !a.art?.idle;
        gait = NAF.Friends?.motion?.(a.id) || (zone.doors === 'swim' ? 'swim' : 'walk');
        sideView = Boolean(drawn && zone.doors !== 'swim' && NAF.Friends.sideView?.(a.id));
        throughDoor = drawn && zone.doors !== 'swim' && NAF.Friends.returnsThroughDoor(a);
        root.dataset.doorway = throughDoor ? 'yes' : 'no';
        root.dataset.sideView = sideView ? 'yes' : 'no';
        root.dataset.gait = gait;
        const poses = NAF.Friends?.posesFor(a.id,drawn) || ['idle','call','happy'];
        const useCanvas = drawn && !poses.some(key=>a.art?.[key]);
        const perched=useCanvas && a.id==='sloth';
        root.dataset.branch = perched ? 'yes' : 'no';
        if ((el.animal.tagName==='CANVAS')!==useCanvas){
            const next=document.createElement(useCanvas?'canvas':'img');
            next.className='s2d-animal';
            if(useCanvas){next.width=next.height=512;next.setAttribute('aria-hidden','true');}
            else next.alt='';
            el.animal.replaceWith(next);
            el.animal=next;
        }
        if(useCanvas) el.animal.width=perched?768:512;
        delete el.animal.dataset.pose;
        poses.forEach(function (key) {
            const art = perched ? {src:NAF.Friends.perch(key)} : NAF.Animals.artFor(a, key);
            poseSrc[key] = useCanvas || art.kind === 'url' ? art.src : art.src.toDataURL('image/png');
            if (drawn && ['idle','call','happy'].includes(key)) {
                const ground = NAF.Friends.ground?.(a.id,key);
                if (Number.isFinite(ground)) padding[key] = (1-ground)*100;
            }
        });
        if(useCanvas && NAF.Friends.onReef(a.id)){
            NAF.Friends.kelpFrames(poseSrc.idle,(key,canvas)=>{poseSrc[key]=canvas;});
        }
        if (el.animalWrap) {
            // Keep wings and fins comfortably inside the play band.
            const limit = gait === 'fly' ? 1.85 : 2.45;
            const profileSize = 1.60 + .32*((a.scale || 1)-1);
            // The wrapper measures 46% of the stage box. Fill the open water
            // while keeping the widest pose clear of both sides on a phone.
            const scale = zone.doors === 'swim' ? 2.17 + .28*(a.scale || 1) :
                sideView ? profileSize : Math.min(limit,(a.scale || 1) * REVEAL_SCALE);
            el.animalWrap.style.setProperty('--animal-scale', String(scale));
        }
        setPose('idle');
    }

    function setPose(key) {
        pose = key;
        if (el.animalWrap) el.animalWrap.style.setProperty('--foot-padding',(padding[key] ?? padding.idle ?? 0)+'%');
        showPose(key);
    }

    function showPose(key) {
        if (!el.animal || !animal) return;
        const src = poseSrc[key] || poseSrc.idle;
        if (!src || el.animal.dataset.pose===key) return;
        if(typeof src==='string')el.animal.src=src;
        else{
            const ctx=el.animal.getContext('2d');
            ctx.clearRect(0,0,el.animal.width,el.animal.height);
            ctx.drawImage(src,0,0,el.animal.width,el.animal.height);
        }
        el.animal.dataset.pose=key;
    }

    // --- the beats --------------------------------------------------------------

    function flash(node, cls, ms) {
        if (!node || motion === 'still') return;
        clearTimeout(flashes.get(node)?.timer);
        node.classList.remove(cls);
        // Force a reflow so the animation restarts on a repeat press.
        void node.offsetWidth;
        node.classList.add(cls);
        const timer = setTimeout(function () {
            node.classList.remove(cls);
            flashes.delete(node);
        }, ms);
        flashes.set(node,{timer, cls});
    }

    function clearFlashes() {
        for (const [node, effect] of flashes) {
            clearTimeout(effect.timer);
            node.classList.remove(effect.cls);
        }
        flashes.clear();
    }

    function nudge() {
        if (motion === 'lively') flash(el.barn, 's2d-nudge', 260);
    }

    function anticipate(ms) {
        if (motion === 'lively') {
            flash(el.doorL, 's2d-shake', ms);
            flash(el.doorR, 's2d-shake', ms);
        }
        if (el.seam) {
            el.seam.style.setProperty('--seam-ms', ms + 'ms');
            flash(el.seam, 's2d-seam-on', ms);
        }
    }

    function openDoors(ms) {
        if (!root) return;
        if(poseSrc.swing0)bringOut(ms);
        root.style.setProperty('--door-ms', ms + 'ms');
        root.classList.add('s2d-open');
    }

    function closeDoors(ms) {
        if (!root) return;
        root.style.setProperty('--door-ms', ms + 'ms');
        root.classList.remove('s2d-open');
        if(poseSrc.swing0 || throughDoor){
            clearTimeout(gateTimer);
            gateTimer=setTimeout(hideAnimal,ms);
        }
    }

    // Measure the full playfield, including on wide screens. The same clock
    // drives a right-edge swim in and every left-edge exit. Reserve a little
    // room for a wing or fin tilting outside the square. No per-frame layout.
    function measureEdge() {
        el.animalWrap.style.removeProperty('--travel-x');
        const stage = root.getBoundingClientRect();
        const box = el.animalWrap.getBoundingClientRect();
        const gap = box.width * .08 + 2;
        edgeDistance = animalOut ? stage.right - box.left + gap : stage.left - box.right - gap;
    }

    function slide(fraction) {
        edgeFraction = fraction;
        el.animalWrap.style.setProperty('--travel-x', (edgeDistance*fraction).toFixed(2)+'px');
    }

    function bringOut(ms) {
        if (!root) return;
        animalOut = true;
        root.style.setProperty('--out-ms', ms + 'ms');
        root.classList.remove('s2d-leaving');
        root.classList.add('s2d-out');
        move(ms);
    }

    function putAway(ms) {
        if (!root || !animalOut) return;
        animalOut = false;
        root.style.setProperty('--out-ms', ms + 'ms');
        setPose('idle');
        if (poseSrc.swing0) return; // The gates close in front of the branch.
        if (throughDoor) return move(ms);
        if (motion === 'still' || ms <= 0) return hideAnimal();
        // Keep profile animals in front of the doors until they clear the edge.
        root.classList.add('s2d-leaving');
        move(ms);
    }

    function pop() {
        if (!sideView && !poseSrc.swing0 && !poseSrc.kelp0 && motion === 'lively') flash(el.animalWrap, 's2d-pop', 420);
    }

    function bloom() {
        flash(el.shaft, 's2d-bloom', 700);
    }

    /** Snap everything back to closed and hidden, for an interrupted reveal. */
    function reset() {
        if (!root) return;
        animalOut = false;
        clearFlashes();
        root.classList.add('s2d-reset');
        root.classList.remove('s2d-open');
        hideAnimal();
        void el.barn.offsetWidth;
        root.classList.remove('s2d-reset');
    }

    function hideAnimal() {
        clearTimeout(gateTimer);
        stopMovement();
        root.classList.remove('s2d-out');
        // Commit the hidden state while transitions on the wrap are disabled.
        void el.animalWrap.offsetWidth;
        root.classList.remove('s2d-leaving');
    }

    function move(ms) {
        stopMovement();
        if (throughDoor) {
            followDoor(motion === 'still' || ms <= 0 ? 1 : 0);
            if (motion === 'still' || ms <= 0) return;
            travelStart = performance.now();
            travelMs = ms;
            frameId = requestAnimationFrame(stride);
            return;
        }
        if (sideView) {
            measureProfile();
            crossDoor(motion === 'still' ? 1 : 0);
        }
        if (motion === 'still') return;
        if (poseSrc.kelp0) {
            if(animalOut) showPose('kelp0');
        } else if (!animalOut || zone.doors === 'swim') {
            measureEdge();
            slide(animalOut ? 1 : 0);
        }
        travelStart = performance.now();
        travelMs = Math.max(1,ms);
        frameId = requestAnimationFrame(stride);
    }

    function stopMovement() {
        cancelAnimationFrame(frameId);
        frameId = 0;
        edgeDistance = edgeFraction = 0;
        el.animalWrap.style.removeProperty('--travel-x');
        el.animal.style.transform = '';
        el.animalWrap.style.removeProperty('--contact');
        showPose(pose);
    }

    // Read layout only when movement starts or the viewport changes. CSS
    // positions are percentages of the barn, not the viewport or portrait.
    function measureProfile() {
        barnWidth = el.barn.getBoundingClientRect().width;
        profileWidth = el.animalWrap.getBoundingClientRect().width || 1;
    }

    // A small diagonal approach across the original doorway. Only the body
    // leaves the ground on a hop. Its shadow follows the path on the floor.
    function crossDoor(progress) {
        const left = root.classList.contains('s2d-at-left');
        const right = root.classList.contains('s2d-at-right');
        const mark = left ? 35 : right ? 57 : 45;
        const distance = (right ? 10 : 18) * (motion === 'gentle' ? .55 : 1);
        const drop = motion === 'gentle' ? 3 : 7;
        const p = animalOut ? progress + .45*progress*(1-progress)*(2*progress-1) : progress;
        const hop = gait === 'hop' ? NAF.Footsteps.hop(progress,!animalOut) : null;
        const travel = hop ? hop.distance : p;
        const remaining = animalOut ? 1-travel : 0;
        const x = mark + distance*remaining;
        const bottom = 3.4 + drop*remaining;
        if (hop) {
            const lift = hop.lift * (motion === 'gentle' ? 6 : 14);
            el.animal.style.transform = lift ? 'translateY(-'+lift.toFixed(2)+'%)' : '';
            el.animalWrap.style.setProperty('--contact', 1-hop.lift*.58);
        }
        el.animalWrap.style.setProperty('--cross-x', x.toFixed(3)+'%');
        el.animalWrap.style.setProperty('--cross-floor', bottom.toFixed(3)+'%');
        if (!animalOut) slide(travel);
        if (pose === 'idle') {
            const offset = animalOut ? -barnWidth*distance*remaining/100 : -edgeDistance*travel;
            const step = hop ? hop.stride : NAF.Footsteps.walk(animal.id,offset,profileWidth);
            showPose(progress < 1 ? 'stride'+step : 'idle');
        }
    }

    function followDoor(progress) {
        const {depth, offset, jump} = NAF.Footsteps.doorway(progress,!animalOut,gait,motion);
        const style = el.animalWrap.style;
        style.setProperty('--door-depth', depth);
        style.setProperty('--door-offset', offset);
        if (jump) {
            const lift = jump.lift * (motion === 'gentle' ? .45 : 1);
            style.setProperty('--contact', 1-lift*.58);
            el.animal.style.transform = lift ? 'translateY(-'+(lift*10).toFixed(2)+'%)' : '';
            if (pose === 'idle') showPose(progress < 1 ? 'stride'+jump.stride : 'idle');
        }
    }

    function stride(now) {
        const elapsed = Math.max(0, now-travelStart);
        const progress = Math.min(1,elapsed/travelMs);
        if (throughDoor) {
            followDoor(progress);
            if (gait === 'hop') {
                frameId = progress < 1 ? requestAnimationFrame(stride) : 0;
                return;
            }
        } else if (!animalOut && progress === 1 && !poseSrc.swing0) return hideAnimal();
        const amp = motion === 'gentle' ? .4 : 1;
        if(poseSrc.kelp0){
            const p=animalOut?progress:1-progress;
            el.animalWrap.style.setProperty('--contact',p);
            if(p<1) showPose(NAF.Friends.kelpFrame(p));
            else if(pose==='idle') showPose(NAF.Friends.waterFrame(animal.id,elapsed/1000,motion==='gentle'));
            frameId=requestAnimationFrame(stride);
            return;
        }
        if(poseSrc.swing0){
            if(pose==='idle')showPose('swing'+(Math.floor(elapsed/1000*(motion==='gentle'?1.6:2.8))%8));
            frameId=requestAnimationFrame(stride);
            return;
        }
        if (sideView) {
            crossDoor(progress);
            if (progress < 1) frameId = requestAnimationFrame(stride);
            else frameId = 0;
            return;
        }
        const air = gait === 'fly', water = gait === 'swim';
        const walking = progress < 1;
        const t = elapsed/1000, arc = Math.PI * progress;
        const rhythm = Math.sin(arc * (animalOut ? 4 : 8));
        const hop = gait === 'hop' && walking ? NAF.Footsteps.hop(progress,!animalOut) : null;
        if (!animalOut && !throughDoor) slide(hop ? hop.distance : progress);
        else if (zone.doors === 'swim' && edgeFraction) slide((1-progress)**2*(1+progress));
        let x = 0, y = 0, lean = 0, stretch = 1;
        if (water || air) {
            const wave = air ? 4.1 : 2.1;
            x = throughDoor ? 0 : Math.sin(t*wave*.6) * (air ? 3 : 1);
            y = Math.sin(t*wave) * (air ? 4 : 2.5) - Math.sin(arc)*6;
            lean = Math.sin(t*wave+.4)*2.8;
        } else if (walking) {
            if (hop) {
                y = -hop.lift * 12;
                el.animalWrap.style.setProperty('--contact', 1-hop.lift*.55*amp);
            } else {
                x = rhythm * (gait === 'crawl' ? 3 : 1.15);
                lean = rhythm * (gait === 'crawl' ? .5 : 1.3);
                stretch += Math.abs(rhythm) * (gait === 'crawl' ? -.025 : -.014);
            }
        } else {
            // Breathing expands upward from the feet. No idle translation.
            if (gait === 'hop') el.animalWrap.style.removeProperty('--contact');
            stretch += .009*Math.sin((elapsed-travelMs)/490);
        }
        if (pose === 'idle' && poseSrc.swim0 && (water || walking)) {
            showPose(NAF.Friends.waterFrame(animal.id,t,motion==='gentle'));
        } else if (pose === 'idle' && poseSrc.wing0) {
            showPose('wing'+Math.floor(t*(motion==='gentle'?7:12))%8);
        } else if (pose === 'idle' && poseSrc.stepLeft) {
            const beat = air ? Math.sin(t*14) : water ? Math.sin(t*8) : rhythm;
            const step = (walking || air || water) && Math.abs(beat)>.35;
            showPose(step ? (beat>0?'stepLeft':'stepRight') : 'idle');
        }
        el.animal.style.transform = 'translate('+(x*amp).toFixed(2)+'%, '+(y*amp).toFixed(2)+'%) '+
            'rotate('+(lean*amp).toFixed(2)+'deg) scaleY('+(1+(stretch-1)*amp).toFixed(4)+')';
        frameId = requestAnimationFrame(stride);
    }

    /**
     * Fit the barn into the band of screen the interface is not using, the same
     * contract stage3d.js implements with its camera. Keeps a barn-ish 4:5 shape.
     */
    function setSafeArea(topPx, bottomPx, heightPx, bottomMargin) {
        if (!el.barn || !root) return;
        const w = root.clientWidth || window.innerWidth;
        const top = topPx + 8;
        const band = Math.max(90, (bottomPx - (bottomMargin === undefined ? 30 : bottomMargin)) - top);

        const h = Math.min(band, (heightPx || root.clientHeight) * 0.66);
        const width = Math.min(h * 0.8, w * 0.72);

        el.barn.style.height = h + 'px';
        el.barn.style.width = width + 'px';
        el.barn.style.top = (top + (band - h) / 2) + 'px';
        el.barn.style.transform = 'translateX(-50%)';
        el.sandY = top + (band - h) / 2 + .95*h;
        resize();
    }

    function resize() {
        if (!root) return;
        paintReef();
        if (sideView) measureProfile();
        if (!edgeDistance) return;
        measureEdge();
        slide(edgeFraction);
    }

    return {
        setSafeArea: setSafeArea,
        id: '2d',
        mount: mount,
        destroy: destroy,
        resize: resize,
        setPreset: setPreset,
        setZone: setZone,
        setMotion: setMotion,
        setPosition: setPosition,
        setAnimal: setAnimal,
        setPose: setPose,
        nudge: nudge,
        anticipate: anticipate,
        openDoors: openDoors,
        closeDoors: closeDoors,
        bringOut: bringOut,
        putAway: putAway,
        pop: pop,
        bloom: bloom,
        reset: reset
    };
})();

/* Animal Friends | original storybook portraits, drawn on demand in a 256-unit square.
 * All line work, markings and expressions belong to the local game. Keep one
 * silhouette per animal at every size so a choice and the reveal always match. */
window.NAF = window.NAF || {};
NAF.Friends = (() => {
    'use strict';
    const ink='#392344', dark='#281a36', milk='#fff4d9', sun='#ffc442',
        gold='#f79d30', chestnut='#b86335', ochre='#e69c55', slate='#687492';
    const birds = {duck:'#ffd840', rooster:'#fc7840', owl:'#ac6653', turkey:'#ad5931',
        flamingo:'#ff7796', peacock:'#218fcf', parrot:'#fe4d43', eagle:'#80432d'};
    const gardenIds=['bee','frog','butterfly','snake','sloth'];
    const has=id=>Boolean(artist(id)||NAF.Reef?.has(id)||Object.hasOwn(birds,id)||gardenIds.includes(id));
    const cache = new Map();
    const baselines = new WeakMap();
    // The stage moves the animal through its habitat. Eight key poses
    // articulate the limbs around fixed shoulders, hips and fins.
    const gait = {
        fly: ['bee','butterfly','owl','eagle','parrot'],
        hop: ['rabbit','frog','kangaroo'],
        crawl: ['snake','lizard','crocodile','sloth','starfish','oyster','seasnail','crab','lobster'],
        swim: ['fish','tropicalfish','blowfish','shark','octopus','squid','shrimp','dolphin',
            'whale','bigwhale','seal','penguin','turtle','otter','jellyfish']
    };
    function motion(id) {
        for (const kind in gait) if (gait[kind].includes(id)) return kind;
        return 'walk';
    }
    const tones = new Map();
    const PI = Math.PI;
    function mix(hex, toward, amount) {
        const key = hex + toward + amount;
        if (!tones.has(key)) {
            const a = parseInt(hex.slice(1),16), b = parseInt(toward.slice(1),16);
            tones.set(key,'rgb('+[16,8,0].map(d=>Math.round(((a>>d)&255)*(1-amount)+((b>>d)&255)*amount)).join(',')+')');
        }
        return tones.get(key);
    }

    function paint(id, pose, size, insideHut=false) {
        const canvas = document.createElement('canvas');
        canvas.width = insideHut ? size*1.5 : size;
        canvas.height = size;
        const c = canvas.getContext('2d'), happy = pose==='happy', call = pose==='call';
        const step = pose==='stepLeft' ? 1 : pose==='stepRight' ? -1 : 0;
        const is = (...names)=>names.includes(id);
        c.scale(size/256,size/256);
        if(insideHut)c.translate(64,0);
        c.lineCap = c.lineJoin = 'round';

        function at(x,y,scale,angle,draw) {
            c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale);
            draw(); c.restore();
        }
        function pair(draw) {
            c.save(); draw(step); c.restore();
            c.save(); c.translate(256,0); c.scale(-1,1); draw(-step); c.restore();
        }
        function joint(x,y,angle,draw) {
            if (!angle) return draw();
            c.save(); c.translate(x,y); c.rotate(angle); c.translate(-x,-y);
            draw(); c.restore();
        }
        function light(color,x,y,rx,ry=rx) {
            const g = rx>ry*1.45 ? c.createLinearGradient(0,y-ry,0,y+ry) :
                c.createRadialGradient(x-rx*.34,y-ry*.45,0,x-rx*.15,y-ry*.18,Math.max(rx,ry)*1.28);
            g.addColorStop(0,mix(color,'#fff8d4',.4));
            g.addColorStop(.45,color);
            g.addColorStop(.8,mix(color,'#7d2750',.18));
            g.addColorStop(.94,mix(color,'#522449',.31));
            g.addColorStop(1,mix(color,'#f97570',.3));
            return g;
        }
        function fill(path,color,w=0,edge=ink) {
            if (color) { c.fillStyle=color; c.fill(path); }
            if (w) { c.lineWidth=w; c.strokeStyle=edge; c.stroke(path); }
            return path;
        }
        const flat = (d,color,w=0,edge=ink)=>fill(new Path2D(d),color,w,edge);
        const line = (d,color=ink,w=3)=>flat(d,null,w,color);
        const shape = (d,color,x,y,r,width=3.6,edge=ink)=>flat(d,light(color,x,y,r),width,edge);
        function oval(x,y,rx,ry,color,angle=0,width=3.6,edge=ink) {
            const p = new Path2D(); p.ellipse(x,y,rx,ry,angle,0,PI*2);
            return fill(p,light(color,x,y,rx,ry),width,edge);
        }
        function dot(x,y,rx,ry,color,angle=0) {
            const p = new Path2D(); p.ellipse(x,y,rx,ry,angle,0,PI*2); return fill(p,color);
        }
        function clip(path,draw,w=3.6) {
            c.save(); c.clip(path); draw(); c.restore();
            if(w)fill(path,null,w);
        }
        function cord(d,color,w) {
            line(d,ink,w+6); line(d,color,w);
        }
        function shine(x,y,r=1,angle=-.55) {
            dot(x,y,8*r,3*r,'#ffffffa8',angle);
            dot(x+10*r,y-3*r,2*r,2*r,'#ffffffe6');
        }
        function eye(x,y,r=12) {
            at(x,y,r/12,0,()=>{
                if(happy){
                    line('M-11 2 Q0 -13 11 2',milk,7);
                    line('M-11 2 Q0 -13 11 2',dark,4.5);
                    return;
                }
                dot(0,2,13.6,16,'#86315044');
                dot(0,0,13,15,'#fffbed');
                oval(0,-1,10.6,13,'#88584a',0,1.8,dark);
                dot(0,-3,9.8,10.8,'#231630');
                dot(-3,-7,4.1,4.3,'#fff');
                dot(4,-2,2,2,'#ffe9d3');
                line('M-9 -11 Q-5 -16 1 -15',dark,2.4);
            });
        }
        function cheeks(x,y,width=10) {
            dot(x,y,width,width*.51,'#fa78947a',-.14);
            dot(x-3,y-1,2,1.25,'#fff9d6bc');
            dot(x+2,y-2,1.2,1,'#fff9d6bc');
        }
        function smile(x,y,r=1) {
            at(x,y,r,0,()=>{
                if(call || happy) {
                    const p = flat(call?'M-12 1 C-12 -7 12 -7 12 1 C12 22 -12 22 -12 1Z':
                        'M-16 -1 Q0 3 16 -1 C14 19 -14 19 -16 -1Z','#6c2841',2.8);
                    clip(p,()=>dot(-2,13,13,8,'#ff8193'),2.4);
                }else line('M-11 -2 Q0 10 11 -2',ink,3.4);
            });
        }
        function nose(x,y,r,color=dark) {
            at(x,y,r,0,()=>{
                shape('M-10 -3 C-9 -8 9 -8 10 -3 Q10 1 4 5 Q0 9 -4 5 Q-11 0 -10 -3Z',color,0,0,9,1.6);
                dot(-3,-3.4,3.4,1.5,'#ffffffac',-.22);
            });
        }
        function face(x,y,gap=25,r=11) {
            for(const side of [-1,1]) {
                cheeks(x+side*(gap+r*.68),y+r*1.35,r*.85);
                eye(x+side*gap,y,r);
            }
            smile(x,y+r*1.1,r/12);
        }
        function tuft(color) {
            shape('M102 60 Q105 43 92 36 Q106 30 122 43 Q120 30 112 25 Q139 23 144 42 Q149 34 160 35 Q157 49 161 58',color,126,46,31,3.3);
            line('M121 52 Q117 42 109 40 M134 48 Q134 39 127 34','#ffffff66',2.6);
        }
        function flecks(x,y,color,scale=1) {
            at(x,y,scale,0,()=>{
                dot(-6,-2,3,3.8,color,-.35); dot(4,-5,2.4,2.9,color);
                dot(1,4,2.3,2.7,color,.43);
            });
        }

        // A three-toed sloth hangs below its branch. Fixed grips carry
        // the torso. Forearm, hip and face follow with a slow phase delay.
        function sloth(){
            const n=pose.startsWith('swing')?Number(pose.slice(-1))+.3:step>0?2:step<0?6:0;
            const wave=Math.sin(n*PI/4), trail=Math.cos(n*PI/4);
            const shift=wave*6;
            const leafAt=(x,y,angle)=>at(x,y,1,angle,()=>{
                shape('M0 0 Q-25 -4 -28 -31 Q2 -27 0 0Z','#8bc957',-9,-20,22,2.5);
                line('M-2 -2 L-21 -23','#3a904a',2);
            });
            leafAt(42,59,-.22);leafAt(44,54,.85);leafAt(204,45,1.47);
            leafAt(213,51,2.36);
            const limb=(x,y,endX,endY,bend,color,width)=>{
                const d='M'+x+' '+y+' Q'+(x+bend)+' '+(endY-39)+' '+endX+' '+endY;
                cord(d,color,width);
                line('M'+(x-2)+' '+(y+18)+' q'+bend+' 14 '+(bend*.87)+' 30','#ffe7c157',3);
            };
            limb(74,53,88+shift,137,5,'#855440',22);
            limb(225,43,192+shift,145,6,'#88523e',23);
            // Extend the perch into the two doorposts in the live hut. The
            // isolated portrait keeps its rounded ends for stamps and cards.
            const branch=shape(insideHut?
                'M-100 48 Q-34 54 16 51 C80 48 165 54 235 34 Q288 23 360 31 L360 51 Q284 44 246 56 Q170 76 22 72 L-100 69Z':
                'M16 51 C80 48 165 54 235 34 Q248 34 246 56 Q170 76 22 72 Q6 66 16 51Z','#af6239',142,31,96,3.3);
            clip(branch,()=>{
                line('M20 58 Q102 65 202 48 M142 67 Q202 60 244 48','#693c409e',2.5);
                line('M56 54 Q104 58 153 52','#ffcf91c2',2);
            },3.1);
            if(!insideHut){
                oval(19,62,7,11,'#e59959',-.23,2.4);
                dot(19,62,3,6,'#91503c',-.24);
            }
            const fur='#b47b53';
            c.save();c.translate(shift,trail*1.8);
            const trunk=shape('M65 130 C106 134 138 145 164 108 C185 81 223 110 221 150 C221 192 184 220 131 211 L120 215 L117 210 C78 207 56 174 65 130Z',fur,149,140,94);
            clip(trunk,()=>{
                flat('M73 149 Q133 180 189 139 Q161 200 86 191Z','#f0c382');
                for(let i=0;i<6;i++)line('M'+(124+i*12)+' '+(192-i*.94*i)+' l6 3 2 -6','#73423485',2.2);
            });
            c.restore();
            limb(178,46,191+shift,151,26,'#ba8255',23);
            limb(118,55,106+shift,161,25,'#ce9567',24);
            const grip=(x,y)=>{
                oval(x,y+5,14,10,'#ac7050',-.22,2.1);
                for(let j=-1;j<=1;j++)at(x+j*7.1,y+j*.4,1,0,()=>{
                    shape('M-3 7 Q-6 -8 3 -6 Q9 -4 6 12 Q2 5 -3 7Z',milk,0,0,12,1.7);
                });
            };
            grip(74,48);grip(226,37);grip(178,45);grip(118,51);
            at(73+shift,150+trail*2,1,-.17+.035*wave+(call?.092:0),()=>{
                const skull=shape('M-56 -14 C-55 -64 -2 -67 17 -58 L25 -61 L24 -55 Q61 -45 60 -10 Q66 0 56 18 L60 25 L51 25 C32 67 -40 66 -54 24 L-61 23 L-56 15Z','#b37a4e',-12,-28,85,3.4);
                clip(skull,()=>{
                    flat('M-54 1 C-51 -38 -25 -54 0 -39 Q37 -55 53 -10 C68 49 -50 72 -54 1Z','#fff0c7');
                    for(const s of [-1,1])at(s*26,0,1,s*.65,()=>{
                        oval(s*9,0,25,14,'#794232',0,0);
                        line(s===1?'M13 7 l10 -1 M9 -7 l11 1':'M-13 7 l-10 -1 M-9 -7 l-11 1','#c27e4a',2);
                    });
                    eye(-23,-3,9);eye(23,-3,9);
                    cheeks(-29,12,8);cheeks(29,12,8);
                    nose(0,6,1.02);smile(0,18,.96);
                    line('M-27 -40 l7 -3 M-14 -46 l9 -2','#ffe7bfa3',3);
                });
            });
        }

        // Flight profiles face the direction of travel. The wing bends at the
        // wrist, with the primaries trailing behind the change in direction.
        function owlFlight(rise,bend) {
            // Great horned owl in front view. Its broad wings bow at the wrist
            // on recovery, leaving the rounded outer flight feathers trailing.
            for(let i=-2;i<=2;i++) at(128,148,1,i*.19,()=>{
                const tail=shape('M-6 0L-8 44Q0 55 8 44L6 0Z','#955334',0,33,26,2);
                clip(tail,()=>line('M-8 39Q0 44 8 39','#f6c18a',5),2);
            });
            pair(()=>at(106,121,1,0,()=>{
                c.scale(-1,1);
                const lift=Math.max(0,bend);
                const map=wingPaths((x,y)=>{
                    const u=Math.max(0,x)/102;
                    const wrist=Math.sin(PI*u);
                    return [x*(1-.12*rise*rise-.08*lift),
                        y-rise*(61*u+8*u*u)-(7+19*lift+9*rise)*wrist+9*bend*u*u];
                });
                const wing=shape(map('M-9 -12C19 -36 75 -41 97 -18Q108 -6 98 0Q104 12 91 12Q92 22 80 21Q77 30 67 27Q62 36 53 31Q47 39 38 33Q27 39 22 31Q13 34 7 26L-9 19Z'),
                    '#a05f3e',43,-4,62,3);
                clip(wing,()=>{
                    line(map('M87 -33Q92 -7 70 36M73 -37Q79 4 52 37M57 -37Q64 2 35 40'),'#f1b873',6);
                    line(map('M98 0Q84 -6 62 -9M91 12L52 -4M80 21L46 1M67 27L39 4M53 31L31 6M38 33L24 10M22 31L14 9'),'#593038b3',1.8);
                    flat(map('M-15 -46L79 -42Q98 -13 79 -14Q82 -4 68 -5Q73 4 58 5Q60 16 46 12Q43 22 33 16Q28 25 18 17Q13 22 -10 15Z'),'#dd9554');
                    flat(map('M-9 -40L66 -37Q84 -21 65 -19Q72 -11 56 -10Q61 -1 44 -4Q41 7 31 1Q25 12 15 4L-9 8Z'),'#854631');
                    line(map('M27 7Q34 13 38 5M42 1Q49 6 52 -2M55 -8Q62 -6 64 -12M40 -18Q46 -12 50 -18'),'#ffe8b6',3.2);
                },3);
            }));
            const body=shape('M91 108Q78 149 102 173Q128 193 154 173Q178 149 165 108Z','#9b5732',128,141,48);
            clip(body,()=>{
                oval(128,146,29,37,'#ffdaa2',0,0);
                for(let j=0;j<3;j++)for(let i=0;i<3;i++)at(114+i*14,146+9*j,.75,0,()=>{
                    line('M-6 -2Q0 4 6 -2','#904724',3.4);
                });
            });
            pair(()=>{
                oval(114,176,10,6,'#eda042',-.18,2.4);
                line('M110 176Q108 182 112 183M116 176Q115 182 119 182',ink,2.4);
            });
            at(128,102,1,happy?-.13:0,()=>{
                c.translate(-128,-102);
                shape('M88 84Q78 70 79 52Q94 64 108 62Q128 56 148 62Q162 64 177 52Q178 70 168 84C192 119 160 147 128 147C96 147 64 119 88 84Z',
                    '#ac6742',128,96,55,3.2);
                pair(()=>{
                    flat('M86 65Q99 72 112 69L93 81Z','#5c3437');
                    line('M112 67L118 71M124 65L125 68','#ffcc7b',2.5);
                });
                shape('M128 90C109 58 73 91 87 119Q98 139 128 141Q158 139 169 119C183 91 147 58 128 90Z','#ffe4b7',128,102,45,2.4);
                pair(()=>{
                    oval(108,104,18,20,'#ffb52b',0,2.6);
                    eye(108,104,12.1);
                    line('M90 78Q110 72 123 88','#fff1ce',4);
                    line('M94 122L100 126M104 128L108 130','#ba7545',2.4);
                });
                const gape=call?10:happy?5:0;
                if(gape)flat('M119 119Q128 110 137 119Q134 '+(132+gape)+' 128 '+(128+gape)+'Q122 '+(132+gape)+' 119 119Z','#83253c',2.3);
                shape('M119 117Q128 105 137 117Q136 123 128 '+(131-gape*.6)+'Q120 123 119 117Z','#644442',128,118,11,2.6);
                shine(125,116,.4);
            });
        }

        // Use absolute coordinate pairs for the wing outlines and feather
        // markings. Project every Bézier control point through the same joints
        // so the coverts stay attached to the flight feathers throughout a beat.
        function wingPaths(project) {
            return d=>d.replace(/(-?\d+) (-?\d+)/g,(_,x,y)=>project(+x,+y).join(' '));
        }

        function profileWing(macaw,far,rise,bend) {
            // The near and far wrists travel together. Perspective shortens
            // the far arm when level and keeps its elbow behind the shoulder.
            const arm=-rise*(far?1.93:1.04)-(far?.045:.09)-.23*bend;
            const hand=arm+.51*bend;
            const span=(macaw?.94:1)*(far?.69+.19*rise*rise:1);
            const wrist=47, dx=Math.cos(arm), dy=Math.sin(arm);
            const tx=Math.cos(hand), ty=Math.sin(hand);
            const map=wingPaths((x,y)=>{
                const elbow=Math.min(wrist,x), tip=x-elbow;
                const angle=arm+(hand-arm)*Math.min(1,Math.max(0,(x-29)/36));
                return [elbow*dx+tip*tx-y*Math.sin(angle),elbow*dy+tip*ty+y*Math.cos(angle)];
            });
            at(far?107:115,far?117:125,span,0,()=>{
                const outline=macaw?
                    'M-12 1Q-10 -27 44 -26Q72 -26 112 -18Q129 -14 102 -10Q127 -7 98 -2Q119 2 90 6Q113 12 80 14Q95 20 68 21Q76 27 49 26C18 27 -12 22 -12 1Z':
                    'M-12 2Q-10 -28 33 -32Q66 -35 86 -28Q125 -34 114 -25L90 -17Q136 -24 114 -13L91 -6Q134 -9 110 -1L88 5Q126 5 104 12L80 14Q113 18 89 22L65 22Q89 28 59 29C22 31 -14 22 -12 2Z';
                const feathers=macaw?(far?'#91314c':'#1676c4'):(far?'#3a2734':'#49333a');
                const wing=shape(map(outline),feathers,47*dx,47*dy,72,3.2);
                clip(wing,()=>{
                    if(macaw) {
                        line(map('M102 -10L53 -15M98 -2L51 -8M90 6L48 -1M80 14L49 8M68 21L43 14M49 26L34 18'),'#162858ad',1.9);
                        flat(map('M-22 -39L75 -37Q95 -17 73 -15Q89 -8 68 -6Q81 1 60 3Q75 12 52 12Q58 22 36 20L-17 8Z'),far?'#b94139':'#ffcb25');
                        flat(map('M-17 -39L50 -39Q75 -21 54 -18Q65 -11 48 -10Q62 -2 41 -2Q54 6 32 7Q41 17 20 15Q8 21 -16 9Z'),far?'#ce3035':'#ed3431');
                        line(map('M-2 -4Q8 -21 38 -20M14 -5Q20 3 26 -4M29 -12Q34 -6 41 -11'),'#ffd3979c',3);
                    }else {
                        line(map('M90 -17L59 -16M91 -6L55 -10M88 5L54 -3M80 14L50 4M65 22L39 10M59 29L32 15'),'#1d1429ad',2);
                        flat(map('M-19 -43L78 -43Q93 -23 74 -22Q87 -14 69 -13Q82 -4 60 -3Q76 6 51 7Q63 17 37 15Q45 24 25 20Q17 27 -16 11Z'),far?'#50353a':'#714535');
                        flat(map('M-21 -43L56 -43Q77 -23 54 -22Q66 -13 43 -14Q56 -5 28 -6Q39 6 17 4Q19 12 -14 7Z'),far?'#613f3b':'#875237');
                        line(map('M-3 -6Q6 -23 43 -26M13 2Q17 8 24 4M25 -6Q32 0 38 -4M39 -13Q45 -7 51 -12M55 -19Q61 -14 65 -18'),'#f4b97299',3);
                    }
                },3.2);
            });
        }

        function eagleFlight(rise,bend) {
            profileWing(false,true,rise,bend);
            joint(175,139,-rise*.055,()=>{
                shape('M164 123L236 116Q246 125 240 133Q246 141 239 149Q242 158 231 166L165 148Z','#fffef5',209,138,44,3.2);
                line('M185 131L238 133M184 138L236 149M185 143L228 158','#cbc6c8',2.1);
            });
            // Tuck the feet into the rear belly feathers, claws curved back.
            for(const far of [true,false])at(far?165:153,far?154:158,.93,.04,()=>{
                shape('M-10 -8Q1 -11 10 -4L21 -2Q32 3 26 10Q20 14 13 10L5 9Z','#efa635',13,4,16,2.5);
                line('M27 7Q29 15 21 14M21 7Q22 16 15 14M15 6Q16 14 9 12',ink,2.8);
            });
            shape('M63 121Q74 95 122 100Q166 101 201 132Q177 157 139 163Q95 175 63 135Z','#65402f',121,130,65);
            line('M91 144Q101 150 110 149M109 153Q119 159 129 154','#b88556',2.8);
            profileWing(false,false,rise,bend);
            joint(78,124,call?.19:happy?.09:-.025,()=>{
                shape('M30 112C35 85 69 78 92 94L108 105L97 105L111 119L99 117L109 133L97 129L102 144L91 138L91 152L80 145L77 154L65 144Q45 142 35 132Z',
                    '#fffdf6',68,109,60,3.1);
                line('M76 96L88 102M82 122L89 130M71 132L78 140','#d5d2d3',2.5);
                const gape=call?.55:happy?.3:0;
                if(gape)flat('M56 123L19 128L'+(call?27:23)+' '+(call?151:142)+'Q51 142 56 127Z','#832f40',2);
                joint(55,124,-gape,()=>{
                    shape('M55 122Q33 122 17 131Q37 140 55 129Z','#efa325',34,126,23,2.5);
                });
                // The hook is the tip of the upper mandible. Keep its inner
                // edge level with the gape and leave the white cheek intact.
                shape('M33 104C15 106 -4 122 13 147Q11 128 27 128Q46 129 58 121Q41 119 33 104Z','#ffca27',28,117,26,3);
                dot(26,114,4,2.1,'#84441d',-.32);
                line('M11 124Q12 119 17 116','#fff5bc',3);
                if(happy)line('M47 108Q54 97 66 105',ink,3.5);
                else {
                    oval(56,106,10.5,10.5,'#ffc43a',0,2.1);
                    dot(54,106,6.7,7.3,dark);
                    dot(51,103,2.8,2.8,'white');
                    flat('M40 103L49 92L71 94L61 97Z','#fffdf3');
                    line('M39 104Q53 95 68 98','#57322f',2.9);
                }
            });
        }

        function flight() {
            const n=pose.startsWith('wing') ? Number(pose[4]) : -1;
            const angle=n>=0?n*PI/4:step?step*PI/2:call?.72:happy?1.13:.38;
            const rise=Math.sin(angle), bend=Math.cos(angle);
            if(is('owl')) return owlFlight(rise,bend);
            if(is('eagle')) return eagleFlight(rise,bend);

            // Scarlet macaw. Long tapered central tail feathers extend well
            // past the shorter outer pair. Bare facial skin surrounds the eye.
            const plumage='#ef3a31';
            profileWing(true,true,rise,bend);
            joint(154,139,-rise*.07,()=>{
                shape('M142 132Q207 137 245 161Q195 162 146 152Z','#1688d2',203,159,56,3);
                shape('M146 138Q188 139 251 174Q203 172 148 157Z',plumage,196,167,58,3);
                line('M169 152Q198 157 230 168','#fc9763',2.1);
            });
            at(147,156,.86,.1,()=>{
                shape('M-10 -7Q21 -11 26 4Q25 13 11 13L2 3L-8 6Z',slate,7,2,15,2.4);
                line('M23 9Q19 2 14 6 M17 11Q13 5 8 8',ink,2.3);
            });
            shape('M56 121Q68 89 132 108Q158 114 184 139Q162 160 140 163Q73 180 56 121Z',plumage,120,136,65);
            line('M89 149Q98 155 106 153M103 157Q110 161 117 157','#ff9568',2.7);
            profileWing(true,false,rise,bend);
            joint(82,131,call?.17:happy?.08:-.025,()=>{
                shape('M30 116C11 70 74 51 98 89Q109 105 107 129Q99 153 63 148Z',plumage,67,104,48);
                shape('M33 101C41 79 87 77 91 107Q95 127 65 136L42 133Z','#fff3db',58,106,35,0);
                for(let i=0;i<3;i++)line('M67 '+(117+i*5)+'q11 0 17 -9','#d77564',1.6);
                const gape=call?.47:happy?.24:0;
                if(gape)flat('M54 118L22 129L'+(call?37:30)+' '+(call?145:141)+'L55 133Z','#98253f',2);
                joint(53,123,-gape,()=>{
                    shape('M52 122Q34 118 23 133Q41 144 52 136Q58 130 52 122Z','#434056',41,129,19,2.6);
                });
                shape('M36 96C11 95 3 123 18 145Q25 124 52 124Q49 105 36 96Z','#ffdf9e',32,117,25,3);
                line('M17 119Q18 110 26 106','#fff4d4',3.2);
                dot(33,107,3,2,ink,-.35);
                eye(62,104,10.4);
                shine(49,80,.85);
            });
        }

        function bird(color) {
            if(is('eagle','parrot','owl')) return flight();
            const gait=NAF.FarmBirds.stride(pose,step);
            if(is('peacock')) {
                // A displaying Indian peafowl. Stagger the eyespots in two
                // concentric rows, then place the crest in front of the train.
                joint(132,148,gait.swing*.018,()=>{
                    for(let row=0;row<2;row++){
                        const n=row?9:12;
                        const sweep=row?1.42:1.48;
                        for(let i=0;i<n;i++)at(132,149,row?.692:.84,(i*2/(n-1)-1)*sweep,()=>{
                            const train=row?'#0d877b':'#13a78c';
                            shape('M-5 7Q-40 -134 0 -152Q40 -134 5 7Z',train,0,-93,69,2.1);
                            line('M0 4L0 -112','#93dc79',1.8);
                            line('M0 -93L-11 -101M0 -81L12 -91','#45caa8',1.9);
                            oval(0,-121,14.8,19,'#f8bc43',0,1.5);
                            oval(0,-118,12,14.8,'#0ba2bb',0,1.4);
                            flat('M0 -109C-13 -103 -9 -129 0 -129C9 -129 13 -103 0 -109Z','#182f65');
                            dot(-3,-122,2.4,3.5,'#92dffa',.32);
                        });
                    }
                });
                for(const far of [true,false]){
                    const {reach,up,tilt}=gait.foot(far);
                    const hip=far?119:140;
                    const leg=far?'#9c7766':'#d4a17b';
                    const ankle=gait.walking?131-reach*23+(far?-2:2):hip+(far?-3:4);
                    const y=221-17*up, hock=hip+6-5*reach+5*up;
                    cord('M'+hip+' 170L'+hock+' '+(194-5*up)+'L'+ankle+' '+y,leg,5.5);
                    at(ankle,y,.88,tilt,()=>NAF.FarmBirds.toes(leg,shape,line));
                }
                const body=shape('M87 108Q105 117 126 123Q160 120 185 146Q187 181 152 193Q102 207 85 174Q77 157 87 136Z','#144599',126,151,54,3.3);
                clip(body,()=>{
                    flat('M78 97H112Q108 166 142 199H78Z','#166bbc');
                    line('M94 163Q99 168 104 163M99 174Q106 181 112 174','#6acaff',2.6);
                },3.3);
                joint(124,146,gait.swing*.038-(happy?.15:0),()=>{
                    const wing=shape('M119 154Q121 121 158 133Q180 141 185 177Q168 169 150 176Q117 173 119 154Z','#087d84',142,150,35,2.7);
                    clip(wing,()=>{
                        flat('M144 181Q170 165 163 132L192 150L190 191Z','#235172');
                        line('M168 173Q177 165 172 148M157 174Q169 164 166 151','#ffc068',2);
                        line('M127 150Q133 157 141 149Q150 154 156 146M133 159Q142 167 151 158','#70d9b1',2.9);
                    },2.7);
                });
                joint(99,118,(call?.13:0)-gait.swing*.035,()=>{
                    for(let i=0;i<5;i++)at(95,72,1,-.12+i*.27,()=>{
                        line('M0 0L0 -29','#ffefd3',3.5);line('M0 0L0 -29',ink,1.8);
                        oval(0,-31,5.3,7,'#23d8e0',0,2.1);
                        dot(0,-31,2.1,3.2,'#284089');
                    });
                    const head=flat('M85 139Q91 121 77 111C49 107 42 70 73 62Q99 54 113 77Q118 87 111 101Q106 116 116 136',
                        '#166bbc',3.2);
                    clip(head,()=>{
                        shine(80,68,.7,-.21);
                        flat('M54 87Q71 67 103 80L87 83Q69 82 58 95Z','#fffbe9');
                        flat('M59 93Q79 103 97 87Q89 104 75 103Z','#fffbe9');
                        flat('M56 91Q75 79 98 86Q80 96 61 96Z','#284875');
                    },3.2);
                    line('M91 117Q98 124 105 116M92 127Q100 134 108 126','#53c9eb',2.5);
                    if(call||happy)flat('M61 95L39 101L'+(call?45:42)+' '+(call?112:107)+'L61 104Z','#79253d',2);
                    joint(61,100,call?-.45:happy?-.22:0,()=>shape('M61 99L37 101Q47 109 61 104Z',ochre,47,104,14,2.5));
                    shape('M56 89Q43 88 32 104Q42 100 61 99Z','#f7be68',47,96,17,2.6);
                    dot(50,94,2.6,1.4,'#753b2d',-.23);
                    eye(76,87,9);
                });
                return;
            }
            if(is('flamingo')){
                // On one leg the raised ankle folds backwards close to the
                // tail, with the webbed toes hanging down beneath the belly.
                function leg(far){
                    const {reach,up,tilt}=gait.foot(far);
                    const shade=far?'#e76763':'#ff8b77';
                    const hip=gait.walking?(far?138:148):145;
                    const resting=!gait.walking&&far;
                    const ankle=gait.walking?143-reach*30+(far?-2:2):144;
                    const hock=resting?201:hip+1-reach*14+up*20;
                    const bend=resting?151:187-up*12;
                    const toe=resting?170:ankle;
                    const y=resting?172:224-up*27;
                    cord('M'+hip+' 135L'+hock+' '+bend+'L'+toe+' '+y,shade,5);
                    dot(hock,bend,4.3,5.4,'#c54257',.12);
                    dot(hock-1,bend-1,2.5,3.3,shade);
                    at(toe,y,1,resting?-1.21:tilt,()=>{
                        shape('M3 -3Q8 6 2 7L-22 7Q-29 5 -24 2L-20 0Q-21 -4 -14 -3L-4 -2',shade,-11,2,16,2.4);
                        line('M-4 1L-19 3','#bb3c53',1.6);
                    });
                }
                leg(true);leg(false);
                // Join the S-curve of the neck into the breast with a single
                // unbroken contour. The folded wing hides most black primaries.
                const body=shape('M85 34C140 17 108 84 86 108C71 126 89 139 99 125C126 86 171 88 197 116L219 143Q193 138 172 150Q130 164 100 148C60 161 48 126 69 100C96 68 111 42 83 55Z',
                    color,124,110,86,3.2);
                clip(body,()=>{
                    flat('M115 154Q157 139 172 112Q193 121 224 145L188 160Z','#4b304a');
                    line('M85 145Q66 142 71 123','#ffc6af',3.2);
                    line('M97 85Q106 69 107 59','#ffc6c3',3.4);
                },3.2);
                joint(115,122,gait.swing*.046-(happy?.14:0),()=>{
                    const wing=shape('M104 131Q121 85 170 101Q192 106 215 141Q195 135 175 137Q161 149 144 142Q124 152 104 131Z','#ffafb4',147,120,46,2.6);
                    clip(wing,()=>{
                        flat('M126 143Q168 127 172 103L208 115L231 146L153 155Z','#f84c68');
                        line('M147 141Q173 138 181 119M165 138Q181 132 187 124','#ff8c91',3);
                        line('M115 126Q124 133 135 124Q144 132 154 120Q164 124 170 116M119 133Q132 140 143 131','#ee6981',2.7);
                        line('M131 110Q144 103 159 107','#ffe7d8',3.5);
                    },2.6);
                });
                joint(97,50,(call?.14:0)+gait.swing*.055,()=>{
                    shape('M46 55C47 24 74 11 98 27Q116 39 106 59Q94 82 64 72Q49 69 46 55Z',color,76,44,38,3.1);
                    cheeks(86,58,8);
                    eye(68,46,9.5);
                    shine(68,30,.92);
                    // Both halves of the deep bill bend downward and end
                    // together in black. Only the lower mandible rotates.
                    const gape=call?.36:happy?.2:0;
                    if(gape)flat('M58 62Q43 54 27 87L'+(call?42:36)+' '+(call?93:91)+'Q46 77 59 69Z','#812843',2.2);
                    joint(57,65,-gape,()=>{
                        const jaw=shape('M57 61Q22 51 24 92Q32 95 42 79Q48 72 56 72Z','#fb9a88',43,76,21,2.5);
                        clip(jaw,()=>flat('M36 69L44 78L34 97L16 94L21 69Z','#35263b'),2.4);
                    });
                    const bill=shape('M56 52C27 42 13 60 23 92Q34 66 57 66Q62 61 56 52Z','#ffddba',40,63,23,2.7);
                    clip(bill,()=>flat('M19 57Q29 71 40 69L25 98L12 88Z','#392b40'),2.7);
                    dot(47,58,3.2,1.7,'#7a4242',.27);
                });
                return;
            }
        }

        // A full wing cycle, with the long front pair and shorter rear
        // pair folding around the thorax. Symmetry is across the spine.
        function garden(){
            const n=/^(wing|stride|swing)[0-7]$/.test(pose)?Number(pose.slice(-1)):
                pose==='stepLeft'?2:pose==='stepRight'?6:-1;
            const angle=n<0?0:(n+.25)*PI/4, wave=Math.sin(angle);
            if(is('bee','butterfly')){
                const bee=id==='bee', f=n<0?0:(1-Math.cos(angle))*.5;
                // Wrist depth shortens projected span, the roots stay fixed.
                pair(()=>{
                    at(128,129,1,Math.sin(angle)*.10,()=>{
                        c.scale(1-f*(bee?.43:.56),1-.085*f);
                        c.translate(-128,-129);
                        if(bee){
                            const back=shape('M112 128 C86 131 41 125 27 151 C8 188 82 186 112 142Z','#60c8e3',51,148,54,3);
                            clip(back,()=>line('M111 133 Q63 143 36 164 M62 151 L56 133 M74 148 L65 175','#2f7ca9',2.1),3);
                            const fore=shape('M115 135 C81 139 18 108 12 68 C7 29 45 31 69 57 Q95 83 115 135Z','#89dfef',42,63,69,3.4);
                            clip(fore,()=>{
                                line('M105 127 Q37 86 25 45 M67 97 L70 57 M48 76 L17 73 M66 98 L49 119','#3f92bd',2.25);
                                line('M48 75 Q47 56 60 54 M48 75 L38 86 L31 104','#539dc5',1.3);
                                shine(27,57,1.1);
                            },3.2);
                            return;
                        }
                        // Paired radial veins and pale marginal spots, following
                        // the broad hindwings and triangular monarch forewings.
                        const bottom=shape('M123 133 C100 101 55 96 30 135 C4 181 38 218 73 212 C108 210 112 177 123 133Z','#ff9b36',69,150,71,6);
                        clip(bottom,()=>{
                            line('M125 127 Q63 130 23 152 M123 131 Q53 150 22 178 M123 133 Q74 160 45 209 M121 137 L80 216 M102 149 L108 182',ink,3);
                            fill(bottom,null,17,ink);
                            for(let j=0;j<11;++j) {
                                const a=.53+j*.237;
                                dot(66-39*Math.sin(a),165-39*Math.cos(a),2.4,2.6,milk);
                            }
                        },4);
                        const front=shape('M119 130 C109 71 35 24 16 43 C3 61 25 112 42 131 Q65 149 119 141Z','#ff8136',52,86,62,5);
                        clip(front,()=>{
                            flat('M9 36 Q58 55 87 93 Q40 72 8 97Z','#542945');
                            line('M121 135 Q72 78 22 55 M109 126 L41 105 L23 85 M110 130 Q65 117 42 133 M80 99 L85 74 M58 112 L48 80 M76 114 L65 87 M86 124 L81 149',ink,3.2);
                            fill(front,null,15,ink);
                            for(const [x,y,r] of [[21,51,3],[24,61,2],[29,70,3],[41,71,4],[55,77,3],[24,84,2],[28,97,2],[33,109,2.6],[40,119,2],[48,129,2.6],[59,134,2]])dot(x,y,r,r,'#fff6d8');
                            line('M39 83 Q43 85 45 96 M61 113 L53 109','#ffdaa0',2.3);
                        },3.5);
                    });
                });
                // Three pairs of jointed legs originate on the thorax.
                pair(()=>{
                    for(let i=0;i<3;i++){
                        const y=125+13*i, x=(bee?79:98)-i*4+wave*2;
                        const tip=bee?146+i*28:130+i*19;
                        const d='M117 '+y+' Q'+(x+8)+' '+(y-14)+' '+x+' '+(y+1)+' L'+(x-7)+' '+tip+' l-5 2';
                        line(d,ink,bee?6:4);
                        if(bee&&i===2)oval(x-4,180,6,11,sun,.22,2);
                    }
                });
                if(bee){
                    const tail=shape('M103 138 C66 164 93 215 128 224 C164 211 184 163 153 138Z',sun,126,165,66,3.6);
                    clip(tail,()=>{
                        line('M77 159 Q125 186 176 159 M80 187 Q126 213 176 187 M100 211 Q127 232 160 210','#492838',14);
                        shine(102,173,.73);
                    });
                    oval(128,130,39,35,'#6b4545',0,3.1);
                    pair(()=>flat('M95 116 l-6 12 7 -2 -4 11 9 -5 2 8 13 -9Z','#ffbf43',1.9));
                }else{
                    oval(128,163,11,54,'#6e495c',0,3);
                    for(let i=0;i<4;++i)line('M120 '+(167+i*11)+' q8 5 16 0','#ffbf76',2);
                    oval(128,130,19,28,'#4e3559',0,3);
                }
                pair(()=>{
                    line(bee?'M116 73 Q113 47 91 38':'M122 78 Q118 44 90 39',ink,3.8);
                    oval(90,38,bee?6:4,bee?6:7,bee?chestnut:gold,-.8,2.6);
                });
                oval(128,93,bee?49:33,bee?43:32,bee?sun:'#ffc28a',0,3.7);
                face(128,89,bee?22:15,bee?11.5:8.5);
                shine(bee?103:113,bee?66:71,.84);
                return;
            }
            if(id==='frog'){
                // Push off from the haunches, trail the toes, then reach
                // forward before landing. Key both pairs to the hop arc.
                const extend=n<0?0:[0,.55,1,.86,.6,.34,.12,0][n];
                const reach=n<0?0:[.05,.12,.36,.58,.88,1,.7,.22][n];
                const lift=n<0?0:[0,8,29,35,34,30,11,0][n];
                c.save();c.translate(0,-lift);
                pair(()=>{
                    const fy=204+extend*19,x=57-extend*23;
                    const thigh=shape('M101 194 C90 122 53 128 39 155 Q24 190 67 202Z','#69bf48',58,160,48,3);
                    clip(thigh,()=>flecks(56,158,'#359753',.8),3);
                    cord('M51 173 Q'+(26-extend*11)+' '+(191+extend*9)+' '+x+' '+fy,'#68b945',14);
                    for(let i=0;i<5;i++){
                        const toe=x-21+i*7,ty=fy+5+(2-Math.abs(2-i))*2;
                        line('M'+x+' '+(fy-3)+' L'+toe+' '+ty,ink,6.4);
                        dot(toe,ty,3.8,3.3,'#feac52');
                    }
                });
                oval(128,159,60,52,'#94d94b',0,3.3);
                const belly=oval(128,call?167:173,call?51:42,call?47:38,'#ffef9b',0,1.6);
                clip(belly,()=>line('M98 186 Q127 203 158 186','#d3914b63',2),1.5);
                pair(()=>{
                    const x=87-reach*21,y=211+reach*6-extend*18;
                    cord('M81 154 Q'+(62-reach*11)+' 188 '+x+' '+y,'#83cf47',15);
                    for(let i=0;i<4;i++){
                        const tx=x-13+i*9,ty=y+7+Math.sin(i*PI/3)*3;
                        line('M'+x+' '+(y-5)+' L'+tx+' '+ty,ink,7);
                        line('M'+x+' '+(y-5)+' L'+tx+' '+ty,'#95d950',4);
                        oval(tx,ty,5.1,4.2,'#ffaf45',0,1.85);
                    }
                });
                const skull=shape('M46 107 C47 82 58 82 59 66 C63 33 109 36 113 68 Q128 64 143 68 C147 36 193 33 197 66 C198 82 209 82 210 107 C216 174 40 174 46 107Z','#8cd94b',114,86,90);
                clip(skull,()=>{
                    flat('M44 113 Q127 155 212 113 L212 173 H44Z','#d8f381');
                    pair(()=>{
                        oval(87,76,23,25,milk,0,2.5);cheeks(68,115,10);
                        flecks(61,100,'#428e42',.57);dot(119,102,2.2,2.7,ink);
                    });
                    eye(87,76,15);eye(169,76,15);
                    if(happy||call) smile(128,118,1.6);
                    else line('M79 113 Q128 143 177 113',ink,3.2);
                });
                c.restore();
                return;
            }
            if(id==='snake'){
                // A low side view of lateral undulation. Bends pass from neck
                // to tail. Footsteps advances one cycle per 88 stage units,
                // including the .945 portrait scale. Stride 3 meets idle.
                const phase=n<0?0:(n-3)*PI/4;
                const headLift=call?-5:happy?-2:-1.6*Math.sin(phase);
                const bend=x=>Math.sin((x-75)*.945*2*PI/88-phase);
                const center=x=>{
                    const reach=Math.max(0,Math.min(1,(x-60)/35));
                    const tail=Math.max(0,(x-189)/62);
                    return 146-(24-headLift)*(1-reach)**2+
                        6.5*bend(x)*(.42+.58*reach)*(1-.55*tail)+tail*2;
                };
                const radius=x=>14.8-2.8*Math.max(0,1-(x-58)/37)-
                    14*Math.pow(Math.max(0,(x-189)/62),1.38);
                const point=(x,h)=>[x,center(x)+radius(x)*h];
                // Use common edges for the back, flanks and belly scales so
                // that the stripe follows the same curve through each turn.
                const band=(top,bottom)=>{
                    const path=new Path2D();
                    path.moveTo(...point(58,top));
                    for(let x=60;x<251;x+=2)path.lineTo(...point(x,top));
                    path.lineTo(...point(251,0));
                    for(let x=250;x>=58;x-=2)path.lineTo(...point(x,bottom));
                    path.closePath();
                    return path;
                };
                const body=band(-1,1);
                fill(body,'#43b979');
                clip(body,()=>{
                    fill(band(-1,-.69),'#96db84');
                    fill(band(.02,1),'#238664');
                    fill(band(.39,1),'#ffe69c');
                    for(let x=74;x<238;x+=12){
                        const r=radius(x);
                        const slope=Math.atan((center(x+1)-center(x-1))/2);
                        dot(x,center(x)-r*.24,r*.24,r*.16,'#ffeb88',slope);
                        dot(x+5,center(x+5)-r*.51,r*.10,r*.09,'#166f57',slope);
                        if(x<216)line('M'+point(x,.5).join(' ')+' q-2 4 -1 9','#d8ac64',1.45);
                    }
                },3.1);
                at(50,111+headLift,1,.036*Math.sin(phase),()=>{
                    const head=shape('M-30 1 Q-29 -7 -18 -10 C-7 -15 -8 -26 12 -25 C33 -24 39 0 27 15 Q20 26 -2 23 Q-34 21 -30 1Z','#53c982',3,-8,36,3.3);
                    clip(head,()=>{
                        flat('M-34 4 Q-6 17 26 6 Q25 25 0 28 Q-30 25 -34 4Z','#ffeda1');
                        line('M-30 6 Q-17 14 0 10 Q9 9 13 5',ink,2.4);
                        dot(-20,-3,1.9,1.55,ink,-.28);
                        if(happy)eye(5,-7,8.8);
                        else{
                            oval(4,-7,10,11.2,'#ffd272',0,1.9);
                            dot(2,-7,6.6,8.4,ink);dot(-.4,-11,3.25,3.25,'#fff');
                            dot(5,-5,1.5,1.5,milk);
                        }
                        cheeks(20,2,6.2);shine(12,-19,.55,.18);
                    },3.3);
                    const reach=call?9:happy?4:n<0?6:5+2.4*Math.cos(phase);
                    const tip=call?15:10+2*Math.sin(phase);
                    const tongue='M-25 8 Q-30 13 '+(-30-reach)+' '+tip+' l-6 -3 m6 3 l-6 4';
                    line(tongue,ink,4.1);line(tongue,'#ff7684',2.1);
                });
            }
        }

        const profile = artist(id);
        if (profile) {
            profile.draw(c,id,pose);
            return canvas;
        }
        const fixed=is('sloth','snake') || onReef(id);
        at(128,call && !fixed?125:128,.945,happy && !fixed?-.043:0,()=>{
            c.translate(-128,-128);
            if(NAF.Reef?.has(id)) NAF.Reef.draw(id,pose,
                {c,at,pair,joint,light,fill,oval,dot,clip,cord,shine,eye,cheeks,flat,line,shape,
                    ink,dark,milk,sun,gold,call,happy,step,mix,face,smile,nose,flecks});
            else if(id==='sloth') at(128,128,.94,0,()=>{c.translate(-128,-128);sloth();});
            else if(is('duck','rooster','turkey')) NAF.FarmBirds.draw(id,pose,
                {c,at,joint,light,fill,oval,dot,clip,cord,shine,eye,cheeks,flat,line,shape,ink,dark,milk,sun,gold,call,happy,step});
            else if(birds[id]) bird(birds[id]);
            else if(is('bee','frog','butterfly','snake')) garden();
            else throw Error('No drawing module for '+id);
        });
        return canvas;
    }
    function artist(id) {
        return [NAF.Pasture,NAF.Woodland,NAF.Savanna].find(art=>art?.has(id));
    }
    // These animals stay on the seabed. Their expressions and local movement
    // continue between the opening and closing of the foreground kelp.
    const onReef=id=>id==='oyster'||id==='seasnail'||id==='starfish';
    // Route by the direction of the artwork, independently of the gait.
    // The frog uses the same stride atlas as the side-facing rabbit, while
    // the owl shares a wing cycle with the side-facing eagle and parrot.
    const returnsThroughDoor=a=>!a.art?.idle && ['frog','owl','bee','butterfly'].includes(a.id);
    // Open and close the same foreground fronds around a stationary visitor.
    // Both renderers reuse the poses for the current reveal only.
    const covers=12;
    function kelpFrames(source,store) {
        for(let i=0;i<covers;i++){
            const canvas=document.createElement('canvas');
            canvas.width=canvas.height=512;
            const c=canvas.getContext('2d');
            c.drawImage(source,0,0,512,512);
            NAF.Reef.cover(c,i/covers);
            store('kelp'+i,canvas);
        }
    }
    function kelpFrame(p){
        const i=Math.round(Math.min(1,Math.max(0,p))*covers);
        return i===covers?'idle':'kelp'+i;
    }
    const sideView=id=>Boolean(artist(id))||['duck','rooster','turkey','flamingo','peacock','frog','snake'].includes(id);
    // All environments use the same poses. Limit the 512px motion atlas
    // to the two most recently visited animals, including fins and wings.
    const flaps=id=>gait.fly.includes(id);
    const cycle=id=>sideView(id)?'stride':flaps(id)?'wing':NAF.Reef?.has(id)?'swim':id==='sloth'?'swing':null;
    function posesFor(id,drawn){
        const keys=['idle','call','happy'];
        if(drawn){
            const name=cycle(id);
            if(name)for(let i=0;i<8;i++)keys.push(name+i);
            else keys.push('stepLeft','stepRight');
        }
        return keys;
    }
    // Frame rate is shared by Canvas and WebGL. A swimming whale takes
    // longer to complete a stroke than a tiny reef fish.
    function waterFrame(id,time,gentle){
        const hz=({bigwhale:4,whale:5,turtle:5,dolphin:7,seal:6,otter:5,shark:6,
            penguin:10,fish:11,tropicalfish:10,jellyfish:5,oyster:4,starfish:4,seasnail:4})[id]||8;
        return 'swim'+(Math.floor(time*hz*(gentle?.56:1))%8);
    }
    const walks = new Map();
    function portrait(id,pose='idle',size=512){
        if(!has(id))throw Error('Missing storybook portrait for '+id);
        const seq=cycle(id);
        if((seq && pose.startsWith(seq) && /^[0-7]$/.test(pose.slice(seq.length))) || pose==='stepLeft' || pose==='stepRight'){
            if(!walks.has(id)){
                if(walks.size>=2)walks.delete(walks.keys().next().value);
                walks.set(id,new Map());
            }
            const frames=walks.get(id), key=pose+'|'+size;
            if(!frames.has(key))frames.set(key,paint(id,pose,size));
            return frames.get(key);
        }
        if(!['idle','call','happy'].includes(pose))pose='idle';
        const key=id+'|'+pose+'|'+size;
        if(!cache.has(key))cache.set(key,paint(id,pose,size));
        return cache.get(key);
    }
    // Normalized distance from the top of the portrait to its lowest ink.
    // Use idle as the shared floor for alternating steps and hops. Measure
    // just once per image, including the slight tilt of a happy or calling pose.
    function ground(id,pose='idle') {
        const art=portrait(id,pose);
        if (!baselines.has(art)) {
            const {width,height}=art;
            const pixels=art.getContext('2d').getImageData(0,0,width,height).data;
            let p=pixels.length-1;
            while(p>=0 && pixels[p]<32) p-=4;
            baselines.set(art,(Math.floor(p/(width*4))+1)/height);
        }
        return baselines.get(art);
    }
    const perch=pose=>paint('sloth',pose,512,true);
    return { portrait, motion, ground, sideView, flaps, cycle, posesFor, waterFrame, has, onReef, returnsThroughDoor, kelpFrames, kelpFrame, perch };
})();

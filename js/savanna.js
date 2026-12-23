/* Five left-facing, standing Animal Friends. Coordinates in a 256-unit
 * square, with the bottom of the sole outline at y=226. No font or image
 * dependencies. The two far legs are drawn before the body, the near legs
 * after, so a passing foot can cross behind its weight-bearing partner.
 *
 * Walk timing informed by Basu et al. doi:10.1242/jeb.159277 (giraffe),
 * Hutchinson et al. doi:10.1242/jeb.02443 (elephant), Hutchinson & Pringle
 * doi:10.7717/peerj.17675 (hippo), and Dagg doi:10.1111/j.1469-7998.1974.tb03144.x
 * (camel). These are eight-frame children's illustrations, with shortened
 * strides and deliberately visible toe clearance at game scale.
 */
window.NAF = window.NAF || {};
NAF.Savanna = (() => {
    'use strict';
    const ink = '#392344', cream = '#fff3d8', nose = '#583046';
    const tau = 2 * Math.PI;
    // Feet touch down in a repeating hind/fore sequence. Fore is the fraction
    // of a stride between the hind foot and the forefoot on the same side.
    // A hippo's steps are close to diagonal pairs even when travelling slowly.
    const species = {
        elephant: { front:100, rear:192, hip:136, width:17, travel:42, lift:12, fore:.215, contact:.675,
            coat:['#c5dfee','#8eb4d9','#6286b5','#685585'], shade:'#536a97', toe:'#ffe7ca' },
        rhino: { front:99, rear:193, hip:146, width:16, travel:40, lift:11, fore:.24, contact:.66,
            coat:['#d3e5df','#93b3ba','#69859a','#60577e'], shade:'#536582', toe:'#ead8bc' },
        hippo: { front:96, rear:193, hip:157, width:17, travel:34, lift:9, fore:.445, contact:.655,
            coat:['#e5c5e5','#b28bc0','#8966a2','#695080'], shade:'#77548c', toe:'#ebc3c2' },
        giraffe: { front:116, rear:188, hip:133, width:8, travel:43, lift:14, fore:.14, contact:.70,
            coat:['#ffe99b','#ffca56','#ed9434','#be6038'], shade:'#be713c', toe:'#643445' },
        camel: { front:100, rear:190, hip:137, width:10, travel:38, lift:13, fore:.12, contact:.66,
            coat:['#ffdf98','#edab5d','#d37b36','#99422d'], shade:'#ae5d35', toe:'#9e5137' }
    };
    function has(id) { return Object.hasOwn(species,id); }

    function draw(c,id,pose='idle') {
        if (!has(id)) return false;
        const model = species[id], colors = model.coat;
        const call = pose==='call', happy = pose==='happy';
        const index = pose==='stepLeft' ? 1 : pose==='stepRight' ? 5 :
            /^stride[0-7]$/.test(pose) ? Number(pose.slice(-1)) : -1;
        const walking=index>=0, phase=walking ? index/8 : 0;
        const sway=walking ? Math.sin(tau*phase) : 0;
        const nod=walking ? Math.sin(tau*phase*2) : 0;
        const bob=walking ? -1.7*Math.sin(tau*phase*2+.4) : 0;
        c.save();
        c.lineJoin='round';
        c.lineCap='round';
        // Leave room around the upturned trunk, tips of horns and swaying tail.
        c.translate(4.48,0);
        c.scale(.965,1);

        function fill(path,color,width=3,edge=ink) {
            if (color) { c.fillStyle=color; c.fill(path); }
            if (width) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(path); }
            return path;
        }
        function path(d,color,width=3,edge=ink) { return fill(new Path2D(d),color,width,edge); }
        function line(d,color=ink,width=2) { path(d,null,width,color); }
        function oval(x,y,rx,ry,color,angle=0,width=0,edge=ink) {
            const p=new Path2D();p.ellipse(x,y,rx,ry,angle,0,tau);return fill(p,color,width,edge);
        }
        function gradient(x1,y1,x2,y2,swatches=colors) {
            const g=c.createLinearGradient(x1,y1,x2,y2);
            swatches.forEach((color,i)=>g.addColorStop(i/(swatches.length-1),color));
            return g;
        }
        function coat(y1,y2) { return gradient(0,y1,0,y2); }
        function layer(shape,paint,width=3) {
            c.save();c.clip(shape);paint();c.restore();
            if(width)fill(shape,null,width);
        }
        function turn(x,y,r,drawPart) {
            c.save(); c.translate(x,y); c.rotate(r); c.translate(-x,-y); drawPart(); c.restore();
        }
        function glint(x,y,r=1) {
            oval(x,y,6*r,2*r,'#fffbe2a6',-.48);
            oval(x+8*r,y-3*r,1.6*r,1.5*r,'#fffbe2e0');
        }
        function eye(x,y,r,lashes=false) {
            c.save();c.translate(x,y);c.scale(r/7,r/7);
            oval(6,12,9,4.6,'#ff777d75',-.1);
            oval(4,11,2.4,1.1,'#fff8c691',-.18);
            if (happy) {
                line('M-7 1 Q0 -8 7 1',ink,3.1);
            } else {
                oval(0,1,8,9.5,'#56314b42');
                oval(0,0,7.7,8.9,cream);
                oval(-.7,-.3,6.4,8.1,'#754136',0,1.5);
                oval(-1,-1.8,5.8,6.9,'#2d1c39');
                oval(-3.1,-4.6,2.5,2.5,'#fff');
                oval(1.7,.2,1.3,1.23,'#fff6be');
                line('M-6 -5 Q0 -11 6 -5',ink,1.9);
            }
            if (lashes)line(happy?'M6 0 l4 -2':'M5 -5 q4 1 5 -3 M4 -7 q3 -1 3 -4',ink,1.7);
            line('M-4 -13 Q1 -16 5 -13',ink,1.9);
            c.restore();
        }
        function smile(x,y,scale=1) {
            c.save();c.translate(x,y);c.scale(scale,scale);
            if(call){
                const mouth=path('M0 0 Q13 3 22 -5 C28 5 6 14 0 0Z','#602139',2);
                layer(mouth,()=>oval(15,9,11,5,'#ff97a0',-.26),1.8);
            } else line(happy?'M0 0 Q13 8 23 -7':'M0 0 Q11 5 21 -4',ink,2.3);
            line(happy?'M21 -8 l4 2':'M20 -6 q3 1 3 4',ink,1.8);
            c.restore();
        }

        // One stance interval and one smooth recovery. Travel is linear while
        // planted, so all planted feet slide right by the same amount on the
        // moving animal. The skeleton flexes above the sole, never below it.
        function stride(front,far) {
            const lag=(front ? model.fore : 0)+(far ? .5 : 0);
            const u=(phase-lag+1)%1, duty=model.contact+(front && id==='elephant' ? .025 : 0);
            const q=Math.max(0,(u-duty)/(1-duty)), high=Math.sin(q*Math.PI);
            const track=q===0 ? u/duty : 1-q*q*(3-2*q);
            return {
                dx: walking ? (track-.5)*model.travel*duty/model.contact : 0,
                y: 224.5-(walking ? model.lift*high : 0),
                flex: walking ? high : 0
            };
        }

        function leg(front,far) {
            const {dx,y,flex}=stride(front,far);
            const slim=id==='giraffe'||id==='camel';
            const w=model.width*(far ? .91 : 1), direction=front ? -1 : 1;
            const offset=far ? direction*w*.65 : -direction*2;
            const x=(front ? model.front : model.rear)+offset;
            const standing=far ? (front ? -1.17 : .98)*w : -direction*5;
            const ax=x+dx+direction*2+(walking ? 0 : standing), top=model.hip+bob+(front ? 1 : -1);
            const h=y-top;
            const bend=front ? -flex*(slim?12:7) : (slim?10:6)+flex*5;
            const kx=x+(ax-x)*.5+bend, ky=top+h*.58;
            const shin=slim ? w*.55 : w*.81;
            const thigh=slim ? w*(front?1.41:1.93) : w*1.21;
            const pad=slim ? w*1.04 : w*1.03;
            const bodyTone = id==='elephant' ? coat(64+bob,190+bob) : id==='hippo' ? coat(72+bob,207+bob) :
                id==='rhino' ? coat(62+bob,190+bob) : id==='camel' ? coat(45+bob,183+bob) :
                gradient(127,63+bob,113,164+bob);
            const farColors=id==='giraffe' ? [colors[3],model.shade,colors[2]] : [ink,colors[3],model.shade];
            const col=far ? gradient(x,top,x,y,farColors) : bodyTone;
            const left=x-thigh,right=x+thigh;
            const inner=front ? left+dx*.27 : left-2+dx*.27;
            // The large shoulder and haunch transition into the coat above
            // the belly. Keep that overlap in front of the entire belly line.
            const joined=!far && id!=='giraffe';
            const crest=front ? (id==='camel'?21:25) : (id==='hippo'?33:28);
            const upper=joined ? `C${right+2} ${top-crest} ${left+3} ${top-crest-5} ${left} ${top} Z` : '';
            const step= id==='giraffe' ? `M${left} ${top} Q${inner} ${top+h*.31} ${kx-shin} ${ky-3}
                Q${kx-shin-2} ${ky+2} ${kx-shin+1} ${ky+6}
                L${ax-shin} ${y-13}
                Q${ax-pad-4} ${y-7} ${ax-pad-2} ${y-2}
                Q${ax-pad+1} ${y} ${ax-3} ${y}
                L${ax+pad-3} ${y}
                Q${ax+pad+1} ${y-1} ${ax+shin} ${y-12}
                L${kx+shin} ${ky+6}
                Q${kx+shin+2} ${ky+2} ${kx+shin} ${ky-5}
                Q${right+dx*.18} ${top+h*.27} ${right} ${top}` :
                `M${left} ${top}
                C${left-2} ${top+h*.22} ${kx-shin-(front?2:5)} ${ky-9} ${kx-shin} ${ky}
                C${kx-shin+2} ${ky+6} ${ax-shin+1} ${y-17} ${ax-shin} ${y-12}
                Q${ax-pad-4} ${y-6} ${ax-pad-2} ${y-2}
                Q${ax-pad+1} ${y} ${ax-3} ${y}
                L${ax+pad-3} ${y}
                Q${ax+pad+1} ${y-1} ${ax+shin} ${y-12}
                C${ax+shin-1} ${y-16} ${kx+shin+2} ${ky+6} ${kx+shin} ${ky-2}
                C${kx+shin-2} ${ky-11} ${right-1} ${top+h*.26} ${right} ${top}
                ${upper}`;
            const contour=path(step,col,0);
            layer(contour,()=>{
                if(!far){
                    const ankle=gradient(x,top,x,y,[colors[1]+'00',colors[2]+'ae',colors[2],model.shade]);
                    fill(contour,ankle,0);
                    if(joined){
                        const sideLight=c.createRadialGradient(x-w*.54,top+4,0,x-w*.54,top+4,1.5*w);
                        sideLight.addColorStop(0,'#fff1cc3b');
                        sideLight.addColorStop(1,'#fff4dd00');
                        const bounce=gradient(x,top-crest*.62,x,ky,['#37214400','#44234e37','#44234e1a']);
                        fill(contour,sideLight,0);
                        path(`M${right-2} ${top-8} Q${x+3} ${top+7} ${kx+shin*.63} ${ky}
                            L${right+10} ${y} V${top-8}Z`,bounce,0);
                        line(`M${kx-shin*.61} ${ky+2} Q${kx-shin*.43} ${ky+4} ${ax-shin*.6} ${y-11}`,'#fff3d230',slim?2:3.1);
                        if(id==='elephant'){
                            line(`M${kx-8} ${ky-6} q6 3 14 0 M${kx-7} ${ky-2} q4 2 9 0`,'#4d3d704f',1.3);
                        }
                    }else line(`M${kx-shin*.7} ${ky+1} L${ax-shin*.67} ${y-12}`,'#fff0cc44',slim?2:3.5);
                    if(id==='giraffe'){
                        oval(x,top+10,w*1.4,8,'#aa4a23',.13);
                        oval(x+1,top+26,w,5,'#bb6028',-.25);
                    }
                }
                if(slim) {
                    path(`M${ax-pad-6} ${y-8} Q${ax-2} ${y-12} ${ax+pad+3} ${y-6}
                        v14 h-32Z`,far?ink:model.toe,1.8);
                    if(!far)line(`M${ax-6} ${y-2} l2 -5`,cream,1.3);
                } else {
                    const toes=id==='hippo'||(id==='elephant'&&front)?4:3;
                    for(let j=0;j<toes;j++) {
                        const toeX=ax-pad-1+(j+.5)*pad*1.65/toes;
                        oval(toeX,y-1,pad*.83/toes,id==='rhino'?7:6,far?'#b08a94':model.toe,.16,1.5);
                    }
                    line(`M${kx-w*.62} ${ky+3} q${w*.37} 2 ${w*.64} 1`,'#452a5457',1.8);
                }
            },joined ? 0 : 3);
            if(joined){
                const outline=gradient(x,top-crest*.81,x,top+17,[ink+'00',ink+'3c',ink+'8b',ink]);
                fill(contour,null,3,outline);
            }
        }

        function tail(x,y,length,tuft) {
            turn(x,y,.10*sway+(happy?-.10:0),()=>{
                const d=`M${x} ${y} Q${x+16} ${y+7} ${x+14} ${y+length}`;
                line(d,ink,7);line(d,colors[1],3.7);
                c.save();c.translate(x+14,y+length);
                path('M-1 -4 Q8 -1 6 12 L1 10 L-2 17 Q-9 9 -1 -4Z',tuft,2.1);
                c.restore();
            });
        }

        function elephantBody() {
            tail(216,105,69,'#645076');
            const body=path('M74 103 C81 64 118 67 146 71 C211 61 238 102 217 153 Q207 176 182 178 Q143 201 100 173 Q85 153 74 103Z',coat(64,190));
            layer(body,()=>{
                path('M88 75 Q120 109 146 92 Q122 178 172 188 H49Z','#40315f31',0);
                line('M151 79 Q188 73 202 90','#fffae779',4);
                line('M134 119 Q144 126 144 140 M139 117 Q145 123 147 132','#51305a56',1.6);
            });
        }
        function elephantHead() {
            turn(103,100,.018*nod+(happy ? .07 :0),()=>{
                path('M81 76 Q41 33 72 28 Q104 30 122 56Z',coat(29,78));
                path('M118 81 C106 38 64 28 43 60 C28 79 41 95 36 113 C33 132 56 148 78 145 Q108 141 118 105',coat(39,148));
                glint(59,55,1.3);
                line('M44 77 Q52 72 58 75 M43 83 Q47 80 52 80 M77 100 Q82 100 85 97 M76 104 Q81 106 85 103','#4d518068',1.6);
                // The far tusk is behind the trunk, partially hidden in profile.
                path('M43 121 Q32 136 16 132 Q26 144 44 139 L53 128',gradient(38,122,26,146,['#cfac97','#fff3d1','#d9aa86']),2.3);
                // The flexible trunk grows out of the nose. During a call it
                // curls upward, leaving the tusk visible below the cheek.
                if(call) {
                    path('M40 92 Q24 133 23 74 Q13 64 10 78 C5 158 47 147 58 115',gradient(12,78,48,141));
                    oval(16,76,6.5,3.5,'#83628b',.03,1.8);
                    line('M25 116 l-8 4 M31 121 l-5 6','#63557f',1.8);
                } else {
                    const curl=happy ? -18 : sway*6;
                    path(`M38 94 C25 116 42 172 23 ${164+curl} Q18 ${153+curl} 10 ${160+curl}
                        C7 ${193+curl} 54 204 56 124`,gradient(17,105,54,184));
                    oval(16,161+curl,6.3,4,'#84678c',-.36,2);
                    line('M33 124 q6 3 12 1 M34 138 q6 4 13 2 M34 150 q5 4 10 4','#5547709e',1.8);
                    line('M37 129 q6 3 12 1 M38 143 q6 4 10 2','#ffebdc70',1.45);
                }
                path('M66 121 Q59 152 30 147 Q53 171 78 128',gradient(57,122,60,152,['#e2bfa9','#fffce5','#f7d89b']),2.7);
                line('M73 130 Q82 135 89 123',ink,2.4);
                eye(65,97,8);
                turn(110,89,(call?-.11:0)+sway*.055,()=>{
                    oval(128,103,34,52,'#43305c37',-.1);
                    path('M91 69 C109 33 170 31 167 73 Q179 90 155 102 C164 128 122 166 107 135 Q94 122 89 101',gradient(111,46,149,147));
                    path('M103 76 C120 47 157 49 154 75 Q162 84 142 97 Q151 113 122 131 Q106 116 103 91',
                        gradient(137,59,126,130,['#ffe0ca','#e8a8b7','#b879ac']),0);
                    line('M108 98 Q122 115 121 124 M115 90 Q129 87 139 76 M123 86 Q130 88 137 85 M115 105 Q123 107 129 115','#915a8791',1.85);
                    line('M111 64 Q130 48 148 55','#fffdd488',3);
                });
            });
        }

        function hippoBody(){
            tail(211,117,19,colors[3]);
            const form=path('M59 121 Q81 72 158 76 C202 75 235 108 224 153 Q208 202 143 202 C107 205 78 175 59 121Z',coat(72,207));
            layer(form,()=>{
                path('M71 148 Q153 215 228 152 L234 217 H75Z','#69436d40',0);
                line('M117 90 C142 82 177 83 194 95','#ffead974',4);
                line('M131 124 Q138 132 136 144 M137 123 Q142 131 141 138','#6b416d68',1.7);
                oval(204,117,4,2,'#f6dcdf70',.58);
            });
        }
        function hippoHead(){
            // A single three-quarter skull. Ear roots, brow ridges, eyes,
            // and both nostrils turn with it. The muzzle overlaps the cheeks.
            turn(112,124,nod*.018+(call ? .058 : happy ? .026 : 0),()=>{
                const ear=(x,y,angle,k)=>{
                    c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
                    path('M-7 6 C-24 -4 -18 -24 -5 -21 C6 -21 11 -8 4 5',coat(-24,8),2.7);
                    path('M-6 2 C-18 -8 -13 -18 -6 -16 Q2 -16 1 -3 Q-3 -7 -6 2Z','#ec909d',1.25,nose);
                    line('M-13 -15 Q-11 -19 -7 -18','#fff3deab',1.9);
                    c.restore();
                };
                ear(44,84,-.43-.07*sway,.93);
                const face=path('M120 109 C115 90 108 82 95 79 Q84 58 66 76 L54 77 C41 63 28 75 29 94 Q17 116 34 145 C49 175 94 186 113 158 Q134 141 120 109Z',
                    gradient(76,66,91,174,['#ebcce9','#bf92c6','#a26fab','#815688']),3);
                layer(face,()=>{
                    path('M28 121 Q50 164 94 152 Q114 150 124 134 Q104 182 59 178Z','#71355b42',0);
                    line('M52 83 Q58 80 64 82 M53 87 Q57 85 61 86','#82427066',1.5);
                    line('M34 81 Q36 76 42 77 M73 75 Q84 66 90 76','#fff4d597',2.5);
                });
                ear(110,94,.99+.10*sway,1.04);
                eye(40.5,93,6.9);
                eye(82,91.5,8.75);
                line('M99 103 Q104 104 106 110 M101 99 Q106 100 108 104','#75446f77',1.5);
                const muzzle=path('M94 126 C91 117 82 114 72 111 C67 102 55 102 49 107 Q43 108 37 109 C33 103 23 105 19 113 C6 120 5 150 18 165 C31 181 79 179 93 158 Q103 140 94 126Z',
                    gradient(56,103,54,178,['#ffe6cf','#f2b5ac','#da88a1','#a15f87']),2.8);
                layer(muzzle,()=>{
                    path('M9 148 Q40 178 99 143 C89 193 16 193 9 148Z','#79334c34',0);
                    line('M21 114 Q25 107 33 111 M52 110 Q60 104 69 112','#fff6da',2.4);
                    oval(27,119,5.3,4,nose,-.44);
                    oval(59,116.5,6.8,4.4,nose,.32);
                    line('M25 124 l4 -1 M56 122 l5 1','#ffead2b0',1.6);
                    for(const [x,y] of [[19,134],[25,130],[32,135],[54,131],[64,128],[69,135],[75,130]])oval(x,y,1.35,1.25,'#a35271');
                    for(const x of [65,71,76])line('M'+x+' '+(138-(x-65)*.4)+' l5 2','#ffe7cbb0',1.25);
                    if(call||happy){
                        const lips=path(call?'M17 145 Q47 154 88 139 C78 177 25 180 17 145Z':
                            'M18 144 Q41 161 88 138 Q48 185 18 144Z','#632743',2.5);
                        layer(lips,()=>{
                            oval(50,165,21,8,'#fa8c97',-.09);
                            if(call)path('M25 146 L32 148 L32 154 Q27 156 26 153Z M72 144 L80 141 L79 151 Q76 154 73 151Z',cream,1.3,nose);
                        },2.4);
                    }else line('M17 144 Q45 161 88 139',ink,2.7);
                    line('M83 138 Q89 135 91 142',ink,2.1);
                    line('M37 166 Q47 169 57 166','#ffe8d872',1.7);
                },2.8);
                line('M100 154 Q111 150 113 136','#57395f65',2);
            });
        }
        function rhinoBody(){
            tail(211,95,58,ink);
            const form=path('M62 119 C68 80 88 57 116 65 Q129 69 146 73 C179 84 209 59 222 116 C234 159 205 182 177 183 Q127 199 96 170 Q85 153 62 119Z',coat(62,190));
            layer(form,()=>{
                line('M92 97 Q123 113 105 149 M112 83 Q145 117 125 158 M121 88 Q146 115 136 140','#465471a5',2.2);
                line('M137 108 Q143 121 140 133 M184 96 Q198 92 209 111','#ffefd97a',2.8);
                path('M65 78 Q123 96 106 163 L53 170Z','#3d2c573f',0);
            });
        }
        function rhinoHead(){
            turn(92,101,nod*.04+(call ? .081 :happy ? .045 :-.02),()=>{
                path('M61 98 Q39 59 61 55 Q77 60 83 84Z',coat(57,95));
                path('M105 90 Q77 69 51 103 L22 134 Q6 144 15 165 C23 184 42 180 64 166 L91 155 Q113 149 114 122',coat(78,178));
                path('M62 149 C49 137 16 130 13 151 Q10 172 29 177 Q51 180 74 161',gradient(42,134,48,183,['#d9e6d9','#9daebe','#716984']),0);
                line('M13 150 Q10 176 29 178 Q44 181 66 165',ink,2.8);
                path('M48 114 Q52 99 45 84 Q64 93 66 105 Q62 114 48 114Z',gradient(47,84,65,110,[cream,'#cfb59b']));
                path('M18 135 Q27 113 15 68 C38 89 47 106 47 126 Q36 137 18 135Z',gradient(25,82,39,139,['#fffadc',cream,'#d4ae8a']));
                line('M24 90 Q32 111 29 124','#ffffffb3',2.6);
                line('M22 127 Q34 128 43 120 M24 122 Q31 123 36 120','#a8765f85',1.45);
                turn(97,88,.075*sway,()=>{
                    path('M88 85 C86 65 98 47 118 52 Q122 79 97 90',coat(48,99));
                    oval(104,69,6,13,'#c08f9d',.64,1.4);
                });
                eye(74,119,7.9);
                oval(28,150,5.6,3.2,nose,-.5);
                line('M21 147 Q26 141 31 144','#ffebcdba',2.5);
                smile(30,call?158:163,1.02);
                line('M86 148 Q97 143 98 137 M90 151 Q98 150 102 144','#494b6e7d',1.7);
            });
        }

        function giraffeBody() {
            tail(201,122,47,'#653928');
            path('M121 123 L105 46 L87 42 L84 74 L104 120Z','#9a441d',2);
            for(let j=0;j<9;j++) {
                const x=92+j*2.47,y=48+j*7;
                path(`M${x} ${y} l14 6 l-11 3Z`,'#9c441f',1.4,'#77371c');
            }
            const body=path('M62 58 Q77 63 87 110 C81 163 121 178 171 157 Q190 173 207 152 C229 106 170 112 129 99 Q115 96 99 46Z',gradient(127,63,113,164));
            layer(body,()=>{
                path('M61 54 Q91 87 96 113 Q101 141 129 152 Q171 158 184 140 L181 179 H77Z',cream,0);
                const spots=[
                    'M81 56 L96 58 L99 69 L89 74 L81 67Z',
                    'M89 79 L101 73 L105 84 L95 91 L88 88Z',
                    'M98 94 L108 87 L118 98 L113 107 L102 110 L94 101Z',
                    'M119 104 L131 100 L141 110 L135 121 L123 120 L116 111Z',
                    'M145 104 L158 104 L162 116 L152 125 L140 120 L143 112Z',
                    'M166 107 L183 109 L183 121 L173 127 L162 120Z',
                    'M188 112 L207 113 L211 126 L201 135 L186 125Z',
                    'M101 115 L111 113 L118 119 L115 132 L101 132 L96 122Z',
                    'M122 124 L137 127 L142 141 L131 148 L118 138Z',
                    'M140 125 L152 130 L161 125 L171 135 L161 149 L147 143Z',
                    'M177 131 L184 129 L198 140 L194 151 L182 154 L174 144Z'
                ];
                for(const spot of spots)path(spot,gradient(118,65,120,166,['#8d361a','#c16624','#a14621']),1.1,'#fff4b5');
                line('M105 139 Q106 117 114 113','#80401e96',1.7);
            });
        }
        function giraffeHead(){
            turn(91,65,.027*nod+(call ? .07 :happy ? .025 :0),()=>{
                // Two tufted ossicones and two separate ears.
                path('M56 48 Q34 48 29 24 Q54 18 69 39Z',coat(24,48),2.5);
                for(const [x,y] of [[61,18],[87,21]]) {
                    line(`M${x} ${y} l2 23`,ink,10);
                    line(`M${x} ${y} l2 23`,colors[1],5.3);
                    oval(x,y,6.5,6.8,'#a05829',0,2.4);
                }
                path('M61 32 Q36 37 32 51 L17 63 Q10 75 22 84 Q32 94 55 76 Q85 74 93 56 Q95 34 61 32Z',coat(29,87));
                path('M49 65 Q18 46 15 72 Q17 91 36 87 Q53 79 59 73',gradient(37,60,44,86,['#fff3c9','#ffc785','#e89264']),0);
                line('M24 58 Q5 66 20 83 Q29 94 55 76',ink,2.6);
                turn(89,43,.09*sway,()=>{
                    path('M85 39 Q97 15 126 29 Q118 55 92 50',coat(27,53),2.8);
                    oval(106,37,13,5,'#e07157',-.37,1.4,'#9e4e45');
                });
                path('M75 47 L84 48 L85 54 L79 59 L73 54Z M69 63 L74 60 L79 65 L73 69Z M40 42 L46 38 L49 44 L45 47Z','#ac5623',.8,'#fff1a3');
                line('M29 78 l-3 3 M35 78 l-1 4 M40 76 l2 3','#c1714e',1.1);
                eye(58,52,6.8,true);
                oval(26,69,4,2.7,nose,-.46);
                smile(28,call?74:78,.88);
            });
        }

        function camelBody() {
            tail(208,109,61,'#954025');
            // A Bactrian profile, with separate rounded humps and a low
            // curving throat. Keep the darker wool visible along both crests.
            const form=path('M38 72 Q56 123 64 147 Q70 174 103 171 Q134 187 174 169 C199 181 227 154 218 115 Q214 99 203 92 C199 63 183 39 166 59 Q156 68 150 87 Q137 39 117 52 C99 61 100 89 90 102 Q73 118 71 68Z',coat(45,183));
            layer(form,()=>{
                path('M92 83 Q112 54 119 70 Q129 59 144 73 L144 31 H98Z M152 75 Q171 57 180 74 Q190 66 207 84 L204 42 H161Z','#b76531',0);
                path('M40 66 Q74 151 104 153 Q166 183 214 133 L217 170 Q158 194 76 181 Q37 122 40 66Z','#ffdaa3',0);
                line('M126 122 l6 4 l6 -5 M176 92 l5 5 l7 -4 M107 97 l4 4 4 -4 M161 117 l4 4 6 -4 M151 140 l4 4 5 -3','#9945218c',2.1);
                path('M94 79 L108 69 L112 77 L121 67 L124 74 L137 67 L147 77 L137 50 L106 44Z M157 69 L171 75 L175 68 L184 75 L190 68 L203 80 L189 46 L162 48Z','#87402478',0);
                line('M105 86 Q108 79 112 78 M168 83 Q171 77 177 76 M133 99 Q137 104 144 104 M189 102 Q197 108 199 110','#ffe8b78c',3);
            });
            path('M43 76 L44 98 L51 93 L53 119 L59 109 L62 126 L68 113',coat(66,127),2.1);
        }
        function camelHead(){
            turn(66,76,.044*nod+(call ? .09 :happy ? .055 :0),()=>{
                oval(48,39,9,14,coat(24,58),-.57,2.7);
                path('M75 76 C91 39 53 25 36 46 Q31 52 19 56 Q2 70 16 83 Q32 96 49 81 L59 85',coat(33,88));
                path('M69 47 Q57 36 77 27 Q92 42 77 55',coat(28,58),2.8);
                oval(76,40,4,8,'#b9604a',-.34);
                path('M32 47 Q36 30 53 33 L49 26 Q70 29 68 45',gradient(52,25,52,48,['#aa572e','#df913c','#edb967']),2.6);
                path('M47 69 Q19 42 11 69 Q8 80 26 87 Q39 88 50 78',gradient(31,58,32,87,['#fff4ce','#ffcf95','#d98b61']),0);
                line('M18 57 Q3 69 15 82 Q30 97 49 81',ink,2.7);
                eye(51,56,7.5,true);
                oval(23,66,5,2.6,nose,-.42);
                line('M22 67 L20 77',nose,1.6);
                smile(17,call?75:77,.91);
            });
        }

        const bodies={elephant:elephantBody,hippo:hippoBody,rhino:rhinoBody,giraffe:giraffeBody,camel:camelBody};
        const heads={elephant:elephantHead,hippo:hippoHead,rhino:rhinoHead,giraffe:giraffeHead,camel:camelHead};
        leg(false,true);leg(true,true);
        c.save(); c.translate(0,bob); bodies[id](); c.restore();
        leg(false,false);leg(true,false);
        c.save(); c.translate(0,bob); heads[id](); c.restore();
        c.restore();
        return true;
    }
    return {has,draw};
})();

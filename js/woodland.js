/* Animal Friends • original side-view woodland and forest animals.
 * Coordinates are in the same 256-unit portrait square as the other friends.
 * A paw in contact with the ground always rests at y=226. */
window.NAF = window.NAF || {};
NAF.Woodland = (() => {
    'use strict';
    const ink='#392344', cream='#fff4d9', dark='#25182f';
    const species=new Set(['monkey','gorilla','mouse','squirrel','hedgehog','crocodile','lizard','rabbit','kangaroo']);
    const has=id=>species.has(id);
    function draw(c,id,pose='idle'){
        if(!has(id))return;
        const happy=pose==='happy', call=pose==='call';
        const frame=/^stride[0-7]$/.test(pose) ? Number(pose[6]) :
            pose==='stepLeft'?2:pose==='stepRight'?6:-1;
        const walking=frame>=0;
        const sway=walking?Math.sin(frame*Math.PI/4):0;
        const nod=walking?Math.sin(frame*Math.PI/2)*.028:call?.085:happy?-.063:0;
        c.save();
        c.lineJoin=c.lineCap='round';

        function shade(x,y,r,a,b,d){
            const g=c.createRadialGradient(x,y,0,x,y,r);
            g.addColorStop(0,a); g.addColorStop(.56,b); g.addColorStop(1,d);
            return g;
        }
        // Let the nearest limbs grow out of the torso. The side outlines
        // begin above the belly but never draw a ring around a joint.
        function rootTone(y,r,color,end=color,depth=5){
            const g=c.createLinearGradient(0,y-r,0,y+depth);
            g.addColorStop(0,color+'00');
            g.addColorStop(r/(r+depth),color);
            g.addColorStop(1,end);
            return g;
        }
        function limbEdge(far,y,r){
            return far?ink:rootTone(y,r*.66,ink);
        }
        function paint(p,color,w=0,edge=ink){
            if(color){c.fillStyle=color;c.fill(p);}
            if(w){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p);}
            return p;
        }
        const path=(d,color,w=3,edge=ink)=>paint(new Path2D(d),color,w,edge);
        const line=(d,color=ink,w=2.2)=>path(d,null,w,color);
        function oval(x,y,rx,ry,color,w=0,angle=0){
            const p=new Path2D();
            p.ellipse(x,y,rx,ry,angle,0,2*Math.PI);
            return paint(p,color,w);
        }
        function clip(p,fn){
            c.save();c.clip(p);fn();c.restore();
        }
        function turn(x,y,angle,fn){
            c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);
            fn();c.restore();
        }
        function eye(x,y,r){
            c.save();c.translate(x,y);c.scale(r/8,r/8);
            if(happy){
                line('M-7 2 Q0 -7 7 2',cream,5);
                line('M-7 2 Q0 -7 7 2',dark,3);
            }else{
                oval(0,1,9.2,10.4,cream);
                oval(-.8,0,7.6,9.2,shade(0,5,9,'#986143','#512743','#271529'),1.55);
                oval(-1.5,-1.8,5.6,6.4,dark);
                oval(-3.3,-4.8,2.65,2.7,'#fff');
                oval(2,1,1.25,1.2,'#fff4ce');
                line('M-6 -7 Q-1 -12 5 -7',dark,1.7);
            }
            c.restore();
        }
        function cheek(x,y,r=8){
            oval(x,y,r,r*.52,'#fc767a83',0,-.13);
            oval(x-2.5,y-1,2,1,'#fff9e4c2',0,-.23);
        }
        function mouth(x,y,size=1){
            c.save();c.translate(x,y);c.scale(size,size);
            if(call||happy){
                const opening=path(call?'M-6 0 C-8 -9 6 -10 7 -2 C10 10 -4 12 -6 0Z':
                    'M-10 -1 Q0 3 11 -4 C6 12 -6 11 -10 -1Z','#76253c',2.2);
                clip(opening,()=>oval(1,8,8,5,'#fe8f8e'));
            }else line('M-9 0 Q0 7 10 -4',ink,2.5);
            c.restore();
        }
        function nose(x,y,r,color=dark){
            oval(x,y,r,r*.8,color,2.1,.24);
            oval(x-r*.29,y-r*.39,r*.36,r*.19,'#fff3ecd9',0,-.23);
        }

        // Hind, fore, opposite hind, opposite fore. Each planted foot travels
        // rearward at constant speed. The toe then rolls up, swings forward,
        // and reaches down while two or three other paws bear the weight.
        function stride(far,hind,reach){
            const phase=(frame+8-(hind?0:2)-(far?4:0))%8;
            const dx=walking?[-1,-.5,0,.5,1,.78,0,-.78][phase]*reach:(far?-9:6);
            const up=walking?[0,0,0,0,0,.58,1,.58][phase]:0;
            const roll=up*(phase===5?-.48:phase===7?.35:-.12);
            return {dx,up,roll};
        }
        function leg(far,hind,x,y,restX,reach,lift,radius,coat,pad){
            const {dx,up,roll}=stride(far,hind,reach);
            const ape=id==='gorilla', primate=ape||id==='monkey';
            const paw=ape&&!hind?16:ape?11:primate?9:7;
            const ankle=ape&&!hind?17:ape?12:primate?8:6.6;
            const footX=restX+dx, footY=225-up*lift;
            const endY=footY-paw*.73;
            const jointX=x+(footX-x)*.51+(hind?-1:1)*(radius*.54+up*lift*.45);
            const jointY=y+(endY-y)*.52;
            const mid=radius*(hind?.93:.85);
            const limb=new Path2D();
            limb.moveTo(x-radius,y);
            limb.quadraticCurveTo(jointX-mid*1.48,jointY,footX-ankle,endY);
            limb.quadraticCurveTo(footX,endY+4,footX+ankle,endY);
            limb.quadraticCurveTo(jointX+mid*1.42,jointY,x+radius,y);
            limb.bezierCurveTo(x+radius,y-radius*1.55,x-radius,y-radius*1.36,x-radius,y);
            paint(limb,coat,3,limbEdge(far,y,radius));
            if(!far){
                clip(limb,()=>{
                    line('M'+(x-radius*.48)+' '+y+' q4 -4 8 -4','#fff6cd5c',2.4);
                    line('M'+(jointX-mid*.5)+' '+jointY+' l5 4 3 -4','#4125444a',1.9);
                });
            }
            // Knuckles for the silverback, delicate toes for the small animals.
            const knuckle=ape&&!hind;
            const span=knuckle?21:ape?24:primate?17:hind?15:12;
            c.save();c.translate(footX,footY);c.rotate(roll);
            const p=new Path2D();
            p.moveTo(-ankle,-paw);
            p.bezierCurveTo(-span*.93,-paw*.94,-span-4,0,-span*.65,0);
            p.lineTo(ankle*.63,0);
            p.quadraticCurveTo(ankle+3,0,ankle,-paw);
            p.quadraticCurveTo(ankle*.3,-paw*1.72,-ankle,-paw);
            paint(p,pad,2);
            for(let toe=0;toe<(primate?3:2);toe++){
                const tx=-span*.48+toe*(knuckle?7:ape?6:4.5);
                line('M'+tx+' -1.2 q-.5 '+(-paw*.21)+' 1.8 '+(-paw*.38),ink,1.5);
            }
            c.restore();
        }

        function mouse(){
            const coat=shade(97,107,104,'#eff2ff','#aeb5d8','#79749b');
            const soft=shade(59,123,69,'#fffaff','#c0c7e3','#8c8eb7');
            const feet=far=>{
                const color=far?'#716983':coat, paw=far?'#bb7888':'#ffacb2';
                leg(far,true,far?144:158,163,far?143:169,18,12,21,color,paw);
                leg(far,false,far?85:99,169,far?69:94,17,13,12,color,paw);
            };
            turn(184,162,sway*.079,()=>{
                // The tail tapers to a rounded point above the back.
                path('M174 161 C235 162 248 101 224 72 C213 59 197 62 195 74 C194 81 203 88 209 82 Q215 78 217 82 Q213 96 199 92 C179 87 183 58 202 53 C246 42 258 121 226 155 Q207 177 179 179Z',
                    shade(206,61,115,'#ffdbcb','#ffa2b0','#d2698c'),3);
                line('M219 61 Q237 71 237 99','#fff7ea9e',2.8);
            });
            feet(true);
            const body=path('M61 158 C55 107 105 87 156 103 C189 110 212 144 196 175 C180 207 128 211 89 193 Q61 185 61 158Z',coat);
            clip(body,()=>{
                path('M50 161 Q96 176 112 178 C156 190 165 173 199 175 Q150 232 66 204Z',cream,0);
                line('M140 112 q13 0 22 6 M170 121 l4 4','#f1eefc9c',3);
            });
            feet(false);
            turn(96,149,nod,()=>{
                oval(55,93,30,33,soft,3,-.4);
                oval(54,94,22,24,'#ee8ca7',1.6,-.4);
                const head=path('M19 158 C35 136 39 104 75 101 C106 94 130 122 119 151 Q122 167 113 164 Q100 193 60 185 Q27 181 19 158Z',soft);
                clip(head,()=>path('M12 163 Q46 147 58 162 C74 177 91 179 121 159 Q100 209 53 192Z',cream,0));
                oval(106,92,36,38,shade(94,70,67,'#eef4ff','#adb5dc','#7b739a'),3,.2);
                oval(107,93,27,29,shade(97,78,41,'#ffdfce','#ff9caf','#d26488'),2,.2);
                path('M89 102 Q94 85 111 87 Q99 89 99 111Z','#b849774d',0);
                line('M94 74 Q103 67 116 72','#fff6eead',2.5);
                eye(62,140,8.3);cheek(80,157,10);
                nose(21,159,7.2,'#dc5e7d');
                mouth(47,173,.72);
                line('M38 162 Q27 149 10 146 M37 167 Q20 165 11 171 M42 171 Q28 177 22 186',ink,1.7);
                line('M57 125 Q63 120 69 124','#675674',2.3);
            });
        }
        function squirrel(){
            const fur=shade(102,103,109,'#ffc473','#e8732e','#9b3527');
            const feet=far=>{
                const color=far?'#aa432c':fur, paw=far?'#7a342b':'#bb5026';
                leg(far,true,far?138:158,158,far?141:165,18,13,22,color,paw);
                leg(far,false,far?78:93,151,far?61:84,18,16,12,color,paw);
            };
            turn(164,159,sway*.051,()=>{
                const tail=path('M151 177 C192 139 149 127 141 96 Q127 84 135 75 Q120 55 145 38 L138 30 Q166 31 178 23 L175 17 Q204 21 217 43 L221 36 Q242 61 238 90 L244 85 C247 142 228 179 171 182Z',
                    shade(161,46,137,'#ffc571','#ed7026','#942b28'),3.5);
                clip(tail,()=>{
                    path('M118 24 Q195 -5 221 83 L210 73 C229 124 206 145 192 152 Q213 116 194 90 L192 100 Q183 79 159 77 Q145 73 137 103Z','#ffe79f',0);
                    path('M141 97 C132 32 180 18 205 59 Q174 38 161 63 Q165 54 181 57 C157 64 163 83 181 101 Q168 94 158 83Z','#fff4d4',0);
                    line('M218 67 Q244 113 204 154 M193 112 Q198 126 193 138','#ffd98891',3.7);
                    line('M162 103 Q191 130 175 155','#9c3925a4',3);
                });
            });
            feet(true);
            const torso=path('M68 128 Q93 96 124 126 C149 124 193 126 191 166 Q189 201 148 197 C96 198 82 181 68 161Z',fur);
            clip(torso,()=>{
                path('M69 124 Q106 135 107 160 Q110 172 150 178 L159 210 L53 196Z',cream,0);
                line('M124 135 q18 -5 31 -1','#ffe3a282',3.3);
            });
            feet(false);
            turn(92,134,nod,()=>{
                path('M43 91 Q29 65 37 43 L42 51 L47 33 Q60 46 70 83Z',fur);
                const head=path('M17 131 C20 114 36 108 40 93 Q58 65 95 80 Q117 88 113 118 L122 125 L113 128 L118 137 Q98 157 76 157 Q26 157 17 131Z',
                    shade(59,87,74,'#ffc06c','#f58635','#b43d2d'));
                clip(head,()=>{
                    path('M11 133 Q30 118 53 132 Q81 150 102 130 Q91 152 83 158 L88 168 L5 170Z',cream,0);
                    line('M44 115 Q48 100 64 100','#fff4d0',4);
                });
                path('M75 83 Q83 54 79 43 L86 48 L88 30 Q95 45 101 43 L106 32 Q119 78 96 92',fur,3);
                path('M83 80 Q90 64 91 54 Q104 61 95 83Z','#974431',0);
                line('M95 84 Q105 71 104 58','#ffa54f',2.3);
                eye(56,115,9);cheek(76,131,8);
                nose(19,130,6); mouth(42,143,.8);
                if(!call&&!happy)path('M32 144 L34 150 Q40 153 41 146Z','#ffffe9',1.3);
                line('M35 134 L12 124 M34 138 L11 144','#6e3c43',1.6);
            });
        }

        function hedgehog(){
            const legs=far=>{
                const fur=far?'#884331':'#d78648', paw=far?'#693837':'#a45933';
                leg(far,true,far?155:179,180,far?148:190,11,9,13,fur,paw);
                leg(far,false,far?89:105,180,far?77:99,11,9,12,fur,paw);
            };
            legs(true);
            const belly=path('M57 150 C58 110 111 103 166 132 Q219 142 213 179 Q201 209 144 205 Q90 210 66 187Z',
                shade(100,140,95,'#fffbea','#ffd595','#cc733d'));
            clip(belly,()=>line('M109 183 Q132 197 167 186','#fff0c0',5));
            legs(false);
            const back=path('M51 125 L43 103 L55 105 L50 85 L63 89 L62 71 L76 77 L79 55 L93 62 L99 44 L112 54 L124 35 L133 49 L149 34 L156 49 L173 38 L176 56 L197 48 L194 68 L216 66 L210 82 L231 83 L222 99 L241 105 L231 119 L245 129 L231 140 L243 154 L226 158 L232 175 L211 174 L213 190 L196 183 L191 195 L174 183 L166 193 L153 180 L143 190 L130 174 L117 184 L105 167 L93 170Z',
                shade(116,61,146,'#dc8444','#a54f2c','#622832'),3.4);
            clip(back,()=>{
                // Overlapping dark roots, golden bands and pale spine tips.
                for(let band=0;band<3;band++){
                    for(let n=0;n<6+band;n++){
                        const a=(n-(5+band)/2)*.297+.19;
                        const r=52+band*22;
                        const x=136+Math.sin(a)*r*1.15,y=159-Math.cos(a)*r;
                        turn(x,y,a+.3,()=>{
                            c.translate(x,y);
                            path('M-9 8 L0 -15 L9 8 L0 3Z','#6c2f30b0',0);
                            path('M-6 2 L0 -16 L4 -2 L0 -5Z',band===2?'#ffd889':'#f9b85f',0);
                            path('M-3 -8 L0 -17 L1 -10Z',cream,0);
                        });
                    }
                }
                line('M126 140 l8 -11 6 11 M155 160 l10 -14 5 11 M192 174 l12 -11 5 7','#f5a259',3.3);
            });
            turn(84,151,nod,()=>{
                const face=path('M19 166 C49 163 39 111 76 104 Q99 98 113 126 L107 142 L119 150 L110 156 L120 165 Q110 188 85 190 C48 198 25 185 19 166Z',
                    shade(61,126,78,'#fff4ce','#ffda9c','#c6723b'));
                clip(face,()=>path('M16 165 Q40 158 53 146 Q59 173 97 174 L112 168 Q86 208 20 185Z',cream,0));
                oval(101,115,14,17,'#fabc7b',2.8,.55);
                oval(103,116,8,10,'#af5345',1.6,.51);
                path('M80 121 Q91 115 105 131 Q101 138 94 139Z','#ffcf84',0);
                eye(64,148,8.8);
                line('M56 134 Q62 129 68 132','#814132',2.4);
                cheek(82,163,9);nose(20,164,8);
                mouth(47,178,.74);
                for(const [x,y] of [[71,165],[79,171],[88,165]])oval(x,y,1.55,1.45,'#a55236');
            });
        }

        function monkey(){
            const fur=shade(97,83,119,'#ffbe69','#bd6330','#7c3326');
            const legs=far=>{
                const color=far?'#7b3d2a':fur, hand=far?'#b06141':'#ffbb7b';
                leg(far,true,far?150:167,136,far?161:180,22,17,20,color,hand);
                leg(far,false,far?79:95,132,far?62:82,24,17,14,color,hand);
            };
            turn(171,123,sway*.055,()=>{
                const curl='M170 132 C217 129 246 84 220 50 C197 19 151 24 147 54 C141 86 187 85 183 61';
                line(curl,ink,21);
                line(curl,shade(169,36,113,'#d87637','#bc5a29','#71322d'),15);
                line('M208 106 C258 45 168 2 150 47','#ffbe6fa6',3);
                line('M147 54 C141 86 187 85 183 61','#ffd58c',14);
                line('M151 63 Q157 75 169 72',cream,3);
            });
            legs(true);
            const body=path('M66 107 Q97 91 118 103 Q132 109 158 100 C187 91 210 125 189 154 Q173 173 138 170 Q82 176 66 136Z',fur);
            clip(body,()=>{
                path('M64 117 C92 122 103 169 159 148 L176 176 L84 190Z','#ffdd9d',0);
                line('M128 116 Q147 112 161 110','#ffdd9488',3);
            });
            legs(false);
            turn(83,118,nod,()=>{
                oval(33,89,20,20,'#a54c28',3);
                oval(32,91,13,13,'#fba37d',1.75);
                path('M25 94 Q19 58 52 46 Q43 38 42 31 Q60 32 70 42 Q69 32 64 25 Q85 29 90 46 Q119 55 116 87 L124 102 L114 103 L119 115 Q94 147 60 141 Q30 142 25 113Z',
                    shade(56,52,77,'#f59d50','#bf632d','#803826'),3.2);
                oval(111,87,23,24,'#b96130',3);
                oval(112,87,16,17,shade(110,77,23,'#ffe2a2','#f6936e','#ad4835'),1.9);
                line('M105 89 Q115 76 121 87 Q123 94 114 92','#a34a3f',2.4);
                const mask=path('M28 99 C13 66 44 57 55 74 C79 46 107 71 94 99 C121 134 55 154 30 130 Q12 119 28 99Z',
                    shade(46,81,58,'#fff1b3','#ffd38d','#dc824b'),2.5);
                clip(mask,()=>oval(51,115,29,19,'#ffe9b6'));
                eye(39,88,7.6);eye(75,88,8.9);
                cheek(86,106,8.5); cheek(32,104,5);
                oval(47,104,2.3,3.3,ink,0,-.3);oval(55,104,2.3,3.3,ink,0,.3);
                mouth(54,119,1.33);
                line('M50 50 q7 -1 13 5 M70 48 l5 6','#fdaa56',2.6);
            });
        }
        function gorilla(){
            const arms=shade(101,124,112,'#858aa7','#50516d','#30304f');
            const limbs=far=>{
                const hand=far?'#57415c':'#937386';
                leg(far,true,far?169:191,137,far?170:205,18,13,27,far?'#35334c':rootTone(137,25,'#60617f','#30304e',62),hand);
                leg(far,false,far?75:110,122,far?60:95,24,16,28,far?'#413b55':rootTone(122,27,'#6d6f8c','#333351',82),hand);
            };
            limbs(true);
            const back=path('M54 113 C56 54 103 45 140 61 Q151 60 170 76 Q208 81 222 113 Q233 137 217 157 L211 151 L203 166 Q176 183 142 172 Q91 181 69 158Z',
                shade(126,63,113,'#dbe1f0','#9197af','#424361'),3.5);
            clip(back,()=>{
                path('M63 95 Q111 79 146 123 Q194 120 217 151 Q175 213 67 162Z',arms,0);
                path('M84 114 Q144 115 149 166 Q134 186 82 166Z','#b59a9d',0);
                line('M144 85 l11 3 -3 -7 12 6 M170 91 l10 3','#f2edde91',3);
            });
            limbs(false);
            turn(85,106,nod,()=>{
                path('M23 89 C20 56 47 26 72 29 Q111 27 116 71 L126 87 L119 89 L127 106 L118 105 L114 124 L105 121 Q84 156 42 134 Q19 124 23 89Z',
                    shade(56,44,86,'#9294ad','#565874','#35324f'),3.5);
                oval(107,85,14,15,'#575774',3);
                oval(107,86,8.2,9,'#b1878e',2);
                line('M103 87 q6 -7 8 1','#67455f',2);
                path('M27 69 Q39 58 54 67 Q78 49 95 70 Q104 79 92 98 Q104 121 80 134 Q43 146 21 124 Q13 107 24 96 Q13 80 27 69Z',
                    shade(52,84,53,'#b4a0ab','#8b748f','#664d6c'),2.8);
                line('M25 72 Q34 64 44 69 M59 68 Q76 59 85 71','#4b3754',4);
                eye(35,82,7.1);eye(73,81,8.3);
                const muzzle=path('M17 108 C16 91 37 90 50 91 Q86 95 85 114 Q83 134 54 134 Q13 136 17 108Z',
                    shade(38,103,47,'#cbb0b5','#ad8a9d','#7f5b78'),2.5);
                clip(muzzle,()=>oval(47,124,29,9,'#ebc6b842'));
                path('M26 96 Q23 84 47 85 Q71 83 69 98 L53 106 Q47 110 38 105Z','#523d57',2.2);
                oval(36,97,4.3,3.5,dark,0,.6);oval(57,97,4.3,3.5,dark,0,-.6);
                mouth(50,118,1.15);
                cheek(87,96,6);
                line('M44 51 Q52 43 64 44 M71 45 l5 1','#e1dfef80',3);
            });
        }

        // Reptiles have a low, sprawling stance. Elbows swing backward
        // and knees forward as each wrist or ankle rolls off the ground.
        function reptileLeg(far,hind,x,y,restX){
            const croc=id==='crocodile';
            const {dx,up,roll}=stride(far,hind,croc?11:15);
            const fx=restX+dx, fy=225-up*(croc?8:12);
            const bend=(hind?-1:1)*(croc?13:20);
            const kneeX=x+bend+dx*.3;
            const kneeY=y+(fy-y)*.53-up*2;
            const shoulder=croc?(hind?13:11):(hind?11:8);
            const wrist=croc?7:5;
            const skin=croc ? far?'#40734e':rootTone(y,12,'#8aba54','#477844',39) :
                far?'#127866':rootTone(y,10,'#49cd8b','#168273',54);
            const p=new Path2D();
            p.moveTo(x-shoulder,y);
            p.bezierCurveTo(x-shoulder,y+7,kneeX-shoulder,kneeY-6,kneeX-shoulder,kneeY);
            p.quadraticCurveTo(kneeX-shoulder,kneeY+6,fx-wrist,fy-6);
            p.lineTo(fx+wrist,fy-5);
            p.quadraticCurveTo(kneeX+shoulder,kneeY+6,kneeX+shoulder,kneeY);
            p.bezierCurveTo(kneeX+shoulder,kneeY-6,x+shoulder,y+7,x+shoulder,y);
            p.bezierCurveTo(x+shoulder,y-shoulder*1.5,x-shoulder,y-shoulder*1.5,x-shoulder,y);
            paint(p,skin,2.65,limbEdge(far,y,shoulder));
            if(!far){
                oval(x-2,y-3,3,2.2,'#ffffb59c');
                oval(x+2,y,1.6,1.5,'#ffffb59c');
                line('M'+(kneeX-3)+' '+(kneeY-1)+' q3 4 7 0','#235a5380',1.9);
            }
            c.save();c.translate(fx,fy);c.rotate(roll);
            // Paint feet in their own space. The torso gradient fades at
            // shoulder height and must not be sampled at a rotated toe.
            const foot=far?skin:croc?'#54833e':'#188477';
            if(croc){
                path('M-6 -10 Q-21 -8 -18 -2 Q-16 0 -12 0 L5 0 Q12 -1 7 -8 Q1 -12 -6 -10Z',foot,2);
                line('M-13 -1 Q-14 -4 -11 -5 M-7 -1 Q-8 -4 -5 -5 M-1 -1 L0 -5',ink,1.6);
            }else{
                // Wide rounded toe pads are the gecko's signature.
                const pad=far?'#448762':'#b4e957';
                for(const tx of [-14,-6,3,11]){
                    line('M0 -9 L'+tx+' -3',ink,6);
                    line('M0 -9 L'+tx+' -3',foot,3);
                    oval(tx,-3,3.5,3,pad,2);
                }
                oval(0,-8,5,3.2,foot);
            }
            c.restore();
        }

        function crocodile(){
            const hide=shade(126,128,87,'#bada65','#7fad4e','#3d7440');
            const feet=far=>{
                reptileLeg(far,true,far?153:188,176,far?160:199);
                reptileLeg(far,false,far?94:111,173,far?78:103);
            };
            turn(181,161,sway*.067,()=>{
                // A broad, tapering tail with short armored ridges.
                path('M218 156 L235 151 L227 143 L241 131 L232 125 L240 111 L227 110 L231 91 L220 93 L219 78 L205 83 L200 69 L192 76 L182 66 L177 75 Q236 102 218 156Z',
                    '#3b7f45',2.8);
                const tail=path('M153 142 C199 144 225 112 186 88 C172 80 151 75 147 67 C141 53 210 65 227 102 C244 143 220 179 182 188Z',
                    shade(180,83,104,'#b7dc70','#79ad4b','#397248'));
                clip(tail,()=>{
                    path('M154 69 Q223 95 211 126 Q206 148 176 154 L159 140 Q226 110 154 69Z','#ddea87',0);
                    line('M196 77 l-2 9 M217 92 l-9 6 M228 115 l-11 2 M226 135 l-11 -6 M218 151 l-10 -8','#37683d',4);
                });
            });
            feet(true);
            path('M88 133 L108 116 L116 123 L131 109 L140 121 L159 112 L163 125 L183 121 L185 134 L201 132 L199 156Z','#528943',2.8);
            const body=path('M74 165 C86 112 128 105 183 130 Q202 139 210 156 Q210 193 170 198 Q90 214 74 165Z',hide);
            clip(body,()=>{
                path('M73 159 C108 183 173 185 206 166 L193 202 L65 213Z','#fbe897',0);
                line('M102 175 L97 197 M119 179 L117 199 M137 181 L137 202 M155 180 L158 201 M174 178 L179 201','#b78e4d',2.2);
                for(let i=0;i<5;i++){
                    const x=113+i*17, y=133+Math.pow(i-1,2)*1.2;
                    path('M'+x+' '+y+' l7 -6 7 8 -8 4Z','#3c724a',0);
                    line('M'+x+' '+y+' l7 -6 7 8','#d5e98e',2.3);
                    oval(x+5,y+15,5,3.4,'#739445');
                    oval(x+13,y+20,2.5,2,'#dbef7f');
                }
            });
            feet(false);
            turn(98,152,nod*.63,()=>{
                oval(76,124,14,16,'#629140',2.7);
                const head=path('M13 151 Q14 131 29 133 Q35 133 38 139 L71 134 C76 108 86 99 99 105 C112 111 118 127 115 144 Q116 169 88 175 Q51 182 22 171 Q10 166 13 151Z',
                    shade(68,114,78,'#d8ed7e','#9cca53','#5f9139'),3.3);
                clip(head,()=>{
                    path('M8 152 C27 162 73 160 96 148 L116 171 Q49 203 10 168Z','#fff0ab',0);
                    line('M20 158 C41 164 73 163 94 150',ink,2.7);
                    if(call||happy){
                        const jaw=path('M18 154 Q54 155 95 149 Q84 169 43 170 Q22 170 18 154Z','#8a3944',2.5);
                        clip(jaw,()=>oval(58,170,31,8,'#f88682'));
                    }
                    line('M41 144 Q47 143 58 142','#edf491',2.8);
                });
                eye(91,125,9.6);
                cheek(99,142,8);
                oval(22,144,3,4,ink,0,.4);
                oval(34,144,2.3,3.1,ink,0,-.25);
                line('M84 111 Q92 106 100 113','#f2ef97',2.5);
                for(const [x,y] of [[68,144],[73,138],[61,149]])oval(x,y,2.5,1.8,'#598d44');
            });
        }

        function lizard(){
            const skin=shade(114,114,105,'#97eb81','#40c78a','#147e72');
            const legs=far=>{
                reptileLeg(far,true,far?144:166,163,far?151:184);
                reptileLeg(far,false,far?77:89,150,far?58:81);
            };
            // The narrow, banded tail sweeps from the hip to a fine tip.
            turn(165,155,sway*.069,()=>{
                const tail=path('M147 148 C177 148 207 157 217 126 C227 95 179 87 174 61 C171 38 201 22 221 39 Q228 48 219 47 C197 39 183 56 199 68 C226 89 248 97 238 138 Q222 191 159 177Z',
                    shade(217,83,95,'#78dc73','#35bc83','#1a8978'));
                clip(tail,()=>{
                    path('M153 147 Q214 164 218 111 Q240 165 153 172Z','#e8f190',0);
                    line('M186 42 l9 9 M176 68 l17 -5 M194 85 l8 -14 M214 102 l11 -13 M219 118 l22 -5 M216 135 l20 11 M203 147 l18 18 M185 153 l10 25',
                        '#187069',6.8);
                    line('M207 80 Q225 96 230 112','#edffb2a3',2.9);
                });
            });
            legs(true);
            const torso=path('M53 116 L88 85 Q98 122 152 128 Q181 131 193 155 Q192 179 161 184 C119 195 87 179 67 156 Q54 143 53 116Z',skin);
            clip(torso,()=>{
                path('M53 107 Q90 159 121 164 Q139 173 168 171 L154 201 Q42 181 53 107Z','#fff4a6',0);
                for(const [x,y,r] of [[84,117,6],[104,136,5],[122,135,3.5],[122,150,5.5],[140,145,5],[158,139,4],[174,146,2.8]]){
                    oval(x,y,r+2,r+1.6,'#168473',0,-.18);
                    oval(x,y,r,r*.92,'#ffde65');
                }
                line('M96 159 l4 3 M106 164 l4 3 M117 169 l4 2','#ca9855',2.3);
            });
            legs(false);
            turn(82,114,nod,()=>{
                const head=path('M14 100 Q19 84 40 75 Q62 47 89 72 C116 89 105 118 84 129 Q55 142 27 124 Q9 116 14 100Z',
                    shade(55,83,59,'#bcf581','#61d885','#1c9e75'),3.4);
                clip(head,()=>{
                    path('M12 108 C39 123 66 102 91 112 L86 144 L24 138Z','#fff9bd',0);
                    line('M25 90 Q32 84 39 83','#eff78a',3);
                });
                oval(62,90,19,20,'#27836b',2.5,-.11);
                oval(62,90,16.6,17.7,shade(57,80,25,'#fff5a4','#ffc846','#cf8135'));
                if(happy)eye(61,89,11);
                else{
                    oval(60,89,7.6,14,dark);
                    oval(56,82,4.2,4.2,'#fff');
                    oval(62,91,1.9,1.9,cream);
                }
                cheek(83,109,8);
                oval(25,99,2.6,2.1,ink);
                oval(92,91,4.1,5.3,'#147260',0,.2);
                for(const [x,y] of [[82,77],[87,82],[90,75]])oval(x,y,2.3,2.4,'#fff472');
                if(call){
                    const jaw=path('M20 107 Q33 114 57 110 Q36 136 20 107Z','#6c253b',2.1);
                    clip(jaw,()=>oval(36,121,10,5,'#ff8294'));
                }else line(happy?'M19 107 Q41 125 61 109':'M19 108 Q36 121 57 110',ink,2.5);
            });
        }

        // Angles and distances only. The stage moves the root through its
        // arc. The hind pair pushes off together and folds under the hips.
        const hop=(rest,...keys)=>walking?keys[frame]:rest;
        function hindPaw(far,roo){
            const heelX=(roo ? hop(176,181,192,205,207,186,163,151,167) :
                hop(185,183,196,209,212,196,180,161,174)) - (far?21:0);
            const heelY=roo ? hop(217,217,203,188,176,176,188,207,217) :
                hop(217,217,195,175,163,155,170,196,217);
            const angle=roo ? hop(0,0,-.2,-.42,-.51,-.34,-.12,.08,0) :
                hop(0,0,-.56,-1.42,-2.09,-1.44,-.77,-.19,0);
            const hipX=(roo?154:164)-(far?21:0),hipY=roo?146:153;
            const kneeX=hipX+hop(-15,-25,-10,6,14,-5,-24,-30,-22);
            const kneeY=hipY+hop(34,30,33,31,22,15,19,29,34);
            const fur=roo ? (far?'#a45334':rootTone(hipY,24,'#e68c44','#983e2a',65)) :
                (far?'#9e93bd':rootTone(hipY,24,'#ece2f9','#b8a6d1',58));
            // The calf runs back from the knee to the high ankle.
            const calf='M'+kneeX+' '+kneeY+' L'+heelX+' '+(heelY-2);
            line(calf,ink,21);
            line(calf,fur,15);
            const thigh=new Path2D();
            thigh.moveTo(hipX+27,hipY-10);
            thigh.bezierCurveTo(hipX+38,hipY+7,kneeX+20,kneeY+12,kneeX,kneeY+12);
            thigh.bezierCurveTo(kneeX-38,kneeY+9,hipX-38,hipY-19,hipX-10,hipY-27);
            thigh.quadraticCurveTo(hipX+16,hipY-35,hipX+27,hipY-10);
            paint(thigh,fur,3,limbEdge(far,hipY,29));
            if(!far){
                clip(thigh,()=>{
                    line('M'+(hipX-16)+' '+(hipY-11)+' q8 -12 19 -10','#ffefc989',3.7);
                    line('M'+(kneeX-12)+' '+kneeY+' l5 1 3 -4','#61253b42',2);
                });
            }
            c.save();c.translate(heelX,heelY);c.rotate(angle);
            const length=roo?69:40;
            const p=new Path2D();
            p.moveTo(6,-6);
            p.quadraticCurveTo(-1,-10,-length+12,-9);
            p.bezierCurveTo(-length-4,-10,-length-5,8,-length+5,8);
            p.lineTo(3,8);
            p.quadraticCurveTo(12,7,6,-6);
            paint(p,far?fur:roo?'#ad552f':'#c7b6df',2);
            clip(p,()=>{
                if(roo)oval(-length+2,4,15,16,far?'#5b3340':'#773c33');
                else oval(-length+7,7,22,5,far?'#bb81a0':'#f8b1be');
                line('M'+(-length+6)+' 7 l1 -6 m5 6 l1 -5',ink,1.6);
            });
            c.restore();
        }

        function rabbit(){
            const coat=shade(109,118,82,'#fffefa','#eee4fa','#b9a5c9');
            const paw=far=>{
                const x=(far?85:101),y=160;
                const fx=hop(94,100,103,84,61,69,57,69,85)-(far?21:0);
                const fy=hop(218,218,201,187,180,178,189,207,218);
                const elbow=hop(12,18,19,17,7,20,11,3,7);
                const d='M'+x+' '+y+' Q'+(x+elbow)+' '+(fy-9)+' '+fx+' '+(fy-3);
                const color=far?'#a99ac6':coat;
                line(d,ink,19);line(d,color,13);
                c.save();c.translate(fx,fy);
                c.rotate(hop(0,0,.18,.33,.23,.17,.09,-.07,0));
                path('M5 -7 Q-13 -13 -17 -4 Q-21 7 -11 7 L3 7 Q12 6 5 -7Z',color,2);
                line('M-12 6 l1 -4 M-7 6 l1 -3',ink,1.5);
                c.restore();
            };
            hindPaw(true,false);
            paw(true);
            turn(196,146,hop(0,.11,-.04,-.23,-.15,.11,.24,.2,.15),()=>{
                path('M192 131 Q192 113 208 116 Q223 101 232 121 Q244 121 240 137 Q245 151 230 152 Q221 165 210 155 Q197 158 196 144Z',
                    shade(220,126,31,'#ffffff','#fff6e8','#d5c8e1'));
                line('M211 121 q5 -5 11 -1','#fff',3);
            });
            const torso=path('M64 140 C94 96 126 117 150 112 C195 100 226 155 189 183 Q155 209 102 189 Q71 180 64 140Z',coat);
            clip(torso,()=>path('M66 147 C101 137 90 174 172 181 Q153 211 96 197Z',cream,0));
            hindPaw(false,false);
            paw(false);
            turn(86,129,nod*.51,()=>{
                const sweep=hop(0,.07,.29,.53,.74,.62,.38,.14,.06);
                turn(73,100,sweep*.83,()=>{
                    path('M54 99 C30 58 35 18 50 16 C70 11 82 70 76 104Z',coat);
                    path('M61 92 Q32 31 52 27 Q66 30 68 89Z','#e494af',0);
                });
                turn(83,102,sweep,()=>{
                    path('M68 96 C71 54 90 7 111 14 C133 20 109 80 89 106Z',coat);
                    path('M78 89 Q88 34 106 25 Q120 34 88 91Z',shade(97,38,44,'#ffcbc7','#f59fb5','#d879a3'),0);
                    line('M108 21 q7 2 4 12','#fff',2.7);
                });
                const head=path('M20 134 C23 115 35 94 59 87 Q84 79 105 99 Q118 111 115 131 L122 139 L115 140 L118 148 Q102 176 51 164 Q18 160 20 134Z',
                    shade(61,106,65,'#fffcf6','#eee5fc','#c8b4e0'));
                clip(head,()=>path('M15 138 C31 112 50 151 70 148 Q92 151 115 142 Q99 175 45 169Z',cream,0));
                eye(63,120,9.8);cheek(86,138,11);
                line('M55 104 Q62 99 70 103','#91708e',2.2);
                path('M17 133 Q24 129 30 135 Q28 142 22 141 Q17 140 17 133Z','#ee8398',2);
                line('M23 141 Q24 147 32 148',ink,1.9);
                mouth(41,149,.82);
                line('M38 135 L12 127 M37 139 L10 143 M41 142 L16 155','#775365',1.65);
            });
        }

        function kangaroo(){
            const fur=shade(94,95,95,'#ffce80','#e89549','#ab4d30');
            // The tail counterbalances the paired hind legs, never bearing
            // weight in mid-air. The short forearms fold close to the chest.
            turn(157,147,hop(0,.12,-.01,-.24,-.44,-.48,-.34,-.09,.07),()=>{
                const tail=path('M143 128 Q166 122 182 145 Q204 176 233 181 Q242 184 230 189 C210 200 153 177 136 157Z',
                    shade(170,131,67,'#fcb865','#d78242','#92402e'));
                clip(tail,()=>{
                    path('M143 154 Q202 191 245 185 L224 203 L143 191Z','#ffdc98',0);
                    line('M186 159 Q203 178 224 180','#ffca76',2.6);
                });
            });
            const arm=far=>{
                const x=far?81:94,y=110;
                const wrist=hop(63,66,67,61,54,59,61,56,62)-(far?18:0);
                const end=hop(148,146,142,131,126,133,143,153,150);
                const d='M'+x+' '+y+' Q'+(x+2)+' '+(end-9)+' '+wrist+' '+(end-7);
                line(d,limbEdge(far,y,9),17);line(d,far?'#ab5634':fur,11.5);
                c.save(); c.translate(wrist,end); c.rotate(hop(-.2,-.3,-.2,.21,.35,.15,-.1,-.2,-.28));
                path('M4 -10 Q-7 -15 -11 -5 Q-17 5 -11 7 Q-3 12 4 1 Q6 -6 4 -10Z',
                    far?'#78352e':'#8a4434',2.3);
                line('M-9 6 l3 -5 M-5 6 l3 -4',ink,1.5);
                c.restore();
            };
            hindPaw(true,true);
            arm(true);
            const torso=path('M63 82 L85 64 C99 99 144 89 174 121 Q195 146 166 171 C136 197 88 167 77 133 Q70 118 63 82Z',fur);
            clip(torso,()=>{
                path('M55 74 Q77 80 94 108 Q102 141 154 171 L128 192 Q49 163 55 74Z','#ffe29d',0);
                path('M87 141 Q98 151 126 145 Q123 171 134 178 L103 177Z','#f5b76d',0);
                line('M88 141 Q94 151 119 148','#93402d',2.5);
                line('M118 112 q17 2 26 9','#ffd899a8',3.5);
            });
            hindPaw(false,true);
            arm(false);
            turn(80,84,nod*.81,()=>{
                const sweep=hop(0,.1,.26,.34,.42,.31,.26,.03,.1);
                turn(72,69,sweep,()=>{
                    path('M58 60 Q38 35 50 17 Q67 16 74 59Z',fur);
                    path('M60 53 Q47 30 54 26 Q64 32 65 51Z','#9b4438',0);
                    path('M69 58 C65 30 88 5 99 14 Q107 34 84 66Z',fur);
                    path('M76 54 Q77 24 94 21 Q98 32 82 53Z','#a54d37',0);
                    line('M81 46 Q82 33 90 29','#ff9981',3);
                });
                const head=path('M22 85 Q42 80 48 64 C59 47 92 49 98 75 L103 82 L96 83 L99 90 Q85 109 63 104 Q17 113 22 85Z',
                    shade(58,61,55,'#ffda87','#ed994c','#b35430'));
                clip(head,()=>{
                    path('M18 86 Q44 77 59 90 Q74 100 99 90 Q71 128 22 107Z','#ffeab6',0);
                    line('M54 70 Q63 60 74 67','#fff0b2',3.7);
                });
                eye(65,77,7.7);cheek(81,91,7);
                nose(24,87,7.8);
                mouth(46,95,.81);
                oval(41,86,1.4,1.5,'#a75d42');
                oval(47,86,1.3,1.2,'#a75d42');
            });
        }

        if(id==='rabbit')rabbit();
        else if(id==='kangaroo')kangaroo();
        else if(id==='crocodile')crocodile();
        else if(id==='lizard')lizard();
        else if(id==='mouse')mouse();
        else if(id==='squirrel')squirrel();
        else if(id==='hedgehog')hedgehog();
        else if(id==='monkey')monkey();
        else gorilla();
        c.restore();
    }
    return {has,draw};
})();

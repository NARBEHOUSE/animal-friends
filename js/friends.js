/* Animal Friends | original storybook portraits, drawn on demand in a 256-unit square.
 * All line work, markings and expressions belong to the local game. Keep one
 * silhouette per animal at every size so a choice and the reveal always match. */
window.NAF = window.NAF || {};
NAF.Friends = (() => {
    'use strict';
    const ink = '#392344', dark = '#281a36', milk = '#fff4d9', blush = '#fc8291',
        rose = '#ff9eaf', sun = '#ffc442', gold = '#f79d30', chestnut = '#b86335',
        ochre = '#e69c55', aqua = '#44d7c9', blue = '#54b4e8', sky = '#94ddf6',
        slate = '#687492', shell = '#ff634c', lilac = '#b392dd', leaf = '#92d844';
    const fur = {
        cow:milk, pig:'#ff9ba1', goat:'#fff0c4', sheep:'#ffedd5', horse:'#c87442',
        dog:'#efa954', cat:'#ffac46', bull:'#874735', llama:'#ffe9c9', rabbit:'#e8d7f4',
        mouse:'#a9b2d0', hedgehog:'#fac78e', squirrel:'#dc7032', otter:'#ac6339',
        lion:'#ffba3f', elephant:'#88acce', giraffe:'#ffca56', zebra:'#f3f4fd',
        hippo:'#ad8dc8', rhino:'#8ca2ad', monkey:'#b56636', gorilla:'#595975',
        tiger:'#ff9029', leopard:'#ffbd47', camel:'#dda25d', kangaroo:'#d9874b', sloth:'#b58967'
    };
    const birds = {duck:'#ffd840', rooster:'#fc7840', owl:'#ac6653', turkey:'#ad5931',
        penguin:'#254467', flamingo:'#ff7796', peacock:'#218fcf', parrot:'#fe4d43', eagle:'#80432d'};
    const others = ('bee frog butterfly fish tropicalfish blowfish shark octopus squid crab lobster '+
        'shrimp dolphin whale bigwhale seal turtle jellyfish starfish oyster seasnail crocodile snake lizard').split(' ');
    const ids = new Set([...Object.keys(fur),...Object.keys(birds),...others]);
    const cache = new Map();
    const baselines = new WeakMap();
    // The stage moves the animal through its habitat. These two drawing
    // phases articulate the limbs around fixed shoulders, hips and fins.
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

    function paint(id, pose, size) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const c = canvas.getContext('2d'), happy = pose==='happy', call = pose==='call';
        const step = pose==='stepLeft' ? 1 : pose==='stepRight' ? -1 : 0;
        const is = (...names)=>names.includes(id);
        c.scale(size/256,size/256);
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

        // A seated pup, a standing hoofed animal and a long-necked calf
        // share a face rig, while tails, coat, legs and ears establish each species.
        function mammal(color) {
            const hoof = is('cow','pig','goat','sheep','horse','bull','llama','giraffe','zebra','camel');
            const tall = is('giraffe','camel','llama');
            const hefty = is('hippo','elephant','rhino','gorilla');
            const feline = is('tiger','leopard','cat','lion');
            const soft = is('sheep','llama','goat');
            const belly = is('gorilla','bull')?'#c6a19a':milk;
            const tuftColor = is('horse','giraffe','lion','camel')?'#86422b':color;
            if (is('otter')) {
                // The otter glides on its back, paddling with staggered
                // forepaws. A broad, tapering tail steers in the opposite arc.
                const tail = step>0 ?
                    'M160 145 C188 134 221 113 226 75 Q231 52 240 72 C258 131 209 159 166 165Z' :
                    step<0 ? 'M162 147 C207 135 219 92 237 108 Q249 121 224 147 Q192 175 162 168Z' :
                    'M162 144 C198 128 224 115 233 87 Q240 69 246 97 C249 139 204 164 163 164Z';
                shape(tail,color,207,126,50);
                joint(157,143,step*.32,()=>{
                    oval(174,117,14,33,color,.42);
                    oval(182,101,12,15,color,.45,2.6);
                    dot(180,105,7.8,6.3,'#f8a090',.45);
                    for(let i=-1;i<2;i++)dot(185+i*5,95+i*2,2,2.7,'#ffcdad',.45);
                });
                joint(70,145,step*.46,()=>{
                    oval(57,164,17,36,color,.63);
                    line('M32 182 l7 -5 M37 191 l8 -7',ink,2);
                });
                const back=shape('M42 118 Q72 67 131 124 Q166 117 191 138 C212 178 123 207 74 183 Q42 165 42 118Z',color,115,135,73);
                clip(back,()=>shape('M52 112 Q97 103 135 133 Q160 140 177 140 C142 184 47 174 52 112Z',milk,105,140,68,0));
                joint(170,158,-step*.33,()=>{
                    oval(196,165,34,15,color,.36);
                    line('M215 165 l12 7 M211 173 l8 6',ink,2);
                });
                joint(107,145,-step*.57,()=>{
                    oval(122,163,17,37,color,-.63);
                    line('M133 179 l6 9 M140 174 l7 7',ink,2);
                });
                at(74,call?96:99,.72,happy?-.17:-.085,head);
                return;
            }
            if(is('squirrel')) {
                shape('M163 215 C260 217 261 74 217 63 C188 55 162 76 173 97 Q179 112 194 108 C209 144 145 149 163 215Z',color,202,140,62);
                flat('M177 211 C245 177 250 92 211 79 C193 74 178 84 186 99 C211 79 229 122 207 161 Q193 185 177 211','#ffe4b6');
            } else if(is('hedgehog')) {
                const spines = [];
                for(let i=0;i<40;i++){
                    const a=i*PI/20, r=i%2?94:119;
                    spines.push((128+Math.cos(a)*r)+','+(121+Math.sin(a)*r*.95));
                }
                shape('M'+spines.join('L')+'Z','#89402a',128,128,122);
                for(let a=0;a<6.25;a+=PI/10) dot(128+Math.cos(a)*98,121+Math.sin(a)*94,9,3,'#ffae68',a);
            } else if(is('mouse','pig')) {
                cord(is('pig')?'M161 189 C217 209 235 134 204 160 C182 181 236 179 230 144':
                    'M169 203 C240 228 246 149 216 147 Q201 145 204 157',rose,7);
            } else if(is('monkey','cat','leopard','tiger','dog','lion')) {
                cord('M168 192 Q230 212 225 143 Q220 104 205 142',color,15);
                if(is('lion'))oval(215,132,13,19,chestnut,.4);
                if(is('tiger','cat','leopard'))line('M216 173 l14 4 M218 158 l14 1',ink,5);
            } else if(is('kangaroo')){
                shape('M150 209 Q194 234 242 195 Q209 197 175 163Z',color,195,196,44);
            } else if(is('camel')){
                joint(200,185,step>0?-.32:step<0?.08:0,()=>{
                    oval(203,208,12,23,color); oval(204,step>0?216:228,14,8,'#743429');
                });
                shape('M129 192 Q118 102 167 126 C173 87 199 91 204 125 Q221 111 230 141 Q246 205 177 202Z',color,192,156,48);
                line('M170 178 Q189 189 214 174','#f3c378',5);
            } else if(hoof && !soft) {
                cord('M162 174 Q214 152 209 188',color,6);
                oval(211,188,8,12,tuftColor,-.15);
            }
            if(is('sloth')) {
                cord('M24 205 Q112 239 234 202','#aa6333',19);
                line('M37 201 Q71 212 111 214','#ffc268',3);
                pair(()=>{
                    oval(40,187,11,22,leaf,-.85);
                    line('M51 202 L33 182','#51883c',2);
                });
            }
            const body = oval(128,178,hefty?78:60,53,color);
            clip(body,()=>{
                if(is('cow')) {
                    dot(73,186,24,31,ink);dot(166,184,22,20,ink);
                }
                if(is('tiger','zebra'))pair(()=>{
                    flat('M53 168 Q73 181 96 181 Q81 171 57 158 M54 185 Q76 199 99 194 L56 177Z',ink);
                });
                dot(126,193,40,38,belly);
                dot(127,155,89,31,'#6433553d');
            });
            if(tall) {
                shape('M91 184 Q108 141 98 104 L151 108 Q144 156 169 185',color,130,145,52);
                if(is('giraffe')) {
                    flat('M115 143 L133 134 L144 151 L133 164 L116 159Z M104 160 L124 172 L118 189 L101 184Z M147 166 L164 173 L157 190 L134 183Z',chestnut);
                }
            }
            if(soft) pair(()=>{
                for(let i=0;i<3;i++)oval(76+i*15,177+12*Math.sin(i),17,16,color,0,2.4);
            });
            pair(phase=>{
                if(hoof || hefty && !is('gorilla')){
                    const foot=is('elephant','hippo','rhino')?color:is('pig')?'#b04762':'#5c3a46';
                    // Trot on diagonal pairs. Bend at the knee, then tip
                    // the raised hoof back while its opposite stays planted.
                    const front=phase>0, rear=phase<0;
                    joint(81,190,rear?.42:phase?-.15:0,()=>{
                        oval(80,rear?202:209,17,rear?18:21,color,.2);
                        oval(79,rear?211:222,18,11,foot);
                    });
                    joint(105,178,front?.27:0,()=>{
                        oval(105,front?197:206,19,front?24:29,color,.04);
                        const sole=front?211:227;
                        joint(104,sole,front?.16:0,()=>{
                            oval(104,sole,21,12,foot);
                            if(hefty)for(let i=0;i<3;i++)oval(92+12*i,sole+4,5,5,milk,0,1.3);
                            else line('M104 '+(sole+4)+' l0 6',dark,2.4);
                        });
                    });
                    return;
                }
                if(is('sloth')){
                    // The hind paws stay tucked against the branch. Only the
                    // hands release and reach towards the next hold.
                    oval(106,215,16,13,color,-.15);
                    const handX=phase>0?48:phase<0?81:65, handY=phase>0?194:phase<0?218:211;
                    const curve='M97 159 Q72 168 '+handX+' '+handY;
                    cord(curve,color,28);
                    line('M90 164 Q75 171 '+(handX-5)+' '+(handY-8),'#ffdda98c',5);
                    oval(handX,handY,16,13,color,.18,2.4);
                    for(let i=-1;i<=1;i++){
                        const x=handX+i*8;
                        cord('M'+x+' '+(handY+5)+' q-3 6 2 10',milk,2.5);
                    }
                    return;
                }
                const bigFoot = is('rabbit','kangaroo');
                if(step && !bigFoot){
                    // The seated paws turn sole-down to walk. The forepaws
                    // take turns reaching past the chest to the ground.
                    const front=phase>0;
                    joint(76,184,front?.08:.45,()=>{
                        oval(77,front?201:195,19,23,color,-.12);
                        oval(76,front?220:205,21,12,belly);
                        line(front?'M69 224 v6 M77 224 v7':'M69 210 v5 M77 210 v6',ink,1.9);
                    });
                    joint(102,167,front?-.27:.05,()=>{
                        const pawY = front?202:220;
                        oval(102,front?184:193,is('gorilla')?21:16,front?23:29,color);
                        oval(102,pawY,20,12,color);
                        line('M95 '+(pawY+4)+' v6 m11 -6 v6',ink,2.2);
                    });
                    return;
                }
                // Rabbit and kangaroo tuck both feet together.
                const kick=bigFoot?step:phase;
                joint(79,183,kick*(bigFoot?.5:.38),()=>{
                    oval(79,205,bigFoot?23:25,bigFoot?34:27,color,-.42);
                    oval(78,212,16,19,belly,-.4,1.8);
                    dot(78,216,9,7,'#e58287');
                    for(let i=-1;i<2;i++)dot(77+i*7,205-i*2,2.6,3.1,'#e58287');
                });
                joint(99,162,-kick*(bigFoot?.34:.77),()=>{
                    oval(99,182,is('gorilla')?22:15,27,color,-.47);
                    line('M97 198 l-2 6 M104 196 l-1 8',ink,1.8);
                });
            });
            if(is('kangaroo')){
                pair(()=>oval(115,171,5,10,ochre,-.4,2));
                oval(128,183,18,16,ochre,0,2.3);
                eye(120,181,3.9);eye(136,181,3.9);nose(128,187,.4);
                shape('M103 191 Q127 199 153 191 Q156 225 128 225 Q101 225 103 191Z','#ffd190',128,207,26,2.4);
            }
            if(is('squirrel','mouse','rabbit')){
                at(128,196,.88,-.24,()=>{
                    if(is('squirrel')){
                        oval(0,-1,16,18,ochre);line('M0 -13 Q0 -23 7 -23',ink,5);
                        oval(0,-10,19,9,chestnut);line('M-7 -16 l-4 7 M4 -17 l-4 8','#ffba72',2.5);
                    }else if(is('rabbit')){
                        oval(-7,-19,5,14,leaf,-.58,2);oval(5,-18,6,16,leaf,.34,2);
                        shape('M-15 -6 Q-12 -17 8 -14 Q24 -9 3 24 Q-6 31 -15 -6','#ff8228',0,0,20);
                        line('M-11 -4 l9 2 M13 3 l-7 0 M-5 13 l6 0',chestnut,2);
                    }else{
                        shape('M-20 10 L-17 -11 L2 -19 L23 1 L20 16Z',sun,0,0,21);
                        dot(-9,2,5,5,'#e28528');dot(12,8,3,3,'#e28528');
                    }
                });
            }
            if(is('dog','cow','cat','llama','goat')){
                oval(128,tall?148:166,tall?30:46,10,is('llama','cat')?'#23b9ac':'#e73744',0,2);
                const bellY = tall?159:178;
                oval(128,bellY,11,11,sun,0,2.3);
                dot(128,bellY+3,2.2,2.2,ink);shine(124,bellY-5,.5);
            }
            const scale = tall ? .78 : is('lion') ? .91 : is('rabbit','kangaroo','horse','zebra','bull','goat') ? .87 : 1;
            const angle = happy?-.09:is('dog','mouse')?.068:is('cat','goat','lion')?-.05:0;
            const cy=(tall?91:is('rabbit','kangaroo','lion','goat','horse','zebra','bull')?121:105)-(call?3:0);
            at(128,cy,scale,angle,head);
            function head(){
                c.translate(-128,-105);
                if(is('lion')) {
                    const mane=[];
                    for(let i=0;i<36;i++){
                        const angle=i*PI/18, len=i%2?96:114;
                        mane.push((128+len*Math.cos(angle))+','+(103+len*Math.sin(angle)*.86));
                    }
                    shape('M'+mane.join('L')+'Z','#bb4a24',128,105,110,4);
                    for(let i=0;i<18;i++){
                        const a=i*PI/9;
                        oval(128+78*Math.cos(a),103+67*Math.sin(a),26,15,'#ec7124',a,0);
                        dot(128+92*Math.cos(a),103+81*Math.sin(a),9,2.3,'#ffb452',a);
                    }
                }
                pair(()=>{
                    if(is('cow','goat','bull')){
                        const d=is('bull')?'M88 62 Q22 78 21 -5 Q47 36 90 28Z':
                            is('goat')?'M81 64 Q54 10 95 -13 Q84 23 113 47Z':'M80 63 Q42 35 74 17 Q85 36 106 42Z';
                        shape(d,'#ffe3ab',65,39,48);
                    }
                    if(is('giraffe')){
                        cord('M105 53 L96 14',ochre,12);
                        oval(94,10,12,12,chestnut);
                    }
                    if(is('tiger','leopard','lion','mouse','monkey','gorilla','otter','hippo','sloth','hedgehog')){
                        const big=is('mouse'), low=is('monkey','gorilla','otter','sloth');
                        const x=low?58:is('hippo')?81:69,y=low?98:is('hippo')?45:56;
                        const r=big?37:is('hippo','otter')?16:25;
                        oval(x,y,r,r,color);
                        oval(x,y,r*.64,r*.65,is('tiger','leopard')?ink:rose,0,1.8);
                    }else if(is('dog')){
                        shape('M87 44 Q47 27 20 85 C4 119 16 148 44 144 Q68 139 67 100Z',chestnut,49,91,44);
                        line('M25 103 Q28 81 43 69','#ffd48c',3);
                    }else if(is('elephant')){
                        shape('M86 64 C30 -13 -25 52 25 145 Q47 171 84 138Z',color,41,90,67);
                        oval(45,96,25,48,'#d197ae',-.37,2.4);
                    }else if(is('rabbit','kangaroo','llama')){
                        const y=is('llama')?39:22;
                        oval(88,y,22,48,color,-.27);
                        oval(88,y,11,34,rose,-.27,1.8);
                    }else if(is('horse','cat','zebra','pig','rhino')){
                        const d = is('pig')?'M60 93 Q22 79 40 32 Q86 29 101 58Z':
                            is('horse','zebra')?'M74 69 Q43 29 70 -8 Q108 12 102 62Z':
                            'M55 91 Q32 56 50 21 Q94 34 102 57Z';
                        shape(d,color,71,54,36);
                        oval(is('horse','zebra')?78:66,is('horse','zebra')?30:56,11,21,rose,-.37,1.8);
                    }else{
                        shape('M91 61 Q54 27 12 54 C27 95 53 99 88 78Z',color,49,71,44);
                        oval(51,68,24,10,rose,.32,1.5);
                    }
                });
                if(is('horse','zebra')) {
                    const mane=is('zebra')?ink:'#723222';
                    shape('M172 59 Q203 40 172 20 Q154 -8 116 7 L123 18 Q84 2 80 35 L93 32 Q61 65 84 94Z',mane,130,49,63);
                }
                if(is('goat')) {
                    shape('M108 132 Q97 176 119 197 L122 180 L136 201 L152 136Z','#f4d6a7',132,165,34);
                }
                const head=shape('M128 39 C75 37 56 72 52 105 Q43 156 101 165 C145 174 219 160 204 104 Q195 36 128 39Z',color,127,103,76,4.2);
                clip(head,()=>{
                    if(is('cow','dog')) {
                        flat(is('cow')?'M14 37 L113 28 Q111 57 91 70 C70 88 97 117 73 122 Q60 126 45 138Z':'M136 28 Q151 66 145 98 C151 146 227 131 225 69 L197 32Z',
                            is('cow')?'#403147':'#b96935');
                    }
                    if(is('cat','tiger','zebra')) {
                        const stripe=is('cat')?'#c35b2c':ink;
                        flat('M116 30 Q119 59 128 73 Q139 58 139 27Z',stripe);
                        pair(()=>{
                            flat('M80 31 Q91 55 110 67 Q104 42 99 26Z M42 78 Q56 90 75 85 Q56 69 37 64Z M36 93 Q64 109 70 106 Q54 115 38 109Z M44 125 Q63 130 78 121 Q65 142 49 143Z',stripe);
                        });
                    }
                    if(is('leopard','giraffe')){
                        for(const [x,y,r] of [[128,53,8],[102,60,6],[153,60,6],[68,77,7],[188,78,7],[62,105,5],[195,105,5]]){
                            dot(x,y,r+2,r+1,is('leopard')?'#572f32':chestnut);
                            if(is('leopard'))dot(x+2,y+1,r*.49,r*.6,ochre);
                        }
                    }
                    if(is('sloth','monkey','gorilla','hedgehog')){
                        flat('M128 76 C84 38 46 99 74 133 Q128 182 182 133 C214 94 167 40 128 76Z',
                            is('gorilla')?'#c2b7cb':'#ffdea3');
                        if(is('sloth'))pair(()=>oval(86,106,36,19,'#704037',-.65,0));
                    }
                    if(is('dog','horse','squirrel','mouse')) {
                        flat('M110 40 Q129 78 111 123 L144 123 Q124 87 148 34Z',milk);
                    }
                    shine(85,64,.95);
                },4.2);
                if(is('sheep','llama')) {
                    for(let i=0;i<9;i++){
                        const a=PI+i*PI/8;
                        oval(128+65*Math.cos(a),91+41*Math.sin(a),20,22,milk,0,2.7);
                    }
                    oval(122,48,25,21,milk,0,2.5);
                    line('M114 45 C111 32 138 36 129 49 Q122 54 120 47','#b78e86',2.3);
                }else if(is('horse','zebra')){
                    shape('M172 47 Q155 7 102 34 Q79 43 77 66 L92 59 Q90 70 94 82 Q102 64 125 61 Q112 67 118 84 Q133 66 155 62Z',is('zebra')?'#393042':'#74321f',128,52,51);
                    line('M97 51 Q112 38 140 44','#fff3c499',3.3);
                }else if(!is('sloth','cat','tiger','leopard','hedgehog','hippo','elephant','giraffe','monkey','gorilla'))tuft(tuftColor);
                const gap=is('hippo','pig','rhino','elephant')?39:34;
                for(const side of [-1,1]){
                    const x=128+gap*side;
                    cheeks(x+11*side,120,12);
                    eye(x,98,13.7);
                    if(is('bull','dog','elephant','gorilla','lion','pig','hippo')) {
                        at(x,76,1,side*.22,()=>line('M-6 1 Q0 -3 6 1',is('bull','gorilla')?milk:ink,3));
                    }
                }
                if(is('elephant')) {
                    pair(()=>shape('M97 127 Q76 170 106 169 Q99 152 119 138Z',milk,97,149,23));
                    smile(147,139,.9);
                    shape(call?'M108 121 Q98 196 47 130 Q25 120 27 146 C66 223 159 191 148 121':
                        'M107 119 C110 150 114 188 83 158 Q61 146 57 166 C64 218 155 215 148 118',color,117,154,55);
                    line('M117 129 Q129 133 137 130 M118 142 Q130 146 135 143 M114 155 Q123 160 130 158',slate,2.7);
                    oval(call?38:70,call?137:162,11,7,slate,-.35,2);
                }else if(is('cow','pig','bull','horse','zebra','hippo','giraffe','rhino','camel')){
                    const big=is('hippo','rhino'), snout=is('pig')?'#ff657a':is('cow')?'#ffafa9':is('zebra')?slate:
                        big?'#ccacc3':is('bull')?'#d39078':'#ffcc90';
                    const y=is('pig')?127:139;
                    oval(128,y,big?66:is('pig')?36:51,big?36:is('pig')?23:31,snout);
                    if(is('rhino'))shape('M107 121 Q126 107 130 72 Q154 107 143 126 Q120 139 107 121Z',milk,129,105,24);
                    if(big)pair(()=>shape('M92 162 L111 166 Q108 185 98 180Z',milk,100,172,10,2.2));
                    pair(()=>{
                        dot(128-(big?35:is('pig')?13:22),y-5,is('pig')?5:6,7,'#5b3145',.32);
                    });
                    smile(128,is('pig')?155:151,is('pig')?.68:.83);
                    if(is('bull')) {
                        line('M114 137 C107 161 149 165 141 137',ink,8);
                        line('M114 137 C107 161 149 165 141 137',sun,4);
                    }
                }else{
                    oval(128,134,37,24,belly,0,0);
                    if(feline || is('otter','rabbit','mouse','squirrel'))pair(()=>{
                        line('M88 128 Q61 122 44 121 M89 135 L50 144',ink,2.1);
                        flecks(103,132,'#bb714d',.48);
                    });
                    if(is('mouse','rabbit','squirrel')&&!call)flat('M120 138 L121 150 L135 150 L136 137Z','#fff',2.3);
                    nose(128,119,is('dog','lion','hedgehog','gorilla')?1.4:1.05,is('rabbit','mouse','cat')?'#ed6b78':dark);
                    line('M128 125 L128 134',ink,2.4);
                    smile(128,137,.98);
                }
            }
        }

        // Flight profiles face the direction of travel. The wing bends at the
        // wrist, with the primaries trailing behind the change in direction.
        function owlFlight(rise,bend) {
            // Broad rounded wings frame the facial disc. Move both wrists
            // together so a downstroke always clears the chest.
            at(128,126,1,0,()=>{
                for(let i=-2;i<=2;i++) at(0,5,1,i*.19,()=>{
                    oval(0,37,9,31,'#94573c',0,1.8);
                    line('M-6 53Q0 57 6 53','#ffca86',4);
                });
            });
            pair(()=>{
                at(101,130,1,rise*.89,()=>{
                    const fan = flat('M10 -16Q-21 -45 -66 -33Q-107 -25 -100 -3Q-98 1 -94 2Q-97 13 -87 14Q-86 23 -75 23Q-71 30 -61 30Q-56 37 -44 34Q-40 39 -30 34Q-23 39 -16 32Q-7 33 2 21Z','#874a35',3.2);
                    clip(fan,()=>{
                        for(let i=0;i<3;i++)line('M'+(-95+i*17)+' -45q23 37 16 83','#edb36e',6);
                        for(let i=0;i<7;i++)line('M-25 -14L'+(-99+i*10)+' '+(i<3?5+i*9:34),'#4324389e',1.8);
                        at(0,0,1,.16*bend,()=>{
                            flat('M5 -49L-69 -37Q-94 -19 -70 -14Q-82 1 -58 0Q-70 15 -45 11Q-49 25 -33 19Q-27 29 -16 19L6 20Z','#c4834f');
                            flat('M6 -46Q-77 -38 -52 -16Q-55 -5 -35 -7Q-34 10 -17 3L1 9Z','#985637');
                            for(let i=0;i<3;i++)at(-53+i*14,-9+6*i,.86,0,()=>line('M-5 -3Q1 6 6 -3','#ffe3ac',3.4));
                        });
                    },3.2);
                });
            });
            oval(128,138,42,44,'#98552e');
            oval(128,146,33,35,'#ffe0a7',0,0);
            for(let i=-1;i<2;i++)for(let j=0;j<2;j++)at(128+14*i,150+12*j,.8,0,()=>line('M-5 -3Q0 7 5 -3','#975937',3));
            pair(()=>{oval(113,177,10,6,gold,0,2);line('M109 178v5M116 178v5',ink,2);});
            at(128,102,1,happy?-.13:0,()=>{
                c.translate(-62,-108);
                shape('M22 89Q14 73 18 56Q36 70 54 66Q80 62 106 56Q110 68 103 87C132 142 74 173 33 150Q-2 130 22 89Z','#a36747',62,107,60);
                flat('M24 69L41 79L25 83ZM100 67L97 82L82 75Z','#603643');
                oval(62,113,47,38,'#ffe8bd',0,2.2);
                for (const x of [40,84]) {
                    oval(x,109,21,24,'#ffbf4c',0,2.8);
                    eye(x,110,13.3);
                }
                beakFront(62,126,11,14,'#5c413e');
            });
        }

        function eagleFlight(rise,bend) {
            // Adult bald eagle. A level back, white fan tail and a short
            // feathered neck lead into the long hooked upper bill.
            function wing(far) {
                at(far?100:119,far?111:124,far?.47+.35*Math.abs(rise):.97,
                    far?rise*1.23+.1:-rise*.97-.055,()=>{
                    if(far)c.scale(-1,1);
                    const underside = rise>0;
                    const tip=far?'#3d2e37':'#342837';
                    const arm=far?'#513439':underside?'#6c412e':'#754631';
                    const shapePath=new Path2D();
                    shapePath.moveTo(-16,1);
                    shapePath.quadraticCurveTo(-13,-28,24,-33);
                    shapePath.quadraticCurveTo(62,-39,93,-30);
                    shapePath.lineTo(117,-32);
                    shapePath.quadraticCurveTo(127,-32,121,-27);
                    shapePath.lineTo(92,-19);
                    shapePath.quadraticCurveTo(138,-25,122,-14);
                    shapePath.lineTo(96,-8);
                    shapePath.quadraticCurveTo(139,-10,119,-1);
                    shapePath.lineTo(92,3);
                    shapePath.quadraticCurveTo(129,4,111,12);
                    shapePath.lineTo(88,13);
                    shapePath.quadraticCurveTo(117,18,98,22);
                    shapePath.lineTo(72,22);
                    shapePath.quadraticCurveTo(94,28,67,29);
                    shapePath.quadraticCurveTo(12,32,-9,13);
                    shapePath.quadraticCurveTo(-17,9,-16,1);
                    shapePath.closePath();
                    fill(shapePath,tip,2.8);
                    clip(shapePath,()=>{
                        for(let i=0;i<6;i++)line('M34 -4L'+(104-i*4)+' '+(i*10-24),'#191728ac',2.1);
                        at(0,0,1,bend*.14,()=>{
                            flat('M-25 16V-47H78Q94 -20 74 -21Q96 -9 72 -9Q89 2 62 4Q74 15 46 13Q58 24 27 19Q32 24 -8 21Z',arm);
                            for(let i=0;i<4;i++)at(17+12*i,-6+i*2,.86,-.25,()=>line('M-3 0Q14 8 5 10','#eda35c80',2.6));
                            line('M-8 -6Q14 -31 56 -27','#ebad6c77',4);
                        });
                    },2.8);
                });
            }
            wing(true);
            shape('M160 120L234 116Q249 144 231 170L162 149Z','#fffefa',205,141,46,3.1);
            line('M181 135L237 133M181 141L234 151M185 147L225 162','#c5bec0',2);
            for(const i of [1,-1]) at(166+i*7,166-i*4,.91,-.15,()=>{
                cord('M-13 -12L5 1L19 3','#f2a333',6);
                line('M6 2Q1 9 12 10M13 3Q11 10 21 9M20 3Q21 7 26 6',dark,2.7);
            });
            shape('M54 129Q56 90 112 100Q154 99 197 133Q183 159 139 169Q92 181 54 129Z','#603b2a',125,131,68);
            line('M91 146Q96 153 107 152M104 156Q115 163 124 159','#a46c46',3);
            wing(false);
            joint(78,128,call?.2:happy?.08:-.025,()=>{
                shape('M29 111Q33 86 61 86Q82 84 107 103L97 103L112 119L101 117L111 132L98 127L104 145L93 140L94 155L81 146L79 158L63 145L54 146L37 129Z','#fffef5',65,109,64,3.1);
                line('M76 97L91 105M79 123L87 132M70 133L78 141','#d7d3d1',2.6);
                const gape=call?.57:happy?.33:0;
                if(gape)flat('M56 121Q39 120 16 130L'+(call?26:22)+' '+(call?150:142)+'L56 129Z','#842f3c',2);
                joint(55,123,-gape,()=>{
                    shape('M56 122Q30 119 16 131Q42 137 54 129Z','#fda725',34,126,23,2.5);
                });
                shape('M32 102C12 102 -7 125 9 145Q12 126 28 126Q48 127 58 117Q41 118 32 102Z','#ffd632',27,116,28,3);
                dot(27,112,4.3,2.3,'#8c491b',-.26);
                line('M9 125Q10 118 18 113','#fff7be',3);
                if(happy)line('M46 109Q54 98 65 106',ink,3.7);
                else {
                    oval(55,105,10.5,10.6,'#ffcb36',0,2.1);
                    dot(53,105,6.8,7.5,'#241e2b');
                    dot(50,101,2.9,2.9,'white');
                    flat('M37 105L50 91L75 93L60 99Z','#fffdf2');
                    line('M38 104Q53 96 69 97','#5c3933',3);
                }
            });
        }

        function flight() {
            const n=pose.startsWith('wing') ? Number(pose[4]) : -1;
            const angle=n>=0?n*PI/4:step?step*PI/2:call?.72:happy?1.13:.38;
            const rise=Math.sin(angle), bend=Math.cos(angle);
            if(is('owl')) return owlFlight(rise,bend);
            if(is('eagle')) return eagleFlight(rise,bend);
            const plumage='#f74936';
            function wing(far) {
                const shoulder=far?94:114;
                const angle=-rise*(far?1.24:.84)+(far?-.25:-.05);
                const size=.86*(far?.91:1);
                at(shoulder,far?122:126,size,angle,()=>{
                    // The wrist leads the long primary feathers on the upstroke.
                    const flex=bend*.27;
                    const feathers=far?'#296c9d':'#248fce';
                    const top='M-13 3Q-13 -21 14 -26Q36 -32 62 -22L65 25Q24 29 -6 14Z';
                    flat(top,plumage,3);
                    joint(50,0,flex,()=>{
                        const wingTip=flat('M37 -19Q59 -25 109 -26Q129 -28 105 -18Q131 -22 109 -10Q137 -13 111 -2Q137 0 110 6Q133 9 105 14Q122 20 95 21Q74 28 40 21Z',feathers,3.1);
                        clip(wingTip,()=>{
                            for(let j=0;j<5;j++)line('M'+(j===0?105:109)+' '+(j*8-18)+'L58 '+(j*6-13),'#2c213f88',2.1);
                        },3);
                    });
                    flat('M20 -24Q52 -34 76 -17Q84 -10 70 -8Q81 4 68 5Q75 22 53 23L19 24Z','#ffcf38');
                    flat('M-12 2Q-9 -27 24 -26Q69 -27 51 -13Q69 -6 52 0Q62 11 47 12Q46 23 27 23Q-10 19 -12 2Z',far?feathers:plumage);
                    line('M-12 5Q-16 -16 9 -24Q30 -33 62 -25M63 24Q18 32 -7 14',ink,3);
                    line('M-5 -3Q7 -23 31 -20','#ffedd055',3.6);
                    for(let i=0;i<3;i++)at(25+7*i,-9+9*i,.74,0,()=>line('M0 0q5 8 11 1','#fff3dc75',2.4));
                });
            }
            wing(true);
            // Tails extend behind the body and are separate from the wings.
            shape('M145 137Q196 133 251 192Q201 184 156 155Z','#2287c0',203,167,63);
            shape('M146 143Q190 149 239 208Q169 182 147 154Z',plumage,196,184,49);
            // Folded feet, tucked in with toes curling toward the body.
            at(153,163,.85,.1,()=>{
                shape('M-10 -7Q21 -11 26 4Q25 13 11 13L2 3L-8 6Z',slate,7,2,15,2.4);
                line('M23 9Q19 2 14 6 M17 11Q13 5 8 8',ink,2.3);
            });
            shape('M56 121Q68 87 135 107Q159 112 193 135Q180 158 152 165Q73 193 56 121Z',plumage,122,138,64);
            wing(false);
            joint(82,131,call?.17:happy?.08:-.025,()=>{
                shape('M31 116C10 65 81 46 103 89Q113 106 111 131Q103 153 66 149Z',plumage,67,102,49);
                oval(61,111,32,28,'#fff3d5',-.08,0);
                for(let i=0;i<3;i++)line('M67 '+(119+i*5)+'q11 0 17 -9','#db8871',1.6);
                // A deep, curved macaw bill. The lower half pivots at the corner.
                if(call||happy)flat('M49 113L24 130L41 140L55 132Z','#a12d43',2);
                joint(55,123,call?-.53:happy?-.28:0,()=>{
                    shape('M54 122Q39 119 23 135Q40 141 51 138Q59 132 54 122Z','#434056',42,130,20,2.6);
                });
                shape('M36 95Q4 96 14 146Q25 124 52 125Q51 107 36 95Z','#ffe3a4',33,117,27);
                line('M19 118Q19 109 27 105','#fff4d4',4);
                dot(33,106,3,2,ink,-.35);
                eye(64,104,10.4);
                shine(49,79,.93);
            });
        }

        function beakFront(x,y,w,h,color) {
            at(x,y,1,0,()=>{
                const open=call?12:happy?6:0;
                const base='M'+(-w)+' 0Q0 -5 '+w+' 0';
                flat(base+'Q0 '+(h*2+open*1.6)+' '+(-w)+' 0Z',color,2.7);
                if (open)flat(base+'L0 '+(h+open*.48)+'Z','#883339',1.7);
                shape('M'+(-w)+' 0Q0 '+(-h*1.6)+' '+w+' 0L0 '+(h-open*.52)+'Z',color,0,0,w,2.7);
                shine(-3,-3,.43);
            });
        }

        function bird(color) {
            if(is('eagle','parrot','owl')) return flight();
            if(is('penguin')) {
                // Swimming, with the feet trailing and the flippers sculling.
                at(126,130,1,-.15+step*.045,()=>{
                    shape('M-31 0Q-12 -42 46 -60Q51 -46 19 -13Z','#213353',6,-24,44);
                    for(const d of [-1,1])at(71,5+d*10,.84,.11*d,()=>{
                        shape('M0 -7Q27 -17 48 -6L41 -1L47 5L38 6L40 11Q17 14 0 4Z','#f68936',24,1,26,3);
                    });
                    const body=shape('M-96 -6Q-91 -47 -47 -40Q26 -47 93 1Q45 45 -26 42Q-96 38 -96 -6Z','#243655',-6,2,85);
                    clip(body,()=>{
                        flat('M-89 6Q-75 -11 -60 -1Q-28 21 84 4Q40 69 -48 50Q-89 41 -89 6Z','#fffbe6');
                        flat('M-40 -23Q-54 -3 -35 19Q-72 7 -40 -23Z','#ffcb61');
                    });
                    if(call||happy)flat('M-86 -3L-119 0L-109 9L-83 6Z','#8b344a',2);
                    joint(-86,3,call?-.42:happy?-.26:0,()=>{
                        shape('M-86 0L-119 2Q-106 10 -86 8Z',gold,-100,3,22,2.3);
                    });
                    shape('M-85 -10Q-112 -12 -122 2Q-98 -1 -84 3Z','#ffa935',-99,1,20,2.6);
                    eye(-66,-12,9.5);
                    joint(-17,6,-step*.69,()=>{
                        shape('M-25 0Q-13 41 62 63Q54 49 15 10Q-11 -15 -25 0Z','#283e68',9,24,45);
                        line('M-15 10Q2 34 44 52','#8dabc4',3);
                    });
                });
                return;
            }
            if(is('peacock')) {
                // Long iridescent neck and a small forked crest against the fan.
                for(let layer=0;layer<2;layer++)for(let i=-6;i<=6;i++){
                    at(128,153,layer?.60:.835,(i+layer*.35)*.234+step*.02,()=>{
                        shape('M-11 -4Q-33 -135 0 -146Q34 -135 11 -4Z',layer?'#119885':'#19b69a',0,-85,62,2);
                        line('M0 -28V-104','#a2e78a',1.8);
                        oval(0,-121,14,18,'#ffd567',0,1.5);
                        oval(0,-117,11,13,'#248fcb',0,1.4);
                        dot(0,-115,7,8,'#27336e');
                    });
                }
                for(const i of [-1,1])joint(135+16*i,184,i*step*.18,()=>{
                    at(135+16*i,183,1,0,()=>{
                        cord('M0 0L0 49L-18 51',ochre,5);
                        line('M-4 48L9 51',ink,3);
                    });
                });
                oval(133,161,56,40,'#115fa0',-.11);
                oval(152,160,38,24,'#178a8e',-.18,3);
                for(let i=0;i<3;i++)line('M'+(135+i*12)+' 155q2 13 13 5','#74d4b0',3);
                shape('M72 107Q88 133 84 160Q88 202 145 195Q109 157 107 107Z','#187fc9',94,143,57);
                joint(95,114,call?.12:-step*.04,()=>{
                    for(const i of [-1,0,1])at(94,66,.88,i*.53,()=>{
                        line('M0 0V-23',ink,3);oval(0,-24,5,8,aqua,0,2);
                    });
                    oval(87,93,37,32,'#2484d7');
                    flat('M55 91Q68 65 98 86L86 89L102 94Q83 111 56 99Z','#eeffff');
                    if(call||happy)flat('M57 97L35 104L40 111L58 107Z','#742235',2);
                    joint(59,104,call?-.43:happy?-.25:0,()=>shape('M60 100L32 105Q45 113 59 110Z',ochre,45,108,15,2.7));
                    shape('M53 92Q40 92 28 107L60 101Z',gold,44,99,18,2.6);
                    eye(76,91,10.5);
                });
                return;
            }
            if(is('flamingo')){
                if(step){
                    for(const x of [122,166]){
                        const lift=step>0 ? x===122 : x===166;
                        at(x,171,1,0,()=>{
                            cord(lift?'M0 0 L17 33 L-12 44':'M0 0 Q8 28 0 55 L-10 60','#fa7546',7);
                            oval(lift?-19:-10,lift?46:60,17,6,'#fa7546',lift?-.32:0);
                        });
                    }
                }else{
                    cord('M151 165 Q154 190 164 223 L150 230','#fa7546',7);
                    cord('M118 164 L94 197 L146 206','#fa7546',7);
                    oval(151,231,17,6,'#fa7546');
                }
                oval(144,148,69,33,color,-.16);
                oval(157,143,46,24,'#ffabc3',-.21);
                cord('M111 144C26 159 142 87 99 55',color,24);
                at(95,50,.78,0,()=>{
                    c.translate(-98,-73);
                    oval(98,73,47,45,color);
                // The curved upper bill stays attached at the cheek. Its
                // lower half opens at the hinge rather than on the top bill.
                const gape=call?.38:happy?.18:0;
                if(gape) {
                    flat('M81 95 Q52 91 29 128 L52 136 Q65 115 81 103Z','#873044',2);
                    if(call) flat('M42 124 Q49 105 72 114 L60 127Z','#ff969f');
                }
                joint(81,100,-gape,()=>{
                    shape('M85 93 Q27 87 28 139 Q49 111 80 113Z','#ffb096',56,111,39);
                });
                shape('M85 80 Q9 51 28 139 Q38 98 78 102 Q91 96 85 80Z','#ffe5c6',54,97,38);
                flat('M27 139 Q20 111 30 88 Q39 99 54 103 Q34 115 27 139Z',ink);
                oval(70,86,4,2.3,ink,.18,0);
                cheeks(119,93);eye(97,73,12);
                shine(78,46,1);
                });
                shine(139,134,1.5,-.3);
                return;
            }
        }

        function garden() {
            if(is('bee','butterfly')){
                const bee=is('bee');
                // Fold the far edge toward the thorax on the upstroke.
                pair(()=>{
                    if(step){
                        c.translate(124,129); c.rotate(step*.15);
                        c.scale(step>0?(bee?.78:.62):1,1); c.translate(-124,-129);
                    }
                    if(bee){
                        oval(65,98,33,63,sky,-.72);
                        oval(59,152,38,23,'#cffaff',-.23);
                        shine(43,65,1);line('M80 127 L53 89 M79 131 L56 99','#ffffffbd',3);
                        return;
                    }
                    oval(70,81,49,70,lilac,-.66,6);
                    oval(75,168,43,55,'#fc719d',.57,6);
                    oval(57,65,24,33,aqua,-.72);
                    oval(66,180,20,26,sun,.54);
                    // A decorative heart on each wing leaves just one face.
                    flat('M56 72 C38 69 28 46 47 51 C51 35 70 40 56 72Z','#744497');
                    for(let i=0;i<4;i++)dot(36+13*i,94+10*i,5,5,milk);
                    shine(37,43,.83);
                });
                if (bee) flat('M114 213 L127 239 L141 213Z',ink);
                const body=oval(128,166,bee?53:22,56,bee?sun:lilac);
                clip(body,()=>{for(let i=0;i<3;i++)line('M64 '+(143+29*i)+' q62 27 128 0',ink,bee?15:5)});
                pair(()=>{line('M107 65 Q103 26 87 23',ink,4);oval(85,23,8,8,bee?chestnut:aqua);});
                oval(128,101,bee?64:43,bee?56:42,bee?sun:'#ffcca1');
                face(128,97,bee?26:18,bee?13:10);
                shine(93,75);
                return;
            }
            if(is('frog')) {
                pair(()=>{
                    joint(89,172,step*.53,()=>{
                        oval(64,173,35,32,leaf,.41);
                        oval(76,207,44,13,leaf);
                    });
                });
                oval(128,164,61,52,leaf);
                oval(128,172,42,43,'#fff596',0,1);
                pair(()=>{
                    joint(82,158,-step*.32,()=>{
                        oval(82,187,12,36,leaf,-.21);
                        for(let i=-1;i<=1;i++)oval(90+i*11,217+3*(1-Math.abs(i)),9,8,leaf,0,2.3);
                    });
                    oval(87,77,34,38,leaf);
                });
                oval(128,113,85,47,leaf);
                pair(()=>{
                    dot(87,88,30,34,leaf);
                    oval(87,75,24,25,milk,0,2.4);
                    cheeks(72,123,13);flecks(58,106,'#5caa32',.65);
                    dot(119,105,2.3,3,ink);
                });
                eye(87,76,15); eye(169,76,15);
                if(happy||call) smile(128,121,1.72);
                else line('M87 120 Q128 150 169 120',ink,3.7);
                return;
            }
            const croc=is('crocodile'), snake=is('snake'), color=croc?'#76bb55':snake?'#3eb885':'#70d743';
            if(snake) {
                const tail=step>0?'M171 192 C213 218 249 163 225 119':
                    step<0?'M171 192 C217 208 231 174 189 142':'M171 192 Q236 197 210 124';
                cord(tail,color,18);
                oval(127-step*14,203,92,28,color,step*.06);
                oval(129+step*13,180,77,28,color,-step*.12);
                cord('M130 193 Q87 172 136 122',color,49);
                line('M143 183 Q108 176 145 137','#f8e894',17);
                line('M117 165 l18 9 M124 149 l18 8','#c49750',2);
            }else {
                joint(177,173,step*.115,()=>{
                    cord('M90 170 Q226 209 225 98',color,32);
                    if(croc) for(let i=0;i<4;i++)at(232-i*i*4,121+i*19,1,i*.34,()=>flat('M0 11 L13 0 L0 -11Z','#347c42',2));
                    else line('M210 146 l22 11 M184 170 l11 20','#367536',7);
                });
                oval(137,170,68,43,color);
                oval(115,181,43,31,'#fee99a',0,1.5);
                for(const x of [76,161]){
                    const phase=x===76?step:-step;
                    joint(x,166,phase*.4,()=>{
                        oval(x,192,17,30,color,.3);
                        if(step)c.translate(0,-1);
                        joint(x-12,215,-phase*.47,()=>{
                            oval(x-12,215,26,10,color);
                            for(let i=0;i<3;i++)line('M'+(x-32+i*10)+' 220 l3 -8',ink,2);
                        });
                    });
                }
            }
            if(!snake)pair(()=>oval(95,74,27,33,color));
            oval(128,108,snake?68:79,snake?54:45,color);
            if(!snake)pair(()=>dot(95,86,22,30,color));
            if(croc) {
                for(let i=0;i<5;i++)flat('M'+(61+i*21)+' 136 l7 19 l10 -19 Z',milk,2.4);
                oval(108,122,77,24,'#99d94a');
                dot(48,116,5,4,ink); dot(68,115,5,4,ink);
                smile(115,128,.88);
                eye(96,80,14);eye(160,80,14);
            }else face(128,snake?102:85,33,13);
            if(snake){
                line('M128 120 Q131 136 124 149 l-8 6 m8 -6 l6 11',ink,5.6);
                line('M128 120 Q131 136 124 149 l-8 6 m8 -6 l6 11','#ff5561',3.3);
            }
            flecks(183,115,'#267c57',.8);
        }

        function swimmer() {
            if(is('seal')) {
                joint(190,181,step*.42,()=>{
                    oval(206,167,16,42,slate,.42);
                    oval(211,185,16,35,slate,1.15);
                });
                const belly=oval(128,174,84,43,'#add3e4',.2);
                clip(belly,()=>oval(103,170,48,48,milk,0,0));
                joint(76,169,step*.49,()=>oval(63,187,17,41,'#adcbdf',.61));
                joint(122,174,-step*.49,()=>oval(139,194,17,40,'#adcbdf',-.76));
                oval(102,105,74,68,'#bbd9ec');
                oval(102,130,41,28,milk,0,0);
                eye(68,98,14); eye(136,98,14); nose(102,119,1.22); smile(102,137,1);
                for(const side of [-1,1])at(102,128,side,0,()=>{
                    line('M31 -3 L83 -11 M34 1 L81 6 M30 7 L72 17',ink,2);
                });
                shine(71,57,1.24);
                return;
            }
            const shark=is('shark'), orca=is('whale'), big=is('bigwhale'), dolphin=is('dolphin');
            const color=orca?'#28395b':shark?'#689abb':dolphin?blue:'#318ed5';
            if(!big)shape('M93 90 Q111 26 161 27 Q134 55 156 105Z',color,127,61,42);
            // A shark's vertical fin pivots sideways. The three mammals bend
            // their whole tail stock up and down, carrying both flat flukes.
            const tailY=(big?114:131)+step*28;
            if(shark)joint(205,134,step*.4,()=>{
                at(199,116,1,.1,()=>{
                    shape('M-7 14 Q7 -10 38 -26 Q42 2 28 15 Q40 28 41 49 Q11 46 -7 23Z',color,21,8,33);
                });
            });
            else at(201,tailY,1,step*.13,()=>{
                shape('M-6 5 C-17 -3 -22 -14 -16 -29 Q-10 -24 -2 -23 C11 -21 16 -13 17 -2 L12 6Z',
                    mix(color,ink,.28),-4,-12,23,3.4);
                line('M-9 -17 Q1 -15 7 -9','#d8f6ff55',2.4);
            });
            const stock=(big?' C169 141':' C179 112')+' 187 '+(tailY-9)+' 206 '+(tailY-5)+' L205 '+(tailY+7)+' ';
            const body=shape(dolphin?
                'M45 140 C53 57 129 47 166 96'+stock+'C157 '+(tailY+8)+' 133 217 43 174 Q6 171 7 153 Q7 142 45 140Z':
                big?'M17 143 C17 46 134 36 157 110'+stock+'C185 '+(tailY+24)+' 199 199 123 205 C70 211 17 194 17 143Z':
                orca?'M15 145 C21 83 86 45 157 90'+stock+'C171 '+(tailY+10)+' 168 176 113 189 C63 200 16 182 15 145Z':
                'M15 145 C21 83 88 45 158 90 Q190 114 207 121 L216 143 Q177 146 158 169 C93 217 18 191 15 145Z',
                color,111,130,98,4);
            clip(body,()=>{
                flat('M-4 156 C75 206 96 133 153 139 Q185 146 220 '+(shark?127:tailY)+' L234 254 H-5Z',milk);
                if(orca)oval(95,106,27,12,milk,-.41,0);
                if(shark)for(let i=0;i<3;i++)line('M'+(99+9*i)+' 122 q7 9 0 18',ink,2);
                if(big) {
                    for(let i=0;i<6;i++)line('M'+(51+13*i)+' 159 q9 23 41 61','#d89379',2);
                    flecks(135,112,'#9be8fe',1.1);
                    dot(117,120,4,3,'#baf3ff');
                    line('M56 79 Q75 63 105 74','#d4f6ff91',4);
                }
                shine(64,96,1.34);
            },4);
            if(!shark)at(201,tailY,1,step*.13,()=>{
                // The near lobe sits across the end of the stock. Its trailing
                // edge sweeps back to the notch where the far lobe starts.
                shape('M-8 -1 Q-5 13 16 17 Q33 18 46 10 Q39 9 32 3 Q23 -5 14 -2',
                    color,15,7,28,3.4);
                line('M3 5 Q13 12 28 11','#d4f8ff7a',2.2);
            });
            joint(133,151,-step*(shark?.43:.23),()=>{
                shape(big?'M121 162 Q148 220 180 203 Q178 173 153 150':
                    'M113 149 Q147 198 175 184 Q159 150 141 143',color,147,164,42);
            });
            const x=dolphin?73:56;
            eye(x,128,orca?10:13);
            cheeks(x+19,145,9);
            if(shark) {
                const jaw=flat(call?'M29 151 Q53 160 79 147 Q61 201 29 151Z':
                    'M29 153 Q53 165 79 150 Q61 190 29 153Z','#89324d',2.3);
                clip(jaw,()=>{
                    if(call)dot(55,172,17,7,'#ff8698');
                    flat(call?'M29 150 L43 162 L48 155 L56 163 L62 153 L68 158 L79 146Z':
                        'M33 156 L45 165 L49 160 L57 167 L63 158 L69 162 L77 151Z',milk);
                },2.3);
            } else if(dolphin) {
                if(call||happy){
                    const jaw=flat(call?'M17 155 Q41 163 73 148 Q43 188 17 155Z':
                        'M17 155 Q43 166 73 148 Q46 181 17 155Z','#792943',2.3);
                    clip(jaw,()=>dot(41,168,12,6,'#ff8193'),2.3);
                }else line('M16 156 Q55 172 72 149',ink,3.1);
            } else if(call||happy)smile(41,155,.92);
            else line('M25 154 Q45 169 57 151',orca?milk:ink,2.8);
        }

        function fish() {
            const puffer=is('blowfish'), reef=is('tropicalfish'), color=puffer?sun:reef?'#29c7da':'#ff8025';
            const fin=puffer?gold:reef?'#f9c624':'#f54a2b';
            joint(181,130,step*.32,()=>{
                shape('M164 129 Q196 64 236 74 Q220 113 240 160 Q199 190 164 129Z',fin,203,121,44);
                for(let i=0;i<4;i++)line('M183 128 L222 '+(88+i*21),'#73375170',2.5);
            });
            if(!puffer) {
                shape('M68 86 Q101 31 183 46 L162 98Z',fin,129,71,54);
                shape('M100 181 Q124 226 175 197 L154 162Z',fin,141,190,31);
            }else for(let i=0;i<17;i++)at(113,130,1,i*2*PI/17,()=>{
                shape('M-13 -71 L1 -101 L13 -71Z',gold,0,-84,15,2.6);
            });
            const body=oval(112,129,puffer?83:91,puffer?82:reef?76:63,color,0,4);
            clip(body,()=>{
                if(reef) {
                    flat('M123 46 Q84 131 133 211 L157 205 Q125 120 159 55Z M196 68 Q157 123 192 188 L230 142Z','#224974');
                    flat('M91 40 Q50 141 105 217 L120 210 Q69 113 115 49Z',sun);
                } else if(puffer) {
                    flat('M19 147 Q113 199 193 130 L222 235 L17 236Z',milk);
                    for(const pt of [[109,74],[151,93],[176,122],[84,82]])flecks(...pt,'#d57827',.86);
                }else {
                    for(let y=0;y<4;y++)for(let x=0;x<4;x++)at(112+x*23,86+y*26,1,0,()=>{
                        line('M0 -9 Q-15 0 0 8','#ffd681',3);
                    });
                }
                shine(70,88,1.42);
            },4);
            joint(122,147,-step*.55,()=>{
                shape('M117 140 Q152 105 167 138 Q166 176 121 154Z',fin,146,142,26,3);
                line('M132 139 L154 134 M132 147 L153 150','#fff9bf',2.1);
            });
            eye(61,121,16);cheeks(75,146,11);
            if(puffer)smile(52,149,.90);
            else smile(46,147,.98);
            // Keep bubbles in the reef scenery so none travel with the fish.
        }

        function softSea() {
            if(is('starfish')) {
                // Alternate the lower two rays like feet. The other arms
                // and the rows of tiny orange spots follow the same bend.
                const ray=step>0?'C188 94 220 79 228 89 Q245 100 179 149 Q169 155 179 208 C181 247 153 212 129 190 C91 213 37 220 68 191 Q89 156 77 148 Q10 141 15 123 Q16 100 95 94Z':
                    step<0?'C184 100 239 102 241 123 Q246 141 179 149 Q167 156 188 191 C219 220 165 213 129 190 C103 212 75 247 77 208 Q87 155 77 148 Q11 100 28 89 Q36 79 95 94Z':
                    'C184 101 235 88 239 105 Q242 123 179 149 Q172 155 194 203 C210 250 157 211 129 190 C96 209 50 246 65 204 Q85 154 77 148 Q10 124 17 104 Q19 88 95 94Z';
                const path=shape('M95 94 C105 72 111 20 128 20 C147 19 150 76 163 91 '+ray,'#ff8252',126,130,110,4);
                clip(path,()=>{
                    for(let i=0;i<5;i++)at(128,136,1,i*PI*.4+step*[0,-.15,.16,.16,-.15][i],()=>{
                        for(let j=0;j<4;j++)oval(0,-59-j*12,5-j*.5,4.8-j*.5,'#ffcd75',0,1.4,'#d66432');
                    });
                });
                face(128,127,25,12);
                return;
            }
            if(is('oyster')){
                // The oyster rides on a little reef stone. Only the upper
                // valve opens and closes about the hinge behind the pearl.
                if(happy){c.translate(128,128); c.rotate(.043); c.translate(-128,-128);}
                const stone=shape('M15 219 Q14 206 36 198 Q52 177 86 188 L171 186 Q229 181 241 214 Q246 229 224 230 L38 230 Q16 229 15 219Z',
                    '#6ba7b1',119,200,47,3.5);
                clip(stone,()=>{
                    flat('M11 216 C34 226 56 214 79 219 Q142 224 193 210 Q223 207 242 216 V240 H11Z','#45758f');
                    dot(109,205,87,11,'#24415988');
                    flecks(55,214,'#aadae3',.79);
                    flecks(193,220,'#aecfd1',.68);
                },3.5);
                oval(218,209,15,10,'#93c7c1',-.2,2.6);
                oval(236,221,11,7,'#7f9ec5',.14,2.6);
                c.save();
                c.translate(13,5); c.scale(.9,.9);
                c.save();
                if(step){c.translate(0,163);c.scale(1,step>0?.63:1.1);c.translate(0,-163);}
                for(let i=-3;i<=3;i++)at(128,163,1,i*.3,()=>{
                    oval(0,-66,26,68+Math.sin(i*4)*6,lilac,0,2.6);
                    line('M-5 -112 L-3 -76','#ffeaf8',4);
                });
                c.restore();
                oval(128,163,96,43,'#c36d91');
                oval(128,157,78,31,'#7e436d',0,2);
                oval(128,132,54,54,'#fff0eb');
                face(128,126,25,11);shine(104,97);
                shape('M30 160 Q128 211 226 160 Q203 235 128 222 Q61 236 30 160Z',lilac,126,195,68);
                for(let i=-2;i<=2;i++)line('M'+(128+i*30)+' 190 l'+(-i*6)+' 22','#7e5188',3);
                c.restore();
                return;
            }
            if(is('seasnail')){
                oval(157,127,77,76,'#fb8d79');
                line('M101 80 C181 3 273 156 170 167 C106 178 109 106 151 103 C186 100 192 143 161 138',ink,12);
                line('M101 80 C181 3 273 156 170 167 C106 178 109 106 151 103 C186 100 192 143 161 138',sun,7);
                for(const x of [48,89])joint(x,123,step*(x===48?.29:-.23),()=>{
                    cord('M'+x+' 123 l-8 -48',aqua,8);oval(x-8,75,10,11,aqua);
                });
                const foot=step>0?'Q151 205 247 187 C233 238 181 207 131 216 Q17 230 33 175Z':
                    step<0?'Q170 210 213 182 Q216 223 156 216 C84 194 5 260 33 175Z':
                    'Q158 207 234 175 C239 240 20 228 33 175Z';
                shape('M33 175 C-29 70 137 72 113 163 '+foot,aqua,88,152,87,4);
                face(67,139,21,10);flecks(119,199,'#238e93',1.2);
                shine(44,113,.8);
                return;
            }
            const squid=is('squid'), jelly=is('jellyfish');
            const color=squid?'#ff7281':jelly?'#b597f4':'#b46add';
            if(squid){
                pair(()=>shape('M116 36 Q38 84 61 117 L114 92Z',shell,83,81,38));
                pair(()=>joint(98,143,step*.31,()=>{
                    cord('M98 143 Q51 238 40 172',color,11);oval(41,170,10,15,shell,-.29);
                }));
            }
            if(jelly) {
                for(let i=0;i<7;i++) {
                    at(128+(i-3)*(21+step*2),128,i%2?.79:1,step*(3-i)*.089,()=>{
                        cord('M0 0 C26 31 -21 69 3 91',i%2?sky:'#ff96b6',i%2?7:11);
                    });
                }
            }else {
                const legs=squid?
                    ['M95 132 Q30 167 59 202','M103 132 Q59 194 75 220',
                     'M110 133 Q91 179 95 229','M120 134 Q112 178 117 211']:
                    ['M91 126 C47 109 7 134 29 161 Q40 172 51 149',
                     'M88 131 C65 169 56 204 24 184','M101 142 Q58 214 83 211',
                     'M116 144 Q101 188 114 225'];
                pair(()=>legs.forEach((d,i)=>{
                    // Small overlapping bends rather than rotating the inner
                    // tips through the centerline and losing an entire arm.
                    joint(90+i*9,136,step*[.105,-.08,.055,-.025][i],()=>{
                        cord(d,color,squid?12:19);
                        line(d,'#ffc8dc',squid?3:5);
                    });
                }));
            }
            if(squid) shape('M128 13 C100 31 30 150 111 159 C224 182 169 53 128 13Z',color,128,98,68,4);
            else if(jelly){
                // Open wide to refill, then gather the rim and lift the dome.
                // Keep the face independent of the bell as it pulses.
                const dome=step>0?
                    'M29 121 C16 22 234 15 227 121 Q221 158 183 137 Q155 163 128 138 Q100 164 73 137 Q39 155 29 121Z':
                    step<0?'M57 127 C24 -16 235 -17 199 127 Q192 165 166 145 Q147 174 128 146 Q110 174 89 145 Q62 164 57 127Z':
                    'M41 124 C19 10 234 -9 215 125 Q204 161 175 140 Q149 169 126 142 Q102 169 80 142 Q50 159 41 124Z';
                const bell=shape(dome,color,128,96,84,4);
                clip(bell,()=>{
                    flat('M8 117 Q127 147 248 117 V164 H8Z','#7c439934');
                    line('M67 107 Q50 61 110 23 M186 105 Q203 61 143 23','#fffaff28',6);
                },4);
            }
            else oval(128,99,72,69,color,0,4);
            face(128,squid?108:96,squid?22:31,squid?10:14);
            flecks(156,squid?83:64,'#ffe6f2',.91);shine(squid?111:91,squid?71:58,1.3);
        }

        function claws(){
            if(is('shrimp')){
                for(let i=0;i<4;i++){
                    const x=96+i*21, y=[119,121,74,94][i];
                    // The inner legs grow from below the curled back, not
                    // from a shared line across the empty center of the curl.
                    joint(x,y,step*(i%2?.12:-.12),()=>cord('M'+x+' '+y+' Q'+(x-4)+' 181 '+(x-33)+' 170','#f88256',6));
                }
                oval(127,61,43,25,shell,.31);
                oval(166,84,35,27,'#ff895a',.71);
                oval(188,116,31,23,shell,1.19);
                oval(186,150,26,21,'#ff895a',-.94);
                oval(158,172,24,16,shell,-.53);
                joint(152,176,step*.47,()=>{
                    oval(126,198,29,16,shell,-.78);oval(155,206,15,25,shell,-.28);
                });
                line('M55 85 Q-2 42 30 29 M65 74 Q15 8 78 28',ink,4);
                oval(82,100,55,53,'#ffa478');
                face(74,96,24,11);shine(50,69);
                return;
            }
            if(is('turtle')){
                // A three-quarter swim leaves all four flippers visible.
                // The rear pair steers while the front pair makes broad strokes.
                joint(182,114,step*.25,()=>{
                    shape('M166 102 Q224 32 233 74 Q228 103 189 128Z',leaf,202,93,43);
                    flecks(213,79,'#4f994d');
                });
                joint(93,132,step*.32,()=>{
                    shape('M103 112 Q44 119 18 171 Q7 196 43 189 Q76 180 112 147Z',leaf,61,153,58);
                    flecks(36,173,'#4f994d');
                });
                joint(193,149,-step*.32,()=>{
                    shape('M169 156 Q210 214 237 176 Q251 153 194 136Z',leaf,208,162,38);
                    flecks(218,174,'#4f994d');
                });
                oval(151,138,76,44,'#ffd568',-.065);
                const shellPath=shape('M77 137 Q72 68 146 58 Q211 43 227 129 Q156 175 77 137Z','#50a361',155,107,82,4);
                clip(shellPath,()=>{
                    flat('M120 89 L152 67 L184 86 L175 121 L129 124Z','#178268');
                    line('M120 89 L152 67 L184 86 L175 121 L129 124Z M152 67 L151 49 M184 86 L218 77 M175 121 L199 149 M129 124 L111 162 M120 89 L84 80','#c7e877',4.5);
                    line('M77 128 Q143 164 226 120','#e3ec8a',6);
                    shine(167,78,.98);
                },4);
                joint(116,147,-step*.35,()=>{
                    shape('M99 141 Q88 181 145 213 Q172 224 161 186 Q145 151 124 139',leaf,130,177,52);
                    flecks(150,197,'#4f994d',1.15);
                    line('M133 159 Q141 164 145 175','#bfea77',4);
                });
                oval(70,106,59,53,'#ace05f');
                face(62,109,26,12.5);shine(46,70);flecks(95,79,'#419358',1.1);
                for(const x of [57,66])dot(x,109,1.8,2.3,'#539a41');
                return;
            }
            if(is('lobster')){
                // Four pairs of walking legs carry the shell above the sand.
                // Alternate the lifted knees, keeping the supporting tips level.
                if(happy){c.translate(128,128); c.rotate(.043); c.translate(-128,-128);}
                function legs(far) {
                    for(let i=3;i>=0;i--){
                        const beat=step*(i%2?-1:1)*(far?-1:1);
                        const x=88+20*i, knee=82+27*i-(far?10:0)+beat*6;
                        const toe=69+37*i-(far?15:0)+beat*8;
                        const lift=beat>0?13:0;
                        const y=(far?202:219)-lift;
                        const d='M'+x+' 142 L'+knee+' '+(165-lift*.5)+' Q'+
                            (knee+4)+' '+(y-15)+' '+toe+' '+y;
                        cord(d,far?'#be534c':'#f77941',far?6:7);
                    }
                }
                function pincer(x,y,r,angle) {
                    at(x,y,r,angle,()=>{
                        shape('M-14 -32 Q-6 -28 2 -6 L13 -28 C43 -10 32 34 0 34 C-28 33 -39 -10 -14 -32Z',
                            shell,0,1,32,3.6);
                        shine(-15,-7,.78);
                        dot(14,12,3,2,'#ffc184',-.6);
                    });
                }
                legs(true);
                // The far claw and feelers pass behind the face.
                cord('M100 133 Q62 146 45 103','#d24c40',14);
                pincer(38,89,.83,-.6+step*.23);
                line('M94 95 Q76 39 33 41 M110 87 Q92 12 48 19',ink,3.4);
                for(const [x,y] of [[33,41],[48,19]])dot(x,y,3.3,3.3,ink);
                joint(203,137,-step*.15,()=>{
                    oval(228,128,23,12,shell,-.49,3.3);
                    oval(226,162,22,13,shell,.65,3.3);
                    oval(231,145,22,13,'#ff8851',.13,3.3);
                    line('M226 143 l14 2','#ffd3ab',2.4);
                });
                // Overlapping abdominal plates flex toward the tail fan.
                for(let i=3;i>=0;i--){
                    const x=153+16*i,y=115+i*i*2.3;
                    oval(x,y,23-i,37-5*i,i?'#ff874c':shell,-.21-i*.14,3.5);
                    line('M'+(x-3)+' '+(y-28+5*i)+' q7 2 10 10','#ffdbc2',2.6);
                }
                legs(false);
                const shellTop=shape('M58 116 C52 54 137 37 166 91 Q187 127 148 159 Q71 184 58 116Z',
                    shell,110,104,63,4);
                clip(shellTop,()=>{
                    flat('M52 133 Q114 175 174 122 L164 182 H50Z','#b139472e');
                    shine(89,78,1.14);
                    flecks(148,99,'#ffc788',.95);
                    line('M135 74 Q150 81 157 97','#ffdaa36b',3);
                },4);
                face(103,109,27,11.8);
                // Bring the nearer claw forward as the opposite one swings back.
                joint(79,151,-step*.14,()=>{
                    cord('M79 151 Q77 179 48 181',shell,15);
                    pincer(35,159,.98,-.72-step*.16);
                });
                return;
            }
            pair(phase=>{
                // Four curved walking legs on each side, staggered so the
                // tips stay separated when neighboring legs switch weight.
                for(let i=0;i<4;i++) {
                    const lift=phase*(i%2?-1:1);
                    const footX=18+i*15-lift*4, footY=154+i*18-lift*5;
                    const x=82+i*8, y=128+i*12;
                    cord('M'+x+' '+y+' Q'+(footX+5)+' '+(y-8)+' '+footX+' '+footY,shell,8.2);
                }
                joint(72,144,phase*.126,()=>{
                    cord('M72 144 Q48 139 44 83',shell,15);
                    at(42,74,.93,.12+phase*.27,()=>{
                        shape('M-11 -34 L3 -5 L21 -31 C53 5 23 39 -2 33 C-36 27 -41 -18 -11 -34Z',shell,0,0,33);
                        shine(-21,-7,.7);
                    });
                });
            });
            pair(()=>oval(97,94,24,26,'#ff7650'));
            oval(128,133,70,46,shell,0,4);
            face(128,105,30,13);
            shine(93,143,.7);
            flecks(151,154,'#ffd493',.86);
        }

        const profile = artist(id);
        if (profile) {
            profile.draw(c,id,pose);
            return canvas;
        }
        at(128,call && id!=='sloth'?125:128,.945,happy && id!=='sloth'?-.043:0,()=>{
            c.translate(-128,-128);
            if(fur[id]) mammal(fur[id]);
            else if(is('duck','rooster','turkey')) NAF.FarmBirds.draw(id,pose,
                {c,at,joint,light,fill,oval,dot,clip,cord,shine,eye,cheeks,flat,line,shape,ink,dark,milk,sun,gold,call,happy,step});
            else if(birds[id]) bird(birds[id]);
            else if(is('bee','frog','butterfly','snake','lizard','crocodile')) garden();
            else if(is('shark','whale','bigwhale','dolphin','seal')) swimmer();
            else if(is('fish','tropicalfish','blowfish')) fish();
            else if(is('lobster','crab','shrimp','turtle')) claws();
            else softSea();
        });
        return canvas;
    }
    function artist(id) {
        return [NAF.Pasture,NAF.Woodland,NAF.Savanna].find(art=>art?.has(id));
    }
    const sideView=id=>Boolean(artist(id));
    // Only the active character and last one need a cached walk cycle.
    const flaps=id=>['eagle','owl','parrot'].includes(id);
    const walks = new Map();
    function portrait(id,pose='idle',size=512){
        if(!ids.has(id))throw Error('Missing storybook portrait for '+id);
        if(/^stride[0-7]$/.test(pose) && sideView(id)){
            if(!walks.has(id)){
                if(walks.size>=2)walks.delete(walks.keys().next().value);
                walks.set(id,new Map());
            }
            const frames=walks.get(id), key=pose+'|'+size;
            if(!frames.has(key))frames.set(key,paint(id,pose,size));
            return frames.get(key);
        }
        if(!['idle','call','happy','stepLeft','stepRight'].includes(pose) && !(flaps(id) && /^wing[0-7]$/.test(pose)))pose='idle';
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
    return { portrait, motion, ground, sideView, flaps, has:id=>ids.has(id) };
})();

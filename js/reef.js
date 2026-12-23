/* Animal Friends | Aquarium
 * Original 256-unit vector poses. Animal ids are the stable zone/sound keys.
 * Match the rest pose, joint positions and layer order at every stroke.
 */
window.NAF = window.NAF || {};
NAF.Reef = (() => {
    'use strict';
    const species = new Set([
        'fish','tropicalfish','blowfish','shark','octopus','squid','crab','lobster','shrimp',
        'dolphin','whale','bigwhale','seal','penguin','turtle','otter','jellyfish','starfish','oyster','seasnail'
    ]);
    // Power, recovery and trailing-edge offsets sampled over a complete cycle.
    // These keys control joints and contour points, never a transformed bitmap.
    const sweep = [0,.74,1,.72,.08,-.60,-1,-.76];
    const drive = [-.33,-.87,-1,-.48,.42,.98,.82,.26];
    const trail = [-.88,-.26,.58,.98,.80,.14,-.54,-.99];
    function draw(id,pose,kit) {
        const {c,at,joint,oval,dot,clip,cord,shine,eye,cheeks,flat,line,shape,ink,milk,
            sun,gold,call,happy,face,smile,nose,flecks}=kit;
        const index=/^swim[0-7]$/.test(pose) ? +pose[4] :
            pose==='stepLeft' ? 2 : pose==='stepRight' ? 6 : -1;
        const key=(curve,delay=0)=>index<0?0:curve[(index+8-delay)%8];
        const step=key(sweep), power=key(drive), lag=key(trail);
        const shell='#ff6549', leaf='#90d74c', aqua='#49d3c4', lilac='#b098e8';
        // Paint in local space around the vertical midline. The opposing
        // side gets its own phase for walking and paired steering limbs.
        function sides(fn) {
            for (const side of [1,-1]) {
                c.save();
                if(side<0){c.translate(256,0);c.scale(-1,1);}
                fn(side);
                c.restore();
            }
        }
        function mouth(closed,open,x,y) {
            if(!call&&!happy) return line(closed,ink,2.9);
            const lip=flat(open,'#83334b',2.4);
            clip(lip,()=>dot(x,y,13,7,'#ff92a1'),2.4);
        }
        if(id==='turtle') return turtle();
        if(id==='otter') return otter();
        if(id==='seal') return seal();
        if(id==='penguin') return penguin();
        if(id==='fish'||id==='tropicalfish'||id==='blowfish') return fish();
        if(id==='shark'||id==='dolphin'||id==='whale'||id==='bigwhale') return pelagic();
        if(id==='squid'||id==='octopus') return cephalopod();
        if(id==='jellyfish') return jellyfish();
        if(id==='starfish') return starfish();
        if(id==='oyster') return oyster();
        if(id==='seasnail') return snail();
        if(id==='crab') return crab();
        if(id==='shrimp') return shrimp();
        if(id==='lobster') return lobster();

        function turtle(){
            // Underwater three-quarter view. Four paddles attach below the
            // carapace. The hind pair make small corrections behind the belly.
            const far='#61b85a', sea='#48a766';
            joint(194,145,.085*lag,()=>{
                shape('M172 146 Q218 132 239 145 Q255 156 233 163 Q207 166 185 157Z',far,218,147,34,3.1);
                line('M223 149 l12 5','#bfeb7b',2);
            });
            joint(90,137,-step*.30,()=>{
                shape('M86 122 Q56 142 37 192 Q34 203 47 200 C72 191 96 165 106 136Z',far,68,159,48,3.1);
                flecks(54,182,'#378959',.88);
            });
            joint(185,157,lag*.12,()=>{
                shape('M160 151 C173 182 204 201 229 187 Q232 171 208 150 Q181 137 160 151Z',leaf,195,171,35);
                flecks(211,179,'#4d9955',.82);
                line('M186 168 Q194 172 198 178','#d8f28e',2.5);
            });
            oval(146,136,72,42,'#ffe497',-.06);
            // The front paddle is wider at the shoulder and feathers at the
            // wrist. The rim is painted last so the joint can never cross it.
            joint(111,147,-step*.46,()=>{
                const edge=213+lag*6;
                shape(`M93 136 C84 176 132 219 162 ${edge} Q175 ${edge-3} 156 ${183+lag*8} Q134 135 117 133Z`,
                    leaf,125,171,54);
                line('M114 156 Q120 172 141 185','#dafa87',3);
                flecks(148,198+lag*3,'#418955',1.05);
                flecks(123,183,'#53a352',.79);
            });
            const back=shape('M65 131 C67 80 110 55 155 63 Q200 67 226 124 C201 150 130 172 65 131Z',sea,144,103,81,4);
            clip(back,()=>{
                flat('M110 95 L140 70 L176 84 L174 119 L125 129Z','#167967');
                line('M110 95 L140 70 L176 84 L174 119 L125 129Z M140 70 L139 52 M176 84 L208 77 M174 119 L198 146 M125 129 L111 166 M110 95 L72 83','#bde278',4.2);
                line('M68 122 Q143 171 224 115','#eaf59a',6);
                shine(156,81,.95);
            },4);
            // The cheek and short neck overlap the far front limb.
            shape('M92 99 Q96 117 108 128 Q115 157 79 159 L53 138Z',leaf,89,131,30,3);
            const head=shape('M13 112 C11 82 38 62 68 66 Q112 71 112 111 C116 149 84 163 47 155 Q15 149 13 112Z',
                '#a6dc5d',60,107,53);
            clip(head,()=>{
                flat('M13 128 Q59 146 105 127 Q99 169 33 163Z','#fff0ad');
                shine(40,84,.96);
                flecks(82,85,'#45975b',.95);
                flecks(96,124,'#4ea44d',.73);
            });
            eye(34,112,10);eye(76,109,11.8);
            for(const x of [46,54]) dot(x,119,1.6,2.1,'#4e8549');
            cheeks(81,128,8);smile(51,131,.88);
        }

        function otter(){
            // Oblique back float, matching a sea otter resting at the surface.
            // The spine lies low, with muzzle, folded paws and webbed hind
            // feet above it. The pair of feet paddle from separate hips.
            const coat='#865039', paw='#663934', under='#e1a76e';
            joint(176,151,-lag*.11,()=>{
                shape('M160 132 Q201 140 219 150 Q232 158 242 158 Q252 162 241 166 Q199 184 164 162Z',
                    paw,195,152,44,3);
            });
            function hind(far){
                const x=far?172:181, y=far?134:145;
                const tilt=far?-.15-.13*step:.26+.14*step;
                at(x,y,far?.89:1,tilt,()=>{
                    shape('M-15 1 Q-5 -23 16 -35 L37 -30 Q31 8 10 15 L-7 14',
                        far?paw:coat,11,-11,35,3);
                    // The broad, asymmetric hind feet turn up above the water.
                    shape('M12 -23 Q6 -36 12 -57 Q15 -68 22 -62 Q29 -65 34 -57 Q42 -56 45 -47 Q51 -35 37 -23 Q26 -16 12 -23Z',
                        paw,26,-45,25,3.2);
                    line('M22 -60 Q19 -52 21 -43 M33 -55 Q31 -50 30 -42 M42 -48 Q39 -45 37 -40','#b77a55',2.1);
                    line('M18 -33 Q26 -30 35 -34','#915440',2);
                });
            }
            hind(true);
            joint(103,123,.06*step,()=>{
                oval(111,109,17,28,coat,.32,3.2);
                oval(118,89,13,15,paw,.15,3);
                line('M115 77 l-1 7 M121 77 v6','#bc885e',1.8);
            });
            const back=shape('M32 122 Q70 83 118 102 Q151 117 173 109 C184 106 204 125 200 142 Q190 176 143 174 C87 177 42 165 32 122Z',
                coat,114,133,86);
            clip(back,()=>{
                flat('M49 100 Q79 137 126 135 Q167 136 184 109 L137 89 L70 86Z','#b97146');
                flat('M52 90 Q87 137 125 115 L100 85Z',under);
                line('M116 153 Q128 158 145 154 M150 155 l8 -3','#ffc48861',2.3);
            });
            // Near limbs overlap the visible flank, leaving the belly and
            // the contour of the back uninterrupted between them.
            hind(false);
            joint(90,139,.048*power,()=>{
                shape('M81 142 C102 165 130 140 134 114 L112 106 Q101 123 88 118',
                    coat,107,126,28,3.2);
                oval(123,107,14,16,paw,.32,2.8);
                line('M121 93 l-4 7 M128 94 l-4 7 M134 98 l-4 7','#c28155',2);
            });
            // A short nose, little round ears and a pale whiskered mask
            // distinguish a sea otter from the smooth grey harbor seal.
            at(60,call?99:102,.96,happy?-.26:-.16,()=>{
                for(const s of [-1,1]){
                    oval(s*41,-9,10,11,coat,s*.25,2.8);
                    dot(s*43,-9,5,6,paw);
                }
                const skull=shape('M-48 -1 C-49 -51 47 -56 48 -2 Q51 38 0 40 Q-48 38 -48 -1Z',under,-4,-3,55,3.7);
                clip(skull,()=>{
                    flat('M-53 -10 Q-15 -24 0 -11 Q22 -20 52 -11 L54 43 H-54Z','#f2c68f');
                    line('M-19 -25 L-13 -30 M-13 -23 L-6 -30 M-5 -23 L-1 -26','#ffdb9c',2.4);
                });
                for(const s of [-1,1]){
                    eye(s*22,-4,9.4);cheeks(s*32,10,7);
                    dot(s*9,16,17,14,'#ffe9b8',s*.08);
                    for(let j=0;j<3;j++){
                        const x=s*(18+j*2),y=14+j*4;
                        line(`M${x} ${y} q${s*18} -3 ${s*30} ${j*5-1}`,ink,1.6);
                        dot(s*(14+j),y,1.1,1.2,'#7f593e');
                    }
                }
                nose(0,8,1.11);line('M0 13 V20',ink,2.2);smile(0,21,.76);
            });
        }

        function seal(){
            // Harbor seal. Both flattened hind flippers sweep sideways as
            // one unit. Foreflippers change pitch only to steer.
            const coat='#9ab9cd', trim='#7997b4';
            const root=201+8*lag, y=153+4*step;
            at(root,y,1,.09*power,()=>{
                for(const side of [-1,1]) {
                    const span=40+side*6*step;
                    shape(`M-12 0 Q14 ${side*24} ${span} ${side*20} Q${span+3} ${side*12} ${span-1} ${side*7} Q27 ${side*1} -5 ${side*-5}Z`,
                        side<0?trim:coat,16,side*7,32,3);
                    line(`M15 ${side*6} L${span-6} ${side*12}`,'#495b77',1.9);
                }
            });
            joint(78,146,-.15*lag,()=>{
                shape('M62 137 C53 149 36 183 54 198 Q75 196 95 149Z',trim,69,164,31,3.2);
                line('M57 189 Q57 181 60 176 M63 188 L66 180','#56728e',2);
            });
            const body=shape(`M36 114 C28 57 97 47 126 78 C156 105 182 ${y-15} ${root+2} ${y-8} L${root+1} ${y+6} C170 199 80 200 43 153 Q32 137 36 114Z`,
                coat,107,119,103,3.8);
            clip(body,()=>{
                flat('M15 113 Q92 177 206 157 Q162 205 61 195Z','#e6f5ed');
                for(const [x,y,s] of [[133,102,1],[151,118,.72],[140,134,.87],[165,137,.94],[183,145,.62],[111,144,.73]])
                    flecks(x,y,'#5a7b9b',s);
                line('M80 151 Q89 163 104 164','#63829b',2);
            },3.8);
            joint(114,148,.2*power,()=>{
                shape('M100 150 C107 181 125 205 152 200 Q162 192 147 170 Q134 151 119 146',coat,127,173,31,3);
                line('M137 192 L126 182 M146 190 L135 179 M148 181 L140 173','#5e7b98',2.2);
            });
            const head=shape('M23 92 Q30 44 82 50 C129 53 147 105 116 137 C99 158 58 157 34 139 Q16 127 23 92Z',
                '#bad6e4',66,92,60);
            clip(head,()=>{
                flat('M12 97 Q41 61 69 74 Q102 56 132 94 L138 163 H16Z','#e1edee');
                flecks(99,72,'#869ebd',.74); flecks(39,78,'#90a6bc',.60); shine(54,64,.94);
            });
            eye(42,97,10.6);eye(92,94,11.8);
            cheeks(105,113,7);cheeks(33,114,6);
            dot(58,119,23,15,milk); dot(76,118,23,15,milk);
            nose(65,111,1.21);
            line('M65 117 V125',ink,2.3);smile(65,126,.8);
            for(const s of [-1,1])for(let i=0;i<3;i++){
                const x=65+s*(19+2*i),y=118+4*i;
                line(`M${x} ${y} q${s*18} -3 ${s*39} ${i*7-4}`,ink,1.65);
                dot(x-s*3,y,1.25,1.25,'#846668');
            }
        }

        function penguin(){
            // Dark chin, pale face stripe, breast band and paired rudder
            // feet. The two stiff wings pivot together at the shoulder.
            at(128,129,1,-.10+.048*lag,()=>{
                const back='#243b5e', amber='#e89947', flap=.46*step;
                joint(-25,-8,flap,()=>{
                    shape('M-38 -6 Q-19 -65 45 -82 Q48 -57 0 -16Z','#1a2948',-5,-44,48,3.1);
                    line('M3 -49 Q18 -65 35 -73','#819fb8',2.5);
                });
                for(const s of [-1,1]) at(72,3+s*7,.94,s*.22+.10*lag,()=>{
                    shape('M-6 -8 Q16 -9 41 -14 L36 -4 L44 1 L35 4 L38 12 Q20 11 -6 7Z',amber,22,1,25,2.7);
                    line('M14 -2 L31 -6 M14 1 L31 4','#a2533b',1.7);
                });
                const body=shape('M-96 -7 Q-95 -48 -50 -45 C-21 -38 30 -63 93 2 C57 29 -21 61 -79 22 Q-97 12 -96 -7Z',
                    back,-17,-12,92);
                clip(body,()=>{
                    flat('M-91 7 Q-73 18 -42 7 Q10 -14 86 8 Q16 47 -39 47 Q-89 27 -91 7Z',milk);
                    flat('M-92 -22 Q-69 -49 -44 -29 Q-37 -20 -45 8 L-27 23 Q-55 14 -53 -9 Q-52 -41 -92 -22Z',milk);
                    line('M-28 11 Q-29 29 -19 45',back,7);
                    for(let i=0;i<3;i++)dot(4+i*12,20-i*3,1.8,2.1,back);
                    shine(-70,-35,.62);
                });
                if(call||happy)flat('M-87 -4 L-119 0 L-105 11 L-85 6Z','#86374b',2);
                joint(-85,0,call?-.36:happy?-.22:0,()=>{
                    shape('M-85 -3 L-119 -2 Q-109 7 -85 5Z',gold,-101,0,23,2.4);
                });
                shape('M-84 -11 Q-115 -14 -122 -1 Q-101 -4 -84 -2Z','#ffbb48',-99,1,22,2.7);
                eye(-71,-14,9.8);
                joint(-14,0,-flap,()=>{
                    shape('M-24 -4 C-19 28 18 61 62 74 Q73 68 47 41 Q9 -6 -6 -9Z',back,7,27,59,3.3);
                    line('M-14 10 Q6 40 50 65','#89b4cf',3.4);
                });
            });
        }

        function fish(){
            const puffer=id==='blowfish', reef=id==='tropicalfish';
            const color=puffer?sun:reef?'#27c9d5':'#ff8b23';
            const fin=puffer?gold:reef?'#ffc93e':'#f25e2f';
            // Lateral tail beats read as changes in visible tail length at
            // three quarters. The fin rays move with the trailing edge.
            const length=(puffer?45:62)+lag*7;
            at(puffer?189:178,130,1,.09*step,()=>{
                const tip=length-11-6*step;
                const tail=shape(puffer?
                    `M-9 -6 Q13 -32 ${length} -25 Q${length+6} 0 ${length} 23 Q16 29 -9 6Z`:
                    `M-5 -10 C13 -14 19 -43 ${length} -50 Q${tip} -14 ${tip} 0 Q${tip} 27 ${length} 50 Q23 46 -5 10Z`,
                    fin,length*.57,0,44,3.3);
                clip(tail,()=>{
                    for(let i=-2;i<=2;i++)line(`M4 ${3*i} L${length-5} ${i*(puffer?9:18)}`,'#8b445d75',2.2);
                    if(reef)line(`M${length-9} -50 Q${tip-13} 0 ${length-9} 50`,'#20528e',7);
                },3.3);
            });
            if(puffer) {
                joint(170,85,.22*step,()=>{
                    shape('M143 83 Q164 44 192 55 Q191 76 181 99Z',gold,171,73,29,3);
                    line('M165 77 L182 62 M171 80 L185 71','#ffea92',2.3);
                });
                joint(165,173,-.18*lag,()=>shape('M146 170 Q170 209 190 194 Q193 178 173 159Z',gold,168,180,25,3));
                // Spines stop short of the tail peduncle and the mouth.
                for(let i=0;i<16;i++){
                    if([0,1,2,7,8,9,14,15].includes(i))continue;
                    at(110,128,1,i*Math.PI/8,()=>shape('M70 -11 L96 0 L70 11Z',gold,80,0,17,2.6));
                }
            }else {
                const high=reef?24:35;
                shape(`M63 90 Q110 ${high-7} 176 ${high+6} L157 99Z`,fin,118,68,51);
                for(let j=0;j<3;j++)line(`M${93+j*16} 77 Q${104+j*16} 57 ${121+j*16} ${high+9}`,'#fff3be98',2.5);
                shape(reef?'M87 171 Q121 225 175 224 L158 166Z':'M103 170 Q135 220 172 195 L151 163Z',fin,131,186,43);
            }
            const body=puffer?oval(110,128,84,81,color,0,4):shape(reef?
                'M17 135 Q36 57 101 56 Q152 48 187 119 L187 142 Q152 212 100 204 Q33 197 17 135Z':
                'M16 132 C38 65 112 44 157 97 Q175 116 190 118 L190 143 Q170 144 153 163 C104 214 33 196 16 132Z',
                color,99,120,94,4);
            clip(body,()=>{
                if(reef) {
                    flat('M126 42 Q87 131 134 215 L156 205 Q127 120 160 52Z M191 72 Q152 122 184 188 L230 142Z','#214c87');
                    flat('M85 40 Q55 141 103 217 L121 210 Q77 113 110 49Z',sun);
                    line('M39 103 Q58 77 85 72','#bbf9f7',4);
                    line('M120 52 Q93 126 125 207','#a3f8f2',3.5);
                } else if(puffer) {
                    flat('M13 157 Q102 189 204 139 L222 235 L17 236Z',milk);
                    for(const pt of [[105,72],[144,92],[166,120],[82,88],[91,153],[129,167]])flecks(...pt,'#c77437',.91);
                    for(const x of [110,138,166])dot(x,108,3,3,'#ffe4a2');
                }else {
                    flat('M7 154 Q90 202 179 146 Q100 225 7 174Z','#ffdd81');
                    for(let y=0;y<4;y++)for(let x=0;x<3;x++)at(106+x*21+y%2*10,94+y*21,1,0,()=>{
                        line('M0 -8 Q-14 0 0 8','#ffd681',2.5);
                    });
                }
                line('M82 109 Q96 128 82 145','#4c314e82',2.5);
                shine(63,puffer?81:96,1.26);
            },4);
            joint(99,139,-step*(puffer?.55:.31),()=>{
                shape('M96 138 Q113 119 148 131 Q157 151 140 161 Q114 160 96 146Z',fin,130,141,33,3);
                line('M106 138 L139 136 M108 145 L139 151','#fff9bf',2.1);
            });
            eye(55,122,14.8);cheeks(69,143,10);
            smile(puffer?52:44,puffer?149:146,puffer?.9:.88);
            // Air bubbles belong to the environment, never the portrait.
        }

        function pelagic(){
            // Stable sound keys. 'whale' is the orca; 'bigwhale' is the
            // long-flippered humpback, with throat pleats and a low dorsal.
            const shark=id==='shark', orca=id==='whale', big=id==='bigwhale', dolphin=id==='dolphin';
            const color=orca?'#243553':shark?'#679bbc':dolphin?'#49afea':'#408cc7';
            const fin=orca?'#192b46':shark?'#507d9a':dolphin?'#3487c3':'#3677a2';
            if(shark)shape('M84 90 Q104 48 132 37 Q128 64 152 95Z',color,117,61,41);
            if(orca)shape('M87 86 Q104 25 131 16 Q125 58 150 91Z',color,120,52,43);
            if(dolphin)shape('M91 94 Q113 43 153 51 Q129 64 151 98Z',color,123,76,41);
            if(big)shape('M136 101 Q148 84 161 87 Q156 96 168 115 L143 113Z',color,152,101,21);
            // The visible tail stock bends vertically in dolphins and whales.
            // A shark's caudal fin stays vertical and yaws from side to side.
            const y=shark?132+2*step:(big?118:129)+step*24;
            const x=shark?203+lag*8:201-4*Math.abs(step);
            if(shark){
                at(x,y,1,.09*lag,()=>{
                    const breadth=34+power*5;
                    shape(`M-11 -6 Q12 -44 ${breadth} -58 Q${breadth+1} -21 19 1 Q${breadth-5} 27 ${breadth-6} 42 Q5 32 -10 10Z`,color,14,-4,46);
                    line(`M5 -10 Q13 -22 ${breadth-8} -41`,'#c3e1ed',2.5);
                });
                shape('M161 107 L183 94 L187 123Z',color,179,112,18,2.8);
                shape('M156 151 L183 167 L180 140Z',color,175,151,17,2.7);
            }else at(x,y,1,.26*lag,()=>{
                shape('M-10 -4 Q10 -18 36 -24 Q39 -11 23 1 L8 8Z',fin,12,-9,26,3.2);
                line('M5 -8 L28 -17','#d8f6ff66',2.4);
            });
            // The far pectoral is partly hidden by the belly.
            joint(101,150,power*.11,()=>shape('M79 150 Q77 192 111 198 Q117 180 102 148Z',fin,98,168,37,3));
            const stock=` C175 ${big?115:103} 185 ${y-9} ${x+3} ${y-7} L${x+5} ${y+7}`;
            const body=shape(dolphin?
                `M43 131 C53 64 126 51 164 94${stock} C157 ${y+8} 130 211 47 162 Q11 162 7 144 Q7 136 43 131Z`:
                big?`M13 135 C14 63 110 44 160 101${stock} C174 ${y+11} 188 189 112 192 C68 194 13 179 13 135Z`:
                orca?`M12 139 C21 78 86 50 156 90${stock} C169 ${y+8} 163 170 109 181 C60 192 12 172 12 139Z`:
                `M9 137 Q52 69 114 82 Q160 90 ${x} ${y-9} L${x+6} ${y+8} Q171 149 148 164 Q55 201 9 137Z`,
                color,108,124,104,4);
            clip(body,()=>{
                flat(`M0 142 Q57 173 99 146 Q129 127 155 143 Q173 148 ${x+8} ${y+1} L235 244 H-6Z`,milk);
                if(orca){
                    oval(89,103,24,10,milk,-.47,0);
                    flat('M126 69 Q133 91 171 110 L162 84Z','#90acbd');
                    flat('M133 143 Q148 119 170 142 L138 156Z',milk);
                }
                if(shark)for(let i=0;i<5;i++)line(`M${82+6*i} ${119+i} q5 8 0 17`,ink,2.1);
                if(big){
                    for(let i=0;i<6;i++)line(`M${38+12*i} ${153-i*.9} Q${48+12*i} 180 ${73+12*i} 196`,'#bc8c80',2);
                    flecks(134,109,'#9be8fe',.94);
                    for(const pos of [[31,118],[37,110],[47,105],[49,113]])dot(...pos,2.3,2.1,'#a5d9ee');
                }
                if(dolphin)line('M41 131 Q51 125 60 133','#237eb3',2.4);
                shine(shark?71:62,shark?102:94,1.11);
            },4);
            if(!shark)at(x,y,1,.26*lag,()=>{
                // Flat paired flukes seen in perspective. Both lobes share
                // one notch and the same pitch throughout the stroke.
                shape('M-6 -4 Q17 -4 23 1 Q38 9 48 22 Q18 22 5 11 L-6 5',color,16,7,30,3.1);
                line('M4 4 Q17 12 34 16','#d4f8ff8f',2.2);
            });
            joint(117,149,-power*(shark?.14:.2),()=>{
                const finShape=shape(big?'M103 145 C118 180 158 218 199 213 Q205 208 184 193 Q137 148 123 143':
                    shark?'M105 144 Q132 182 177 194 Q148 148 126 139':
                    orca?'M98 145 C118 186 177 210 163 170 Q138 139 122 138':
                    'M104 140 Q125 184 164 188 Q145 151 121 137',color,136,164,42,3.3);
                if(big)clip(finShape,()=>flat('M106 153 Q132 179 193 204 L210 229 L133 221Z','#e6faff'),3.3);
                else line('M118 149 Q130 162 142 169','#c2eaff88',2.2);
            });
            const ex=dolphin?76:shark?52:big?68:54;
            eye(ex,125,orca?10.7:11.8);cheeks(ex+18,138,8.5);
            if(shark){
                const jaw=flat(call?'M30 145 Q53 154 76 143 Q59 179 30 145Z':
                    'M30 145 Q55 156 76 143 Q59 171 30 145Z','#89324d',2.1);
                clip(jaw,()=>{
                    if(call)dot(54,159,15,6,'#ff8698');
                    flat('M30 141 L42 154 L48 149 L55 156 L60 148 L67 153 L77 141Z',milk);
                },2.1);
            }else if(dolphin)mouth('M13 145 Q46 157 70 141','M15 145 Q44 151 70 141 Q43 166 15 145Z',42,154);
            else if(call||happy)smile(43,146,.84);
            else line('M24 141 Q44 158 58 141',orca?milk:ink,2.7);
        }

        function cephalopod(){
            const squid=id==='squid';
            const skin=squid?'#ff7684':'#b46edc';
            // In the front view, the mantle contracts while the arm bases
            // remain attached. Separate the eight tapering arms at the tips.
            // A squid alone has an extra pair of longer clubbed tentacles.
            if(squid)sides(side=>{
                const dx=4*lag*side, tip=224+8*step;
                const d=`M92 134 Q32 162 ${31+dx} ${tip-17}`;
                cord(d,'#ff9389',7);
                at(31+dx,tip-13,1,.18*side*lag,()=>{
                    oval(0,0,9,18,shell,-.22,2.7);
                    for(let j=-1;j<2;j++)dot(-1,j*6,2,2,'#ffcbb7');
                });
            });
            // Each arm follows its own cubic centerline. Offset along the
            // curve normal so the width tapers even around a curled wrist.
            function arm(ax,ay,bx,by,cx,cy,dx,dy){
                const edges=[[],[]], suckers=[],samples=22;
                for(let n=0;n<=samples;n++){
                    const t=n/samples, u=1-t;
                    const x=u*u*u*ax+3*u*u*t*bx+3*u*t*t*cx+t*t*t*dx;
                    const y=u*u*u*ay+3*u*u*t*by+3*u*t*t*cy+t*t*t*dy;
                    const tx=u*u*(bx-ax)+2*u*t*(cx-bx)+t*t*(dx-cx);
                    const ty=u*u*(by-ay)+2*u*t*(cy-by)+t*t*(dy-cy);
                    const width=squid?8-4*t:14-8*t, magnitude=Math.hypot(tx,ty)||1;
                    const nx=ty/magnitude*width, ny=-tx/magnitude*width;
                    edges[0].push([x+nx,y+ny]);edges[1].push([x-nx,y-ny]);
                    if(n>5&&n%4===0)suckers.push([x+nx*.32,y+ny*.32,width*.31]);
                }
                const d=new Path2D();
                d.moveTo(...edges[0][0]);
                for(const p of edges[0])d.lineTo(...p);
                const angle=Math.atan2(dy-cy,dx-cx);
                d.arc(dx,dy,squid?4:6,angle-Math.PI/2,angle+Math.PI/2);
                for(const p of edges[1].reverse())d.lineTo(...p);
                d.closePath();
                kit.fill(d,kit.light(skin,ax,ay,85),squid?2.5:3.1);
                clip(d,()=>{
                    line(`M${ax} ${ay} C${bx} ${by} ${cx} ${cy} ${dx} ${dy}`,'#ffbbd0',squid?3.4:7);
                    if(!squid) for(const [x,y,r] of suckers)dot(x,y,r,r,'#fff1cd');
                },0);
            }
            sides(side=>{
                for(let i=0;i<4;i++){
                    const phase=key(sweep,i+(side<0?1:0)), curl=key(trail,i);
                    const rx=(squid?92:79)+i*(squid?10:13),ry=squid?139:126;
                    const x=(squid?[55,78,99,118]:[28,37,77,116])[i]+phase*(i===3?3:5);
                    const y=(squid?[178,191,199,193]:[146,188,209,220])[i]+curl*6;
                    if(!squid&&i===0)arm(rx,ry,39,132+curl*5,40+phase*5,166,x,y);
                    else arm(rx,ry,rx-16+i*3,ry+26,x-9+curl*6,y-13,x,y);
                }
            });
            if(squid){
                // Paired mantle fins sit at the pointed end, opposite the arms.
                sides(side=>joint(110,62,.085*lag*side,()=>{
                    shape('M128 17 Q82 33 59 77 Q76 86 106 79Z',shell,91,57,41,3.1);
                    line('M72 70 Q84 55 96 50','#ffae99',2.2);
                }));
                const m=shape(`M128 ${12-2*step} Q${73+power*4} 52 85 107 Q129 132 171 107 Q${183-power*4} 52 128 ${12-2*step}Z`,
                    skin,120,70,64);
                clip(m,()=>{
                    flat('M82 77 Q128 91 174 77 V126 H82Z','#ffac98');
                    shine(112,48,.91);flecks(142,60,'#ffe6cc',.87);
                });
                oval(128,123,51,36,'#ff918a',0,3.3);
                face(128,120,26,11);
            }else {
                const dome=shape(`M63 111 C${42+power*4} ${9-4*step} ${214-power*4} ${9-4*step} 193 111
                    Q203 134 180 145 Q152 160 128 151 Q104 160 76 145 Q53 134 63 111Z`,
                    skin,121,83,78);
                clip(dome,()=>{
                    flat('M54 132 Q128 166 202 132 L194 163 H55Z','#9750b9');
                    flecks(159,76,'#ffe2e9',1.16);shine(94,65,1.3);
                    flecks(77,113,'#d58ce4',.76);
                });
                face(128,105,34,13.5);
            }
        }

        function jellyfish(){
            // The skirt narrows as water jets out of the bell. The oral arms
            // and slender marginal tentacles follow the pulse with a lag.
            const edge=127+3*step, radius=87-11*power;
            for(let i=-4;i<=4;i++){
                const x=128+i*radius/4.7, wave=key(trail,i+4);
                const y=188+26*Math.cos(i*2.25)+wave*5;
                const d=`M${x} ${edge-15} C${x+16*wave} 163 ${x-21+12*lag} ${y-17} ${x+wave*11} ${y+6}`;
                line(d,'#604f8b',4.7);line(d,'#e7cbff',2.45);
            }
            for(let i=0;i<4;i++){
                const x=128+(i-1.5)*radius/3.2, curl=key(sweep,i);
                const y=225-12*(i%2)+7*lag;
                const d=`M${x} 121 C${x-17*curl} 159 ${x+12} 161 ${x+1} 177 Q${x-14+5*lag} 201 ${x+9*curl} ${y}`;
                cord(d,i%2?'#ff95bc':'#cb97ed',10.5);line(d,'#fff3fa88',3.6);
            }
            const bell=shape(`M${128-radius} ${edge} C${112-radius} ${1-19*power} ${144+radius} ${1-19*power} ${128+radius} ${edge}
                q${-radius/5} 20 ${-radius/2} 8 q${-radius/4} 16 ${-radius/2} 0
                q${-radius/4} 16 ${-radius/2} 0 Q${138-radius} ${edge+21} ${128-radius} ${edge}Z`,
                lilac,119,84,95);
            clip(bell,()=>{
                flat(`M10 ${edge-8} Q128 ${edge+8} 247 ${edge-8} V170 H10Z`,'#c06ab5');
                line(`M${128-radius*.73} 119 Q53 61 110 24 M${128+radius*.73} 119 Q205 61 146 24`,'#fffaff4d',5);
                flecks(160,67,'#ffe9f5',.86);
                shine(92,66,1.2);
            });
            face(128,97+2*step,30,12.5);
        }

        function starfish(){
            // Radial flex propagates between rays. A star walks on tiny tube
            // feet, so the two lower arms never march like a pair of legs.
            const body=new Path2D();
            const point=(a,r)=>[128+r*Math.sin(a),133-r*Math.cos(a)];
            for(let i=0;i<5;i++){
                const theta=i*2*Math.PI/5, bend=.062*key(sweep,i);
                const a=theta+bend;
                const h=110+4*key(trail,i), gap=Math.PI/5;
                if(i===0)body.moveTo(...point(theta-gap,55));
                body.bezierCurveTo(...point(theta-.31,61),...point(a-.13,h),...point(a,h));
                body.bezierCurveTo(...point(a+.14,h),...point(theta+.31,61),...point(theta+gap,55));
            }
            body.closePath();
            kit.fill(body,kit.light('#ff8252',127,115,115),4);
            clip(body,()=>{
                for(let i=0;i<5;i++)at(128,133,1,i*Math.PI*.4+.062*key(sweep,i),()=>{
                    flat('M-18 -44 Q-9 -82 0 -106 Q4 -78 17 -46 Q0 -57 -18 -44Z','#ffe5ac52');
                    for(let j=0;j<4;j++){
                        oval(0,-59-j*11,4.9-j*.65,4.4-j*.55,'#ffdf8c',0,1.5,'#d66432');
                        if(j<3)for(const side of [-1,1])dot((10-j*2)*side,-59-j*11,1.65,1.6,'#ffffb2');
                    }
                });
            },4);
            face(128,127,25,12);
        }

        function oyster(){
            // The two uneven shell valves share a hinge directly behind the
            // pearl. Only the upper valve tilts. The base stays on its stone.
            const stone=shape('M15 219 Q14 205 36 198 Q52 177 86 188 L171 186 Q229 181 241 214 Q246 229 224 230 L38 230 Q16 229 15 219Z',
                '#6ba7b1',119,200,47,3.5);
            clip(stone,()=>{
                flat('M11 216 C34 226 56 214 79 219 Q142 224 193 210 Q223 207 242 216 V240 H11Z','#45758f');
                dot(109,205,87,11,'#24415988');
                flecks(55,214,'#aadae3',.79);flecks(193,220,'#aecfd1',.68);
            },3.5);
            oval(218,209,15,10,'#93c7c1',-.2,2.6);
            const top=31+11*step;
            const upper=shape(`M84 155 Q26 125 38 93 Q23 71 46 67 Q47 ${top+6} 77 ${top+7}
                Q96 ${top-8} 119 ${top+2} Q145 ${top-3} 156 ${top+7} Q188 ${top+8} 186 60 Q225 74 203 99 Q205 127 162 155Z`,
                '#9476bd',123,100,91,3.8);
            clip(upper,()=>{
                shape(`M91 146 Q53 125 52 94 Q48 ${top+21} 91 ${top+22} Q141 ${top+4} 177 ${top+32}
                    Q203 103 151 146Z`,'#efd9ff',118,98,68,2.2,'#6b558b');
                line(`M56 78 Q77 ${top+3} 110 ${top+10} M145 ${top+12} Q184 ${top+21} 192 82`,'#ffdbf5',3.2);
                flecks(48,96,'#cea5df',.58);
            });
            oval(127,151,94,42,'#eea6ca');
            oval(127,145,82,29,'#8c4f79',0,2);
            oval(128,127+lag*1.5,46,46,'#ffeee7');
            face(128,122+lag*1.5,23,10.1);shine(110,101,.9);
            const low=shape('M33 148 Q122 193 221 150 Q215 188 182 199 Q154 218 103 209 Q44 202 33 148Z',lilac,122,175,72);
            clip(low,()=>{
                line('M40 163 Q119 209 217 162 M55 183 Q136 224 202 183','#815f9a',3);
                line('M74 176 L95 182 M153 185 Q184 179 199 174','#ffe2f2',3.2);
            });
        }

        function snail(){
            // The shell rides a single broad muscular foot. Its lower edge
            // advances in traveling waves. Paired feelers turn separately.
            const shell=shape('M68 162 C62 108 95 79 118 60 Q128 31 150 35 Q177 40 181 67 Q221 78 226 125 Q236 181 201 197 Q108 224 68 162Z',
                '#ef865f',138,109,91);
            clip(shell,()=>{
                flat('M77 101 Q127 84 188 43 L193 64 Q142 109 75 126Z','#ffc980');
                line('M107 75 Q147 56 174 55 M99 97 Q167 80 182 67','#874938',3.6);
                const spiral='M97 164 C99 83 225 66 218 147 C213 211 121 194 132 141 Q142 108 172 124 Q197 143 169 157 Q149 161 155 142';
                line(spiral,ink,11);line(spiral,'#ffdb7d',6.4);
                shine(147,50,.92);
            });
            for(const x of [48,89])joint(x,134,.16*(x===48?step:lag),()=>{
                const path=`M${x} 137 Q${x-5} 101 ${x-17} 85`;
                cord(path,aqua,6.2);
                dot(x-17,85,3.1,3.2,'#a2ffdc');
            });
            let bottom='M24 157 Q13 119 49 108 Q94 97 108 146 L118 173 Q156 193 233 179 Q253 186 234 203 ';
            for(let j=0;j<5;j++)bottom+=`Q${214-41*j} ${226+key(trail,j)*7} ${193-41*j} ${213+key(sweep,j)*3} `;
            const foot=shape(bottom+'Q12 204 24 157Z',aqua,91,147,87,4);
            clip(foot,()=>{
                line('M41 193 Q138 219 223 197','#cdfdd6',5);
                flecks(110,190,'#20848b',1.04);
                flecks(137,194,'#20848b',.78);
                shine(43,125,.7);
            },4);
            face(62,144,20,9.6);
        }

        function shrimp(){
            // The rostrum and two long feelers are at the head end. Five
            // pairs of slender legs, then swimmerets below a segmented tail.
            const coral='#ff9561';
            for(let i=0;i<5;i++) {
                const x=58+11*i;
                joint(x,129,.22*key(sweep,i),()=>{
                    const d=`M${x} 123 Q${x-2} 164 ${x-27} ${166+i*3}`;
                    line(d,ink,7);line(d,'#ffb175',3.4);
                });
            }
            joint(161,105,.24*lag,()=>{
                joint(208,156,.29*step,()=>{
                    at(205,167,1,.80,()=>{
                        for(const s of [-1,1,0])joint(0,0,s*.48,()=>{
                            shape('M-6 -7 Q-19 21 -11 43 Q9 48 13 29 L5 -6Z',shell,0,22,24,3);
                            line('M0 11 L-1 34','#ffc599',2.3);
                        });
                    });
                });
                for(let i=0;i<5;i++){
                    const x=124+13*i,y=108+i*i*3;
                    joint(x,y,.23*key(trail,i),()=>{
                        shape(`M${x} ${y-5} q-3 22 -16 34 q17 1 24 -27Z`,'#fa8b60',x,y+15,18,2.1);
                    });
                }
                for(let i=5;i>=0;i--){
                    const x=124+17*i,y=92+i*i*2.63;
                    oval(x,y,23-i,34-i*3,i%2?shell:coral,-.26-i*.18,3.1);
                    line(`M${x-4} ${y-21+i*2} q7 0 12 6`,'#ffe0ad',2.6);
                }
            });
            // The first plate remains tucked under the carapace while the
            // abdomen curls. The antennae trail back instead of ending at dots.
            line(`M46 95 Q4 13 146 ${36+lag*6} M53 92 Q29 14 215 ${57+power*8}`,ink,3);
            const head=shape('M32 90 L8 77 Q31 70 56 74 C87 45 142 58 144 94 Q145 131 108 140 Q69 153 39 128 Q19 113 32 90Z',
                '#ffa478',78,98,60,3.4);
            clip(head,()=>{
                flat('M12 117 Q94 146 144 101 L134 147 L39 156Z','#f8785c');
                shine(83,77,.81); flecks(121,98,'#ffd694',.92);
            },3.4);
            face(69,103,21,9.6);
        }

        function lobster(){
            // Four walking legs and a claw on each side. The carapace hides
            // both leg roots; a short tail fan follows the hinged abdomen.
            const brown='#ca5541';
            function legs(far) {
                for(let i=3;i>=0;i--){
                    const beat=key(sweep,(i%2)*4+(far?2:0));
                    const x=89+18*i, knee=85+23*i-(far?9:0)+beat*5;
                    const toe=78+32*i-(far?10:0)+beat*7;
                    const lift=Math.max(0,key(trail,i%2*4+(far?2:0)))*11;
                    const y=(far?201:217)-lift;
                    const d=`M${x} 134 L${knee} ${163-lift*.5} Q${knee+4} ${y-15} ${toe} ${y}`;
                    cord(d,far?brown:'#f77941',far?5.6:7);
                }
            }
            function pincer(x,y,r,angle) {
                at(x,y,r,angle,()=>{
                    shape('M-14 -32 Q-6 -28 2 -6 L13 -28 C43 -10 32 34 0 34 C-28 33 -39 -10 -14 -32Z',
                        shell,0,1,32,3.6);
                    shine(-15,-7,.78);dot(14,12,3,2,'#ffc184',-.6);
                });
            }
            legs(true);
            cord('M100 133 Q62 146 45 103',brown,14);
            pincer(38,89,.83,-.6+step*.20);
            line(`M94 95 Q76 39 33 ${41+lag*5} M110 87 Q92 12 48 ${19+step*6}`,ink,3.4);
            joint(197,135,-lag*.16,()=>{
                for(const side of [-1,1,0])joint(204,139,.49*side,()=>{
                    oval(224,141,22,10,shell,.05,2.9);
                    line('M220 141 l16 1','#ffd29d',2);
                });
            });
            for(let i=4;i>=0;i--){
                const x=145+15*i,y=115+i*i*1.58+step*i;
                oval(x,y,23-i,37-4*i,i?'#ff874c':shell,-.21-i*.12,3.3);
                line(`M${x-3} ${y-28+4*i} q7 2 10 10`,'#ffdbc2',2.6);
            }
            legs(false);
            const shellTop=shape('M58 116 C52 54 137 37 166 91 Q187 127 148 159 Q71 184 58 116Z',
                shell,110,104,63,4);
            clip(shellTop,()=>{
                flat('M52 133 Q114 175 174 122 L164 182 H50Z','#b139472e');
                shine(89,78,1.14);flecks(148,99,'#ffc788',.95);
                line('M135 74 Q150 81 157 97','#ffdaa36b',3);
            },4);
            face(103,109,27,11.8);
            joint(79,151,-step*.14,()=>{
                cord('M79 151 Q77 179 48 181',shell,15);
                pincer(37,159,.96,-.72-step*.16);
            });
        }

        function crab(){
            sides(side=>{
                for(let i=0;i<4;i++){
                    const beat=key(sweep,i%2*4+(side<0?2:0));
                    const lift=Math.max(0,key(trail,i%2*4+(side<0?2:0)));
                    const footX=18+i*16+beat*5, footY=173+i*13-lift*11;
                    const x=77+i*9,y=125+i*9;
                    const kneeX=31+i*16+beat*5;
                    const path=`M${x} ${y} Q${kneeX} ${y-10} ${kneeX-3} ${y+3} L${footX} ${footY}`;
                    cord(path,i%2?'#ed613f':'#f98a54',7.4);
                }
                joint(72,144,step*side*.12,()=>{
                    cord('M72 144 Q48 139 44 83',shell,13.5);
                    at(43,73,.91,.15+power*side*.18,()=>{
                        shape('M-11 -34 L3 -5 L21 -31 C53 5 23 39 -2 33 C-36 27 -41 -18 -11 -34Z',shell,0,0,33);
                        shine(-21,-7,.7);
                    });
                });
            });
            const back=shape('M54 119 L62 118 Q77 92 128 96 Q179 92 194 118 L202 119 L196 134 Q183 173 128 174 Q73 173 60 134Z',
                shell,122,127,67,3.8);
            clip(back,()=>{
                flat('M51 134 Q128 182 205 134 L189 184 H62Z','#ffa061');
                flecks(167,131,'#ffd493',.8); flecks(82,132,'#ffd493',.8);
                shine(98,149,.68);
            },3.8);
            for(const x of [97,159]){
                oval(x,94,22,22,'#ff7b4b',0,3.2);
                eye(x,92,12.6);
                cheeks(x,122,9);
            }
            smile(128,124,1.1);
        }
    }
    // Reveal a stationary reef friend in place. The opening follows the
    // two long fronds, so no straight wipe can cut across the shell or feet.
    function cover(c,open) {
        if(open>=1)return;
        const {width,height}=c.canvas;
        c.save();
        c.setTransform(width/256,0,0,height/256,0,0);
        if(open<=0){c.clearRect(0,0,256,256);c.restore();return;}
        const clamp=x=>Math.max(0,Math.min(1,x));
        const fan=clamp((open-.18)/.63);
        const size=clamp(Math.min(open/.22,(1-open)/.24));
        // The blades reach the surface together, part from the tips down,
        // then bow out to the sand. Their bases stay at the same depth.
        const high=232-222*size;
        const tip=139-127*clamp(fan*1.64);
        const bend=133-130*clamp(fan*1.18);
        const foot=145-118*clamp((fan-.12)*1.28);
        const root=120-109*clamp((fan-.27)*1.42);
        if(fan<=0)c.clearRect(0,0,256,256);
        else if(fan<1){
            const window=new Path2D();
            window.moveTo(tip,0);
            window.lineTo(tip,high);
            window.bezierCurveTo(bend,high+74*size,foot,232-72*size,root,232);
            window.lineTo(256-root,232);
            window.bezierCurveTo(256-foot,232-72*size,256-bend,high+74*size,256-tip,high);
            window.lineTo(256-tip,0);
            window.closePath();
            c.globalCompositeOperation='destination-in';
            c.fillStyle='#fff';c.fill(window);
            c.globalCompositeOperation='source-over';
        }
        c.lineCap=c.lineJoin='round';
        for(const side of [1,-1]){
            c.save();
            if(side<0){c.translate(256,0);c.scale(-1,1);}
            c.translate(0,232);c.scale(1,size);
            function blade(base,a,b,end,h,w,light,dark){
                const leaf=new Path2D();
                leaf.moveTo(base,0);
                leaf.bezierCurveTo(Math.max(3,a-w),-h*.32,Math.max(3,b-w),-h*.68,end,-h);
                leaf.bezierCurveTo(b+w,-h*.68,a+w,-h*.32,base+4,0);
                leaf.closePath();
                const g=c.createLinearGradient(0,-h,0,0);
                g.addColorStop(0,light);g.addColorStop(1,dark);
                c.fillStyle=g;c.fill(leaf);
                c.lineWidth=2.4;c.strokeStyle='#15546a';c.stroke(leaf);
                const vein=new Path2D();
                vein.moveTo(base+2,-3);
                vein.bezierCurveTo(a,-h*.32,b,-h*.68,end,-h+9);
                c.lineWidth=2.1;c.strokeStyle='#e7ffae99';c.stroke(vein);
            }
            const k=1-fan;
            blade(19+41*k,10+15*k,23+42*k,9+18*k,128+side*12,14+13*k,'#48d8b1','#187b83');
            blade(17+69*k,27+98*k,7+18*k,22+47*k,176-side*11,18+16*k,'#66dfb6','#198981');
            blade(root,foot,bend,tip,222,Math.min(32,9+root*.55),'#8fe6a0','#168e7f');
            c.restore();
        }
        c.restore();
    }
    return {has:id=>species.has(id),draw,cover};
})();

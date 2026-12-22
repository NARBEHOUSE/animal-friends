/* Original left-facing barnyard birds. The rump, wings and head move around
 * their own pivots. Only the lower bill and the throat open for a call. */
window.NAF = window.NAF || {};
NAF.FarmBirds = (() => {
    'use strict';
    function draw(id,pose,helpers){
        const {at,joint,oval,dot,clip,cord,shine,eye,cheeks,flat,line,shape,
            ink,milk,sun,gold,call,happy,step}=helpers;
        const duck=id==='duck', tom=id==='turkey';
        const red='#f13a40', chestnut='#b15332', bronze='#ab643b', sea='#168e8b';
        const amber='#ffb02f', crimson='#be233c', teal='#286882';
        // Hocks trail behind the body. The forward foot lifts its toes and the
        // other foot stays flat. The drake's three front toes share a web.
        function leg(far) {
            const swing=far ? -step : step, lifted=swing>0;
            const origin=(duck?137:126)+(far?-10:10);
            const ankle=step ? (duck?137:126)-swing*25+(far?-3:3) : origin+(far?-4:4);
            const level=218-(lifted?9:0);
            const legColor=tom ? (far?'#bc6767':'#ef8e78') : far?'#dc7825':amber;
            const hock=origin+7-swing*10;
            cord(`M${origin} 161 L${hock} 191 L${ankle} ${level}`,legColor,duck?8:7);
            if(!far)for(const offset of [0,5,10]) {
                const t=(level-6-offset-191)/(level-191);
                const x=hock+(ankle-hock)*t;
                line(`M${x-3} ${level-6-offset} l6 1`,'#9341429e',1.25);
            }
            at(ankle,level,1,lifted ? .105 :0,()=>{
                if(duck) {
                    shape('M5 -3 Q8 9 1 10 L-33 10 Q-39 10 -36 5 L-29 1 Q-29 -4 -21 -4 L-11 -2 L-4 -6',legColor,-14,3,20,2.8);
                    line('M-4 0 L-27 5 M-7 1 L-21 -1','#a14d30',1.7);
                } else {
                    shape('M3 -5 L13 4 Q17 9 11 9 L2 6 L-9 10 L-31 10 Q-35 6 -28 4 L-16 2 L-26 -2 Q-25 -6 -19 -5 L-7 -2 L-3 -6',legColor,-6,3,19,2.6);
                    line('M-19 5 L-6 2','#a15439',1.6);
                }
            });
        }
        function bill(x,y){
            at(x,y,1,0,()=>{
                const upper=duck?'M0 -11 Q-7 -3 -35 -6 Q-47 -8 -47 1 Q-45 9 -27 8 Q-9 9 4 3':
                    'M3 -11 Q-19 -12 -28 6 Q-15 4 -6 7 L5 1';
                const lower=duck?'M-44 5 Q-27 20 3 5 L3 3Z':'M-23 5 Q-15 15 -3 10 L3 3Z';
                if(call) {
                    const mouth=flat(duck?'M-36 3 L3 3 Q3 18 -34 26 Q-28 14 -36 3Z':'M-23 4 L3 3 Q3 17 -14 23Z','#7b243b',2.1);
                    clip(mouth,()=>dot(duck?-18:-10,duck?18:15,duck?15:10,5,'#ff9a9b',-.32),2);
                }
                joint(3,4,call?(duck?-.49:-.82):0,()=>shape(lower,'#f38c28',-13,6,20,2.4));
                shape(upper,sun,duck?-21:-10,-2,duck?22:16,2.9);
                dot(duck?-13:-9,duck?-2:-4,2.7,1.6,'#93513c',-.14);
                line(duck?'M-40 -1 Q-34 1 -24 0':'M-18 -2 L-14 -5','#ffedac',2);
            });
        }
        function mallard(){
            joint(181,128,.045*step,()=>{
                shape('M171 125 Q195 124 241 85 Q243 111 218 131 L236 131 Q220 158 179 157Z',teal,213,122,32);
                line('M192 136 Q219 127 232 103',milk,3);
                line('M210 112 C206 74 244 77 225 91',ink,4);
            });
            const body=shape('M61 106 C64 137 29 132 58 175 C91 212 180 198 213 147 Q222 119 175 114 Q144 105 111 105Z','#dbdce1',137,141,76);
            clip(body,()=>{
                flat('M85 183 Q144 199 206 151 L226 171 L165 217 L88 210Z',milk);
                flat('M37 88 L109 86 Q135 154 80 195 L9 175Z',chestnut);
                line('M65 151 Q71 160 81 157 M80 164 Q86 171 94 167','#feaa78',2.5);
            });
            joint(118,135,happy?-.36:step*.07,()=>{
                const wing=shape('M103 143 C104 112 157 106 186 122 L218 131 Q198 165 167 164 Q117 179 103 143Z','#acb4bd',155,137,49,3);
                clip(wing,()=>{
                    flat('M137 169 Q162 144 215 124 L240 178H127Z','#4c3f9e');
                    line('M142 160 Q169 137 214 129',milk,5);
                    line('M149 168 Q177 155 206 151',milk,4);
                    line('M118 133 Q123 141 137 133 Q142 140 154 131 M119 144 Q127 152 139 142','#776380',2);
                },3);
            });
            joint(91,112,(call ? .14 :0)+step*.048,()=>{
                const head=shape('M61 117 Q64 107 50 97 C15 45 79 12 115 46 Q137 66 115 91 Q101 110 116 123 Q88 132 61 117Z',sea,79,70,47);
                clip(head,()=>{
                    flat('M46 101 Q91 125 124 108 L132 143 L50 137Z',milk);
                    line('M93 83 Q113 82 117 64','#087884',3);
                });
                eye(65,72,11.5);cheeks(81,90,10);shine(64,48,1.1);
                bill(51,88);
            });
        }

        function sickles(){
            joint(174,132,.065*step+(happy?-.09:0),()=>{
                for(let j=0;j<3;j++)at(155+j*4,124+j*9,.84,j*.35-.22,()=>{
                    const f=shape('M0 8 C5 -89 95 -104 90 -11 Q70 -67 29 5 L15 17Z',[sea,teal,'#535592'][j],46,-34,51);
                    clip(f,()=>line('M12 -13 Q42 -84 80 -50','#9ddfda92',3.1));
                });
                shape('M152 132 Q201 97 226 148 Q193 125 177 167Z','#268787',181,127,33);
            });
        }
        function fan(){
            joint(164,149,call ? .095 : .047*step,()=>{
                for(let i=0;i<12;i++){
                    const angle=-.43+i*.179;
                    at(162,149,1,angle,()=>{
                        const length=123-i*4.16;
                        const f=shape(`M-4 -8 L-13 ${-length+12} Q-14 ${-length-1} 0 ${-length} Q14 ${-length-1} 13 ${-length+12} L4 -8Z`,
                            bronze,0,-length*.7,length*.68,2.7);
                        clip(f,()=>{
                            line(`M-20 ${-length+22} Q0 ${-length+12} 20 ${-length+22}`,'#543250',13);
                            line(`M-19 ${-length+10} Q0 ${-length+3} 19 ${-length+10}`,'#ffce80',7);
                            line(`M0 -12 L0 ${-length+26}`,'#ffb76e9e',2);
                        },2.6);
                    });
                }
            });
        }
        function fowl(){
            if(tom)fan();else sickles();
            const plumage=tom?'#6e4138':'#cf4d20';
            const body=shape('M61 111 C95 85 123 129 172 104 C221 110 212 174 160 185 Q111 206 66 178 Q33 160 61 111Z',plumage,118,141,73);
            clip(body,()=>{
                flat('M38 149 Q119 200 196 152 L185 219 L46 209Z',tom?'#3e3d56':'#794031');
                for(let j=0;j<3;j++)line(`M${72+j*17} 166 q8 9 15 0`,'#ffc37f',2.3);
            });
            joint(122,133,happy?-.3:step*.08,()=>{
                const wing=shape('M101 148 C98 120 131 105 157 118 Q193 138 208 134 Q200 172 147 176 Q108 171 101 148Z',tom?'#c47946':gold,139,134,52,3);
                clip(wing,()=>{
                    flat('M120 173 Q167 162 170 120 L216 130 L213 181 L155 189Z',tom?'#604044':'#247886');
                    for(let j=0;j<3;j++){
                        line(`M${127+j*5} ${155-j*10} q18 12 34 -4`,tom?'#763c38':'#b45629',2.2);
                        line(`M${147+j*15} 177 q25 -14 27 -54`,tom?'#ffd9a1':'#fed77e',3.1);
                    }
                },3);
            });
            joint(87,120,(call ? .22 :0)+step*.03,()=>{
                if(tom){
                    shape('M79 62 Q91 102 108 116 Q86 151 55 142 Q43 128 48 109 L45 82Z',red,78,106,36);
                    shape('M55 71 Q28 105 42 137 Q53 152 61 134 Q47 113 69 94Z',crimson,50,104,31);
                    line('M66 110 Q62 120 68 130 M73 114 Q72 118 74 121','#ff9682',3);
                    shape('M33 72 C35 38 81 35 91 60 Q99 84 80 96 L74 109 L64 99 Q31 103 33 72Z','#62bde3',61,70,31);
                    eye(56,69,9.5);cheeks(73,83,8);shine(68,53,.65,.18);
                    bill(37,81);
                    joint(40,62,call?-.24:0,()=>{
                        shape('M45 58 Q30 53 28 71 Q19 92 30 92 Q36 93 36 81 Q34 70 44 71Z',red,34,76,20,2.6);
                        line('M31 72 Q33 62 39 62','#ffb993',2);
                    });
                }else{
                    shape('M46 87 Q54 112 40 143 L56 136 L50 161 L69 146 L80 163 L91 145 L110 154 L106 140 L125 146 Q100 102 100 75Z',gold,73,110,43);
                    line('M66 107 Q67 121 62 133 M75 110 L79 140 M88 114 Q92 123 101 132','#ffd77c',3);
                    shape('M45 63 C22 51 24 16 35 28 L45 39 C44 13 57 8 60 19 L65 34 C80 9 90 16 88 27 L86 39 Q104 24 110 39 Q115 57 87 63Z',red,69,41,37);
                    shape('M45 81 Q20 126 52 124 Q71 120 58 88Z',crimson,46,105,21);
                    shape('M33 73 Q36 47 69 48 Q105 48 107 82 L114 96 L98 94 L98 109 Q66 98 47 100 Q31 91 33 73Z',sun,68,75,37);
                    oval(87,94,7.5,9,'#fff1c4',.3,2.2);
                    eye(58,72,10);cheeks(71,88,8);shine(72,56,.7,.18);
                    bill(38,83);
                }
            });
        }
        leg(true);leg(false);
        if(duck)mallard();else fowl();
    }
    return {draw};
})();

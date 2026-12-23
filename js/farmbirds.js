/* Original left-facing barnyard birds. The rump, wings and head move around
 * their own pivots. Only the lower bill and the throat open for a call. */
window.NAF = window.NAF || {};
NAF.FarmBirds = (() => {
    'use strict';
    // Each stance lasts half a cycle. The foot on the ground stays flat at
    // the same height while the returning foot folds under its own hock.
    function stride(pose,step){
        const walking=pose.startsWith('stride') || !!step;
        const phase=step ? (step>0?7:3) : Number(pose.slice(6));
        const angle=walking ? phase*Math.PI/4 : 0;
        const swing=walking ? Math.cos(angle) : 0;
        const lift=walking ? -Math.sin(angle) : 0;
        return {
            walking, swing,
            foot(far){
                const reach=far?-swing:swing;
                const up=Math.max(0,far?-lift:lift);
                return {reach,up,tilt:up*(reach*.57-.16)};
            }
        };
    }

    // Fan the long forward toes and put the short hind toe behind the ankle.
    function toes(color,shape,line) {
        shape('M4 -4L13 3Q17 7 12 8L2 5L-6 9L-27 10Q-32 7 -27 5L-15 3L-23 0Q-26 -4 -20 -4L-8 -1L-3 -5',
            color,-7,2,20,2.4);
        line('M-21 6Q-13 3 -7 3M-15 3L-9 1','#883c38b0',1.55);
    }

    function draw(id,pose,helpers){
        const {at,joint,oval,dot,clip,cord,shine,eye,cheeks,flat,line,shape,
            ink,milk,sun,gold,call,happy,step}=helpers;
        const duck=id==='duck', tom=id==='turkey';
        const red='#f13a40', chestnut='#98472f', bronze='#a76036', sea='#108379';
        const amber='#ffac30', crimson='#be233c', teal='#246481';
        const gait=stride(pose,step), rock=gait.swing;
        function leg(far) {
            const {reach,up,tilt}=gait.foot(far);
            const center=duck?142:127;
            const hip=center+(far?-8:8);
            const ankle=gait.walking ? center-reach*(duck?21:25)+(far?-2:2) : center+(far?-16:16);
            const level=220-up*(duck?15:18);
            const hock=hip+5-reach*9+up*6;
            const bend=193-up*6;
            const legColor=tom ? (far?'#bc6861':'#ec9079') : far?'#d57222':duck?'#ff8d25':amber;
            cord('M'+hip+' 158L'+hock+' '+bend+'L'+ankle+' '+level,legColor,duck?7.5:7);
            if(!duck) {
                // Short spur on the shank and layered shank scales.
                const bottom=ankle+(hock-ankle)*11/(level-bend);
                flat('M'+(bottom+3)+' '+(level-12)+'l8 -4l-7 9','#dd9860',2);
            }
            if(!far)for(const t of [.28,.5,.72]){
                const x=hock+(ankle-hock)*t, y=bend+(level-bend)*t;
                line('M'+(x-2.6)+' '+y+'l5 1','#9341429e',1.25);
            }
            at(ankle,level,1,duck?tilt*.57:tilt,()=>{
                if(duck) {
                    shape('M4 -4Q7 8 1 10L-34 10Q-40 10 -36 5L-30 2Q-32 -3 -24 -2L-20 -2Q-17 -6 -10 -3L-4 -5',legColor,-14,3,20,2.7);
                    line('M-5 1L-29 6M-8 0L-23 2','#9f4a29',1.6);
                }else toes(legColor,shape,line);
            });
        }
        function bill(x,y){
            at(x,y,1,0,()=>{
                const upper=duck?'M1 -10Q-12 -3 -34 -4C-50 -5 -51 9 -30 10Q-10 10 5 2':
                    'M3 -10Q-17 -12 -26 6Q-14 4 -6 6L5 1';
                const lower=duck?'M-41 6Q-23 19 3 5L3 3Z':'M-22 5Q-14 14 -3 10L3 3Z';
                if(call) {
                    const mouth=flat(duck?'M-36 4L3 3Q3 18 -33 25Z':'M-22 4L3 3Q3 16 -14 21Z','#7b243b',2.1);
                    clip(mouth,()=>dot(duck?-18:-10,duck?18:15,duck?15:10,5,'#ff9a9b',-.32),2);
                }
                joint(3,4,call?(duck?-.46:-.72):0,()=>shape(lower,'#f38c28',-13,6,20,2.4));
                shape(upper,sun,duck?-21:-10,-2,duck?22:16,2.9);
                dot(duck?-13:-9,duck?0:-4,2.7,1.6,'#93513c',-.14);
                line(duck?'M-38 1Q-34 2 -24 2':'M-18 -2L-14 -5','#ffedac',2);
            });
        }
        function mallard(){
            // Curled black drake feathers grow from the rump. Keep the tail
            // low and the blue speculum bordered in white on the folded wing.
            joint(181,133,.044*rock,()=>{
                shape('M169 123Q203 125 237 119L219 131L240 129Q216 160 176 159Z','#334154',211,135,34);
                line('M191 143Q208 142 231 132',milk,4);
                flat('M195 121Q212 105 228 119Q234 115 240 118L216 131Z',ink);
                line('M214 123C211 100 239 101 227 112',ink,3.7);
            });
            const body=shape('M65 102C65 124 33 138 55 170C83 213 176 204 218 149Q225 118 174 112Q137 102 103 107Z','#e6e2da',137,143,77);
            clip(body,()=>{
                flat('M73 178Q146 200 209 149L220 176L157 216L82 210Z',milk);
                flat('M37 88L107 86Q135 157 79 194L9 175Z',chestnut);
                line('M60 152Q67 161 76 157M76 166Q85 173 93 168','#f9aa76',2.5);
            });
            joint(118,135,happy?-.22:rock*.04,()=>{
                const wing=shape('M104 140C111 116 148 104 180 116Q201 123 228 120Q209 155 168 163Q105 177 104 140Z','#b6b2af',153,137,58,3);
                clip(wing,()=>{
                    flat('M137 168Q169 132 224 126L238 161H141Z','#4e46a6');
                    line('M141 162Q168 135 204 126',milk,5);
                    line('M146 166Q184 154 207 149',milk,4);
                    flat('M178 112Q193 123 185 129Q200 126 191 136L187 140Q212 132 214 144L240 124L224 107Z','#464254');
                    line('M196 127L216 123M197 134L210 131','#898197',1.9);
                    line('M118 133Q129 141 141 130Q150 136 162 126M119 145Q129 153 142 141','#75647a',2.1);
                },3);
            });
            joint(90,111,(call?.14:0)+rock*.045,()=>{
                const head=shape('M63 115Q66 105 53 97C22 51 73 24 108 44Q137 64 113 94Q103 108 115 118Q90 126 63 115Z',sea,81,72,46);
                clip(head,()=>{
                    flat('M51 105Q90 120 123 110L124 131L51 137Z',milk);
                    line('M96 88Q114 82 117 65','#07576d',3);
                    line('M94 94Q103 92 107 87','#48c499',2.3);
                });
                eye(69,72,10.3);cheeks(85,89,9);shine(68,51,1);
                bill(51,89);
            });
        }
        function sickles(){
            joint(162,126,.055*rock+(happy?-.07:0),()=>{
                // Long arched sickles sweep over the shorter tail coverts.
                shape('M143 117C140 90 143 61 164 49Q159 71 183 76Q235 73 218 120L202 148Q172 176 145 140Z','#214761',174,108,56);
                shape('M151 123C128 25 211 7 237 84C211 51 167 62 176 121Z',sea,178,77,50);
                shape('M153 130C144 43 266 44 234 123C228 70 184 85 181 139Z',teal,195,87,51);
                shape('M162 135C170 79 253 74 220 152Q225 107 180 149Z','#17696e',199,116,42);
                line('M158 76Q168 37 204 47M163 99Q182 55 225 76M181 116Q198 98 215 109','#8fefe5a1',2.7);
                line('M172 102Q188 77 204 79M189 118L196 114','#4ad1a78c',2.3);
                shape('M129 118Q174 95 187 113Q201 130 205 151L189 143L188 167L168 150L142 147Z','#be5327',169,127,42,3);
                line('M167 117Q183 119 193 134M161 123Q176 127 182 142','#ffb848',2.4);
            });
        }
        function fan(){
            joint(157,146,call?.075:.041*rock,()=>{
                for(let i=0;i<14;i++){
                    const angle=-.47+i*.162;
                    at(154,145,1,angle,()=>{
                        const length=126-i*3.2;
                        const f=shape('M-3 -4L-12 '+(-length+10)+'q-1 -13 12 -11q13 -2 12 11L3 -4Z',
                            bronze,0,-length*.7,length*.68,2.3);
                        clip(f,()=>{
                            const band=-length+17;
                            line('M-15 '+band+'q13 5 30 0','#462d3c',12);
                            line('M-13 '+(-length+5)+'q13 6 26 0','#ffcb80',6);
                            for(let j=0;j<3;j++)line('M-12 '+(band+14+j*8)+'q12 5 24 0','#743c2f',2.9);
                            line('M0 -10L0 '+(band+9),'#ffd38194',1.8);
                        },2.2);
                    });
                }
            });
        }
        function fowl(){
            if(tom)fan();else sickles();
            const plumage=tom?'#734133':'#8b412c';
            const body=shape('M58 107C92 82 120 131 165 102C208 103 199 164 155 184L149 194L142 191L136 198L125 193C67 192 26 157 58 107Z',plumage,113,138,71);
            clip(body,()=>{
                flat('M36 140Q103 189 188 156L181 219L46 209Z',tom?'#3a3449':'#2e4152');
                for(let j=0;j<3;j++)line('M'+(66+j*15)+' 164q7 7 13 0',tom?'#cf915f':'#ffa45c',2.1);
                line('M93 175Q102 180 110 176M110 176Q117 184 124 179','#90b7bd',2.3);
            });
            if(tom){
                shape('M54 145Q45 160 39 183L44 177L45 183L50 174L51 179Q58 164 63 148Z','#443447',52,165,23,2.4);
                line('M55 153Q50 160 47 170','#968082',1.9);
            }
            joint(114,133,happy?-.2:rock*.045,()=>{
                const wing=shape(tom?
                    'M98 140C96 109 135 93 172 123Q194 147 199 187Q175 180 154 174Q103 172 98 140Z':
                    'M96 138Q99 108 139 112Q155 113 176 133L187 143Q169 167 136 166Q97 164 96 138Z',
                    tom?'#a06a45':'#d46026',138,135,55,3);
                clip(wing,()=>{
                    if(tom){
                        flat('M120 165Q160 158 164 115L216 135L207 195L147 194Z','#443846');
                        for(let j=0;j<5;j++)line('M'+(134+j*10)+' 182q21 -15 27 -60','#ffe5ae',3.4);
                        line('M157 132Q170 149 196 159M153 143Q166 158 196 171M147 153Q163 167 190 179','#43283ebf',2.2);
                        line('M113 124Q122 134 132 125Q140 135 150 127M110 137Q118 147 128 138Q136 147 146 139M119 150Q130 157 138 150','#f2bc80',2.8);
                    }else{
                        flat('M96 144Q123 153 154 117L198 137L193 178L113 176Z','#136c70');
                        flat('M134 169Q155 156 170 128L193 140L178 171Z','#293a59');
                        line('M117 150Q139 146 151 133M124 158Q150 151 159 136','#47bdac',2.8);
                        line('M115 125Q124 135 133 126M135 121Q143 129 150 126M113 135Q121 143 130 135','#ffa95c',2.5);
                    }
                },3);
            });
            joint(87,120,(call ? .22 :0)+rock*.037,()=>{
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
                    shape('M44 87Q52 110 42 138L53 132L51 150L66 137L70 154L80 139L95 152L95 136L116 145L110 129L128 135Q102 102 99 73Z',gold,73,110,43);
                    line('M61 105Q63 117 57 128M71 109L71 136M82 111Q84 124 87 132M93 112Q97 119 104 127','#ffd77c',3);
                    shape('M44 61Q25 49 32 31L43 38Q43 19 51 17L59 32Q65 14 73 13L76 31Q84 20 92 21L90 36Q101 27 110 33Q114 55 86 63Z',red,69,41,37);
                    shape('M44 81C39 99 22 118 42 123Q62 126 54 89Z',crimson,46,105,21);
                    shape('M34 73Q37 47 69 48Q99 48 102 81L109 95L96 92L97 106Q78 98 52 99Q31 94 34 73Z',sun,68,75,37);
                    line('M45 46Q56 41 65 42','#ff9080',2.7);
                    oval(84,90,7.5,9,'#fff1c4',.3,2.2);
                    eye(59,71,9.7);cheeks(71,88,8);shine(72,56,.7,.18);
                    bill(38,83);
                }
            });
        }
        leg(true);leg(false);
        if(duck)mallard();else fowl();
    }
    return {draw,stride,toes};
})();

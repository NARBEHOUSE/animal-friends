// Original side-facing animals for the farm and the big cats. One design
// square is 256 units. The visible hoof/paw line is shared by every pose.
window.NAF = window.NAF || {};
NAF.Pasture = (() => {
    'use strict';
    const colors = {
        sheep:['#fff6de','#edc7a4'], goat:['#fff3d3','#f2c080'],
        cow:['#fffaed','#5d4354'], bull:['#9b563f','#643942'],
        pig:['#ffa5aa','#ff7489'], horse:['#c27947','#683535'],
        llama:['#ffe8bd','#cb8655'], zebra:['#fffdf3','#372f44'],
        dog:['#eaa456','#8f4c30'], cat:['#ffa250','#ba4f2c'],
        lion:['#ffbb54','#ad552b'], tiger:['#ff9338','#39283c'],
        leopard:['#ffce64','#673932']
    };
    const ink='#422d41', ivory='#fff6df', cocoa='#54354b';
    function draw(c,id,pose) {
        const [fur,mark]=colors[id];
        const is=(...list)=>list.includes(id);
        const horse=is('horse','zebra'), sheep=id==='sheep', llama=id==='llama';
        const feline=is('lion','cat','tiger','leopard'), paws=feline||id==='dog';
        const pig=id==='pig', cattle=is('cow','bull');
        const happy=pose==='happy', call=pose==='call';
        const frame=pose.startsWith('stride') ? Number(pose[6]) :
            pose==='stepLeft'? 1 : pose==='stepRight'? 5 : -1;
        const dog=id==='dog', cat=id==='cat', tiger=id==='tiger', leopard=id==='leopard';
        const pet=dog||cat;
        const bull=id==='bull', cow=id==='cow', goat=id==='goat', zebra=id==='zebra';
        const walking=frame>=0;
        const angle=walking?frame*Math.PI/4:0;
        const sway=Math.sin(angle);
        // Only the tip swings. The two edges of the tail stay joined to the
        // back and the rear thigh, even when the near paw reaches forward.
        const wag=pet ? (happy?-4:sway*(dog?5:4)) : 0;
        const bob=walking?1.45*Math.cos(2*angle):0;
        const back=horse?90:llama?105:goat?97:paws?(cat?118:109):pig?108:bull?87:95;
        const belly=horse?157:llama?163:goat?164:paws?(cat?175:169):pig?189:sheep?185:180;
        const dark={
            cow:'#dfbcab',bull:'#693437',sheep:'#efc59a',goat:'#d6995e',
            horse:'#874236',zebra:'#c3b6c9',llama:'#d3996a',pig:'#e06077',
            dog:'#bb6131',cat:'#de6338',tiger:'#cf5326',lion:'#d67f2b',leopard:'#e28b39'
        }[id];
        function place(x,y,r,fn){
            c.save(); c.translate(x,y); c.rotate(r); fn(); c.restore();
        }
        function paint(p,a,width=3,edge=ink){
            if(a){c.fillStyle=a;c.fill(p);}
            if(width){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p);}
            return p;
        }
        const shape=(d,a,w,edge)=>paint(new Path2D(d),a,w,edge);
        const line=(d,w=3,a=ink)=>shape(d,null,w,a);
        const oval=(x,y,rx,ry,a,w=0,rot=0)=>{
            const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,Math.PI*2);return paint(p,a,w);
        };
        function gradient(top,bottom,...stops){
            const g=c.createLinearGradient(0,top,0,bottom);
            for(const [n,col] of stops)g.addColorStop(n,col);
            return g;
        }
        function coat(top,bottom,base=fur,shadow=dark){
            return gradient(top,bottom,[0,base],[.52,base],[1,shadow]);
        }
        function clip(p,fn){
            c.save();c.clip(p);fn();c.restore();
        }
        function under(p,fn){
            clip(p,fn);paint(p,null);
        }
        function wool(x,y,rx,ry,n,r,base){
            const p=new Path2D();
            for(let i=0;i<n;i++){
                const a=i*Math.PI*2/n, mid=a+Math.PI/n;
                if(!i)p.moveTo(x+rx,y);
                const depth=r*(i%2?1:1.18);
                p.quadraticCurveTo(x+(rx+depth)*Math.cos(mid),y+(ry+depth)*Math.sin(mid),
                    x+rx*Math.cos(a+Math.PI*2/n),y+ry*Math.sin(a+Math.PI*2/n));
            }
            p.closePath();return paint(p,base);
        }
        function rosette(x,y,r,t){
            place(x,y,t,()=>{
                c.scale(r,r);
                oval(0,0,4.3,3.9,'#df803d');
                line('M-5 2Q-7-4-1-4M3-3Q8-1 4 3L1 4',3.5,mark);
            });
        }

        // Left-facing walk, redrawn from the stance and swing phases in
        // Muybridge's Animal Locomotion (plates 575 and 669). During support
        // a paw travels back by equal increments, with no vertical travel.
        // The far pair follow half a cycle later. Llamas walk close to a lateral pace.
        const reach=horse?18:pig?12:16;
        function leg(hind,far) {
            const n=(frame+(hind?0:llama?7:6)+(far?4:0))%8;
            const dx=walking?reach*[-1,-.5,0,.5,1,.96,.24,-.7][n]:far?-7:3;
            const lift=walking?[0,0,0,0,0,.47,1,.65][n]:0;
            const roll=walking?[0,0,0,0,0,-.36,-.37,.08][n]:0;
            const foot=225-lift*(pig?10:horse?19:15);
            const anchor=hind?192:paws?101:horse?101:104;
            const x=anchor-(far?12:0);
            const y0=(hind?back+14:back+17)+bob;
            const k=horse?5.4:goat||llama?5.8:bull?9:paws?7.4:7;
            const w=hind?(horse?23:pig?21:bull?24:20):(bull?20:horse||goat||llama?14:17);
            // Hoof, fetlock, carpus or hock, then elbow/stifle. The hind
            // hock angles aft even when reaching. The fore knee flexes forward.
            const a=dx+(hind?3:-4), f=foot-10;
            const fx=a+(horse?3:paws?1:2)+roll*6, fy=f-(horse?7:5);
            const kx=dx*.59+(hind?(horse?9:8)+3*lift:-2-8*lift);
            const ky=(pig?198:sheep?194:horse?181:189)+bob*.25-lift*(pig?7:10);
            const jx=dx*.21+(hind?-2:3)-lift*(hind?4:5);
            const jy=belly-(hind?17:14)+bob-lift*(pig?7:5);
            const haunch=pet && hind && !far;
            const outside=`C${jx+w} ${jy-6} ${haunch?21:w+4} ${y0+7} ${w-3} ${y0}`;
            place(x,0,0,()=>{
                // Stroke the sides only. The upper muscle merges into the coat,
                // erasing the belly seam across the front of the near shoulder.
                const limb=new Path2D(`M${-w+3} ${y0}
                    C${-w-8} ${y0+14} ${jx-w} ${jy-8} ${jx-w*.79} ${jy+2}
                    C${jx-w*.66} ${jy+13} ${kx-k-1} ${ky-7} ${kx-k} ${ky}
                    Q${kx-k+2} ${ky+6} ${fx-k} ${fy-2}
                    Q${fx-k-1} ${fy} ${a-k} ${f+5} L${a+k} ${f+5}
                    Q${fx+k+2} ${fy+3} ${fx+k} ${fy-1}
                    L${kx+k} ${ky+4} Q${kx+k+2} ${ky} ${kx+k} ${ky-4}
                    C${kx+k-1} ${ky-11} ${jx+w*.8} ${jy+9} ${jx+w*.91} ${jy}
                    ${outside}`);
                const limbBase=gradient(y0,foot,[0,far||haunch?fur:fur+'00'],[.23,fur],[.46,fur],[.86,sheep?mark:dark],[1,dark]);
                paint(limb,limbBase,0);
                clip(limb,()=>{
                    if(is('horse','goat','dog','cat','tiger','leopard','lion')){
                        oval(a,foot,28,horse?27+(hind?5:-5):paws?18:23,ivory);
                    }
                    if((tiger||cat||zebra)&&!far){
                        const stripe=hind?'M27 2Q6 6-10 26Q8 14 26 12ZM25 18Q7 21-4 39Q12 27 27 27Z':
                            'M-24 6Q-6 12 2 30Q-13 18-26 16ZM-26 24Q-8 29 8 44Q-11 38-26 33Z';
                        place(0,y0,0,()=>{
                            if(cat)c.scale(1,.65);
                            shape(stripe,mark,0);
                        });
                    }
                    if(tiger||zebra){
                        for(let j=0;j<2;j++){
                            const u=kx+(jx-kx)*j*.45;
                            place(u,ky-j*12+1,j%2?-.19:.15,()=>{
                                if(j%2)c.scale(-1,1);
                                shape('M-24-5Q-8-4 5 0Q-6 3-23 2Z',mark,0);
                            });
                        }
                    }
                    if(leopard){
                        rosette(jx-3,jy-9,.88,-.3);
                        for(const [u,v] of [[jx+9,jy+2],[kx-6,ky-7],[kx+1,ky+4]])oval(u,v,3,3.5,mark);
                    }
                    if(cow&&!far)place(jx+(hind?2:-3),jy-(hind?26:23),hind?-.31:.33,()=>{
                        c.scale(hind ? .93:.81,hind ? .93:.83);
                        shape('M-15-4C-13-16 1-9 5-16Q20-20 17-2Q11 2 14 9C10 23-19 20-15-4',mark,0);
                    });
                    if(sheep)place(jx,jy+4,0,()=>{
                        shape('M-24-14L-20-2Q-13 5-8 2Q1 10 8 2Q17 7 23-4L22-14',fur,0);
                        line('M-20-2Q-13 5-8 2Q1 10 8 2Q17 7 23-4',2.1,'#deb48d');
                    });
                    if(far)paint(limb,'#47223954',0);
                    else {
                        shape(`M${-w-8} ${y0+10}Q${jx-3} ${jy+5} ${kx+1} ${ky-1}
                            L${fx+1} ${fy}L${fx+30} ${fy+10}V${y0+8}Z`,
                            gradient(y0+18,Math.max(y0+39,jy+1),[0,'#88434100'],[1,'#70354221']),0);
                        line(`M${kx-k*.54} ${ky+6} L${fx-k*.56} ${fy-2}`,2,'#fffbe884');
                    }
                });
                const edge=gradient(y0,jy+8,[0,ink+'00'],[.28,ink+'33'],[.85,ink]);
                paint(limb,null,2.9,far?ink:edge);
                if(haunch)line(`M${jx+w*.91} ${jy} ${outside}`,2.9);
                place(a,foot,roll,()=>{
                    if(paws){
                        shape('M-8-11Q-18-10-16-3Q-15 0-10 0H6Q12-2 8-10Q2-15-8-11Z',far?'#c8aa95':ivory,2.5);
                        line('M-11-1Q-11-4-9-5M-5-1Q-5-4-3-5',1.5);
                    }else if(llama){
                        shape('M-8-10Q-15-5-13-1Q-11 1 6 0Q10-3 6-10Z',far?'#805754':'#b77a51',2.5);
                        line('M-6-6L-9-1',1.6);
                    }else{
                        if(!horse)c.scale(goat ? .86:1,1);
                        shape(horse?'M-7-12Q1-14 7-11L9-3Q9 0 6 0H-12Q-17 0-7-12Z':
                            'M-8-11Q0-13 7-11L10-3Q10 0 6 0H-12Q-16-1-8-11Z',far?ink:cocoa,2.3);
                        if(!horse)line('M-5-1L-2-8',1.7,'#d78f85');
                        line('M-9-4L-6-8',1.6,'#db9d85');
                    }
                });
            });
        }
        function tail(){
            if(pet)return; // part of the continuous back contour below
            place(199,back+21+bob,(sway*.094+(happy?-.09:0))*(horse||feline ? .45:1),()=>{
                if(sheep)wool(18,19,12,15,6,8,fur);
                else if(llama)shape('M-5-3Q28-14 31 21L24 17L23 24Q10 13-5 13Z',fur);
                else if(goat)shape('M-3 8Q18 11 29-15L21-14L23-20Q7-19-5-7Z',fur);
                else if(pig){
                    const d='M5 12C39 9 33-19 22-9C13 1 31 8 42-6';
                    line(d,9);line(d,4,fur);
                }else if(zebra){
                    const d='M4-6Q29-3 28 39';
                    line(d,11);line(d,6,fur);
                    shape('M28 29C40 41 31 55 44 68Q26 71 22 56L21 62Q14 47 28 29Z',mark);
                    line('M28 38Q23 52 34 63',2,'#a48f91');
                }else if(horse){
                    shape('M-3-10C26-20 34 6 32 30Q30 54 46 65Q31 67 26 60L30 67C8 63 15 32 12 23Q11 9-1 9Z',
                        coat(-6,66,mark,'#452837'));
                    line('M8-4Q25 2 24 28Q24 43 30 51 M19 33Q18 48 23 55',2.7,'#ffc89b66');
                }else if(feline){
                    const d='M3-11C34-11 26 36 32 51Q35 59 42 52';
                    if(id==='lion'){
                        line(d,12);line(d,6,fur);
                        shape('M38 56Q33 43 48 35Q53 54 38 56Z',mark);
                    }else{
                        line(d,16);line(d,10,fur);
                        line('M32 51Q35 59 42 52',10,mark);
                        for(const [x,y,t] of [[22,1,-.5],[27,13,-.2],[29,25,-.11],[30,38,-.04]]){
                            place(x,y,t,()=>line('M-4 0H4',4,mark));
                        }
                    }
                }else{
                    const d='M3-6Q31-6 29 49';
                    line(d,10);line(d,4.6,fur);
                    shape('M29 43Q43 61 21 78L22 71Q11 59 29 43Z',mark);
                    line('M29 51Q23 59 25 65',2,'#ffbd9477');
                }
            });
        }

        function torso(){
            if(sheep){
                wool(145,136,74,46,15,17,coat(80,198));
                line('M113 160q4 8 13 6q8 10 17-1M176 111q12-10 20 3M151 145q6 10 15 3',3,'#e2c3a2');
                line('M123 108q10-10 23-2M141 129q9-7 18 0',5,'#fff');
                return;
            }
            // Keep the neck and chest on one silhouette. Changing the coat
            // pattern must not leave an outline across the withers or throat.
            let profile;
            if(horse)profile='M54 77Q74 25 101 54Q120 90 139 92Q152 96 176 90C234 77 230 161 191 154Q170 147 143 157Q93 168 75 140C65 126 77 97 54 77Z';
            else if(llama)profile='M60 61L91 56Q86 107 124 107Q148 110 182 105C238 92 230 168 193 164Q168 152 145 162Q86 177 69 137Q59 120 60 61Z';
            else if(pig)profile='M56 128Q125 103 171 111C235 115 239 182 193 185Q174 183 142 188C83 197 47 172 56 128Z';
            else if(cattle)profile=bull?
                'M64 90Q91 75 120 87Q146 101 185 94C232 88 232 177 191 174Q167 167 140 177Q88 193 69 163Q53 135 64 90Z':
                'M63 95Q85 84 120 95C145 105 174 88 205 100Q229 110 214 159Q207 177 186 174Q170 168 148 179C95 193 60 170 63 95Z';
            else if(pet){
                // Follow the spine straight into the tail, then meet the
                // near thigh at (192+17, back+14). Tuck the rest of the
                // contour under that leg so there is no second rump behind it.
                const tailEdge=dog?
                    `C212 109 ${226+wag} 94 ${222+wag} 68
                     C${242+wag} 79 ${247+wag} 111 206 118`:
                    `C214 117 ${222+wag*.6} 102 ${222+wag*.7} 84
                     C${222+wag} 66 ${216+wag} 58 ${207+wag} 60
                     C${197+wag} 63 ${194+wag} 49 ${204+wag} 46
                     C${225+wag} 39 ${237+wag} 61 ${237+wag*.7} 85
                     C${237+wag*.5} 109 226 122 206 127`;
                profile=`M55 125Q83 ${back-22} 123 ${back+2}Q142 ${back+8} 174 ${back}
                    C182 ${back-2} 189 ${back} 195 ${back} ${tailEdge}
                    Q207 ${back+10.5} 209 ${back+14}
                    L190 ${belly-7}Q170 ${belly-12} 146 ${belly-3}
                    Q72 ${belly+15} 55 125Z`;
            }
            else if(paws)profile=`M55 125Q83 ${back-22} 123 ${back+2}Q142 ${back+8} 174 ${back}
                C232 ${back-16} 234 ${belly+5} 190 ${belly-7}Q170 ${belly-12} 146 ${belly-3}
                Q72 ${belly+15} 55 125Z`;
            else profile='M58 87L91 74Q111 105 181 97C234 88 232 164 190 158Q168 153 145 163Q77 176 65 134Z';
            const p=shape(profile,coat(back-6,belly),0);
            under(p,()=>{
                if(!horse)shape(`M85 ${belly-4}Q112 ${belly-17} 151 ${belly-10}
                    Q177 ${belly-6} 198 ${belly-10}V203H85Z`,gradient(belly-14,belly+2,[0,'#fff4d900'],[1,'#fff4d99e']),0);
                if(cow){
                    shape('M104 77Q110 132 145 119C160 116 152 100 177 86Z',mark,0);
                    shape('M136 162Q127 153 143 147C155 135 166 142 161 155C158 164 153 160 145 167Q139 170 136 162',mark,0);
                }
                if(bull)shape('M54 67Q83 110 97 115Q127 107 145 85L124 73Z',mark,0);
                if(dog){
                    place(wag,0,0,()=>{
                        shape('M215 57H248V94Q236 86 230 92L229 88Q223 94 215 94Z',ivory,0);
                    });
                    line(`M207 111 Q${220+wag*.5} 108 ${225+wag} 97`,2.5,'#fff3c584');
                    shape('M130 99Q134 129 159 126Q179 124 188 102L183 93Z',mark,0);
                    shape('M61 129Q89 141 92 172L57 159Z',ivory,0);
                }
                if(goat||llama)shape('M145 82Q152 126 181 116Q208 114 213 91Z',mark,0);
                if(cat||tiger||zebra){
                    if(cat){
                        shape(`M185 32H248V64Q${228+wag} 60 ${215+wag} 68L185 64Z`,ivory,0);
                        for(const [x,y,r] of [[219,115,.86],[227,103,.34],[229.5,89,.03],[228,75,-.19]]){
                            place(x+wag*(125-y)/50,y,r,()=>line('M-7 0Q0-2 7 0',3.8,mark));
                        }
                    }
                    const count=zebra?7:tiger?6:4;
                    for(let i=0;i<count;i++)place(119+i*(94/count),back-7,(i-2)*.135,()=>{
                        const length=zebra?60-i%2*10:tiger?48-i%2*11:32-i%2*8;
                        shape(`M-8-6Q-7 ${length*.56} 2 ${length} Q-1 ${length*.5} 6 8L9-5Z`,mark,0);
                        if(tiger&&i%2)shape('M5 4Q5 26 13 32L9 4Z',mark,0);
                    });
                }
                if(leopard)for(const [x,y,r,t] of [[123,119,.8,.3],[142,133,1.1,-.6],[165,119,.9,.8],[184,114,.8,0],[209,125,.8,.6],[123,149,1,-.4],[146,158,.8,.5],[162,142,1.1,.2]])rosette(x,y,r,t);
                if(!zebra&&!tiger&&!leopard)line(`M119 ${back+6}Q148 ${back+13} 174 ${back+5}`,3,'#fffdeb47');
            });
            if(horse){
                if(zebra){
                    shape('M70 47L76 34L80 38L89 35L91 39L101 39L101 44L111 44L111 49L117 51L117 55L124 59L122 62L129 69L127 72L134 79L133 83L147 96Q120 104 97 67Z',mark,2.5);
                    shape('M108 57Q87 90 63 94Q90 92 114 69ZM116 75Q98 100 67 105Q97 105 122 86ZM126 89Q109 112 72 118Q107 117 134 95Z',mark,0);
                }else{
                    shape('M59 49C87 28 110 42 122 66Q135 89 150 91L139 94L151 104Q125 103 111 91L116 98Q98 94 95 65Z',mark);
                    line('M84 49Q108 52 118 77 M102 65Q112 88 129 94',2.6,'#fff3c064');
                }
            }

        }

        tail();
        leg(true,true);leg(false,true);
        place(0,bob,0,torso);
        leg(true,false);leg(false,false);
        if(cattle||dog)place(0,bob,0,()=>{
            const neck=cattle?'M64 124Q79 153 106 105':'M63 136Q78 160 106 121';
            line(neck,9);line(neck,5.2,bull?'#49a6ae':'#d64447');
            place(79,cattle?136:145,.08,()=>{
                if(cattle){
                    oval(0,11,5,5,'#ee8433',2);
                    shape('M-6 5Q0-2 6 5L9 12Q-1 15-9 12Z','#ffce48',2);
                    line('M-3 6L-4 9',2,ivory);
                }else oval(0,3,5,6,'#ffc141',1.8);
            });
        });
        // The lion's mane grows over the near shoulder, never behind the leg.
        if(id==='lion')place(0,bob,0,()=>{
            shape('M18 100Q13 79 36 71Q39 48 66 52L74 43L79 50Q107 43 119 63L125 61Q143 74 140 97L147 94Q151 118 139 127L145 129Q139 154 116 159L119 166Q102 175 91 172L85 181Q65 181 51 165L47 171Q29 163 26 147L17 149Q6 136 14 119L9 120Q7 107 18 100Z',coat(45,176,'#bd5929','#843132'));
            shape('M26 84Q36 57 63 62Q94 44 123 83L115 82Q139 104 124 132L122 124Q117 149 89 158L90 151Q58 166 32 140L34 144Q13 133 21 109Z','#dd7633',0);
            line('M29 83Q35 69 51 66M89 58Q108 60 116 73M132 99Q137 109 130 118M102 161Q118 158 122 146',3,'#ffb5589e');
        });
        const headY=llama?68:horse?80:bull?94:pig?124:paws?110:goat?89:97;
        const pitch=call ? .105:happy?-.065:walking ? .032*Math.sin(angle*2+.35):0;
        place(horse?72:llama?67:paws?65:66,headY+bob-(call?4:0),pitch,()=>{
            const scale=horse ? .9:llama ? .87:paws?(cat ? .95:dog ? .92:.89):bull ? .96:.93;
            c.scale(scale,scale);
            if(horse){
                // Sloped frontonasal profile, cheek, chin and two separate ears.
                shape('M-12-30Q-26-40-20-61Q-6-56 0-35Z',fur);
                shape('M5-30Q4-53 18-63Q26-41 13-27Z',fur);
                shape('M11-39Q11-49 17-56L16-40Z','#dc7770',0);
                const head=shape('M-24-30C-5-44 21-39 28-22C39 5 21 24-4 23L-30 44C-45 55-68 44-63 29Q-60 19-47 7L-39-8Q-34-23-24-30Z',coat(-32,46),0);
                under(head,()=>{
                    if(zebra){
                        shape('M-2-42Q-4-19-17-12Q-2-14 9-34Q7-15-5 1Q11-7 19-26Q15-12 5 0Q26-10 30-30Z',mark,0);
                        shape('M6 9Q21 2 32-11L37-1Q24 7 6 9M4 19Q24 14 32 4L34 13Q21 21 4 19',mark,0);
                    }else{
                        shape('M-31-27Q-12-32-21-15Q-32-5-42 21L-54 13Q-37-15-41-22Z','#ffedd2',0);
                        oval(8,7,12,8,'#ec8d6b88',0,-.25);
                    }
                    shape('M-65 9Q-34 11-31 26Q-29 38-20 44L-44 57L-74 50Z',zebra?'#514056':'#f1b983',0);
                    line('M-63 36Q-52 42-42 34',2.4,zebra?ivory:ink);
                    if(call){
                        shape('M-61 37Q-51 39-42 34Q-47 49-61 37Z',cocoa,1.7);
                        oval(-51,40,3,1.25,'#ff968b');
                    }
                    oval(-51,26,4.8,3.1,zebra?'#21192e':'#874d48',1.2,-.55);
                    line('M-57 24Q-53 18-48 20',1.8,'#fff9dfad');
                });
                shape('M-36-16Q-47-34-25-42Q-11-47 4-34Q-14-37-17-25L-20-29Q-27-19-36-16Z',mark,2.2);
                line('M-34-24Q-31-33-19-36',2,'#fff0c577');
                eye(-13,-4,7.9);
                if(!zebra)line('M-2 12Q5 20 15 10',1.8,'#66314b70');
                return;
            }
            if(cattle){
                for(const sign of [-1,1]){
                    place(sign*(bull?25:23),-24,0,()=>{
                        c.scale(sign*(bull?1:.64),bull?1:.7);
                        shape('M-9-1Q15-7 26-32C34-12 20 9 0 14Z',coat(-33,12,ivory,'#e5b17a'));
                    });
                    place(sign*32,-11,sign*(.1+sway*.037),()=>{
                        c.scale(sign,1);
                        shape('M-3-6Q13-20 29-6Q17 12-1 5Z',cow?mark:fur);
                        shape('M4-3Q13-12 24-5Q13 3 7 1Z','#ffa79b',0);
                    });
                }
                const head=shape(bull?
                    'M-40-13Q-42-42-5-44Q45-46 47-9Q48 40 2 42Q-49 42-40-13Z':
                    'M-37-14Q-30-44 3-41Q36-41 40-11Q44 31 4 42C-35 50-47 26-37-14Z',coat(-42,42),0);
                under(head,()=>{
                    if(cow)shape('M14-45C-5-24-2 12 23 19Q36 22 43 7L48-44Z',mark,0);
                    else shape('M-12-38L-2-19L7-37Z','#e9975a',0);
                });
                shape('M-16-34Q-24-47-12-52Q-10-45-2-49Q7-58 8-47Q22-50 15-35',bull?mark:fur,2.4);
                eye(-27,-8,7.1);eye(10,-8,8);
                cheeks(27,7,8);
                const snout=shape('M-45 15C-42-2-6-2 11 5C33 14 20 37 2 39C-24 44-50 38-45 15Z',coat(1,43,cow?'#ffb7b0':'#d9887c','#e67879'),2.7);
                clip(snout,()=>{
                    line('M-37 12Q-27 4-14 6',2.8,'#fff1d5aa');
                    oval(-29,16,4,5,cocoa,0,.42);oval(-2,16,4,5,cocoa,0,-.42);
                    smile(-15,28,.78);
                });
                return;
            }
            if(pig){
                shape('M-36-14Q-56-38-45-54Q-27-57-13-31',mark);
                const head=shape('M-46-6Q-41-45-3-46Q44-47 47-4Q49 44-4 43Q-57 45-46-6Z',coat(-48,43),0);
                under(head,()=>{
                    oval(-10,26,36,16,'#ffd4be73');
                    line('M-33-24Q-23-36-9-37',4,'#fff9e772');
                });
                shape('M13-34Q30-61 42-54C50-50 48-29 34-16',fur);
                shape('M21-34Q27-44 41-49Q43-35 35-22Z','#e76d7f',0);
                eye(-29,-7,7.3);eye(10,-7,8.5);
                oval(27,10,9,6,'#f3677a99');
                oval(-18,15,24,15,coat(0,33,'#ff8991','#e56578'),2.7,-.02);
                line('M-34 10Q-29 5-20 6',2.5,'#fff4d89e');
                oval(-27,15,3.6,5,cocoa);oval(-9,15,3.6,5,cocoa);
                smile(-13,33,.64);
                return;
            }
            if(sheep||goat||llama){
                if(goat){
                    shape('M-29 22Q-36 37-20 58L-16 50L-10 56Q-1 45-5 17Z',mark);
                    line('M-24 39Q-24 45-21 47',2,'#fff4c2');
                    for(const s of [-1,1])place(s*21,-27,0,()=>{
                        c.scale(s,1);
                        shape('M-9 4C-10-21 5-40 22-42Q6-24 9 6Z',coat(-42,8,ivory,'#c58e60'));
                        line('M-4-14L6-12M1-25L8-21',1.7,'#b78562');
                    });
                }
                if(llama){
                    for(const s of [-1,1])place(s*21,-24,0,()=>{
                        c.scale(s,1);
                        shape('M-8 0C-7-15 6-21 2-39Q26-28 10 0Z',fur);
                        shape('M-3-4Q7-15 6-29Q17-19 6-5Z','#f19189',0);
                    });
                }else{
                    place(-31,-16,-.27,()=>{
                        shape('M4-8Q-20-10-29 9Q-7 18 6 3Z',sheep?mark:fur);
                        shape('M0-3Q-14-6-23 7Q-4 10 0-3Z','#ef9685',0);
                    });
                }
                const face=sheep?'#f2c09b':fur;
                shape('M-39-10Q-36-41 1-40C53-40 46 19 16 31Q-22 61-39 24Q-46 11-39-10Z',
                    coat(-39,44,face,sheep?'#c28265':dark));
                if(!llama)place(31,-19,.28+sway*.04,()=>{
                    shape('M-2-5Q18-14 34 9Q11 17-1 5',sheep?mark:fur,2.7);
                    shape('M3-1Q17-6 28 7Q10 9 3-1Z','#f29082',0);
                });
                if(sheep||llama){
                    c.save();if(llama)c.scale(.83,1);
                    wool(-2,-31,37,15,10,12,coat(-54,-10));
                    line('M-18-29q7-10 16-4q3 6-3 8M9-36q8-6 12 2',2.3,'#cf9b6f');
                    c.restore();
                }else{
                    shape('M-15-34Q-6-49-2-43Q5-55 16-42Q0-41 6-28Q0-33-9-29',mark,2);
                    shape('M-6-11Q4-26 23-18Q30 9 13 12Q8-2-6-11',mark,0);
                }
                eye(-29,0,6.6);eye(8,0,7.5);
                cheeks(23,12,7);
                oval(-13,23,llama?22:19,15,sheep?'#ffe0bb':'#fff4da');
                nose(-14,17,.71,ink);line('M-14 20V24',1.6);
                smile(-14,24,.63);
                return;
            }
            if(dog){
                // Far ear behind the head, near ear above the cheek. Anchor
                // each swing to the ear root rather than rotating its tip.
                place(-33,-30,.1+sway*.09,()=>{
                    shape('M8 0C-12-5-26 34-17 47Q-10 56 7 43Z',mark);
                });
                const head=shape('M-41-6Q-37-42-1-43C39-45 49-9 37 20C21 51-43 43-44 15Z',coat(-44,42),0);
                under(head,()=>{
                    shape('M3-40C-14-10 1 16 23 4L42-10L31-39Z',mark,0);
                    shape('M-19-39Q-9-27-17 5L-4 9Q-12-16-8-39',ivory,0);
                });
                eye(-28,-6,7.5);eye(9,-6,8.5);
                cheeks(21,11,6);
                shape('M-41 11Q-37 4-25 5Q-15-3-5 5C17 1 23 24 6 34Q-12 47-35 33Q-49 23-41 11Z',ivory,0);
                line('M-41 11Q-49 23-35 33Q-20 43-5 39',2.9);
                nose(-15,11,1.02,ink);
                line('M-15 17V22',2);
                if(call){
                    shape('M-28 23Q-19 26-15 21Q-11 26-1 22Q-2 33-14 33Q-25 33-28 23Z',cocoa,1.8);
                    shape('M-22 29Q-15 26-7 29Q-7 38-15 38Q-22 38-22 29Z','#f88b8f',1.8);
                    line('M-15 29V32',1.2,'#bc4a67');
                }else line('M-29 21Q-25 30-15 22Q-8 29-1 21',2.1);
                place(26,-33,-.12+sway*.08,()=>{
                    shape('M-2 5Q2-7 13 0C30 11 37 53 25 59Q13 63 1 40Q-6 23-2 5Z',coat(0,59,mark,'#69373a'));
                    line('M6 5Q15 5 20 21',3.2,'#ffcd926e');
                });
                return;
            }
            if(cat){
                shape('M-40-11L-40-49Q-26-47-11-32ZM12-31Q28-45 40-51L41-8Z',fur);
                shape('M-35-20L-35-41L-20-30ZM20-30L35-42L36-21Z','#f98988',0);
            }else{
                for(const x of [-32,29]){
                    oval(x,-27,14,15,tiger?mark:fur,3);
                    oval(x,-27,8,9,tiger?ivory:'#d87565');
                }
            }
            const head=shape(tiger||id==='lion'?
                'M-43-5Q-39-41-4-41Q37-44 43-11L49 0L44-1L48 14L42 11Q34 35 9 38Q-12 49-32 34Q-49 24-46 6L-50 7Z':
                'M-43-3Q-40-40 0-40Q42-41 44-3Q54 37-6 41Q-54 40-43-3Z',coat(-40,44),0);
            under(head,()=>{
                shape('M-50 4Q-41 1-29 8Q-17 14-10 6Q-4 12 10 10Q29 3 50 1L29 50H-56Z',ivory,0);
                if(tiger||cat){
                    shape('M-27-41Q-27-30-17-19L-17-44M-12-44Q-11-30-5-20Q1-29 0-45M7-43L7-19Q18-29 18-43',mark,0);
                    shape('M49-17Q42-8 24-2Q33-3 49-7M47-1Q41 5 24 9Q39 11 52 5M49 12Q27 20 21 17Q29 23 47 19M-48-6L-37 1L-49 2M-50 6L-38 12L-51 12',mark,0);
                    if(tiger)shape('M-39-17Q-30-25-19-14L-25-11ZM1-14Q13-26 23-16L14-11Z',ivory,0);
                }
                if(leopard){
                    for(const [x,y] of [[-26,-24],[-11,-27],[-3,-21],[7,-30],[21,-22],[34,-2],[28,8]])oval(x,y,3.2,3.8,mark);
                    rosette(33,-12,.79,.2);
                }
            });
            eye(-29,-5,7.3);eye(9,-5,8.5);
            if(!tiger&&!leopard)cheeks(23,10,6);
            if(call) {
                shape('M-20 22Q-12 15 0 22Q-2 35-11 35Q-19 34-20 22Z',ink,2);
                oval(-10,31,5,2.4,'#ff9e97');
            }
            oval(-22,17,12,9,'#fffaf2');oval(1,17,13,9,'#fffaf2');
            line('M-24 22Q-17 29-10 21Q-3 29 5 21M-10 21V16',2.05,ink);
            nose(-10,13,cat ? .68:.94,cat||tiger?'#cb6763':'#563242');
            line('M11 18L39 15M12 23L38 28M-31 18L-51 14M-31 23L-50 27',1.55);
            if(!cat)for(const x of [-25,5]){
                oval(x,15,1.1,1.1,cocoa);oval(x+3,18,1,1,cocoa);
            }
        });
        function eye(x,y,r){
            if(happy){line(`M${x-r} ${y+2}q${r} ${-r*1.4} ${r*2} 0`,3);return;}
            oval(x,y+1,r*1.07,r*1.3,'#82445833');
            oval(x,y,r*1.03,r*1.21,'#fffde9');
            oval(x-.8,y,r*.86,r*1.08,'#875544',1.5);
            oval(x-1,y-1,r*.76,r*.94,'#34203c');
            oval(x-r*.36,y-r*.49,r*.32,r*.32,'#fff');
            oval(x+r*.22,y+r*.11,r*.16,r*.16,'#ffefd0');
            if(!sheep&&!llama&&!tiger)line(`M${x-r*.67} ${y-r*1.46} q4-3 8-1`,1.85,ink);
        }
        function cheeks(x,y,r){oval(x,y,r,r*.48,'#fa938b99');}
        function nose(x,y,s,color){place(x,y,0,()=>{c.scale(s,s);shape('M-10-4Q0-8 10-4Q10 1 0 7Q-10 2-10-4Z',color,1.8);oval(-4,-2.9,2.55,1.27,'#fff1e360',0,-.19);});}
        function smile(x,y,s){
            place(x,y,0,()=>{
                c.scale(s,s);
                if(call){oval(0,2,10,9,cocoa,2);oval(-1,6,6,3,'#ff958f');}
                else line('M-11-1Q0 9 11-1',4.2);
            });
        }
    }
    return {has:id=>Object.hasOwn(colors,id),draw};
})();

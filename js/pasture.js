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
        const step=frame<0?0:frame/8, pulse=frame<0?0:Math.sin(step*Math.PI*2);
        const bob=pulse*pulse*2;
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
        function shade(a,top,bottom) {
            const g=c.createLinearGradient(0,top,0,bottom);
            g.addColorStop(0, '#fff5d9');g.addColorStop(.22,a);g.addColorStop(.77,a);
            g.addColorStop(1,a===ivory||a==='#fff6de'?'#e6ba90':a);
            return g;
        }
        const under=(p,fn)=>{c.save();c.clip(p);fn();c.restore();paint(p,null);};
        function wool(x,y,rx,ry,n,r,base){
            const p=new Path2D();
            for(let i=0;i<n;i++){
                const a=i*Math.PI*2/n, mid=a+Math.PI/n;
                const point=[x+rx*Math.cos(a),y+ry*Math.sin(a)];
                if(!i)p.moveTo(...point);
                p.quadraticCurveTo(x+(rx+r)*Math.cos(mid),y+(ry+r)*Math.sin(mid),
                    x+rx*Math.cos(a+Math.PI*2/n),y+ry*Math.sin(a+Math.PI*2/n));
            }
            p.closePath();return paint(p,base);
        }

        const back=horse?98:llama?102:paws?116:pig?116:97;
        const legColor=fur;
        // Lateral sequence. Support lasts about 60% of the walking cycle.
        // The foot rolls back under the shoulder while planted and only
        // lifts on the return. Hind hocks fold back, front knees fold forward.
        function leg(hind,far) {
            const phase=(step+(hind?0:.75)+(far?.5:0))%1;
            const swing=frame<0?0:Math.max(0,(phase-.6)/.4);
            const lift=Math.sin(swing*Math.PI);
            const dx=frame<0?0:(phase<.6?(phase/.6-.5)*27:13.5*Math.cos(swing*Math.PI));
            const x=hind ? (far?174:191) : (far?93:108);
            const y=225-lift*(pig?9:15);
            const groundX=dx+(hind?3:-3)+(frame<0?(far?-6:4):0);
            const h=back+bob+(hind?26:36)+(sheep?9:0);
            const legWidth=horse?5.6:pig?8.6:paws?7.1:7.5;
            const top=hind?(pig?16:19):(horse?12:pig?14:13);
            const kx=dx*.52+(hind?1:-1)*((hind?6:1)+lift*(hind?6:11));
            const ky=h+(y-h)*(hind?.63:.54);
            const col=legColor;
            const dir=hind?1:-1;
            // A single open contour from shoulder or hip to hoof and back.
            // Its fill replaces the belly edge, with no enclosing line at the top.
            place(x,0,0,()=>{
                const k=legWidth, a=groundX;
                const limb=new Path2D(`M${-top+2} ${h+4}
                  C${-top-7} ${h+19} ${kx-k-5} ${ky-11} ${kx-k} ${ky-3}
                  Q${kx-k-1.5} ${ky+2} ${kx-k+1} ${ky+6}
                  L${a-k} ${y-8} Q${a} ${y-2} ${a+k} ${y-7}
                  L${kx+k} ${ky+4} Q${kx+k+2} ${ky} ${kx+k} ${ky-4}
                  C${kx+k+3} ${ky-12} ${top+5} ${h+20} ${top} ${h+2}`);
                const coat=c.createLinearGradient(0,h,0,y);
                coat.addColorStop(0,col);coat.addColorStop(.43,col);
                if (sheep) coat.addColorStop(.64,mark);
                coat.addColorStop(1,paws?ivory:sheep?mark:col);
                paint(limb,coat,0);
                c.save();c.clip(limb);
                const shade=c.createLinearGradient(0,h,0,y);
                shade.addColorStop(0,'#85404500');shade.addColorStop(.65,far?'#51284270':'#82424b1a');
                shade.addColorStop(1,far?'#4e2c4e82':'#7b3a421d');
                if(is('horse','cow','goat','dog','cat','tiger','leopard','zebra')) {
                    oval(a,y,24,horse?27:20,ivory);
                }
                if(is('tiger','zebra'))for(let j=0;j<2;j++)oval(kx,ky-15*j,17,3,mark,0,.13);
                if(id==='leopard')oval(kx,ky-12,4,5,mark);
                if(id==='cow'&&!far){
                    if(hind)oval(3,h+21,12,13,mark,0,-.3);
                    else oval(-4,h+22,14,12,mark,0,-.2);
                }
                paint(limb,shade,0);
                if(!far)line(`M${kx-k*.58} ${ky+6} L${a-k*.56} ${y-14}`,2.2,'#fffbe877');
                c.restore();
                paint(limb,null,2.9);
                place(a,y,dir*.13*lift,()=>{
                    if(paws) {
                        shape('M-8-10Q-17-9-15-2Q-15 0-11 0H6Q11-1 7-10Q0-14-8-10Z',far?'#c8aa95':ivory,2.3);
                        line('M-10-1L-9-4M-5-1L-4-4',1.45);
                    } else {
                        const pad=horse?.85:1;
                        c.scale(pad,1);
                        shape('M-8-11Q0-13 7-11L10-3Q10 0 6 0H-12Q-16-1-8-11Z',far?ink:cocoa,2.3);
                        if(!horse)line('M-7-1L-5-6',1.65,'#cf9491');
                        else line('M-8-4L-6-8',1.6,'#bf8e70');
                    }
                });
            });
        }
        leg(true,true);leg(false,true);
        function tail(){
            place(199,back+23+bob,(pulse*.12+(happy?-.18:0))*(horse?.38:1),()=>{
                if(sheep||llama||id==='goat'){
                    if(sheep)wool(19,13,12,15,6,7,fur);
                    else shape('M-2 8Q18 10 28-16Q14-18-3-7Z',fur);
                } else if(pig){
                    line('M0 13C38 5 34-17 23-10S24 10 39-3',6);
                    line('M0 13C38 5 34-17 23-10S24 10 39-3',2.5,mark);
                } else if(horse){
                    shape('M0-8Q30-21 31 26Q31 55 46 65Q15 75 14 29Q13 12-1 9Z',mark);
                    line('M8-3Q23 1 23 21T32 53',3,'#fff5cc55');
                } else if(feline||id==='dog'){
                    const d=id==='dog'?'M2 4Q35 6 32-24Q32-38 20-30':
                        'M4 8Q51 19 34-38';
                    line(d,id==='lion'?12:18);line(d,id==='lion'?6:12,fur);
                    if(id==='lion')shape('M33-32Q14-48 35-62Q50-57 33-32Z',mark);
                    else if(id!=='dog')line('M35-38Q37-28 37-21',12,id==='tiger'?mark:ivory);
                    if(is('tiger','cat'))line('M31-12L43-15M29 0L39 5',4,mark);
                } else {
                    line('M10 0Q37 22 25 57',9);line('M10 0Q37 22 25 57',4,fur);
                    shape('M25 50Q40 60 20 76Q13 63 25 50Z',mark);
                }
            });
        }
        tail();
        c.save();c.translate(0,bob);
        // Continuous haunch, flank and chest contours. The far legs sit
        // under the belly, behind their nearer partners.
        if (sheep) {
            wool(147,136,76,48,15,16,shade(fur,84,192));
            line('M100 154q-1 12 15 10q8 10 17-1M180 112q12-10 20 3M156 146q6 10 15 3',3,'#e2c3a2');
            line('M123 108q10-10 23-2M141 129q9-7 18 0',5,'#fff');
        } else {
            const bottom=horse?163:pig?190:paws?179:181;
            const body=shape(`M72 136Q70 ${back-14} 114 ${back}Q135 ${back+6} 175 ${back}
                C235 ${back-8} 235 ${bottom+5} 183 ${bottom-3}Q160 ${bottom-8} 138 ${bottom-1}
                Q68 ${bottom+10} 72 136Z`,shade(fur,back-7,bottom));
            under(body,()=>{
                oval(144,bottom+5,72,16,'#fff3d788');
                if(id==='cow'){
                    shape('M117 96Q130 126 152 115Q156 104 171 97Q175 79 146 75Z',mark,0);
                    shape('M138 161Q136 144 146 141Q162 132 165 150Q170 161 157 164Q141 172 138 161',mark,0);
                }
                if(is('tiger','zebra','cat')){
                    const n=id==='zebra'?8:4;
                    for(let j=0;j<n;j++)place(121+j*88/n,back-5,(j%2?.21:-.11),()=>{
                        shape('M-9 0L-7 19Q-8 34 0 53Q3 32 6 23L9 0Z',mark,0);
                    });
                }
                if(id==='leopard'){
                    for(const [x,y] of [[135,128],[155,151],[179,125],[199,149],[122,164],[171,168],[211,121]]){
                        oval(x,y,8,6,mark,0,.7);oval(x,y,4,3,fur);
                    }
                }
                if(id==='dog')oval(187,116,28,24,mark);
                if(id==='bull')oval(100,112,35,42,mark);
                if(id==='llama')oval(184,102,28,22,mark);

            });
        }
        if (llama) {
            shape('M59 68Q50 140 88 169Q95 175 111 157M101 106Q95 85 100 59',fur);
        }
        if (horse) {
            // The mane follows the crest and falls behind the withers.
            shape('M61 48C85 31 111 46 123 70Q132 88 149 93L135 94L147 105Q122 105 108 89L94 83Z',mark);
            line('M84 49Q108 52 118 77 M102 65Q112 88 129 94',2.6,'#fff3c050');
            shape('M58 81C80 92 57 139 89 158Q98 167 109 156L121 104Q111 78 95 60L78 54Z',fur,0);
            line('M63 98Q68 133 77 147M124 102Q111 72 94 59',3);
            if(id==='zebra')for(let j=0;j<3;j++)shape(`M${103+j*5} ${72+j*11}l-25 19 30-10Z`,mark,0);
        }
        if(id==='goat')shape('M43 125Q44 145 55 156L60 147L65 153L68 122Z',mark);
        if(cattle){
            shape('M76 91Q56 147 86 170Q96 175 105 162',fur);
            line('M66 126Q76 146 103 131',6,id==='cow'?'#c8473b':'#37678d');
            oval(84,144,5,6,'#ffcc54',1.6);
        }
        c.restore();
        leg(true,false);leg(false,false);
        // A lion's ruff covers the near shoulder. Keep it above both forelegs,
        // anchored to the chest through every stride and below the face.
        if(id==='lion') place(0,bob,0,()=>{
            wool(77,112,61,62,13,13,shade(mark,45,176));
            line('M25 94 Q28 69 52 65 M103 64 Q122 70 127 89 M123 137 Q120 151 103 157',3,'#ffb55888');
        });
        const headY=llama?75:horse?86:137-(sheep?36:cattle?36:paws?24:pig?12:41);
        place(horse?76:69,headY+bob-(call?4:0), (call?.13:happy?-.07:0)+pulse*.026,()=>{
            const face= sheep?'#edc9aa':fur;
            if(cattle||id==='goat'){
                for(const x of [-26,27]) place(x,-30,x>0?.42:-.42,()=>{
                    if (id==='cow') c.scale(.9,.66);
                    shape('M-9 4Q-9-20 0-36Q7-15 9 5Z',ivory);
                });
            }
            if(sheep){
                oval(-36,-9,24,10,mark,3,-.46);
                oval(-43,-7,12,5,'#e99f95',0,-.46);
            }else if(feline && is('cat')){
                shape('M-39-15L-41-51L-10-33ZM12-31L40-54L44-9Z',fur);
                shape('M-36-22L-37-41L-20-30ZM20-30L35-44L38-21Z','#f98988',0);
            }else if(feline){
                for(const x of [-31,29]){oval(x,-30,14,15,fur,3);oval(x,-29,8,9,'#d87565');}
            }else if(llama||id==='goat'){
                for(const x of [-16,22])place(x,-29,x>0?.34:-.27,()=>{
                    oval(0,-6,10,llama?22:19,face,3);
                    oval(0,-6,5,13,'#ed9c87');
                });
            }else if(pig){
                shape('M-37-15Q-54-37-38-53L-15-32M17-29L36-53Q53-37 41-15',mark);
            }else if(cattle){
                oval(-38,-14,21,10,fur,3,-.22);
                oval(39,-15,22,11,fur,3,.2); oval(43,-13,13,5,'#ffb7a9');
            }
            if(horse){
                // Profile. The bridge continues into the nose, and the lower
                // jaw joins the throat underneath the rounded cheek.
                const zebra=id==='zebra';
                shape('M-14 -30Q-27 -42 -20 -61Q-5 -56 1 -35Z',fur);
                shape('M5 -30Q4 -53 18 -63Q26 -41 13 -27Z',fur);
                shape('M11 -39 Q11 -49 17 -56 L16 -40Z','#d57975',0);
                const head=shape('M-24-30C-5-44 21-39 28-22C39 5 21 24-4 23L-30 44C-45 55-68 44-63 29Q-60 19-47 7L-39-8Q-34-23-24-30Z',shade(fur,-42,43));
                under(head,()=>{
                    if(zebra){
                        for(let j=0;j<3;j++)shape(`M${7+j*8} -37 q-2 18 -11 32 l18 -19Z`,mark,0);
                        line('M11 3L32 -9M14 13L32 3',4.5,mark);
                    } else {
                        shape('M-31-27Q-12-32-21-15Q-32-5-42 21L-54 13Q-37-15-41-22Z','#ffedd2',0);
                        oval(8,7,12,8,'#ed976e77',0,-.25);
                    }
                    shape('M-65 9Q-34 11-31 26Q-29 38-20 44L-44 57L-74 50Z',zebra?'#514056':'#f1b983',0);
                    line('M-63 36Q-52 42-43 35',2.4,zebra?ivory:ink);
                    if(call)shape('M-60 37Q-51 39-43 35Q-47 48-60 37Z',cocoa,1.7);
                    oval(-51,26,4.8,3.1,zebra?'#21192e':'#874d48',1.2,-.55);
                    line('M-57 24Q-53 18-48 20',1.8,'#fff9dfad');
                });
                shape('M-36-16Q-47-34-25-42Q-11-47 4-34Q-14-37-17-25L-20-29Q-27-19-36-16Z',mark,2.2);
                line('M-34-24Q-31-33-19-36',2,'#fff0c577');
                eye(-13,-4,7.9);
                line('M-2 12Q5 20 15 10',1.8,'#66314b70');
                return;
            }
            const head=oval(0,0,pig?50:feline?46:43,pig?44:41,shade(face,-46,43),3);
            under(head,()=>{
                if(id==='cow')oval(29,-12,24,34,mark,0,.23);
                if(id==='dog')oval(26,-19,25,30,mark);
                if(feline) {
                    oval(-5,27,39,20,ivory);
                    if(is('tiger','cat'))for(const x of [-17,-5,8])shape(`M${x-5}-44l5 23 6-23Z`,mark,0);
                    if(id==='leopard')for(const [x,y] of [[-27,-22],[-7,-29],[14,-26],[33,-7],[34,8]])oval(x,y,4,4,mark);
                    if(is('tiger','cat'))line('M31 5L47 3M33 14L45 17M-37 6L-46 3',3.5,mark);
                }
            });
            if (sheep||llama) {
                wool(-2,-30,40,20,10,12,shade(fur,-54,-9));
                line('M-21-26q7-10 16-4q3 6-3 8M10-36q8-6 12 2',2.3,'#d0ae8a');
            }
            if (sheep||id==='goat'){
                oval(43,-13,22,10,face,3,.46);oval(47,-10,12,4,'#e9998b',0,.46);
            }
            if(cattle)shape('M-11-34Q-21-42-11-48Q-7-43-2-46Q4-54 6-45Q20-50 13-36',fur,2.2);
            if(id==='dog')oval(36,-4,17,36,mark,3,-.32);
            const gap= (sheep||llama)?17:20;
            const y= (sheep||llama)?2:cattle?-9:-5;
            eye(-8-gap,y,sheep?6.4:7.6); eye(-8+gap,y,sheep?6.8:8.4);
            cheeks(26,10,8); cheeks(-34,10,6);
            if(pig||cattle){
                oval(-12,21,pig?25:33,pig?16:20,pig?mark:'#ffaeb1',2.8);
                oval(-23,17,3.6,4.3,cocoa);oval(-3,17,3.6,4.3,cocoa);
                smile(-12,pig?28:30,pig?.46:.62);
            } else {
                if(id==='dog')oval(-9,21,23,16,ivory,0);
                if(sheep||llama)oval(-9,23,19,14,'#ffe2ca',0);
                nose(-10,14,.62,is('cat','tiger')?'#c56361':ink);smile(-10,23,.54);
                if(feline)line('M11 20L42 17M14 25L40 30M-30 20L-51 17M-31 25L-51 30',1.65);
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
            if(!sheep)line(`M${x-r*.67} ${y-r*1.46} q4-3 8-1`,1.85,ink);
        }
        function cheeks(x,y,r){oval(x,y,r,r*.48,'#fa938b99');}
        function nose(x,y,s,color){place(x,y,0,()=>{c.scale(s,s);shape('M-10-4Q0-8 10-4Q10 1 0 7Q-10 2-10-4Z',color,1.8);});}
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

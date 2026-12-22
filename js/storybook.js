// The map uses the same local portraits as the reveals. Only the scenery is decorative.
NAF.Book = (() => {
    'use strict';
    const group = (x,y,s,body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
    const cloud = '<path fill="#fffff4" d="M-120 0C-140-25-96-53-63-42C-54-101 42-105 60-49C92-65 111-44 110-28C137-31 159-3 132 1Q0 10-120 0"/>';
    const circle = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const sun = Array.from({length:14},(_,i)=>`<path transform="rotate(${i*360/14})" d="M0-69v-14" stroke="#ffdb56" stroke-width="9" stroke-linecap="round"/>`).join('') +
        circle(0,0,55,'#ffca43')+circle(0,-5,51,'#ffe679')+
        '<path d="M-33 -25Q-22 -42 -4 -41" stroke="#fff9bf" fill="none" stroke-linecap="round" stroke-width="7"/>';
    const sprig = '<path fill="#358666" d="M0 0Q-8-42-41-53Q-40-22 0 0Q-30-70 3-92Q24-55 0 0Q19-70 46-65Q38-18 0 0"/>';
    function blossom(c) {
        return Array.from({length:6},(_,i)=>`<ellipse transform="rotate(${i*60})" cy="-10" rx="6" ry="11" fill="${c}"/>`).join('')+circle(0,0,8,'#ffbc36');
    }
    function garden(x,y,scale) {
        const flowers = ['#ffe869','#fffde7','#ff867f','#fffde7','#ffde4a'];
        return group(x,y,scale,flowers.map((c,i)=>{
            const p = [-10,5,-32,10,-9][i];
            return group(i*55,p,1,sprig+group(i%2?-16:12,-64,1.1,blossom(c)));
        }).join(''));
    }
    function landscape() {
        return `<svg viewBox="0 0 1440 850" preserveAspectRatio="none">
            <defs>
              <linearGradient id="meadow" x2="0" y2="1"><stop stop-color="#c7e967"/><stop offset="1" stop-color="#74bc6b"/></linearGradient>
              <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#76d9f2"/><stop offset=".63" stop-color="#f7ffe4"/></linearGradient>
            </defs>
            <path fill="url(#sky)" d="M0 0h1440v850H0z"/>
            ${group(142,134,1,sun)}
            ${group(39,204,.98,cloud)+group(255,118,.45,cloud)+group(1257,164,1.16,cloud)+group(1037,216,.45,cloud)+group(1464,254,.8,cloud)}
            <path fill="#94d9af" d="M0 398Q196 305 384 461T873 475T1440 392V810H0Z"/>
            <path fill="#61bf91" d="M0 474Q223 458 394 533T861 543T1440 496V850H0Z"/>
            <path fill="url(#meadow)" d="M0 544Q340 488 726 583T1440 535V850H0Z"/>
            <path fill="#50ad73" d="M0 616Q72 646 98 798Q171 754 228 827Q426 825 475 850H0ZM1440 608Q1353 619 1346 781Q1262 742 1201 815Q1055 779 965 850H1440Z"/>
            ${garden(-22,863,1.32)+garden(1207,875,1.46)+garden(1110,860,.57)+garden(322,863,.55)}
            ${Array.from({length:32},(_,i)=>group((i*173)%1440,693+(i*57)%161,.20, i%4 ? '<path d="M-16 -12L-1 -3L10 -18" stroke="#f5ffac" stroke-width="8" fill="none" stroke-linecap="round"/>' : blossom('#fff'))).join('')}
        </svg>`;
    }
    const paw = '<g fill="#ffd054" stroke="#fffbed" stroke-width="4"><path d="M-29 14C-27 0 -14 -12 0-12C14 -12 27 0 29 14S13 29 0 24S-33 37-29 14Z"/><ellipse cx="-30" cy="-12" rx="9" ry="13"/><ellipse cx="30" cy="-12" rx="9" ry="13"/><ellipse cx="-12" cy="-31" rx="10" ry="14"/><ellipse cx="12" cy="-31" rx="10" ry="14"/></g>';
    function title() {
        const word = (s,x,color,angle) => `<text text-anchor="middle" x="${x}" y="110" transform="rotate(${angle} ${x} 83)" fill="${color}">${s}</text>`;
        const words = word('Animal',292,'#107575',-3)+word('Friends',749,'#d74744',2);
        return `<svg aria-hidden="true" viewBox="0 0 1050 166" stroke-linejoin="round">
            <g stroke="#244761" stroke-width="26" transform="translate(0 5)">${words}</g>
            <g stroke="#fffbe8" stroke-width="21">${words}</g>
            <g>${words}</g>
            <g transform="translate(48 66) rotate(-28) scale(.86)">${paw}</g>
            <g transform="translate(999 60) rotate(25) scale(.86)">${paw}</g>
        </svg>`;
    }
    const fence = '<path stroke="#fffde9" stroke-width="10" d="M0 149h440M0 176h440"/>'+Array.from({length:9},(_,i)=>`<path fill="#fff1cf" d="M${i*54} 208v-84l7-8 7 8v84z"/>`).join('');
    const barn = group(80,69,.55,cloud)+group(240,75,.27,cloud)+
        '<path fill="#74bd69" d="M0 115Q123 76 290 142L440 110V300H0Z"/>'+
        '<path fill="#e05544" d="M275 182v-90l23-43 49-24 49 24 23 43v90z"/>'+
        '<path d="M268 94l24-47 55-27 55 27 24 47" stroke="#753e39" stroke-width="17" fill="none"/>'+
        '<path fill="#b23834" stroke="#fff8dc" stroke-width="6" d="M313 181v-74h66v74M313 106l66 75M379 106l-66 75M329 55h33v31h-33zM275 93h144"/>'+
        fence+'<path fill="#b0d956" d="M0 189Q220 157 440 189V300H0Z"/>'+garden(4,268,.48)+garden(349,279,.57);
    const aquarium = '<path fill="#e9ffff" opacity=".27" d="M197 0L52 275H0L103 0ZM298 0L185 300H102L259 0ZM385 0L300 255L320 278L413 0Z"/>'+
        '<path fill="#007fa6" d="M0 146Q51 129 120 207T440 159V300H0Z"/><path fill="#ffe5a5" d="M0 249Q286 211 440 245V300H0Z"/>'+
        [[29,90,12],[45,59,6],[105,22,9],[394,173,13],[277,42,5],[246,29,9],[286,211,12],[332,214,5],[413,38,10]].map(([x,y,r])=>group(x,y,1,`<circle r="${r}" fill="#ffffff44" stroke="#cff" stroke-width="2"/>`+circle(-r*.38,-r*.34,r*.23,'white'))).join('')+
        group(19,274,1.55,sprig)+group(402,280,1.7,sprig)+
        '<path d="M48 249Q74 214 57 177M66 214Q89 205 88 187M376 242Q346 229 351 190M355 220Q332 216 334 204" fill="none" stroke="#ff888b" stroke-width="14" stroke-linecap="round"/>';
    const acacia='<path stroke="#865336" stroke-width="11" fill="none" d="M0 0Q-12-41 18-73M-3-32L-47-70M0-44L57-69"/><path fill="#437c51" d="M-90-73Q-75-104-34-102Q0-136 43-105Q80-110 95-75Q0-45-90-73Z"/><path fill="#81ac4b" d="M-90-73Q-75-104-34-102Q0-136 43-105Q80-110 95-75Q-10-94-90-73Z"/>';
    const safari=circle(254,62,45,'#fff5b0')+group(117,56,.35,cloud)+
        '<path fill="#eb9956" d="M0 173Q25 126 134 123Q362 125 440 76V276H0Z"/>'+
        group(29,175,1.15,acacia)+group(244,163,.49,acacia)+
        '<path fill="#ffd66a" d="M0 161Q247 181 440 157V300H0Z"/>'+
        [4,26,61,386,436].map((x,i)=>group(x,286,i%2?.55:.92,sprig)).join('');
    function picture(holder,zone) {
        const [scenery,hero,friend] = {
            barn:[barn,'cow','duck'], aquarium:[aquarium,'octopus','fish'], safari:[safari,'lion','giraffe']
        }[zone];
        holder.setAttribute('aria-hidden','true');
        holder.dataset.scene=zone;
        holder.innerHTML=`<svg viewBox="0 0 440 270" preserveAspectRatio="none">${scenery}</svg>`;
        [friend,hero].forEach((id,i)=>{
            const artwork=NAF.Animals.artFor(NAF.Animals.byId(id), i ? 'idle':'happy');
            const portrait=document.createElement(artwork.kind==='canvas'?'canvas':'img');
            if(artwork.kind==='canvas'){
                portrait.width=artwork.src.width; portrait.height=artwork.src.height;
                portrait.getContext('2d').drawImage(artwork.src,0,0);
            } else portrait.src=artwork.src;
            portrait.className=i?'book-hero':'book-friend';
            holder.appendChild(portrait);
        });
    }
    return {title,landscape,picture};
})();

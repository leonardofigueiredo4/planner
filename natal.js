/* Tema de Natal: liga-se e desliga-se na gaveta (T.nat em tema.js põe data-natal no <html>). Muda as cores por cima da cor escolhida e junta enfeites; desligado, não fica nada. */
{
const NS='http://www.w3.org/2000/svg',R=document.documentElement,on=()=>R.dataset.natal==='1',CB=['#e2483d','#f4c04d','#5fb37a','#f6ecd8'];
const g=(id,x)=>{const e=document.createElementNS(NS,'g');e.setAttribute('class','nt');if(id)e.id=id;e.innerHTML=x;return e};
const neve=(n,x0,w,y0,a,r)=>[...Array(n)].map((_,i)=>`<circle cx="${(x0+(i*61.8)%w).toFixed(1)}" cy="${y0}" r="${(r*(.7+(i%4)*.22)).toFixed(1)}" style="--a:${a}px;animation-duration:${9+(i%5)*2}s;animation-delay:-${(i*2.7)%17}s"/>`).join('');
/* ramo de pinheiro com bolas, ao longo de uma curva */
const ramo=(P0,P1,q,n)=>{let o='',b='';for(let i=0;i<=n;i++){const t=i/n,x=P0[0]+(P1[0]-P0[0])*t,y=P0[1]+(P1[1]-P0[1])*t+q*4*t*(1-t);for(const[a,l,c]of[[-62,17,'#2f6b47'],[62,17,'#2f6b47'],[-24,15,'#43875d'],[28,15,'#43875d'],[90,13,'#24573a']])o+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a*Math.PI/180)*l).toFixed(1)} ${(Math.sin(a*Math.PI/180)*l*.75).toFixed(1)}" stroke="${c}"/>`;if(i%3===1)b+=`<circle cx="${x.toFixed(1)}" cy="${(y+7).toFixed(1)}" r="5.5" fill="${CB[(i/3|0)%2]}"/>`}return`<g fill="none" stroke-width="5" stroke-linecap="round">${o}</g>${b}`};
const laco=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3 3 L-13 27 L-5 24 L1 29 L3 5 L9 28 L15 22 L22 25 L6 2Z" fill="#b52d28"/><path d="M0 0 C-10 -14 -27 -13 -25 1 C-24 14 -9 10 0 0 C10 -14 27 -13 25 1 C24 14 9 10 0 0Z" fill="#e2483d"/><circle r="5.5" fill="#c23530"/></g>`;
const ARV=`<g><rect x="1106" y="393" width="16" height="18" rx="2" fill="#7a4a2c"/><path d="M1114 330 L1146 372 H1134 L1156 398 H1072 L1094 372 H1082Z" fill="#2f7a4e"/><path d="M1114 330 L1146 372 H1134 L1156 398 H1120 Q1128 362 1114 330Z" fill="#256340"/><path d="M1095 358 Q1114 370 1134 358 M1086 384 Q1114 400 1145 384" fill="none" stroke="#f4c04d" stroke-width="2.5"/>${[[1104,361,0],[1124,363,1],[1092,388,2],[1111,392,0],[1133,389,1],[1113,349,2]].map(([x,y,c])=>`<circle class="luz" cx="${x}" cy="${y}" r="4" fill="${['#e2483d','#ffd970','#f6ecd8'][c]}" style="animation-delay:-${c*1.3}s"/>`).join('')}<path d="M1114 317 l3.200 7 7.600 .8 -5.700 5.100 1.600 7.500 -6.700 -3.800 -6.700 3.800 1.600 -7.500 -5.700 -5.100 7.600 -.8Z" fill="#ffd65e"/></g>`;
const PRE=`<g><rect x="884" y="374" width="52" height="37" rx="3" fill="#c9372f"/><rect x="920" y="374" width="16" height="37" rx="3" fill="#a92b27"/><rect x="880" y="364" width="60" height="13" rx="3" fill="#dc4a3f"/><rect x="905" y="364" width="10" height="47" fill="#f4d48a"/><path d="M910 364 C902 350 888 351 891 360 C893 366 903 366 910 364 C917 366 927 366 929 360 C932 351 918 350 910 364Z" fill="#f4d48a"/><circle cx="910" cy="362" r="3.500" fill="#d9ae55"/></g>`;
const MEIA=(x,c)=>`<g transform="translate(${x} 240)"><path d="M0 0 H20 V26 Q21 33 30 35 Q38 38 34 46 Q30 51 18 49 Q2 47 1 33Z" fill="${c}"/><rect x="-3" y="-4" width="26" height="11" rx="4" fill="#f6ecd8"/></g>`;
const GORRO=`<g class="nt gorro"><path d="M805 268 C805 232 838 216 868 231 C888 241 895 257 890 274 C882 258 869 254 857 268 Q831 256 805 268Z" fill="#d93a32"/><path d="M868 231 C888 241 895 257 890 274 C882 258 869 254 857 268 C862 252 868 244 868 231Z" fill="#b52d28"/><path d="M804 269 Q831 256 858 269" fill="none" stroke="#fffaf0" stroke-width="9.500" stroke-linecap="round"/><circle cx="890" cy="277" r="7.500" fill="#fffaf0"/></g>`;
function enfeita(){const s=document.querySelector('.cozy .scene');if(s){const ha=s.querySelector('.nt');if(on()&&!ha){
    s.querySelector('#rain').after(g('',`<path d="M416 316 V304 Q470 290 530 302 T650 300 T784 303 V316Z" fill="#f3f8fa"/><g class="neve" fill="#fff">${neve(38,418,364,44,280,2.6)}</g>`));
    s.querySelector('#estante').before(g('',ramo([330,20],[600,20],26,20)+ramo([600,20],[870,20],26,20)+laco(600,22,1)+laco(334,24,.8)+laco(866,24,.8)));
    s.querySelector('#fire').after(g('',MEIA(66,'#d93a32')+MEIA(168,'#3f8a5b')));
    const pl=s.querySelector('#placa');for(const[k,x]of[['arvore',ARV],['presente',PRE]]){const e=g('',x);e.dataset.o=k;pl.before(e)}
    for(const c of s.querySelectorAll('#babel .head')){const t=g('','');t.innerHTML=GORRO;c.append(t)}
  }else if(!on()&&ha)for(const e of s.querySelectorAll('.nt'))e.remove()}
  const k=document.getElementById('sky'),q=k.querySelector('.nt');if(on()&&!q){const e=g('',`<g class="neve" fill="#fff">${neve(26,2,312,-6,160,1.7)}</g>`);k.insertBefore(e,k.querySelector('.o2'))}else if(!on()&&q)q.remove();
  let f=document.getElementById('fio');if(on()&&!f){f=document.createElement('div');f.id='fio';f.setAttribute('aria-hidden','true');f.append(document.createElement('i'),document.createElement('i'));document.getElementById('tabs').after(f)}else if(!on()&&f)f.remove()}
const fio=(cs,l)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='${NS}' width='144' height='22'>${l?"<path d='M0 1 Q36 15 72 1 T144 1' fill='none' stroke='#2f6b47' stroke-width='2'/>".replace('T144 1','Q108 15 144 1'):''}${cs.map(([x,y,c])=>`<rect x='${x-2}' y='${y-1}' width='4' height='4' fill='#2f6b47'/><ellipse cx='${x}' cy='${y+7}' rx='3.600' ry='5' fill='${c}'/>`).join('')}</svg>`)}")`;
document.head.append(Object.assign(document.createElement('style'),{textContent:`
:root[data-natal]{--bg:light-dark(#fffdf9,#10241b);--ink:light-dark(#15301f,#f1f4ec);--soft:light-dark(#4b6354,#a9c0b0);--line:light-dark(#14452e17,#ffffff14);--edge:light-dark(#14452e30,#ffffff2b);--field:light-dark(#eff5ed,#1b3729);--rail:light-dark(#14452e,#0a1c14);--railsoft:#b3cdbd;--sun:light-dark(#d2322a,#d63a30);--sunink:#fff;--acc:#ffd06a;--in:light-dark(#1f7a4c,#6cc592);--night:light-dark(#d6e4da,#0a1a12);--day:light-dark(#fffdf9,#173426);--pa1:#1d4231;--pa2:#2e5c45;--co1:#cf4238;--co2:#a8302a;--qt:#17352a}
:root[data-natal] #dune{fill:#eef4f6}:root[data-natal] .mini .out{color:#86a896}
:root[data-natal] .bulbs circle:nth-child(3n+1){fill:#ef5a4c}:root[data-natal] .bulbs circle:nth-child(3n+2){fill:#7fce98}
:root[data-natal] .scene[data-ad] .ad{display:none}
.nt{pointer-events:none}.neve circle{opacity:.85;animation:neva linear infinite}@keyframes neva{to{transform:translate(-14px,var(--a))}}
.luz{animation:luz 4s ease-in-out infinite}@keyframes luz{50%{opacity:.45}}
#fio{position:relative;height:0;flex:none;z-index:2;pointer-events:none}#fio i{position:absolute;inset:0 0 auto;height:22px;background:${fio([[18,8,'#e2483d'],[90,8,'#f4c04d']],1)} 0 0 repeat-x}#fio i+i{background-image:${fio([[54,8,'#5fb37a'],[126,8,'#e2483d']],0)};animation:luz 5s ease-in-out infinite}
:root[data-natal] #bar{padding-top:24px}.movel #fio,.cheio #fio{display:none}
@media(prefers-reduced-motion:reduce){.luz,#fio i+i{animation:none!important}.neve{display:none}}`}));
P.natal=()=>{enfeita();P.arrumada?.()};
const V=P.views.sessao,dr=V.draw;V.draw=(...a)=>{dr(...a);P.natal()};
P.natal();
}

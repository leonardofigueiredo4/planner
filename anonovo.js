/* Tema de Ano Novo: liga-se e desliga-se na gaveta (T.ano em tema.js põe data-ano no <html>). Não convive com o de Natal. Desligado, não fica nada. */
{
const NS='http://www.w3.org/2000/svg',R=document.documentElement,on=()=>R.dataset.ano==='1';
const g=x=>{const e=document.createElementNS(NS,'g');e.setAttribute('class','an');e.innerHTML=x;return e};
/* o ano que se festeja: a partir de novembro já é o que vem */
const ano=()=>{const d=new Date();return d.getFullYear()+(d.getMonth()>9?1:0)};
/* fogo de artifício: abre devagar e apaga-se, sem clarões */
const fogo=(x,y,r,c,c2,d,a)=>`<g transform="translate(${x} ${y})"><g class="fg" style="animation-duration:${d}s;animation-delay:-${a}s">${[...Array(14)].map((_,i)=>{const t=i*Math.PI/7,q=k=>(Math.cos(t)*r*k).toFixed(1)+' '+(Math.sin(t)*r*k).toFixed(1),u=t+Math.PI/14;return`<path d="M${q(.42)} L${q(.86)}" stroke="${c}" stroke-width="${(r*.045).toFixed(2)}"/><circle cx="${(Math.cos(t)*r).toFixed(1)}" cy="${(Math.sin(t)*r).toFixed(1)}" r="${(r*.05).toFixed(2)}" fill="${c}"/><circle cx="${(Math.cos(u)*r*.62).toFixed(1)}" cy="${(Math.sin(u)*r*.62).toFixed(1)}" r="${(r*.04).toFixed(2)}" fill="${c2}"/>`}).join('')}</g></g>`;
const FOGOS=`<g class="ceuf" stroke-linecap="round">${fogo(496,120,42,'#ffd970','#fff4d6',11,1)}${fogo(708,116,46,'#ff9f8f','#ffd970',13,5)}${fogo(604,110,36,'#9fd8ff','#ffffff',12,8.5)}${fogo(738,222,30,'#ffd970','#ff9f8f',14,11)}${fogo(464,220,28,'#c9b3ff','#ffffff',15,4)}</g>`;
const CEU=`<g class="ceuf" stroke-linecap="round">${fogo(150,40,24,'#ffd970','#fff4d6',12,2)}${fogo(222,62,18,'#ff9f8f','#ffd970',14,7)}${fogo(92,66,15,'#9fd8ff','#ffffff',13,10.5)}</g>`;
/* fitas e estrelas no varão, e o ano em balões */
const EST=(x,y,r,c)=>`<path d="M${[...Array(10)].map((_,i)=>{const t=-Math.PI/2+i*Math.PI/5,k=i%2?r*.45:r;return(x+Math.cos(t)*k).toFixed(1)+' '+(y+Math.sin(t)*k).toFixed(1)}).join(' L')}Z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`;
const VARAO=()=>{let o='';for(const[a,b]of[[338,512],[688,862]]){o+=`<path d="M${a} 20 Q${(a+b)/2} 66 ${b} 20" fill="none" stroke="#f0d48c" stroke-width="2"/>`;for(let i=1;i<6;i++){const t=i/6,x=a+(b-a)*t,y=20+92*t*(1-t);o+=i%2?EST(x,y+7,10,'#f2c550'):`<circle cx="${x}" cy="${(y+6).toFixed(1)}" r="5.500" fill="#dfe6f5"/>`}}
  const D=String(ano()).split('');return o+D.map((n,i)=>{const x=543+i*38,y=52+(i%2)*4;return`<path d="M${x} 18 V${y-28}" stroke="#f7ecd9" stroke-width="1.200" opacity=".7"/><g style="font:700 44px Gabarito,sans-serif" text-anchor="middle" stroke-linejoin="round"><text x="${x}" y="${y}" fill="#a97a22" stroke="#a97a22" stroke-width="8">${n}</text><text x="${x-.8}" y="${y-1.2}" fill="#f2c550" stroke="#f2c550" stroke-width="5.500">${n}</text></g>`}).join('')};
const TACA=(x,r)=>`<g transform="translate(${x} 411) rotate(${r})"><ellipse cy="-1.500" rx="11" ry="3" fill="#dfe9ee"/><path d="M0 -2 V-26" stroke="#dfe9ee" stroke-width="2.600"/><path d="M-8.500 -66 C-10 -42 -8 -28 0 -25 C8 -28 10 -42 8.500 -66Z" fill="#e6eef2" opacity=".55"/><path d="M-8.800 -55 C-9 -40 -7 -30 0 -27.500 C7 -30 9 -40 8.800 -55Z" fill="#f2c550"/><path d="M-5 -52 C-5.500 -42 -4.500 -36 -2.500 -33" fill="none" stroke="#fff3c4" stroke-width="2" stroke-linecap="round"/><g class="bolhas" fill="#fffbe6"><circle cx="1" cy="-34" r="1.300"/><circle cx="4" cy="-37" r="1" style="animation-delay:-1.500s"/><circle cx="-1" cy="-36" r="1" style="animation-delay:-3s"/></g></g>`;
const TACAS=`<g>${TACA(897,-4)}${TACA(924,4)}</g>`;
/* doze passas */
const PASSAS=`<g><g fill="#5a2f3f">${[[1094,381],[1104,379],[1114,378],[1124,379],[1134,381],[1099,374],[1109,372],[1119,372],[1129,374],[1104,367],[1114,365],[1124,367]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="4.600" transform="rotate(${i*37%60-30} ${x} ${y})" fill="${['#5a2f3f','#74404f','#4a2434'][i%3]}"/>`).join('')}</g><path d="M1080 382 H1148 C1147 398 1136 407 1127 408 V411 H1101 V408 C1092 407 1081 398 1080 382Z" fill="#eef1f8"/><path d="M1128 382 H1148 C1147 398 1136 407 1127 408 V411 H1116 C1126 404 1129 394 1128 382Z" fill="#cfd6e8"/><path d="M1084 390 Q1114 397 1144 390" fill="none" stroke="#e0b04a" stroke-width="2.600"/></g>`;
const CHAPEU=`<path d="M811 264 L835 207 L855 264 Q833 274 811 264Z" fill="#2f4aa0"/><path d="M835 207 L855 264 Q848 267.500 840 268.500Z" fill="#22377d"/><path d="M819.500 244 Q834 250 848 244 M826 228 Q835 232 842.500 228" fill="none" stroke="#f2c550" stroke-width="3.600"/><path d="M809 264 Q833 275 857 264" fill="none" stroke="#f2c550" stroke-width="5.500" stroke-linecap="round"/><g stroke="#ffe7a0" stroke-width="3" stroke-linecap="round"><path d="M835 207 L826 199 M835 207 L833 194 M835 207 L842 196 M835 207 L847 204"/></g><circle cx="835" cy="207" r="4" fill="#f2c550"/>`;
function enfeita(){const s=document.querySelector('.cozy .scene');if(s){const ha=s.querySelector('.an');if(on()&&!ha){
    s.querySelector('#conta').before(g(FOGOS))/* por cima do escuro da noite e atrás dos números */;s.querySelector('#estante').before(g(VARAO()));
    const pl=s.querySelector('#placa');for(const[k,x]of[['passas',PASSAS],['tacas',TACAS]]){const e=g(x);e.dataset.o=k;pl.before(e)}
    for(const c of s.querySelectorAll('#babel .head'))c.append(g(CHAPEU));
  }else if(!on()&&ha)for(const e of s.querySelectorAll('.an'))e.remove()}
  const k=document.getElementById('sky'),q=k.querySelector('.an');if(on()&&!q)k.insertBefore(g(CEU),k.querySelector('.o2'));else if(!on()&&q)q.remove();
  let f=document.getElementById('fita');if(on()&&!f){f=document.createElement('div');f.id='fita';f.setAttribute('aria-hidden','true');document.getElementById('tabs').after(f)}else if(!on()&&f)f.remove();festa()}
/* na primeira meia hora do ano há mais fogo */
function festa(){const d=new Date(),v=on()&&d.getMonth()===0&&d.getDate()===1&&d.getHours()===0&&d.getMinutes()<30;if(v!==(R.dataset.festa==='1'))v?R.dataset.festa='1':delete R.dataset.festa}
setInterval(festa,1000);
const FITA=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='${NS}' width='144' height='22'><path d='M0 1 Q36 15 72 1 Q108 15 144 1' fill='none' stroke='#d9b25a' stroke-width='1.600'/>${EST(36,12,7,'#e9bd4c')}${EST(108,12,7,'#e9bd4c')}<circle cx='15' cy='9' r='3.200' fill='#aebbe0'/><circle cx='57' cy='9' r='3.200' fill='#aebbe0'/><circle cx='87' cy='9' r='3.200' fill='#aebbe0'/><circle cx='129' cy='9' r='3.200' fill='#aebbe0'/></svg>`)}")`;
document.head.append(Object.assign(document.createElement('style'),{textContent:`
:root[data-ano]{--bg:light-dark(#fffefa,#121a33);--ink:light-dark(#18213f,#f3f1e8);--soft:light-dark(#535c7c,#aeb8d6);--line:light-dark(#18213f17,#ffffff14);--edge:light-dark(#18213f30,#ffffff2b);--field:light-dark(#f1f2f8,#202b4d);--rail:light-dark(#18234a,#0a1023);--railsoft:#b9c3e2;--sun:light-dark(#e6b844,#edc352);--sunink:#231a02;--acc:#ffdf8c;--in:light-dark(#1f6a8a,#86cbe6);--night:light-dark(#d6dbea,#0b1124);--day:light-dark(#fffefa,#1a2444);--pa1:#1d2a55;--pa2:#2d3d72;--co1:#d8b260;--co2:#b58d3f;--qt:#141d3c}
:root[data-ano] .mini .out{color:#8f9bc4}:root[data-ano] .scene[data-ad] .ad{display:none}
:root[data-ano] .bulbs circle:nth-child(even){fill:#dfe6f5}
.an{pointer-events:none}.ceuf{display:none}:root:has(#sky[data-f=noite]) .ceuf{display:inline}
.fg{opacity:0;animation:fogo linear infinite}@keyframes fogo{0%{opacity:0;transform:scale(.06)}5%{opacity:.75}20%{opacity:.95;transform:scale(1);animation-timing-function:ease-in}40%,100%{opacity:0;transform:translateY(7px) scale(1.08)}}
:root[data-festa] .fg{animation-duration:6s!important}
.bolhas circle{animation:bolha 4.500s linear infinite}@keyframes bolha{0%{opacity:0}20%{opacity:1}100%{opacity:0;transform:translateY(-19px)}}
#fita{position:relative;height:0;flex:none;z-index:2;pointer-events:none}#fita::before{content:'';position:absolute;inset:0 0 auto;height:22px;background:${FITA} 0 0 repeat-x}
:root[data-ano] #bar{padding-top:24px}.movel #fita,.cheio #fita{display:none}
@media(prefers-reduced-motion:reduce){.fg{animation:none;opacity:.8}.bolhas circle{animation:none}}`}));
P.anonovo=()=>{enfeita();P.arrumada?.()};
const V=P.views.sessao,dr=V.draw;V.draw=(...a)=>{dr(...a);P.anonovo()};
P.anonovo();
}

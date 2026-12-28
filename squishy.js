/* Squishy: um cubo fofo em cima da secretária. Aperta-se com o dedo ou o rato, espalma-se, puxa-se para os lados e volta devagar à forma, a abanar. */
{
const NS='http://www.w3.org/2000/svg',X=396,Y=427;let p=0,alvo=0,ult=0,anda=0,G=null,w=0,vw=0,q=0,vq=0,puxa=0;const calmo=matchMedia('(prefers-reduced-motion:reduce)');
const f=n=>n.toFixed(1);
/* p: 0 em repouso, 1 todo apertado; w: abanar para cima e para baixo; q: inclinar para os lados */
function forma(){if(!G)return;const z=Math.max(-.35,Math.min(1.12,p+w)),L=25*(1+.5*z),H=44*(1-.66*z),b=1.5+15*z,a=3.4*Math.max(0,z),dx=11*(1+.25*z),dy=11*(1-.35*z),i=q*22,j=i*.55,l=X-6-L,r=X-6+L,t=Y-6-H,m=Y-6-H*.45,B=Y-6;
  const d={frente:`M${f(l+i)} ${f(t)} Q${f(X-6+i)} ${f(t+a*2.2)} ${f(r+i)} ${f(t)} Q${f(r+b+j)} ${f(m)} ${f(r)} ${f(B)} Q${f(X-6)} ${f(B+a*.6)} ${f(l)} ${f(B)} Q${f(l-b+j)} ${f(m)} ${f(l+i)} ${f(t)}Z`,
    topo:`M${f(l+i)} ${f(t)} L${f(l+dx+i)} ${f(t-dy)} Q${f(X+dx-6+i)} ${f(t-dy+a*2)} ${f(r+dx+i)} ${f(t-dy)} L${f(r+i)} ${f(t)} Q${f(X-6+i)} ${f(t+a*2.2)} ${f(l+i)} ${f(t)}Z`,
    lado:`M${f(r+i)} ${f(t)} L${f(r+dx+i)} ${f(t-dy)} Q${f(r+dx+b+j)} ${f(m-dy*.7)} ${f(r+dx)} ${f(B-dy*.8)} L${f(r)} ${f(B)} Q${f(r+b+j)} ${f(m)} ${f(r+i)} ${f(t)}Z`};
  for(const k in d)G.querySelector('.'+k).setAttribute('d',d[k]);
  G.querySelector('.brilho').setAttribute('d',`M${f(l+3+i*.8)} ${f(t+15*(1-.6*z))} Q${f(l+2+i)} ${f(t+3)} ${f(l+13+i)} ${f(t+3+a)}`);
  G.querySelector('.cara').setAttribute('transform',`translate(${f(X-6+j)} ${f(Y-6-H*.46+a*.5)}) skewX(${f(-q*16)}) scale(${(1+.32*z).toFixed(2)} ${(1-.24*z).toFixed(2)})`);
  G.querySelector('.somb').setAttribute('rx',f(40*(1+.42*z)));G.classList.toggle('ap',p>.35)}
function passo(t){const d=Math.max(1,Math.min(50,t-ult));ult=t;p+=(alvo-p)*(1-Math.exp(-d/(alvo>p?70:600)));if(calmo.matches)w=q=vw=vq=0;else for(let n=Math.ceil(d/4),e=d/n/1e3;n-->0;){vw+=(-230*w-4.2*vw)*e;w+=vw*e;vq+=(-150*(q-puxa)-(puxa?14:3.4)*vq)*e;q+=vq*e}
  if(Math.abs(alvo-p)<.004&&Math.abs(w)+Math.abs(vw)/15+Math.abs(q-puxa)+Math.abs(vq)/12<.006){p=alvo;w=vw=vq=0;q=puxa;anda=0}forma();if(anda)anda=requestAnimationFrame(passo)}
const vai=x=>{if(x!==alvo){vw=Math.max(-4,Math.min(4,vw+(x?2.6:-3.4)));if(!x){vq+=puxa?0:(Math.random()<.5?-1:1)*1.6;puxa=0}}alvo=x;if(!anda){ult=performance.now();anda=requestAnimationFrame(passo)}};
function poe(){const s=document.querySelector('.cozy .scene');if(!s||s.querySelector('#squishy'))return;G=document.createElementNS(NS,'g');G.id='squishy';G.dataset.o='squishy';G.setAttribute('tabindex','0');G.setAttribute('role','button');G.setAttribute('aria-label','Apertar o cubo');
  const cor=(c,k)=>`<path class="${k}" fill="${c}" stroke="${c}" stroke-width="11" stroke-linejoin="round"/>`;
  G.innerHTML=`<ellipse class="somb" cx="${X-3}" cy="${Y-1}" rx="40" ry="5" fill="#04101a" opacity=".3"/>${cor('#14606f','lado')}${cor('#5cbac5','topo')}${cor('#24889a','frente')}<path class="brilho" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/><g class="cara"><g class="ab"><circle cx="-11" cy="-2" r="3.4" fill="#062029"/><circle cx="11" cy="-2" r="3.4" fill="#062029"/><circle cx="-10" cy="-3.2" r="1.1" fill="#fff"/><circle cx="12" cy="-3.2" r="1.1" fill="#fff"/><path d="M-4 3 q4 4.4 8 0" class="tr"/></g><g class="fe"><path d="M-15 -6 l6 4 l-6 4 M15 -6 l-6 4 l6 4 M-3 5 q3 -3.6 6 0" class="tr"/></g><ellipse cx="-18" cy="5" rx="4" ry="2.5" fill="#f39aa6"/><ellipse cx="18" cy="5" rx="4" ry="2.5" fill="#f39aa6"/></g>`;
  let x0=null;s.insertBefore(G,s.querySelector('#placa'));p=alvo=w=vw=q=vq=puxa=0;forma();
  G.addEventListener('pointerdown',e=>{if(e.button)return;try{G.setPointerCapture(e.pointerId)}catch{}x0=[e.clientX,e.clientY];vai(1)});G.addEventListener('pointermove',e=>{if(!alvo||!x0||calmo.matches)return;const n=document.body.classList.contains('deitar')?e.clientY-x0[1]:e.clientX-x0[0];puxa=Math.max(-1,Math.min(1,n/70));vai(1)});for(const t of['pointerup','pointercancel','lostpointercapture','blur'])G.addEventListener(t,()=>vai(0));
  G.addEventListener('touchstart',e=>{e.stopPropagation();e.preventDefault()},{passive:false});G.addEventListener('contextmenu',e=>e.preventDefault());
  G.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();vai(1)}});G.addEventListener('keyup',()=>vai(0))}
document.head.append(Object.assign(document.createElement('style'),{textContent:'.scene>#squishy{pointer-events:auto;cursor:pointer;outline:none;touch-action:none;-webkit-tap-highlight-color:transparent}#squishy .tr{fill:none;stroke:#062029;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#squishy .fe,#squishy.ap .ab{display:none}#squishy.ap .fe{display:inline}#squishy:focus-visible .topo{stroke:#fff}'}));
const V=P.views.sessao,dr=V.draw;V.draw=(...a)=>{dr(...a);poe()};P.redraw();
}

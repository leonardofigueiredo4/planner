/* Squishy: um cubo fofo em cima da secretária. Aperta-se com o dedo ou o rato e volta devagar à forma. */
{
const NS='http://www.w3.org/2000/svg',X=396,Y=427;let p=0,alvo=0,ult=0,anda=0,G=null;
const f=n=>n.toFixed(1);
/* p: 0 em repouso, 1 todo apertado */
function forma(){if(!G)return;const L=25*(1+.3*p),H=44*(1-.52*p),b=1.5+11*p,a=2*p,dx=11*(1+.2*p),dy=11*(1-.25*p),l=X-6-L,r=X-6+L,t=Y-6-H,m=Y-6-H*.45,B=Y-6;
  const d={frente:`M${f(l)} ${f(t)} Q${f(X-6)} ${f(t+a*2.2)} ${f(r)} ${f(t)} Q${f(r+b)} ${f(m)} ${f(r)} ${f(B)} Q${f(X-6)} ${f(B+a)} ${f(l)} ${f(B)} Q${f(l-b)} ${f(m)} ${f(l)} ${f(t)}Z`,
    topo:`M${f(l)} ${f(t)} L${f(l+dx)} ${f(t-dy)} Q${f(X+dx-6)} ${f(t-dy+a*2)} ${f(r+dx)} ${f(t-dy)} L${f(r)} ${f(t)} Q${f(X-6)} ${f(t+a*2.2)} ${f(l)} ${f(t)}Z`,
    lado:`M${f(r)} ${f(t)} L${f(r+dx)} ${f(t-dy)} Q${f(r+dx+b)} ${f(m-dy*.7)} ${f(r+dx)} ${f(B-dy*.8)} L${f(r)} ${f(B)} Q${f(r+b)} ${f(m)} ${f(r)} ${f(t)}Z`};
  for(const k in d)G.querySelector('.'+k).setAttribute('d',d[k]);
  G.querySelector('.brilho').setAttribute('d',`M${f(l+3)} ${f(t+15*(1-.5*p))} Q${f(l+2)} ${f(t+3)} ${f(l+13)} ${f(t+3+a)}`);
  G.querySelector('.cara').setAttribute('transform',`translate(${f(X-6)} ${f(Y-6-H*.46)}) scale(${f(1+.18*p)} ${f((1-.16*p))})`);
  G.querySelector('.somb').setAttribute('rx',f(40*(1+.26*p)));G.classList.toggle('ap',p>.35)}
function passo(t){const d=Math.min(50,t-ult);ult=t;p+=(alvo-p)*(1-Math.exp(-d/(alvo>p?65:520)));if(Math.abs(alvo-p)<.004){p=alvo;anda=0}forma();if(anda)anda=requestAnimationFrame(passo)}
const vai=x=>{alvo=x;if(!anda){ult=performance.now();anda=requestAnimationFrame(passo)}};
function poe(){const s=document.querySelector('.cozy .scene');if(!s||s.querySelector('#squishy'))return;G=document.createElementNS(NS,'g');G.id='squishy';G.dataset.o='squishy';G.setAttribute('tabindex','0');G.setAttribute('role','button');G.setAttribute('aria-label','Apertar o cubo');
  const cor=(c,k)=>`<path class="${k}" fill="${c}" stroke="${c}" stroke-width="11" stroke-linejoin="round"/>`;
  G.innerHTML=`<ellipse class="somb" cx="${X-3}" cy="${Y-1}" rx="40" ry="5" fill="#04101a" opacity=".3"/>${cor('#14606f','lado')}${cor('#5cbac5','topo')}${cor('#24889a','frente')}<path class="brilho" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/><g class="cara"><g class="ab"><circle cx="-11" cy="-2" r="3.4" fill="#062029"/><circle cx="11" cy="-2" r="3.4" fill="#062029"/><circle cx="-10" cy="-3.2" r="1.1" fill="#fff"/><circle cx="12" cy="-3.2" r="1.1" fill="#fff"/><path d="M-4 3 q4 4.4 8 0" class="tr"/></g><g class="fe"><path d="M-15 -6 l6 4 l-6 4 M15 -6 l-6 4 l6 4 M-3 5 q3 -3.6 6 0" class="tr"/></g><ellipse cx="-18" cy="5" rx="4" ry="2.5" fill="#f39aa6"/><ellipse cx="18" cy="5" rx="4" ry="2.5" fill="#f39aa6"/></g>`;
  s.insertBefore(G,s.querySelector('#placa'));p=alvo=0;forma();
  G.addEventListener('pointerdown',e=>{if(e.button)return;try{G.setPointerCapture(e.pointerId)}catch{}vai(1)});for(const t of['pointerup','pointercancel','lostpointercapture','blur'])G.addEventListener(t,()=>vai(0));
  G.addEventListener('touchstart',e=>{e.stopPropagation();e.preventDefault()},{passive:false});G.addEventListener('contextmenu',e=>e.preventDefault());
  G.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();vai(1)}});G.addEventListener('keyup',()=>vai(0))}
document.head.append(Object.assign(document.createElement('style'),{textContent:'.scene>#squishy{pointer-events:auto;cursor:pointer;outline:none;touch-action:none;-webkit-tap-highlight-color:transparent}#squishy .tr{fill:none;stroke:#062029;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#squishy .fe,#squishy.ap .ab{display:none}#squishy.ap .fe{display:inline}#squishy:focus-visible .topo{stroke:#fff}'}));
const V=P.views.sessao,dr=V.draw;V.draw=(...a)=>{dr(...a);poe()};P.redraw();
}

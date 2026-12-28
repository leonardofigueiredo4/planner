/* De vez em quando a Babel tenta esconder-se atrás da vela ou da planta. É maior do que as duas, por isso vê-se sempre. */
{
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),rnd=(a,b)=>a+Math.random()*(b-a),calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let vez=null,prox=Date.now()+rnd(6e4,12e4),ultimo='';
const T=p=>`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) scale(${p[2].toFixed(3)})`;
/* saltos: cada um é um arco, do sítio a ao sítio b */
const salto=(a,b,n,alt)=>{const K=[];for(let i=0;i<=n*8;i++){const t=i/(n*8),f=(i%8)/8,p=[0,1,2].map(j=>a[j]+(b[j]-a[j])*t);p[1]-=alt*4*f*(1-f);K.push({transform:T(p)})}return K};
const sitios=s=>{const[v0,v1]=P.vista?.()||[0,1200],vela=P.naMesa?.('vela'),L=[];
  if(vela&&984+vela.x>v0&&1044+vela.x<v1)L.push({k:'vela',p:[186+vela.x,vela.y,1],lado:40});
  if(s.querySelector('#estante')?.nextElementSibling&&v1>1150)L.push({k:'planta',p:[1121-828*.72,168-411*.72,.72],lado:30});return L};
function acaba(v){if(vez!==v)return;vez=null;prox=Date.now()+rnd(3e5,54e4);v.marca?.parentNode&&v.marca.replaceWith(v.g);for(const a of v.an)a.cancel();v.g.classList.remove('esconde');P.arrumada?.()}
async function esconde(onde){
  const s=document.querySelector('.cozy .scene'),g=s?.querySelector('#babel'),casa=P.naMesa?.('babel');if(!g||!casa||vez||calmo())return false;
  const L=sitios(s),l=L.find(x=>x.k===onde)||L.find(x=>x.k!==ultimo)||L[0];if(!l||onde&&l.k!==onde)return false;ultimo=l.k;
  let toca;const sino=new Promise(r=>toca=r),v=vez={g,an:[],chama:false,la:false,apanha:()=>{v.chama=v.apanhada=true;P.study.susto();toca()}},so=s.querySelector('.so[data-o=babel]'),de=[casa.x,casa.y,1],certo=()=>vez===v&&s.isConnected,planta=l.k==='planta';
  const mexe=(e,K,o)=>{const a=e.animate(K,{fill:'forwards',...o});v.an.push(a);return a.finished},ate=async ms=>{for(let t=0;t<ms&&certo()&&!v.chama;t+=100)await pausa(100)};
  const vai=(a,b)=>{const n=planta?1:Math.max(2,Math.round(Math.abs(a[0]-b[0])/75)),ms=(planta?900:n*330)*(v.apanhada?.62:1);if(so)mexe(so,[{opacity:a===de?1:0},{opacity:a===de?0:1}],{duration:ms});return mexe(g,salto(a,b,n,planta?70:26),{duration:ms})};
  try{P.study.quieta(12e4);P.study.babel('deit');g.classList.add('esconde');await pausa(900);if(!certo())return;
    await vai(de,l.p);if(!certo())return;
    if(planta&&document.activeElement!==g){v.marca=document.createComment('');g.replaceWith(v.marca);s.querySelector('#estante').after(g)}
    v.la=true;const fim=Date.now()+rnd(16e3,24e3);let lado=Math.random()<.5?1:-1;
    while(certo()&&!v.chama&&Date.now()<fim){await ate(rnd(1800,3400));if(!certo()||v.chama)break;const q=[l.p[0]+lado*l.lado,l.p[1],l.p[2]];await Promise.race([sino,mexe(g,[{transform:T(l.p)},{transform:T(q)}],{duration:600,easing:'ease-in-out'})]);await ate(1300);if(!certo())return;if(v.chama)break;await mexe(g,[{transform:T(q)},{transform:T(l.p)}],{duration:260,easing:'ease-out'});lado=-lado}
    v.la=false;let aqui=l.p;if(v.apanhada){const m=new DOMMatrix(getComputedStyle(g).transform);aqui=[m.e,m.f,m.a];mexe(g,[{transform:T(aqui)},{transform:T(aqui)}],{duration:1});await pausa(520)}
    if(!certo())return;if(v.marca){v.marca.replaceWith(g);v.marca=null}
    const c=P.naMesa('babel')||casa;await vai(aqui,[c.x,c.y,1]);if(certo())P.study.quieta(2e4)
  }catch{}finally{acaba(v)}return true}
P.esconde=esconde;P.fora=()=>!!vez;P.solta=()=>{if(vez)acaba(vez)};
/* se a apanharem, assusta-se e foge para o lugar dela */
for(const t of['click','keydown'])document.addEventListener(t,e=>{const v=vez;if(!v?.la||t==='keydown'&&e.key!=='Enter'&&e.key!==' '||!e.target.closest?.('#babel'))return;e.stopPropagation();e.preventDefault();if(!v.chama)v.apanha()},true);
setInterval(()=>{const s=document.querySelector('.cozy .scene');if(vez){if(!s||document.querySelector('.ctl.mesa')||!P.naMesa('babel'))acaba(vez);return}
  if(Date.now()>prox&&!document.hidden&&s?.getClientRects().length&&!document.querySelector('dialog[open],.ctl.mesa,.susto'))esconde()},500);
document.head.append(Object.assign(document.createElement('style'),{textContent:'.esconde .sb{opacity:0}.sb{transition:opacity .4s}.esconde .pose{transition-duration:.35s}'}));
}

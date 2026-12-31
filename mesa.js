/* Arrumar a mesa: pôr, tirar e arrastar os objetos da Sessão, ou pedir uma sugestão. E os adereços da gata, um para cada altura do dia.
   Guardado neste aparelho e em prefs/mesa: {o:{id:{x,y,f}}, ad}; x e y são desvios em relação ao sítio de origem, f = fora da mesa. */
{
const {h,mem,toast,mid}=P,NS='http://www.w3.org/2000/svg';
/* a,b: de onde a onde ocupa; y: onde assenta; t: topo; p: pequeno, também cabe no parapeito; d: quanto pode vir para a frente */
const O={candeeiro:{n:'Candeeiro',a:250,b:380,y:410,t:222,d:14},caneca:{n:'Caneca',a:448,b:528,y:410,t:350,d:16,p:1},livros:{n:'Livros',a:542,b:682,y:411,t:354,d:14},babel:{n:'Babel',a:742,b:870,y:411,t:240,d:0},vela:{n:'Vela',a:984,b:1044,y:411,t:342,d:16,p:1},squishy:{n:'Squishy',a:350,b:444,y:427,t:362,d:0,p:1},arvore:{n:'Árvore',a:1070,b:1158,y:411,t:314,d:12},presente:{n:'Presente',a:878,b:942,y:411,t:348,d:14,p:1},tacas:{n:'Taças',a:884,b:938,y:411,t:342,d:14,p:1},passas:{n:'Passas',a:1078,b:1150,y:411,t:358,d:14,p:1},mascara:{n:'Máscara',a:882,b:940,y:411,t:334,d:14,p:1},confetes:{n:'Confetes',a:1080,b:1154,y:411,t:366,d:14,p:1},rosas:{n:'Rosas',a:888,b:938,y:411,t:330,d:14,p:1},bombons:{n:'Bombons',a:1074,b:1154,y:411,t:362,d:14,p:1},ovos:{n:'Ovos',a:882,b:940,y:411,t:356,d:14,p:1},folar:{n:'Folar',a:1075,b:1153,y:411,t:364,d:14,p:1},lusiadas:{n:'Lusíadas',a:880,b:941,y:411,t:334,d:14,p:1},natas:{n:'Natas',a:1074,b:1154,y:411,t:374,d:14,p:1},manjerico:{n:'Manjerico',a:885,b:943,y:411,t:336,d:14,p:1},sardinhas:{n:'Sardinhas',a:1073,b:1155,y:411,t:370,d:14,p:1},abobora:{n:'Abóbora',a:879,b:943,y:411,t:348,d:14,p:1},doces:{n:'Doces',a:1078,b:1150,y:411,t:358,d:14,p:1}};
/* o que vem ligado de início */
const DE={ad:true,squishy:true};
const PARA=338,MESA=411;let C={o:{},ad:DE.ad},ed=false,bar=null,mao=null,ult=0;
const num=(v,a,b)=>Math.max(a,Math.min(b,+v||0)),limpa=c=>{const o={};for(const k in O){const v=c?.o?.[k];if(v&&typeof v==='object')o[k]={x:num(v.x,-1200,1200),y:num(v.y,-120,20),f:!!v.f}}return{o,ad:typeof c?.ad==='boolean'?c.ad:DE.ad}};
try{C=limpa(JSON.parse(mem.get('mesa')||'{}'))}catch{}
const cena=()=>document.querySelector('.cozy .scene'),peca=(s,k)=>s.querySelector('[data-o='+k+']:not(.so)'),de=k=>C.o[k]||{x:0,y:0,f:DE[k]===false},ha=()=>{const s=cena();return s?Object.keys(O).filter(k=>peca(s,k)):[]};
const guarda=()=>{mem.set('mesa',JSON.stringify(C));ult=Date.now();const d=P.db();(d?d.doc('prefs/mesa').set(JSON.parse(JSON.stringify(C))):Promise.reject()).catch(()=>toast('A mesa ficou guardada só neste aparelho.'))};
const alto=k=>O[k].y+de(k).y<370;
function aplica(){const s=cena();if(!s)return;for(const k of ha()){const v=de(k);for(const e of s.querySelectorAll('[data-o='+k+']')){e.style.transform=v.x||v.y?'translate('+v.x+'px,'+v.y+'px)':'';e.style.display=v.f||(e.classList.contains('sm')&&alto(k))?'none':''}}
  /* quem está mais à frente desenha-se por cima */
  const L=[s.querySelector('#placa'),...ha().sort((a,b)=>(O[a].y+de(a).y)-(O[b].y+de(b).y)).map(k=>peca(s,k))].filter(Boolean),agora=[...s.children].filter(e=>L.includes(e));if(L.some((e,i)=>e!==agora[i]))s.append(...L);pinta()}
/* ---- sugestão: o candeeiro e a gata em lados opostos, o resto espalhado sem se tapar ---- */
const rnd=(a,b)=>a+Math.random()*(b-a),baralha=L=>L.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function sugere(){const V=ha().filter(k=>!de(k).f),lim=V.some(k=>O[k].a>1060||O[k].a>876&&O[k].b<945)?1176:1056,[v0,v1]=vista(),W=k=>O[k].b-O[k].a;
  let esq=Math.random()<.5;for(let t=0;t<900;t++){if(t%300===0)esq=!esq;const n={},oc=[],mete=(k,a,y=0)=>{n[k]={x:Math.round(a-O[k].a),y,f:false};if(!y)oc.push([a,a+W(k)])};
    if(V.includes('candeeiro'))mete('candeeiro',esq?rnd(246,262):rnd(784,788));if(V.includes('babel'))mete('babel',esq?rnd(728,752):rnd(308,322));
    let par=false,ok=true;for(const k of baralha(V.filter(k=>k!=='candeeiro'&&k!=='babel'))){
      if(!par&&O[k].p&&k!=='vela'&&Math.random()<.3){par=true;mete(k,Math.random()<.5?rnd(452,520):rnd(640,680),PARA-O[k].y);continue}
      let a=null;const m0=t<600?Math.max(244,v0+6):244,m1=(t<600?Math.min(lim,v1-6):lim)-W(k);for(let i=0;i<40&&a===null&&m1>m0;i++){const x=rnd(m0,m1);if(oc.every(([p,q])=>x>q+10||x+W(k)<p-10))a=x}if(a===null){ok=false;break}mete(k,a)}
    if(!ok||V.length&&V.reduce((s,k)=>s+Math.abs(n[k].x-de(k).x)+Math.abs(n[k].y-de(k).y),0)<160)continue;
    C={...C,o:{...C.o,...n}};aplica();guarda();return}}
/* a parte da mesa que cabe no ecrã, de lado a lado */
const vista=()=>{const s=cena(),r=s.getBoundingClientRect(),v=s.viewBox.baseVal,m=(deita()?r.height:r.width)/esc(s)/2,c=v.x+v.width/2;return[c-m,c+m]};
/* ---- arrastar ---- */
const deita=()=>document.body.classList.contains('deitar'),esc=s=>{const r=s.getBoundingClientRect(),v=s.viewBox.baseVal,[w,a]=deita()?[r.height,r.width]:[r.width,r.height];return Math.max(w/v.width,a/v.height)};
const assenta=k=>{const v=de(k),o=O[k],b=o.y+v.y;v.x=Math.round(num(v.x,14-o.a,1186-o.b));const m=(o.a+o.b)/2+v.x;
  if(o.p&&b<378&&m>392&&m<808){v.x=Math.round(num(v.x,390-o.a,810-o.b));v.y=PARA-o.y}else v.y=Math.round(num(b,Math.min(o.y,MESA),o.y+o.d))-o.y;C.o[k]=v};
function ouve(s){if(s.dataset.mesa)return;s.dataset.mesa='1';const alvo=e=>ed?e.target.closest?.('[data-o]:not(.so)'):null,para=e=>{e.stopPropagation();if(e.cancelable)e.preventDefault()};
  s.addEventListener('pointerdown',e=>{if(!ed)return;e.stopPropagation();const g=alvo(e);if(!g||e.button||mao)return;const k=g.dataset.o,v={...de(k)};C.o[k]=v;mao={k,id:e.pointerId,x:e.clientX,y:e.clientY,v,vx:v.x,vy:v.y,z:esc(s)};s.classList.add('arrasta');g.classList.add('mao');try{s.setPointerCapture(e.pointerId)}catch{}},true);
  s.addEventListener('pointermove',e=>{if(!mao||e.pointerId!==mao.id)return;const a=e.clientX-mao.x,b=e.clientY-mao.y,[dx,dy]=deita()?[b,-a]:[a,b],o=O[mao.k];mao.v.x=num(mao.vx+dx/mao.z,14-o.a,1186-o.b);mao.v.y=o.d||o.p?num(mao.vy+dy/mao.z,-120,o.d):0;for(const g of s.querySelectorAll('[data-o='+mao.k+']'))g.style.transform='translate('+mao.v.x+'px,'+mao.v.y+'px)'});
  const fim=e=>{if(!mao||e.pointerId!==mao.id)return;const k=mao.k;mao=null;s.classList.remove('arrasta');peca(s,k)?.classList.remove('mao');assenta(k);aplica();guarda()};s.addEventListener('pointerup',fim);s.addEventListener('pointercancel',fim);
  s.addEventListener('touchstart',e=>{if(ed)para(e)},{capture:true,passive:false});for(const t of['click','keydown'])s.addEventListener(t,e=>{if(ed&&e.key!=='Tab'&&e.key!=='Escape')para(e)},true)}
/* ---- barra ---- */
const setas=k=>e=>{const d={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key];if(!d||de(k).f)return;e.preventDefault();e.stopPropagation();const v={...de(k)};if(d[1]<0&&O[k].p&&O[k].y+v.y<=MESA)v.y=PARA-O[k].y;else if(d[1]>0&&alto(k))v.y=0;else{v.y+=d[1]}v.x+=d[0];C.o[k]=v;assenta(k);aplica();guarda()};
function pinta(){if(!bar)return;const f=document.activeElement?.dataset?.m,bt=(n,on,fn,m,x={})=>h('button',{type:'button','aria-pressed':on===null?null:String(on),'data-m':m,onclick:fn,...x},n),g=mem.get('gata')||'Babel';
  bar.replaceChildren(h('div',{role:'group','aria-label':'Objetos na mesa'},ha().map(k=>bt(k==='babel'?g:O[k].n,!de(k).f,()=>{C.o[k]={...de(k),f:!de(k).f};aplica();guarda()},k,{onkeydown:setas(k)})),bt('Adereços',C.ad,()=>{C.ad=!C.ad;hora();pinta();guarda()},'ad')),
    h('div',{},bt('Sugestão',null,sugere,'sug'),bt('Repor',null,()=>{for(const k of ha())C.o[k]={x:0,y:0,f:de(k).f};aplica();guarda()},'rep'),bt('Feito',null,()=>arruma(false),'ok',{class:'go'})));if(f)bar.querySelector('[data-m='+f+']')?.focus()}
function arruma(on){const c=document.querySelector('.cozy');ed=on&&!!c;mao=null;document.body.classList.toggle('arrumar',ed);c?.classList.toggle('arruma',ed);bar?.remove();bar=null;if(ed){bar=h('div',{class:'ctl mesa'});c.append(bar);aplica()}}
P.mesa=()=>arruma(true);
addEventListener('keydown',e=>{if(ed&&e.key==='Escape'&&!document.querySelector('dialog[open]'))arruma(false)});
/* ---- adereços: flor de manhã, chapéu de palha à tarde, cachecol ao fim do dia, barrete de dormir à noite ---- */
const AD=`<g class="ad ad-manha"><path d="M812 268 q-14 0 -17 9 q13 3 17 -9Z" fill="#5f9f6a"/>${[0,72,144,216,288].map(a=>`<ellipse cx="809" cy="255.5" rx="5" ry="6.6" transform="rotate(${a} 809 263)" fill="#fffaf0" stroke="#e8d9c0" stroke-width=".8"/>`).join('')}<circle cx="809" cy="263" r="4.4" fill="#f2b632"/></g>
<g class="ad ad-tarde"><ellipse cx="831" cy="264" rx="43" ry="7.5" fill="#d9b25f"/><path d="M809 263 C808 232 854 232 853 263 Q831 270 809 263Z" fill="#f0d48c"/><path d="M808.6 254 Q831 262 853.4 254 L853 263 Q831 271 809 263Z" fill="#cf5a40"/><path d="M790 265 Q831 276 872 265" fill="none" stroke="#f0d48c" stroke-width="2" opacity=".8"/></g>
<g class="ad ad-fim"><path d="M843 322 L860 350 L846 355 L833 326Z" fill="#a94432"/><path d="M849 343 l11 -4 M852 349 l10 -3.6" stroke="#f0d2a8" stroke-width="2"/><path d="M801 309 Q831 331 861 309 Q867 314 862 321 Q831 345 800 321 Q795 314 801 309Z" fill="#c8563f"/><path d="M812 316 l-3 10 M824 320.500 l-1 11 M838 320.500 l1 11 M850 316 l3 10" stroke="#f0d2a8" stroke-width="2.4" stroke-linecap="round"/></g>
<g class="ad ad-noite"><path d="M805 268 C803 234 838 218 868 230 C889 239 896 256 891 274 C883 258 870 254 857 268 Q831 256 805 268Z" fill="#4a5aa8"/><path d="M868 230 C889 239 896 256 891 274 C883 258 870 254 857 268 C862 252 868 244 868 230Z" fill="#3b4889"/>${[[824,246],[843,238],[849,252],[874,246]].map(([x,y])=>`<path d="M${x} ${y-4} l1.2 2.800 2.800 1.200 -2.800 1.200 -1.200 2.800 -1.200 -2.800 -2.800 -1.200 2.800 -1.200Z" fill="#ffe08a"/>`).join('')}<path d="M804 269 Q831 256 858 269" fill="none" stroke="#f6ecd8" stroke-width="8.500" stroke-linecap="round"/><circle cx="891" cy="277" r="7" fill="#f6ecd8"/></g>`;
function hora(){const s=cena();if(!s)return;let a='';if(C.ad){const n=new Date(),[r,z]=P.sun(mid()),c0=document.documentElement.dataset.ceu||'auto',c=c0==='tempo'?'auto':c0,cedo=n.getHours()<12;a=c==='noite'?'noite':c==='por'?'fim':c!=='auto'?(cedo?'manha':'tarde'):n<r-50*6e4||n>+z+50*6e4?'noite':n>z-50*6e4?'fim':cedo?'manha':'tarde'}if(s.dataset.ad!==a)s.dataset.ad=a}
function veste(s){for(const g of s.querySelectorAll('#babel .head'))if(!g.querySelector('.ad')){const t=document.createElementNS(NS,'g');t.innerHTML=AD;g.append(t)}}
/* zona de toque de cada objeto, só enquanto se arruma */
const zonas=s=>{for(const k of ha()){const g=peca(s,k);if(g.querySelector('.zona'))continue;const o=O[k],r=document.createElementNS(NS,'rect');for(const[a,v]of Object.entries({class:'zona',x:o.a,y:o.t,width:o.b-o.a,height:o.y-o.t+4,rx:10}))r.setAttribute(a,v);g.append(r)}};
document.head.append(Object.assign(document.createElement('style'),{textContent:`.ad,.zona{display:none}.scene[data-ad=manha] .ad-manha,.scene[data-ad=tarde] .ad-tarde,.scene[data-ad=fim] .ad-fim,.scene[data-ad=noite] .ad-noite{display:inline}
.arruma .scene [data-o]{transition:transform .55s cubic-bezier(.3,.9,.4,1)}.arruma .scene.arrasta [data-o]{transition:none}.arruma .scene>*{pointer-events:none!important}.arruma .scene>[data-o]:not(.so){pointer-events:auto!important;cursor:grab;touch-action:none}.arruma .scene.arrasta{cursor:grabbing}.arruma .zona{display:inline;fill:#fff;fill-opacity:.05;stroke:#fff4e0;stroke-opacity:.6;stroke-width:2;stroke-dasharray:6 6}.arruma .mao .zona{stroke-opacity:1}.arruma .scene{user-select:none;-webkit-user-select:none}
.arruma .ctl:not(.mesa){display:none!important}.arrumar #flut{display:none!important}.mesa{justify-content:space-between}
.movel .mesa{left:50%;top:8px;bottom:auto;transform:translateX(-50%);width:max-content;max-width:calc(100% - 16px);display:flex;justify-content:center;gap:6px}.movel .mesa>div{display:flex;flex-wrap:nowrap;gap:6px}.movel .mesa [aria-pressed=true]{background:#f7ecd9}.movel .mesa>div:first-child{flex-wrap:wrap;justify-content:center}.movel .mesa :is(button,.go){width:auto;min-height:38px;padding:0 12px;font-size:14px}`}));
function poe(){const s=cena();if(!s)return;veste(s);zonas(s);ouve(s);hora();aplica()}
const V=P.views.sessao,dr=V.draw;V.draw=(...a)=>{dr(...a);if(!mao)poe()};
setInterval(()=>{hora();if(ed&&!document.querySelector('.cozy.arruma'))arruma(false)},1500);
P.arrumada=()=>{if(!mao)poe()};
P.ready.db.then(d=>d?.doc('prefs/mesa').onSnapshot(s=>{if(!s.exists||mao||s.metadata?.hasPendingWrites)return;const n=limpa(s.data()),t=JSON.stringify(n);if(t===JSON.stringify(C))return;C=n;mem.set('mesa',t);aplica();hora()},()=>{}));
P.redraw();
}

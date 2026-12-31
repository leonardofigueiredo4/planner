/* Moldura da Sessão: uma foto fixa, ou uma coleção por temas que vai mudando. Fotos em assets; fotos/<id> e fotos/config na base de dados. */
{
const {h,$,toast}=P,BASE={id:'base',src:'foto.jpg',tema:'Planner',at:0},RIT={1:'A cada minuto',10:'A cada 10 minutos',60:'A cada hora',dia:'Uma por dia'};
let F=[],C={modo:'fixa',fixa:'base',tema:'',ritmo:'10'},as=null,D=null,ok=false;
const all=()=>[BASE,...F].filter(x=>x.id!=='base'||!C.semBase),temas=()=>[...new Set(all().map(x=>x.tema||'Sem tema'))].sort((a,b)=>a.localeCompare(b,'pt'));
const roda=()=>{const L=all().filter(x=>!C.tema||(x.tema||'Sem tema')===C.tema);return L.length?L:all()};
function atual(){const L=all();if(!L.length)return BASE;if(C.modo==='fixa')return L.find(x=>x.id===C.fixa)||L[0];const R=roda(),d=new Date(),n=C.ritmo==='dia'?Math.floor((Date.now()-d.getTimezoneOffset()*6e4)/864e5):Math.floor(Date.now()/6e4/(+C.ritmo||10));return R[n%R.length]}
const apply=()=>{const i=$('cfoto');if(!i)return;const s=atual().src;if(i.getAttribute('href')!==s)i.setAttribute('href',s);for(const m of[$('moldura'),$('gaveta'),$('relogio')])if(m&&!m.onclick){const v={gaveta:'tema',relogio:'relogio'}[m.id]||'fotos';m.onclick=()=>open(v);m.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(v)}}}};
setInterval(apply,2000);
const cfg=async x=>{const old=C;C={...C,...x};apply();D?.pinta();if(!ok||!P.db())return toast('Não consegui guardar nesta vista.');try{await P.db().doc('fotos/config').set(C)}catch{C=old;apply();D?.pinta();toast('Não consegui guardar a escolha.')}};
/* encolhe antes de guardar: a moldura é pequena */
async function encolhe(f){const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1100/Math.max(b.width,b.height)),c=h('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise((r,j)=>c.toBlob(x=>x?r(x):j(new Error()),'image/jpeg',.86))}
async function junta(files,tema){
  let n=0,mau=0,cheio=false,ult='';for(const f of files){D?.diz('A guardar '+(n+mau+1)+' de '+files.length+'…');let b;try{b=await encolhe(f)}catch{mau++;continue}
    try{const a=await as.upload(b,{type:'image/jpeg'});await P.db().doc('fotos/'+a.id).set({tema,at:Date.now()});ult=a.id;n++}catch(e){if(e?.code==='quota_or_state'){cheio=true;break}mau++}}
  D?.diz('');if(n&&C.modo==='fixa')await cfg({fixa:ult});toast(cheio?'Já não cabem mais fotos. Apaga algumas.':(n?n+(n===1?' foto guardada.':' fotos guardadas.'):'')+(mau?' '+mau+(mau===1?' não deu':' não deram')+' para abrir (usa JPG ou PNG).':''))}
async function tira(x){
  if(x.id==='base')return cfg({semBase:true});
  try{await P.db().doc('fotos/'+x.id).delete();await as?.delete(x.id).catch(()=>{});toast('Foto apagada.')}catch{toast('Não consegui apagar a foto.')}}
/* festividades: um tema de cada vez; carregar no que está ligado desliga-o */
const DES={nat:'<path d="M18 5 L27 17 H23 L30 26 H6 L13 17 H9Z" fill="#3f9a63"/><rect x="16" y="26" width="4" height="5" fill="#8a5a3a"/><circle cx="16" cy="14" r="1.8" fill="#ffd970"/><circle cx="21" cy="20" r="1.8" fill="#e2483d"/><circle cx="13" cy="22" r="1.8" fill="#ffd970"/>',ano:'<g stroke="#ffd970" stroke-width="2.4" stroke-linecap="round">'+[0,1,2,3,4,5,6,7].map(i=>{const c=Math.cos(i*Math.PI/4),s=Math.sin(i*Math.PI/4);return'<path d="M'+(18+c*5).toFixed(1)+' '+(18+s*5).toFixed(1)+' L'+(18+c*10).toFixed(1)+' '+(18+s*10).toFixed(1)+'"/><circle cx="'+(18+c*13.5).toFixed(1)+'" cy="'+(18+s*13.5).toFixed(1)+'" r=".6"/>'}).join('')+'</g>'},FUN={nat:'#17402b',ano:'#1b2650'};
P.festa=()=>{if(!D?.fx)return;const X=P.festas?.()||[],f=D.fx.contains(document.activeElement)&&document.activeElement.dataset.f;D.fx.hidden=!X.length;
  D.fx.replaceChildren(h('h3',{},'Festividades'),h('div',{class:'lks'},X.map(x=>{const i=h('i',{'aria-hidden':'true',style:{background:FUN[x.k]||P.festaFundo[x.k]}});i.innerHTML='<svg viewBox="0 0 36 36" width="36" height="36">'+(DES[x.k]||P.festaIcone[x.k])+'</svg>';return h('button',{type:'button',class:'lk','data-f':x.k,'aria-pressed':String(x.on),onclick:x.muda},i,h('span',{},x.n),h('small',{},x.on?'Ligado':x.q))})));if(f)D.fx.querySelector('[data-f='+f+']')?.focus()};
function open(ver='tema'){
  if(D)return;const fes=h('section',{class:'fes'}),asp=h('div',{id:'aspeto'}),te=h('div',{class:'imp'},fes,asp),sg=h('div',{class:'seg'});
  const mostra=v=>{ver=v;te.hidden=v!=='tema';cx.hidden=v!=='fotos';rl.hidden=v!=='relogio';if(v==='relogio')P.relogios(rl);sg.replaceChildren(...[['tema','Tema'],['relogio','Relógio'],['fotos','Fotos'],...(P.mesa?[['mesa','Mesa']]:[])].map(([k,n])=>h('button',{type:'button','aria-pressed':String(k===v),onclick:()=>{if(k==='mesa'){D.close();P.mesa()}else mostra(k)}},n)))};
  const rl=h('div',{class:'imp'}),cx=h('div',{class:'imp'}),st=h('p',{class:'note',role:'status',hidden:true}),tn=h('input',{id:'ftema',list:'ftemas',autocomplete:'off',placeholder:'Férias, família, Babel…',maxlength:'40'}),fi=h('input',{type:'file',id:'ffile',accept:'image/jpeg,image/png,image/webp',multiple:true,hidden:true,onchange:async()=>{const L=[...fi.files];fi.value='';if(L.length)await junta(L,tn.value.trim())}});
  D=h('dialog',{class:'larga','aria-label':'Gaveta'});
  D.fx=fes;D.diz=t=>{st.textContent=t;st.hidden=!t};
  D.pinta=()=>{const now=atual(),muda=C.modo==='muda',op=(m,t,s)=>h('button',{type:'button',class:'esc'+(C.modo===m?' sim':''),'aria-pressed':String(C.modo===m),onclick:()=>cfg({modo:m,...(m==='fixa'&&{fixa:now.id})})},h('b',{},t),h('span',{},s));
    const sel=(id,l,v,O,f)=>{const s=h('select',{id,onchange:()=>f(s.value)},O.map(([k,n])=>h('option',{value:k},n)));s.value=v;return h('label',{class:'f'},l,s)};
    cx.replaceChildren(h('div',{class:'dois'},op('fixa','Uma foto','Escolhes uma e fica sempre essa.'),op('muda','Ir mudando','Vai passando as fotos de um tema, ou todas.')),
      ...(muda?[h('div',{class:'two'},sel('fsel','Tema',C.tema,[['','Todas as fotos'],...temas().map(t=>[t,t])],v=>cfg({tema:v})),sel('frit','Muda',C.ritmo,Object.entries(RIT),v=>cfg({ritmo:v})))]:[h('p',{class:'note'},'Toca na foto que queres na moldura.')]),
      ...temas().map(t=>h('section',{},h('h3',{},t),h('div',{class:'fts'},all().filter(x=>(x.tema||'Sem tema')===t).map(x=>{const off=muda&&C.tema&&C.tema!==t,del=h('button',{type:'button',class:'fx','aria-label':'Apagar esta foto',onclick:()=>{if(del.dataset.c)return tira(x);del.dataset.c=1;del.textContent='Apagar?'}},'×');
        return h('div',{class:'ft'+(x.id===now.id?' on':'')+(off?' off':'')},h('button',{type:'button','aria-label':'Pôr esta foto na moldura','aria-pressed':String(x.id===now.id),onclick:()=>cfg({modo:'fixa',fixa:x.id})},h('img',{src:x.src,alt:'',loading:'lazy'})),all().length>1&&del)})))),
      as?h('div',{class:'junta'},h('label',{class:'f'},'Tema das fotos novas',tn,h('datalist',{id:'ftemas'},temas().filter(t=>t!=='Sem tema').map(t=>h('option',{value:t})))),h('div',{class:'tools'},h('button',{type:'button',class:'go',onclick:()=>fi.click()},'Juntar fotos'),fi)):h('p',{class:'note'},'Nesta vista não dá para juntar fotos.'),st)};
  D.append(h('div',{class:'dh2'},h('h2',{},'Gaveta'),sg,h('span',{class:'sp'}),h('button',{type:'button',class:'x','aria-label':'Fechar',onclick:()=>D.close()},'×')),te,rl,cx);P.aspeto?.(asp);P.festa();mostra(ver);D.addEventListener('close',()=>{D.remove();D=null});D.pinta();document.body.append(D);D.showModal()}
P.gaveta=open;
const V=P.views.sessao,dr=V.draw;V.draw=(...a)=>{dr(...a);apply()};
const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
use('assets').then(a=>{as=a;D?.pinta()});
P.ready.db.then(d=>d?.collection('fotos').onSnapshot(s=>{if(!s.metadata?.fromCache)ok=true;const c=s.docs.find(x=>x.id==='config');if(c)C={...C,...c.data()};F=s.docs.filter(x=>x.id!=='config'&&/^\w+$/.test(x.id)).map(x=>({id:x.id,src:LOCAL.url(x.id),tema:String(x.data().tema||''),at:+x.data().at||0})).sort((a,b)=>a.at-b.at);apply();D?.pinta()},()=>{}));
P.redraw();
}

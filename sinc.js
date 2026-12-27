/* Vários aparelhos a par, pela pasta escondida que o planner tem no Google Drive da pessoa.
   Cada aparelho só escreve o seu ficheiro e lê os dos outros, por isso nenhum apaga o trabalho de outro.
   Cada bocado (um evento, um gasto, um item) leva a hora em que mudou e ganha o mais recente. */
{
const DR='https://www.googleapis.com/drive/v3/files',UP='https://www.googleapis.com/upload/drive/v3/files',Z='\u0001',B='@b'+Z,{D,BL,poe,vez,grava,le,novo,poeBlob}=LOCAL._;
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),cp=x=>JSON.parse(JSON.stringify(x));
/* texto sempre igual para o mesmo valor, seja qual for a ordem dos campos */
const canon=v=>Array.isArray(v)?'['+v.map(x=>canon(x??null)).join()+']':obj(v)?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join()+'}':JSON.stringify(v??null);
const chave=e=>e.id!=null?String(e.id):e.n!=null?(e.c!=null?e.c+'|':'')+e.n:e.nome!=null?String(e.nome):null;
const tipo=v=>{if(obj(v))return Object.values(v).every(obj)?'m':'';if(!Array.isArray(v)||!v.every(obj))return'';const k=v.map(chave);return k.includes(null)||new Set(k).size<k.length?'':'a'};
const vazia=r=>!r.some((c,k)=>k!==8&&k!==12&&c!==''&&c!=null),MOV='folha/mov';
/* documento -> bocados */
function parte(p,d,o){
  if(p===MOV){o[p]=canon({h:d.v[0]});for(const r of d.v.slice(1))if(!vazia(r)&&r[12])o[p+Z+'v'+Z+r[12]]=canon(Array.from({length:12},(_,i)=>r[i]??''));return}
  const f={};for(const k in d){const v=d[k],t=tipo(v);if(!t){f[k]=v;continue}f[k]={'#':t};if(t==='m')for(const i in v)o[p+Z+k+Z+i]=canon(v[i]);else{o[p+Z+k]=canon(v.map(chave));for(const e of v)o[p+Z+k+Z+chave(e)]=canon(e)}}o[p]=canon(f)}
/* bocados -> documento; undefined se foi apagado */
function junta(p,G,ja){
  const r=G.get(p)?.get('');if(!r||r[2]===null)return;const f=JSON.parse(r[2]),campo=k=>[...(G.get(p).get(k)||[])].filter(x=>x[1][2]!==null);
  if(p===MOV){const v=ja?cp(ja.v):[f.h],m=new Map(campo('v')),vi=new Set();v.forEach((l,i)=>{if(!i||!l[12])return;const u=m.get(l[12]);vi.add(l[12]);v[i]=u?[...JSON.parse(u[2]),l[12]]:l.map(()=>'')});for(const[id,u]of[...m].sort((a,b)=>a[1][0]-b[1][0]||(a[0]<b[0]?-1:1)))if(!vi.has(id))v.push([...JSON.parse(u[2]),id]);return{v}}
  for(const k in f){const t=obj(f[k])&&f[k]['#'];if(!t)continue;const L=campo(k);if(t==='m')f[k]=Object.fromEntries(L.map(([i,u])=>[i,JSON.parse(u[2])]));else{const o=G.get(p).get(Z+k),n=o&&o[2]!==null?JSON.parse(o[2]):[],q=i=>{const x=n.indexOf(i);return x<0?1e9:x};f[k]=L.sort((a,b)=>q(a[0])-q(b[0])||a[1][0]-b[1][0]||(a[0]<b[0]?-1:1)).map(x=>JSON.parse(x[1][2]))}}
  return f}
/* caminho -> { '' : o documento, Z+campo : a ordem, campo : Map(chave -> bocado) } */
const grupos=(U,so)=>{const G=new Map();for(const x in U){const[p,k,i]=x.split(Z);if(p==='@b'||!so.has(p))continue;if(!G.has(p))G.set(p,new Map());const g=G.get(p);if(k===undefined)g.set('',U[x]);else if(i===undefined)g.set(Z+k,U[x]);else{if(!g.has(k))g.set(k,new Map());g.get(k).set(x.slice(p.length+k.length+2),U[x])}}return G};
const conta=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=a*33^c;b=b*31^c}return(a>>>0).toString(36)+(b>>>0).toString(36)};

let M=null,lido=false,chefe=!navigator.locks,corre=false,outra=false,tm=0,ult=0,meu=false;
const carrega=async()=>{if(!lido){M=await le('sinc/meta')||null;lido=true}},salva=()=>grava('d','sinc/meta',M);
/* marca o que mudou aqui desde a última vez */
async function nota(ts){
  const mv=D[MOV];if(mv?.v.slice(1).some(r=>!vazia(r)&&!r[12])){const v=cp(mv.v),n={};v.slice(1).forEach(r=>{if(vazia(r)||r[12])return;while(r.length<12)r.push('');if(!M.ja){const c=conta(canon(r.slice(0,12)));n[c]=(n[c]||0)+1;r[12]=c+'-'+n[c]}else r[12]=novo()});meu=true;try{await poe(MOV,{v})}finally{meu=false}}
  const o={};for(const p in D)if(!p.startsWith('gcache/'))parte(p,cp(D[p]),o);for(const id in BL)o[B+id]='1';
  let n=0;const t=ts||Math.max(Date.now(),(M.t||0)+1);for(const k in o){const u=M.u[k];if(!u||u[2]!==o[k]){if(u&&u[2]===null&&k.startsWith(B))continue;M.u[k]=[t,M.dev,o[k]];n++}}
  for(const k in M.u)if(!(k in o)&&M.u[k][2]!==null&&!k.startsWith(B)){M.u[k]=[t,M.dev,null];n++}
  if(n){M.t=Math.max(M.t||0,t);M.sujo=true}return n}
const vence=(a,b)=>!b||a[0]>b[0]||a[0]===b[0]&&a[1]>b[1];
const val=u=>Array.isArray(u)&&typeof u[0]==='number'&&typeof u[1]==='string'&&(u[2]===null||typeof u[2]==='string');
async function volta(){
  const F=[];let n='';do{const j=await(await GOOG.drive(DR+'?'+new URLSearchParams({spaces:'appDataFolder',pageSize:'1000',fields:'nextPageToken,files(id,name,md5Checksum)',...(n&&{pageToken:n})}))).json();F.push(...j.files||[]);n=j.nextPageToken}while(n);
  await carrega();const nova=!M;if(nova)M={dev:novo(),u:{},vi:{},t:0};
  const eu='d-'+M.dev+'.json',ds=F.filter(f=>/^d-\w+\.json$/.test(f.name)),fo=new Map(F.filter(f=>f.name.startsWith('f-')).map(f=>[f.name.slice(2),f])),R=[];
  for(const f of ds)if(f.name!==eu&&M.vi[f.id]!==f.md5Checksum){const j=await(await GOOG.drive(DR+'/'+f.id+'?alt=media')).json().catch(()=>null);if(j?.v===1&&obj(j.u))R.push([f,j.u])}
  /* as fotos primeiro, para nunca haver uma moldura vazia */
  const quer=new Set(Object.keys(M.u).filter(k=>k.startsWith(B)&&M.u[k][2]!==null).map(k=>k.slice(B.length)));for(const[,u]of R)for(const k in u)if(k.startsWith(B)&&val(u[k])&&u[k][2]!==null&&vence(u[k],M.u[k]))quer.add(k.slice(B.length));
  for(const id of quer)if(!BL[id]&&fo.has(id)&&/^\w+$/.test(id)){const b=await(await GOOG.drive(DR+'/'+fo.get(id).id+'?alt=media')).blob();if(/^image\/(jpeg|png|webp)$/.test(b.type))await poeBlob(id,b)}
  await vez(async()=>{
    const novas=await nota(nova&&ds.length?1:0);M.ja=1;const mex=new Set();
    for(const[f,u]of R){for(const k in u)if(val(u[k])&&vence(u[k],M.u[k])){const igual=M.u[k]?.[2]===u[k][2];M.u[k]=[u[k][0],u[k][1],u[k][2]];M.t=Math.max(M.t,u[k][0]);M.sujo=true;if(!igual){if(k.startsWith(B)){if(u[k][2]===null&&BL[k.slice(B.length)])await poeBlob(k.slice(B.length))}else mex.add(k.split(Z)[0])}}M.vi[f.id]=f.md5Checksum}
    if(mex.size){const G=grupos(M.u,mex);meu=true;try{for(const p of mex){if(!/^[a-z]+\/[^/]+$/.test(p)||p.startsWith('gcache/')||p.startsWith('sinc/'))continue;const d=junta(p,G,D[p]);if(p==='prefs/foco'&&d?.spotify&&!/^https:\/\/open\.spotify\.com\//.test(d.spotify))d.spotify='';if(d===undefined?p in D:canon(d)!==canon(D[p]))await poe(p,d)}}finally{meu=false}await nota()}
    if(novas||R.length||nova)await salva()});
  for(const id in BL)if(!fo.has(id)&&M.u[B+id]?.[2])await cria('f-'+id,BL[id]);
  for(const[id,f]of fo)if(M.u[B+id]&&M.u[B+id][2]===null)await GOOG.drive(DR+'/'+f.id,{method:'DELETE'}).catch(e=>{if(e?.status!==404)throw e});
  const ex=ds.find(f=>f.name===eu);if(M.sujo||!ex){const t=JSON.stringify({v:1,u:M.u});M.sujo=false;try{const b=new Blob([t],{type:'application/json'});if(ex)await GOOG.drive(UP+'/'+ex.id+'?uploadType=media',{method:'PATCH',body:b,headers:{'Content-Type':'application/json'}});else await cria(eu,b)}catch(e){M.sujo=true;throw e}await vez(salva)}
  ult=Date.now()}
async function cria(name,b){const s='planner'+novo();await GOOG.drive(UP+'?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+s},body:new Blob(['--'+s+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name,parents:['appDataFolder']})+'\r\n--'+s+'\r\nContent-Type: '+(b.type||'application/octet-stream')+'\r\n\r\n',b,'\r\n--'+s+'--'])})}
async function sinc(){
  if(!chefe||!GOOG.on()||!GOOG.vale()||!navigator.onLine)return;if(corre){outra=true;return}corre=true;
  try{await LOCAL.abre;await volta()}catch(e){if(!e?.sem)console.warn('sincronização',e?.message||e)}finally{corre=false;GOOG.pinta();window.SINC.pinta?.();if(outra){outra=false;logo(500)}}}
const logo=(ms=1500)=>{clearTimeout(tm);tm=setTimeout(sinc,ms)};
LOCAL._.mudou=()=>{if(!meu)logo()};
/* apagar uma foto tem de ficar escrito; a falta dela pode ser só ainda não ter chegado */
LOCAL._.apagou=id=>vez(async()=>{await carrega();if(M?.u[B+id]){const t=Math.max(Date.now(),(M.t||0)+1);M.u[B+id]=[t,M.dev,null];M.t=t;M.sujo=true;await salva()}logo()});
if(navigator.locks)navigator.locks.request('planner-sinc',()=>{chefe=true;logo(300);return new Promise(()=>{})});
addEventListener('online',()=>logo(500));document.addEventListener('visibilitychange',()=>logo(document.hidden?0:200));setInterval(()=>{if(!document.hidden)sinc()},2e4);
window.SINC={sinc,logo,quando:()=>ult};
}

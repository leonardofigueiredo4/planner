/* Guarda tudo neste aparelho (IndexedDB) e faz de calendário e de registo de gastos. O resto do planner não sabe a diferença. */
{
const cp=x=>x===undefined?x:JSON.parse(JSON.stringify(x)),p2=n=>String(n).padStart(2,'0'),D={},URLS={},BL={},OUV={};
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
let base=null;const erro=e=>({code:e?.name==='QuotaExceededError'?'quota_exceeded':'guardar',message:String(e?.message||e)});
const abre=(async()=>{const r=indexedDB.open('planner',1);r.onupgradeneeded=()=>{r.result.createObjectStore('d');r.result.createObjectStore('b')};base=await req(r);
  const le=async(s,f)=>{const o=base.transaction(s).objectStore(s),[k,v]=await Promise.all([req(o.getAllKeys()),req(o.getAll())]);k.forEach((x,i)=>f(x,v[i]))};
  await le('d',(k,v)=>{if(!k.startsWith('sinc/'))D[k]=v});await le('b',(k,v)=>{BL[k]=v;URLS[k]=URL.createObjectURL(v)})})();
const grava=async(s,k,v)=>{const t=base.transaction(s,'readwrite'),o=t.objectStore(s);v===undefined?o.delete(k):o.put(v,k);try{await new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}catch(e){throw erro(e)}};
/* outra janela do planner aberta ao mesmo tempo fica a par */
const INT={mudou(){},apagou(){}},canal='BroadcastChannel'in window?new BroadcastChannel('planner'):null;if(canal)canal.onmessage=e=>{const{k,v,b}=e.data;if(b){BL[k]=b;URLS[k]??=URL.createObjectURL(b);INT.mudou();return}v===undefined?delete D[k]:D[k]=v;avisa(k);INT.mudou()};
const FIXO={'prefs/folha':{id:'local'}},tem=p=>p in FIXO||p in D,snap=p=>({id:p.split('/')[1],exists:tem(p),metadata:{fromCache:false},data:()=>cp(FIXO[p]||D[p])}),todos=c=>({docs:Object.keys(D).filter(k=>k.startsWith(c+'/')).map(snap),metadata:{fromCache:false}});
const avisa=p=>{const c=p.split('/')[0];for(const f of OUV[p]||[])f(snap(p));for(const f of OUV[c]||[])f(todos(c));if(c==='cal')muda('Google Calendar');if(c==='folha')muda('Google Sheets')};
const poe=async(p,v)=>{await grava('d',p,v);v===undefined?delete D[p]:D[p]=v;canal?.postMessage({k:p,v});avisa(p);if(!p.startsWith('gcache/'))INT.mudou()};
const ouve=(k,f,s)=>{(OUV[k]??=new Set()).add(f);queueMicrotask(()=>OUV[k].has(f)&&f(s()));return()=>OUV[k].delete(f)},novo=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
/* escritas uma de cada vez, para nenhuma apagar a outra */
let fila=Promise.resolve();const vez=f=>{const r=fila.then(f);fila=r.catch(()=>{});return r};
const db={doc:p=>({onSnapshot:f=>ouve(p,f,()=>snap(p)),get:async()=>snap(p),set:v=>vez(()=>poe(p,cp(v))),delete:()=>vez(()=>poe(p,undefined)),
    update:v=>vez(()=>{if(!(p in D))throw{code:'invalid_argument'};const n=cp(D[p]);for(const k in v)n[k]=k==='items'?{...n.items,...cp(v.items)}:cp(v[k]);return poe(p,n)})}),
  collection:c=>({onSnapshot:f=>ouve(c,f,()=>todos(c)),add:async v=>{const id=novo();await vez(()=>poe(c+'/'+id,cp(v)));return{id}}})};

/* ---- calendário ---- */
const CALS=[['pessoal','Pessoal'],['aulas','Aulas'],['feriados','Feriados']],pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),mais=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),dias=(a,b)=>Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);
const pascoa=y=>{const a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c/4|0)-h-c%4)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return new Date(y,(n/31|0)-1,n%31+1)};
const FER=[[1,1,'Ano Novo'],[4,25,'Dia da Liberdade'],[5,1,'Dia do Trabalhador'],[6,10,'Dia de Portugal'],[8,15,'Assunção de Nossa Senhora'],[10,5,'Implantação da República'],[11,1,'Todos os Santos'],[12,1,'Restauração da Independência'],[12,8,'Imaculada Conceição'],[12,25,'Natal']];
const feriados=y=>{const P=pascoa(y);return[...FER.map(([m,d,n])=>[new Date(y,m-1,d),n]),[mais(P,-2),'Sexta-feira Santa'],[P,'Páscoa'],[mais(P,60),'Corpo de Deus']]};
const ev=(id,e,s,f)=>({id,summary:e.t,status:'confirmed',organizer:{self:true},eventType:'DEFAULT',location:e.loc||'',description:e.desc||'',start:e.all?{date:s.slice(0,10)}:{dateTime:new Date(s).toISOString()},end:e.all?{date:f.slice(0,10)}:{dateTime:new Date(f).toISOString()},...((e.rep||e.pai)&&{recurringEventId:e.pai||id})});
/* os dias em que uma série cai, entre a e b */
function ocorre(e,a,b){const s=pd(e.s.slice(0,10)),fim=e.ate&&pd(e.ate)<b?pd(e.ate):b,O=[];
  if(e.rep==='m'){for(let i=Math.max(0,(a.getFullYear()-s.getFullYear())*12+a.getMonth()-s.getMonth()-1);;i++){const y=new Date(s.getFullYear(),s.getMonth()+i,1);if(y>fim)break;const d=new Date(y.getFullYear(),y.getMonth(),Math.min(s.getDate(),new Date(y.getFullYear(),y.getMonth()+1,0).getDate()));if(d>=s&&d>=a&&d<=fim)O.push(ymd(d))}return O}
  const n=+e.rep||7;for(let d=mais(s,Math.max(0,Math.ceil(dias(s,a)/n))*n);d<=fim;d=mais(d,n))O.push(ymd(d));return O}
const muda1=(e,dia)=>{const n=dias(pd(e.s.slice(0,10)),pd(dia)),f=mais(pd(e.f.slice(0,10)),n);return[dia+e.s.slice(10),ymd(f)+e.f.slice(10)]};
function lista(i){
  const a=pd(i.startTime.slice(0,10)),b=pd(i.endTime.slice(0,10)),c=i.calendarId;let L=[];
  if(c==='feriados'){for(let y=a.getFullYear();y<=b.getFullYear();y++)for(const[d,n]of feriados(y))if(d>=a&&d<b)L.push({id:'f'+ymd(d),summary:n,status:'confirmed',organizer:{self:false},start:{date:ymd(d)},end:{date:ymd(mais(d,1))}})}
  else for(const k in D)if(k.startsWith('cal/')){const e=D[k],id=k.slice(4);if((e.cal||'pessoal')!==c)continue;
    if(!e.rep){if(pd(e.s.slice(0,10))<b&&(e.f>ymd(a)+'T00:00:00'||e.s>=ymd(a)))L.push(ev(id,e,e.s,e.f));continue}
    const dur=dias(pd(e.s.slice(0,10)),pd(e.f.slice(0,10)));for(const d of ocorre(e,mais(a,-dur),mais(b,-1)))if(!e.fora?.includes(d)&&!(('cal/'+id+'~'+d)in D)){const[s,f]=muda1(e,d);L.push(ev(id+'~'+d,e,s,f))}}
  if(i.fullText){const z=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();L=L.filter(e=>z(e.summary).includes(z(i.fullText)))}
  const q=e=>e.start.date?+pd(e.start.date):Date.parse(e.start.dateTime);return L.sort((x,y)=>q(x)-q(y)).slice(0,i.fullText?i.pageSize||50:2000)}
const campos=(e,i)=>{const n={...e};if('summary'in i)n.t=i.summary;if('location'in i)n.loc=i.location;if('description'in i)n.desc=i.description;if(i.startTime){n.s=i.startTime;n.f=i.endTime}if('allDay'in i)n.all=!!i.allDay;if('rep'in i){if(i.rep)n.rep=i.rep;else delete n.rep;if(i.ate)n.ate=i.ate;else delete n.ate}return n};
const naoha=()=>{throw{code:'tool_error',message:'esse evento já não existe.'}};
/* acaba uma série na véspera de um dia; devolve o que ela era */
async function corta(pai,dia){const e=D['cal/'+pai];if(!e)naoha();for(const k of Object.keys(D))if(k.startsWith('cal/'+pai+'~')&&k.slice(-10)>=dia)await poe(k,undefined);if(dia<=e.s.slice(0,10))await poe('cal/'+pai,undefined);else await poe('cal/'+pai,{...e,ate:ymd(mais(pd(dia),-1))});return e}
const CAL={list_calendars:async()=>{const G=window.GOOG?.on()?await GOOG.calendarios():[];return{calendars:[...G.map(c=>({id:c.id,summary:c.summary})),...CALS.filter(c=>!(c[0]==='feriados'&&G.some(g=>/^pt.*#holiday@/.test(g.id)))).map(([id,summary])=>({id,summary:G.length&&id!=='feriados'?summary+' (só aqui)':summary}))]}},list_events:i=>window.GOOG?.meu(i.calendarId)?GOOG.lista(i):i.calendarId?{accessRole:i.calendarId==='feriados'?'reader':'owner',events:lista(i)}:{summary:window.GOOG?.on()&&GOOG.principal()||'pessoal',events:[]},
  create_event:async i=>{const id=novo();await poe('cal/'+id,campos({cal:i.calendarId||'pessoal',all:false},i));return{id}},
  update_event:async i=>{const k='cal/'+i.eventId,[pai,dia]=i.eventId.split('~');
    if(i.tudo&&dia){const ja=D[k],e0=D['cal/'+pai];if(!e0)naoha();const[s,f]=ja?[ja.s,ja.f]:muda1(e0,dia),e=await corta(pai,dia),n=campos({...e,s,f,...(ja&&{t:ja.t,loc:ja.loc,desc:ja.desc,all:ja.all})},i);n.fora=(e.fora||[]).filter(d=>d>dia);const id=novo();await poe('cal/'+id,n);return{id}}
    if(k in D){await poe(k,campos(D[k],i));return{id:i.eventId}}const e=D['cal/'+pai];if(!e||!dia)naoha();const[s,f]=muda1(e,dia),{rep,ate,fora,...so}=e;await poe(k,campos({...so,s,f,pai},i));return{id:i.eventId}},
  delete_event:async i=>{const k='cal/'+i.eventId,[pai,dia]=i.eventId.split('~');if(!dia){if(!(k in D))naoha();for(const x of Object.keys(D))if(x.startsWith(k+'~'))await poe(x,undefined);await poe(k,undefined);return{}}
    if(i.tudo){await corta(pai,dia);return{}}const e=D['cal/'+pai];if(e)await poe('cal/'+pai,{...e,fora:[...new Set([...(e.fora||[]),dia])]});if(k in D)await poe(k,undefined);return{}}};

/* ---- gastos: a mesma tabela que o planner original lia de uma folha ---- */
const S='Saída',E='Entrada',CATS=[[S,'Comida','Supermercado'],[S,'Comida','Cantina'],[S,'Comida','Café/Snack'],[S,'Comida','Restaurante'],[S,'Comida','Delivery'],[S,'Casa','Renda'],[S,'Casa','Contas da casa'],[S,'Casa','Lavandaria'],[S,'Casa','Coisas para a casa'],[S,'Transportes','Metro / Autocarro'],[S,'Transportes','Comboio (CP)'],[S,'Transportes','TVDE (Uber/Bolt)'],[S,'Transportes','Trotinetes'],[S,'Transportes','Combustível'],[S,'Subscrições','Telemóvel'],[S,'Subscrições','Streaming'],[S,'Subscrições','Outras'],[S,'Saúde','Farmácia'],[S,'Saúde','Consultas'],[S,'Saúde','Ginásio'],[S,'Beleza','Cabelo e unhas'],[S,'Beleza','Produtos'],[S,'Lazer','Saídas'],[S,'Lazer','Compras'],[S,'Lazer','Roupa'],[S,'Lazer','Viagens'],[S,'Lazer','Presentes'],[S,'Estudos','Propinas'],[S,'Estudos','Material'],[S,'Outros','Outros'],[S,'Outros','Por classificar'],[E,'Família','Mesada'],[E,'Trabalho','Ordenado'],[E,'Bolsa','Bolsa'],[E,'Outras entradas','Outros']],CONTAS=['Banco','Dinheiro'];
const rec=()=>D['folha/rec']||{g:[],e:[]},linhas=t=>t==='Movimentos'?D['folha/mov']?.v||[['Data']]:t==='Categorias'?[[],[],[],['Tipo'],...CATS.map((c,i)=>[...c,'',...(CONTAS[i]?[CONTAS[i]]:[])].map((x,j)=>x)).map((r,i)=>[r[0],r[1],r[2],'',CONTAS[i]||''])]:[['Gasto'],...rec().g.map(l1),['TOTAL'],['Entrada'],...rec().e.map(l1)];
const l1=r=>[r.nome,'Fixo',r.conta||'Banco',r.v,12,r.dia||'','',r.v,'Sim',r.nome];
const zona=r=>{const m=r.match(/^(\w+)!([A-Z])(\d+)(?::([A-Z])(\d+)?)?$/);return{t:m[1],a:m[2].charCodeAt(0)-65,i:+m[3]-1,b:(m[4]||m[2]).charCodeAt(0)-65,j:m[5]?+m[5]-1:m[4]?1e9:+m[3]-1}};
const FOL={get_values:i=>{const z=zona(i.range),v=linhas(z.t).slice(z.i,z.j+1).map(r=>r.slice(z.a,z.b+1));while(v.length&&!v.at(-1).some(c=>c!==''&&c!=null))v.pop();return{values:cp(v)}},
  update_values:async i=>{const z=zona(i.range),L=cp(linhas('Movimentos'));i.values.forEach((r,a)=>{while(L.length<=z.i+a)L.push([]);const X=L[z.i+a];while(X.length<12)X.push('');r.forEach((c,b)=>{if(c!==null)X[z.a+b]=c});X[8]='x'});await poe('folha/mov',{v:L});return{}},
  batch_clear_values:async i=>{const L=cp(linhas('Movimentos'));for(const r of i.ranges){const z=zona(r);for(let y=z.i;y<=Math.min(z.j,L.length-1);y++)for(let x=z.a;x<=z.b;x++)L[y][x]=''}for(const x of L.slice(1))if(!x.some((c,k)=>k!==8&&k!==12&&c!==''&&c!=null))x.fill('');await poe('folha/mov',{v:L});return{}}};

const VER=new Set(),res=payload=>({content:[],payload,cache:{storedAt:Date.now()}}),faz=(s,t,i)=>(s==='Google Sheets'?FOL:CAL)[t](i);
let ped={};const muda=s=>{if(ped[s])return;ped[s]=1;queueMicrotask(()=>{ped[s]=0;for(const w of[...VER])if(w.s===s)w.f()})};
const mcp={callTool:async(s,t,i)=>res(/^(get|list)/.test(t)?await faz(s,t,i):window.GOOG?.meu(i.calendarId)?await GOOG.escreve(t,i):await vez(()=>faz(s,t,i))),watchTool(s,t,i,f){let n=0;const w={s,f:async()=>{const k=++n;try{const v=await faz(s,t,i);if(k===n&&VER.has(w))f({type:'data',result:res(v)})}catch(e){if(k===n&&VER.has(w))f({type:'error',error:e})}}};VER.add(w);queueMicrotask(()=>VER.has(w)&&w.f());return()=>VER.delete(w)},invalidate:async s=>{if(s==='Google Calendar')window.GOOG?.esquece();muda(s)}};
const tiraBlob=async id=>{await grava('b',id,undefined);URL.revokeObjectURL(URLS[id]);delete BL[id];delete URLS[id]};
const assets={upload:async b=>{const id=novo();await grava('b',id,b);BL[id]=b;URLS[id]=URL.createObjectURL(b);canal?.postMessage({k:id,b});INT.mudou();return{id}},delete:async id=>{await tiraBlob(id);INT.apagou(id)}};
window.claude={use:async n=>{await abre;return{mcp,db,assets}[n]||null}};

/* ---- mensalidades e cópia de segurança ---- */
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=j;f.readAsDataURL(b)}),PREF=['tema','conta','cal','vol','ses','sembarra'];
Object.assign(INT,{D,BL,poe,vez,grava,novo,le:async k=>(await abre,req(base.transaction('d').objectStore('d').get(k))),poeBlob:async(id,b)=>{if(!b)return tiraBlob(id);await grava('b',id,b);BL[id]=b;URLS[id]=URL.createObjectURL(b);canal?.postMessage({k:id,b})}});
window.LOCAL={_:INT,abre,muda:()=>muda('Google Calendar'),cache:(k,v)=>v===undefined?cp(D['gcache/'+k.replace(/\//g,'_')]):vez(async()=>{const p='gcache/'+k.replace(/\//g,'_');await grava('d',p,v);D[p]=v}).catch(()=>{}),limpaCache:()=>vez(async()=>{for(const k of Object.keys(D))if(k.startsWith('gcache/')){await grava('d',k,undefined);delete D[k]}}),url:id=>URLS[id]||'',vazio:()=>!Object.keys(D).length,rec,poeRec:v=>vez(()=>poe('folha/rec',v)),
  async copia(){await abre;const f={};for(const k in BL)f[k]=await b64(BL[k]);return JSON.stringify({planner:1,feita:new Date().toISOString(),d:Object.fromEntries(Object.entries(D).filter(x=>!x[0].startsWith('gcache/'))),f,p:Object.fromEntries(PREF.map(k=>[k,localStorage.getItem(k)]).filter(x=>x[1]!=null))})},
  le(t){let j;try{j=JSON.parse(t)}catch{}if(j?.planner!==1||typeof j.d!=='object'||!j.d)throw{user:'Este ficheiro não é uma cópia do planner.'};return j},
  async repoe(j){await abre;const f=[];for(const k in j.f||{}){const m=/^\w+$/.test(k)&&/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(j.f[k]);if(m)f.push([k,new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]})])}
    const sp=j.d['prefs/foco'];if(sp?.spotify&&!/^https:\/\/open\.spotify\.com\//.test(sp.spotify))sp.spotify='';
    /* tudo numa só operação: ou entra a cópia toda, ou fica como estava */
    const sm=await INT.le('sinc/meta'),t=base.transaction(['d','b'],'readwrite'),a=t.objectStore('d'),b=t.objectStore('b');a.clear();if(sm)a.put(sm,'sinc/meta');b.clear();for(const k in j.d)if(/^[a-z]+\/[^/]+$/.test(k)&&!k.startsWith('sinc/'))a.put(j.d[k],k);for(const[k,x]of f)b.put(x,k);await new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)});for(const k of PREF)if(typeof j.p?.[k]==='string')localStorage.setItem(k,j.p[k])}};
}

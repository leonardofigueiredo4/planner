/* Ligação opcional ao Google (calendário e aparelhos a par), direta do browser para o Google. Sem servidor pelo meio. */
{
const API='https://www.googleapis.com/calendar/v3/',SC='https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly https://www.googleapis.com/auth/drive.appdata',LO=['pessoal','aulas','feriados'],ls=localStorage;
let tk=null,cal=[],mem=new Map(),pedido=null,avisou=false;try{tk=JSON.parse(ls.getItem('g_tk')||'null')}catch{}
const pode=()=>!!window.GOOGLE_ID&&/^http/.test(location.protocol),on=()=>pode()&&ls.getItem('g_on')==='1',vale=()=>{if(!(tk&&tk.fim>Date.now()+3e4))try{const x=JSON.parse(ls.getItem('g_tk')||'null');if(x)tk=x}catch{}return!!tk&&tk.fim>Date.now()+3e4};
let sc=null;const lib=()=>sc??=new Promise((r,j)=>{if(window.google?.accounts?.oauth2)return r();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=()=>r();s.onerror=()=>{sc=null;s.remove();j({code:'tool_error',message:'não consegui chegar ao Google. Verifica a internet.'})};document.head.append(s)});
/* ida ao Google e volta na mesma janela: serve também na app instalada. Calada, renova sem perguntar nada */
const CASA=location.origin+location.pathname.replace(/index\.html$/,'');let veio=null;
const ida=calado=>{const st=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');ls.setItem('g_ida',JSON.stringify({st,calado:!!calado,t:Date.now()}));const c=ls.getItem('g_conta');location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:window.GOOGLE_ID,redirect_uri:CASA,response_type:'token',scope:SC,state:st,...(calado&&{prompt:'none'}),...(c&&{login_hint:c})}))};
if(/[#&]state=/.test(location.hash)){const r=new URLSearchParams(location.hash.slice(1));history.replaceState(null,'',location.pathname+location.search);let i=null;try{i=JSON.parse(ls.getItem('g_ida')||'null')}catch{}ls.removeItem('g_ida');
  if(i&&i.st===r.get('state')&&Date.now()-i.t<18e5){const t=r.get('access_token'),tem=new Set((r.get('scope')||'').split(' '));
    if(t&&SC.split(' ').every(s=>tem.has(s))){tk={t,fim:Date.now()+(+r.get('expires_in')||3600)*1e3};ls.setItem('g_tk',JSON.stringify(tk));ls.setItem('g_on','1');ls.removeItem('g_nao');veio=i.calado?null:'ok'}
    else{ls.setItem('g_nao','1');veio=i.calado?null:t?'falta':'nao'}}}
/* só vai sozinho quando não estraga nada: sem janelas, sem texto a meio, sem sessão de estudo a contar */
const livre=()=>{let s={};try{s=JSON.parse(ls.getItem('ses')||'{}')}catch{}return!s.run&&!document.querySelector('dialog[open]')&&!document.getElementById('q')?.value&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')};
async function renova(){if(!on()||vale()||ls.getItem('g_nao')||!navigator.onLine||!livre()||Date.now()-(+ls.getItem('g_ult')||0)<12e4)return false;
  try{await fetch('https://accounts.google.com/favicon.ico',{mode:'no-cors',cache:'no-store'})}catch{return false}if(!livre()||document.hidden||vale())return false;ls.setItem('g_ult',String(Date.now()));ida(true);return true}
/* abre a janela do Google; tem de vir de um toque da pessoa */
const autoriza=()=>pedido??=(async()=>{await lib();const r=await new Promise((ok,no)=>{const t=setTimeout(()=>no({code:'approval_required'}),12e4),fim=f=>x=>{clearTimeout(t);f(x)};
  google.accounts.oauth2.initTokenClient({client_id:window.GOOGLE_ID,scope:SC,prompt:'',login_hint:ls.getItem('g_conta')||undefined,callback:fim(ok),error_callback:fim(e=>no({code:'approval_required',tipo:e?.type}))}).requestAccessToken()});
  if(r.error||!r.access_token||!google.accounts.oauth2.hasGrantedAllScopes(r,...SC.split(' ')))throw{code:'approval_required',tipo:'falta'};
  tk={t:r.access_token,fim:Date.now()+(+r.expires_in||3600)*1e3};ls.setItem('g_tk',JSON.stringify(tk));avisou=false;mem.clear();return true})().finally(()=>pedido=null);
async function vai(path,{q,m='GET',b}={},outra=true){
  if(!vale()){if(m==='GET'&&!outra)throw{sem:1};if(m!=='GET')await autoriza();else throw{sem:1}}
  const r=await fetch(API+path+(q?'?'+new URLSearchParams(q):''),{method:m,headers:{Authorization:'Bearer '+tk.t,...(b&&{'Content-Type':'application/json'})},body:b&&JSON.stringify(b)});
  if(r.status===401){tk=null;ls.removeItem('g_tk');if(m==='GET')throw{sem:1};if(outra)return vai(path,{q,m,b},false);throw{code:'approval_required'}}
  if(r.status===204)return{};const j=await r.json().catch(()=>({}));if(!r.ok){if(m==='DELETE'&&r.status===410)return{};throw{code:'tool_error',message:String(j.error?.message||'erro '+r.status)}}return j}
const enc=encodeURIComponent,E=(c,id='')=>'calendars/'+enc(c)+'/events'+(id&&'/'+enc(id)),iso=s=>new Date(s).toISOString();
/* sem autorização válida mostra a última cópia e pede para atualizar */
const barra=()=>{if(avisou||!on()||!navigator.onLine)return;avisou=true;setTimeout(async()=>{if(await renova())return;if(vale()||!on())return void(avisou=false);const g=i=>document.getElementById(i);g('msg').hidden=false;g('mtx').textContent='Falta entrar outra vez no Google.';g('mbt').hidden=false;g('mbt').textContent='Entrar';g('mbt').onclick=()=>ida()},900)};
const guarda=(k,f)=>f().then(async v=>{await LOCAL.cache(k,v);return v},e=>{if(e?.sem)barra();const v=LOCAL.cache(k);if(v)return v;return null});
async function calendarios(){if(!on())return[];const v=await guarda('lista',async()=>{let L=[],p='';do{const r=await vai('users/me/calendarList',{q:{maxResults:'250',...(p&&{pageToken:p})}});L=L.concat(r.items||[]);p=r.nextPageToken}while(p);return L.filter(c=>!c.deleted&&c.accessRole!=='freeBusyReader').map(c=>({id:c.id,summary:c.summaryOverride||c.summary||c.id,p:!!c.primary,papel:c.accessRole}))});cal=v||[];const p=cal.find(c=>c.p);if(p)ls.setItem('g_conta',p.id);return cal}
async function lista(i){const k=[i.calendarId,i.startTime.slice(0,10),i.endTime.slice(0,10),i.fullText||''].join('|'),a=mem.get(k);if(a&&Date.now()-a.t<24e4)return a.p;
  const p=guarda(k,async()=>{let L=[],n='',papel='';do{const r=await vai(E(i.calendarId),{q:{singleEvents:'true',orderBy:'startTime',maxResults:i.fullText?'50':'2500',timeMin:iso(i.startTime),timeMax:iso(i.endTime),...(i.fullText&&{q:i.fullText}),...(n&&{pageToken:n})}});L=L.concat(r.items||[]);papel=r.accessRole;n=r.nextPageToken}while(n&&!i.fullText);
    return{accessRole:papel,events:L.map(e=>({id:e.id,summary:e.summary,status:e.status,location:e.location,description:e.description,start:e.start,end:e.end,colorId:e.colorId,recurringEventId:e.recurringEventId,htmlLink:e.htmlLink,organizer:{self:!!e.organizer?.self},eventType:String(e.eventType||'default').toUpperCase(),attendees:e.attendees?.map(a=>({self:!!a.self,responseStatus:a.responseStatus}))}))}}).then(v=>v||{accessRole:cal.find(c=>c.id===i.calendarId)?.papel||'reader',events:[]});
  if(vale())mem.set(k,{t:Date.now(),p});return p}
const TZ=Intl.DateTimeFormat().resolvedOptions().timeZone,tempo=(s,all)=>all?{date:s.slice(0,10),dateTime:null,timeZone:null}:{dateTime:s,timeZone:TZ,date:null},limpa=o=>Object.fromEntries(Object.entries(o).filter(x=>x[1]!==null));
const regra=(rep,ate,all)=>['RRULE:FREQ='+({1:'DAILY',7:'WEEKLY',14:'WEEKLY;INTERVAL=2',m:'MONTHLY'})[rep]+(ate?';UNTIL='+ate.replace(/-/g,'')+(all?'':'T235959Z'):'')];
const corpo=(i,novo)=>{const b={};if('summary'in i)b.summary=i.summary;if('location'in i)b.location=i.location;if('description'in i)b.description=i.description;if(i.startTime){b.start=tempo(i.startTime,!!i.allDay);b.end=tempo(i.endTime,!!i.allDay);if(novo){b.start=limpa(b.start);b.end=limpa(b.end)}}if(i.rep)b.recurrence=regra(i.rep,i.ate,!!i.allDay);return b};
/* este dia e os seguintes: a série antiga acaba antes e, se for mudança, nasce outra */
async function seguintes(i){
  const c=i.calendarId,x=await vai(E(c,i.eventId)),pid=x.recurringEventId;if(!pid)throw{code:'tool_error',message:'esse evento não se repete.'};const M=await vai(E(c,pid)),R=M.recurrence||[],r=R.find(l=>/^RRULE/.test(l));if(!r||/COUNT=/.test(r))throw{code:'tool_error',message:'esta série só se muda no Google Calendar.'};
  const o=x.originalStartTime||x.start,all=!!M.start.date,prim=all?o.date<=M.start.date:Date.parse(o.dateTime)<=Date.parse(M.start.dateTime),sem=r.replace(/;UNTIL=[^;]*/,''),
    U=all?(()=>{const d=new Date(o.date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10).replace(/-/g,'')})():new Date(Date.parse(o.dateTime)-1e3).toISOString().replace(/[-:]|\.\d+/g,'');
  const novo=!i.apaga&&{summary:x.summary,location:x.location,description:x.description,colorId:x.colorId,start:x.start,end:x.end,reminders:M.reminders,...corpo(i,true),recurrence:[r]};
  if(novo){for(const k of['start','end'])if(novo[k].dateTime&&!novo[k].timeZone)novo[k]={...novo[k],timeZone:M.start.timeZone||TZ};const u=/UNTIL=(\d{8})/.exec(r);if(u&&!!novo.start.date!==all)novo.recurrence=[sem+';UNTIL='+u[1]+(novo.start.date?'':'T235959Z')]}
  /* a nova primeiro: se algo falhar a meio, nada se perde */
  const n=novo&&await vai(E(c),{m:'POST',b:novo});try{prim?await vai(E(c,pid),{m:'DELETE'}):await vai(E(c,pid),{m:'PATCH',b:{recurrence:R.map(l=>l===r?sem+';UNTIL='+U:l)}})}catch(e){if(n)await vai(E(c,n.id),{m:'DELETE'}).catch(()=>{});throw e}
  return n||{}}
const escreve=async(t,i)=>{if(!vale())await autoriza();try{const c=i.calendarId;if(t==='create_event')return{id:(await vai(E(c),{m:'POST',b:corpo(i,true)})).id};if(i.tudo)return await seguintes({...i,apaga:t==='delete_event'});if(t==='delete_event')return await vai(E(c,i.eventId),{m:'DELETE'});return{id:(await vai(E(c,i.eventId),{m:'PATCH',b:corpo(i)})).id}}finally{mem.clear()}};
/* ---- botão ---- */
const diz=(t)=>P.toast(t);
async function ligou(){try{document.getElementById('msg').hidden=true;const L=await calendarios(),p=L.find(c=>c.p);if(p&&(!ls.getItem('g_ja'))){P.mem.set('cal',p.id);ls.setItem('g_ja','1')}await P.religa();LOCAL.muda();pinta();window.SINC?.logo(100)}catch(e){avisou=false;diz('Não deu: '+(e?.message||'tenta outra vez.'))}}
async function desliga(){const t=tk?.t;for(const k of['g_on','g_tk','g_conta','g_ja','g_nao','g_ida','g_ult'])ls.removeItem(k);tk=null;mem.clear();cal=[];P.mem.set('cal','pessoal');await LOCAL.limpaCache();if(t)fetch('https://oauth2.googleapis.com/revoke',{method:'POST',mode:'no-cors',body:new URLSearchParams({token:t})}).catch(()=>{});document.getElementById('msg').hidden=true;await P.religa();LOCAL.muda();pinta();diz('Google desligado. O que tens aqui fica neste aparelho.')}
function pinta(){const c=document.getElementById('gcal');if(!c||!pode())return;const h=P.h;c.hidden=false;if(on()){if(c.querySelector('[data-c]'))return;const b=h('button',{type:'button',onclick:()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Desligar mesmo?';return}desliga()}},'Desligar do Google');c.replaceChildren(h('p',{class:'hint'},'Ligado ao Google'+(ls.getItem('g_conta')?' de '+ls.getItem('g_conta'):'')+'.'+(window.SINC?.quando()?' Sincronizado às '+P.hm(new Date(SINC.quando()))+'.':'')),b)}else c.replaceChildren(h('button',{type:'button',onclick:()=>ida()},'Ligar ao Google'))}
/* pedidos ao Drive, para o sinc.js */
async function drive(u,o={}){if(!vale())throw{sem:1};const r=await fetch(u,{...o,headers:{...o.headers,Authorization:'Bearer '+tk.t}});if(r.status===401){tk=null;ls.removeItem('g_tk');barra();throw{sem:1}}if(!r.ok)throw{status:r.status,message:'Drive '+r.status};return r}
window.GOOG={vale,drive,on,meu:id=>on()&&!!id&&!LO.includes(id),calendarios,lista,escreve,pinta,principal:()=>cal.find(c=>c.p)?.id||'',esquece:()=>mem.clear()};
if(pode())addEventListener('load',()=>{pinta();if(veio==='ok')ligou();else if(veio)diz(veio==='falta'?'Para funcionar, o Google tem de ficar com as três autorizações marcadas.':'A ligação ao Google não ficou feita.');else if(on()&&!vale())barra();setTimeout(()=>lib().catch(()=>{}),1500)});
const outra=()=>{if(on()&&!document.hidden){if(!vale()){if(!ls.getItem('g_nao'))avisou=false;return barra()}mem.clear();LOCAL.muda()}};setInterval(outra,3e5);document.addEventListener('visibilitychange',outra);addEventListener('online',outra);
}

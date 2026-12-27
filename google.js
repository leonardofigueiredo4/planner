/* Ligação opcional ao Google Calendar, direta do browser para o Google. Sem servidor pelo meio. */
{
const API='https://www.googleapis.com/calendar/v3/',SC='https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly',LO=['pessoal','aulas','feriados'],ls=localStorage;
let tk=null,cal=[],mem=new Map(),pedido=null,avisou=false;try{tk=JSON.parse(ls.getItem('g_tk')||'null')}catch{}
const pode=()=>!!window.GOOGLE_ID&&/^http/.test(location.protocol),on=()=>pode()&&ls.getItem('g_on')==='1',vale=()=>!!tk&&tk.fim>Date.now()+3e4;
let sc=null;const lib=()=>sc??=new Promise((r,j)=>{if(window.google?.accounts?.oauth2)return r();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=()=>r();s.onerror=()=>{sc=null;s.remove();j({code:'tool_error',message:'não consegui chegar ao Google. Verifica a internet.'})};document.head.append(s)});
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
const barra=()=>{if(avisou||!on())return;avisou=true;setTimeout(()=>{if(vale()||!on())return void(avisou=false);const g=i=>document.getElementById(i);g('msg').hidden=false;g('mtx').textContent='O Google Calendar está por atualizar.';g('mbt').hidden=false;g('mbt').textContent='Atualizar';g('mbt').onclick=()=>liga()},900)};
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
async function liga(){try{await autoriza();ls.setItem('g_on','1');document.getElementById('msg').hidden=true;const L=await calendarios(),p=L.find(c=>c.p);if(p&&(!ls.getItem('g_ja'))){P.mem.set('cal',p.id);ls.setItem('g_ja','1')}await P.religa();LOCAL.muda();pinta()}catch(e){avisou=false;diz(e?.code==='tool_error'?'Não deu: '+e.message:e?.tipo==='falta'?'Para funcionar, o Google tem de ficar com as duas autorizações marcadas.':e?.tipo==='popup_failed_to_open'?'O browser bloqueou a janela do Google. Autoriza as janelas pop-up deste site.':'A ligação ao Google não ficou feita.')}}
async function desliga(){const t=tk?.t;for(const k of['g_on','g_tk','g_conta','g_ja'])ls.removeItem(k);tk=null;mem.clear();cal=[];P.mem.set('cal','pessoal');await LOCAL.limpaCache();if(t)lib().then(()=>google.accounts.oauth2.revoke(t,()=>{}),()=>{});document.getElementById('msg').hidden=true;await P.religa();LOCAL.muda();pinta();diz('Google Calendar desligado. Os eventos continuam no Google.')}
function pinta(){const c=document.getElementById('gcal');if(!c||!pode())return;const h=P.h;c.hidden=false;if(on()){const b=h('button',{type:'button',onclick:()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Desligar mesmo?';return}desliga()}},'Desligar do Google');c.replaceChildren(h('p',{class:'hint'},'Ligado ao Google Calendar'+(ls.getItem('g_conta')?' de '+ls.getItem('g_conta'):'')+'.'),b)}else c.replaceChildren(h('button',{type:'button',onclick:liga},'Ligar ao Google Calendar'))}
window.GOOG={on,meu:id=>on()&&!!id&&!LO.includes(id),calendarios,lista,escreve,pinta,principal:()=>cal.find(c=>c.p)?.id||'',esquece:()=>mem.clear()};
if(pode())addEventListener('load',()=>{pinta();setTimeout(()=>lib().catch(()=>{}),1500)});
const outra=()=>{if(on()&&!document.hidden){if(!vale())return barra();mem.clear();LOCAL.muda()}};setInterval(outra,3e5);document.addEventListener('visibilitychange',outra);
}

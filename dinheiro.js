/* Gastos e Mensalidades: lê e escreve na folha do Google Sheets (abas Movimentos, Recorrentes e Categorias). */
{
const {h,$,ymd,pd,add,mid,rel,dd,DL,ML,MS,mem,toast,st,tip,form,phone}=P,G='Google Sheets',SAI='Saída',ENT='Entrada';
let id='',idKnown=false,mv=null,rec=[],recIn=[],cats=[],contas=['Caixa'],state='',problem='',subs=[],learn=null,filter={q:'',cat:'',rever:false},more=60,sig='';
const eur=c=>(c/100).toLocaleString('pt-PT',{style:'currency',currency:'EUR',useGrouping:'always'});
const eur0=c=>Math.round(c/100).toLocaleString('pt-PT')+' €';
const mName=m=>{const[y,k]=m.split('-').map(Number);return ML[k-1]+(y!==new Date().getFullYear()?' de '+y:'')};
const cap=s=>s[0].toUpperCase()+s.slice(1),url=()=>'https://docs.google.com/spreadsheets/d/'+id+'/edit';

/* ---- números e datas ---- */
const num=x=>{if(typeof x==='number')return Math.round(x*100);let s=String(x??'').replace(/[\s\u00a0\u202f€$£']|EUR/gi,'').replace(/[−–]/g,'-');if(!/\d/.test(s))return null;
  const neg=/^-|-$|^\(.*\)$/.test(s);s=s.replace(/[()+-]/g,'');if(/[^\d.,]/.test(s))return null;const c=s.lastIndexOf(','),p=s.lastIndexOf('.');
  if(c>=0&&p>=0)s=c>p?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');else if(c>=0)s=(s.match(/,/g).length>1)?s.replace(/,/g,''):s.replace(',','.');else if(p>=0&&/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
  const n=Math.round(parseFloat(s)*100);return isNaN(n)?null:neg?-n:n};
const day=x=>{if(x instanceof Date)return ymd(x);if(typeof x==='number')return x>30000&&x<70000?new Date(Date.UTC(1899,11,30)+Math.floor(x)*864e5).toISOString().slice(0,10):null;
  const s=String(x??'').trim();let m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);if(m)m=[0,m[3],m[2],m[1]];else m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?!\d)/);if(!m)return null;
  const y=+m[3]<100?2000+ +m[3]:+m[3];return +m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31?y+'-'+P.p2(+m[2])+'-'+P.p2(+m[1]):null};
const serial=d=>{const[y,m,k]=d.split('-').map(Number);return Math.round((Date.UTC(y,m-1,k)-Date.UTC(1899,11,30))/864e5)};

/* ---- ler a folha ---- */
const toMv=(r,i)=>{const d=day(r[0]),v=num(r[6]);return d&&v!=null?{r:i+1,d,m:d.slice(0,7),conta:r[1]||'',tipo:r[2]||'',cat:r[3]||'',sub:r[4]||'',desc:r[5]||'',v,est:r[7]||'',orig:r[9]||'',nota:r[10]||'',bank:r[11]||''}:null};
const WHY={};
const why=e=>WHY[e?.code]||'O planner não respondeu.';
const RANGES={mov:'Movimentos!A1:L',rec:'Recorrentes!A1:M60',cat:'Categorias!A1:I80'};
function take(k,rows){
  if(k==='mov'){mv=rows.map(toMv).filter(Boolean);learn=null;state='ok'}
  if(k==='rec'){const A=[],B=[];let T=null;rows.forEach((r,i)=>{const a=String(r[0]||'');if(a==='Gasto')T=A;else if(a==='Entrada')T=B;else if(/^TOTAL/i.test(a)||/^Balanço/i.test(a))T=null;else if(T&&a.trim()&&r[8]!=='Não')T.push({nome:a,tipo:r[1]||'',conta:r[2]||'Caixa',v:num(r[3])||0,ano:+String(r[4]||12).replace(',','.')||12,dia:parseInt(r[5])||0,med:num(r[7])||0,key:String(r[9]||a),nota:r[12]||''})});rec=A;recIn=B}
  if(k==='cat'){cats=rows.slice(4).filter(r=>r[0]&&r[1]).map(r=>({tipo:r[0],cat:r[1],sub:r[2]||''}));contas=rows.slice(4).map(r=>r[4]).filter(Boolean);if(!contas.length)contas=['Caixa']}
  P.redraw();
}
async function connect(ask){
  const m=await P.ready.mcp;if(!m){state='bad';problem='Este browser não deixa guardar dados. Experimenta numa janela normal, não privada.';return P.redraw()}
  if(!id){state='noid';return P.redraw()}
  subs.forEach(u=>u());subs=[];state=mv?'ok':'load';P.redraw();
  try{if(ask){const r=await m.callTool(G,'get_values',{spreadsheetId:id,range:RANGES.mov});take('mov',r.payload?.values||[])}
    for(const k in RANGES)subs.push(m.watchTool(G,'get_values',{spreadsheetId:id,range:RANGES[k]},e=>{
      if(e.type==='data')return take(k,e.result.payload?.values||[]);
      if(P.AUTH.has(e.error.code)){mv=null}if(!mv){state='bad';problem=why(e.error);P.redraw()}},{cache:{staleTime:3e4,gcTime:6048e5},refetchInterval:3e5}))}
  catch(e){state='bad';problem=why(e);P.redraw()}
}
let asked=false;const ensure=()=>{if(asked)return;asked=true;P.ready.db.then(d=>{if(!d){idKnown=true;return connect()}
  d.collection('mensal').onSnapshot(s=>{marks=Object.fromEntries(s.docs.map(x=>[x.id,x.data().m||{}]));P.redraw()},()=>{});
  d.doc('prefs/folha').onSnapshot(s=>{const n=s.exists?String(s.data().id||''):'';if(n===id&&idKnown)return;if(!n&&s.metadata?.fromCache)return;id=n;idKnown=true;connect()},()=>{idKnown=true;connect()})})};
const reload=()=>P.mcp()?.invalidate(G,'get_values').catch(()=>{});

/* ---- escrever na folha ---- */
const say=e=>toast(e?.code==='approval_required'?'Não ficou gravado: faltou a tua autorização.':e?.code==='tool_error'?'O planner recusou: '+String(e.message).slice(0,120):P.AUTH.has(e?.code)?why(e):'Não sei se ficou gravado. Confirma na lista antes de repetir.');
const call=(t,x)=>P.mcp().callTool(G,t,{spreadsheetId:id,...x},{cache:false}).then(r=>r.payload);
const line=x=>[serial(x.d),x.conta,x.tipo,x.cat,x.sub,x.desc,x.v/100,x.est||'Confirmado'];
/* A coluna I (Mês) tem fórmulas até ao fim da folha, por isso a linha livre procura-se pelas outras colunas e a I nunca é tocada. */
async function insert(list){
  if(!P.mcp()||!id){toast('Os gastos ainda não abriram. Tenta outra vez.');return false}
  try{const all=(await call('get_values',{range:RANGES.mov}))?.values||[];let n=all.length;while(n&&!all[n-1].some((c,i)=>i!==8&&String(c??'').trim()))n--;
    if(n<1){toast('Não encontrei a aba Movimentos na folha.');return false}
    const a=n+1,b=n+list.length;
    await call('update_values',{range:`Movimentos!A${a}:L${b}`,values:list.map(x=>[...line(x),null,x.orig||'Manual',x.nota||'',x.bank||''])});
    const back=(await call('get_values',{range:`Movimentos!A${a}:L${b}`}))?.values||[],good=list.every((x,i)=>{const m=back[i]&&toMv(back[i],0);return m&&m.d===x.d&&m.v===x.v&&back[i][8]});
    reload();
    const undo=async()=>{try{const now=(await call('get_values',{range:`Movimentos!A${a}:L${b}`}))?.values||[];if(JSON.stringify(now)!==JSON.stringify(back))return toast('Esses gastos já mudaram. Não apaguei nada.');
      await call('batch_clear_values',{ranges:[`Movimentos!A${a}:H${b}`,`Movimentos!J${a}:L${b}`]});reload();toast('Desfeito.')}catch(e){say(e)}};
    if(good)toast(list.length===1?(list[0].tipo===ENT?'Entrada':'Gasto')+' de '+eur(Math.abs(list[0].v))+(list[0].tipo===ENT?' guardada.':' guardado.'):list.length+' movimentos guardados.',undo);else toast('Escrevi na linha '+a+', mas a folha não leu bem a data ou o valor. Confirma lá.',undo);
    const L=list.map(x=>x.m||x.d.slice(0,7));if(st.tab==='gastos'&&!L.includes(st.m)){st.m=L.at(-1);P.redraw()}
    return true}catch(e){say(e);reload();return false}
}
async function same(x){const r=(await call('get_values',{range:`Movimentos!A${x.r}:L${x.r}`}))?.values?.[0],m=r&&toMv(r,x.r-1);if(m&&m.d===x.d&&m.v===x.v&&m.desc===x.desc)return true;toast('Esse gasto mudou entretanto. Atualizei a lista, tenta outra vez.');reload();return false}
async function change(x,n){try{if(!await same(x))return;await call('update_values',{range:`Movimentos!A${x.r}:H${x.r}`,values:[line({...n,est:x.est})]});await call('update_values',{range:`Movimentos!K${x.r}`,values:[[n.nota]]});reload();toast('Guardado.')}catch(e){say(e);reload()}}
async function wipe(x){try{if(!await same(x))return;await call('batch_clear_values',{ranges:[`Movimentos!A${x.r}:H${x.r}`,`Movimentos!J${x.r}:L${x.r}`]});reload();
  toast('Movimento apagado.',async()=>{try{await call('update_values',{range:`Movimentos!A${x.r}:L${x.r}`,values:[[...line(x),null,x.orig,x.nota,x.bank]]});reload();toast('Está de volta.')}catch(e){say(e)}})}catch(e){say(e);reload()}}

/* ---- adivinhar a categoria: primeiro o que já fizeste na folha, depois palavras comuns ---- */
const flat=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
/* o banco põe isto antes do nome da loja; não pode contar como nome */
const key=s=>{s=flat(s).replace(/^\s*COMPRAS?\s+(?:C\.?\s*DEB\.?|CART(?:AO)?\.?|C\.?\s*CRED\.?)\s+(?=\S)/,'');return(/MBWAY/.test(s)?s.replace(/[^A-Z0-9]+/g,' '):s.replace(/[^A-Z]+/g,' ')).trim()};
const two=s=>key(s).split(' ').filter(w=>w.length>1).slice(0,2).join(' ');
const WORDS=[[/UBER ?EATS|GLOVO|BOLT ?FOOD/,'Comida','Delivery'],[/CANTINA|UNISELF/,'Comida','Cantina'],[/CONTINENTE|PINGO|LIDL|ALDI|MERCADONA|AUCHAN|MINIPRECO|INTERMARCHE|SUPERMERC|MININOVA|COMPRAS DE CASA/,'Comida','Supermercado'],[/PEQUENO.?ALMOCO|\bCAFES?\b|SNACK|LANCHE|STARBUCKS|PASTELARIA|PASTEL|PADARIA|GELADO|MAQUINA/,'Comida','Café/Snack'],[/ALMOCO|JANTAR|RESTAURANTE|MCDONALD|\bMAC\b|BURGER|\bBK\b|PIZZA|SUSHI|KEBAB|FRANCESINHA|HAMBURGUER/,'Comida','Restaurante'],[/TROTINETE|\bLIME\b|\bBIRD\b/,'Transportes','Trotinetes'],[/\bUBER\b|\bBOLT\b/,'Transportes','TVDE (Uber/Bolt)'],[/COMBOIO|\bCP\b/,'Transportes','Comboio (CP)'],[/METRO|AUTOCARRO|PASSE|FLIX|CARRIS|NAVEGANTE|VAMUS/,'Transportes','Metro / Autocarro'],[/\bTAXI\b/,'Transportes','Táxi'],[/GASOLINA|GASOLEO|COMBUSTIVEL|GALP|REPSOL|\bBP\b|PRIO/,'Transportes','Combustível'],[/\bRENDA\b/,'Casa','Renda'],[/LAVANDARIA/,'Casa','Lavandaria'],[/DETERGENTE|CHAMPO|HIGIENE|\bNORMAL\b/,'Casa','Higiene & Casa'],[/PROPINA|NOVA FCT/,'Educação','Propinas'],[/FOTOCOPIA|CADERNO|LIVRO|PAPELARIA|CANETA/,'Educação','Material escolar'],[/NETFLIX|SPOTIFY|DISNEY|\bHBO\b/,'Subscrições','Streaming'],[/MICROSOFT|CLAUDE|ICLOUD|CHATGPT|GOOGLE ONE/,'Subscrições','Software & Cloud'],[/VINTED/,'Roupa','Vinted'],[/ROUPA|ZARA|PRIMARK|\bHM\b|PULL|BERSHKA|SAPATILHA|CASACO/,'Roupa','Roupa'],[/CINEMA|CONCERTO|STEAM|JOGO|MUSEU/,'Lazer','Cultura & Tecnologia'],[/\bBAR\b|CERVEJA|IMPERIAL|COPOS|DISCOTECA/,'Lazer','Bares & Saídas'],[/GINASIO|FUTEBOL|PADEL|PISCINA/,'Lazer','Desporto'],[/FARMACIA/,'Saúde','Farmácia'],[/CONSULTA|DENTISTA/,'Saúde','Consultas'],[/PRENDA|PRESENTE/,'Presentes','Presentes'],[/LEVANTAMENTO|\bATM\b/,'Levantamentos','Dinheiro (ATM)'],[/MB ?WAY/,'Amigos & MB Way','MB Way a amigos'],[/AMAZON|TEMU|SHEIN|WORTEN/,'Outros','Compras online'],[/COMISSAO/,'Outros','Comissões bancárias']];
function guess(text,v){
  const s=v<0?'-':'+';
  if(!learn){learn=new Map();for(const x of mv||[]){if(!/^(Saída|Entrada|Transferência)$/.test(x.tipo)||x.sub==='Vai e volta'||x.sub==='Por classificar')continue;const w=x.v<0?'-':'+',o=[x.tipo,x.cat,x.sub].join('|');
    for(const k of new Set([w+key(x.bank||x.desc),w+key(x.desc),w+'~'+two(x.bank||x.desc)])){if(k.length<4)continue;const c=learn.get(k)||learn.set(k,{}).get(k);(c[o]??={n:0,desc:{}}).n++;c[o].desc[x.desc]=(c[o].desc[x.desc]||0)+1}}}
  const c=learn.get(s+key(text))||learn.get(s+'~'+two(text)),top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0][0];
  if(c){const[o,i]=Object.entries(c).sort((a,b)=>b[1].n-a[1].n)[0],[tipo,cat,sub]=o.split('|');return{tipo,cat,sub,desc:top(i.desc),sure:true}}
  if(v<0){const w=WORDS.find(w=>w[0].test(flat(text)));if(w)return{tipo:SAI,cat:w[1],sub:w[2],sure:true};return{tipo:SAI,cat:'Outros',sub:'Por classificar'}}
  return{tipo:ENT,cat:'Outras entradas',sub:'Outros'};
}
const defConta=()=>{const c=mem.get('conta');return contas.includes(c)?c:contas[0]};

/* ---- escrita rápida ---- */
P.quick=(raw,tab)=>{
  const money=tab==='gastos'||tab==='mensalidades';if(!money&&/^\s*(pagar|comprar|transferir|devolver|enviar|mandar|levar)\s/i.test(raw))return null;
  let t=' '+raw.trim()+' ',m=t.match(/(?<![\p{L}\d/:.,])([+-]?)\s?(\d{1,5}(?:[.,]\d{1,2})?)\s*(?:€|eur(?:os?)?)(?!\p{L})/iu)||t.match(/()€\s*(\d{1,5}(?:[.,]\d{1,2})?)/);
  if(!m&&money)m=t.match(/(?<![\p{L}\d/:.,])([+-]?)(\d{1,5}[.,]\d{1,2})(?![\d/:h])/iu)||(()=>{const c=[...t.matchAll(/(?<![\p{L}\d/:.,])([+-]?)(\d{1,5})(?![\d/:.,h]|\s*(?:de\s+)?(?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez))/giu)].filter(x=>!/dia\s*$/i.test(t.slice(0,x.index)));return c.at(-1)})();
  if(!m)return null;const abs=num(m[2]);if(!abs)return null;t=t.slice(0,m.index)+' '+t.slice(m.index+m[0].length);
  let plus=m[1]==='+',conta=defConta(),d=null;
  t=t.replace(/(?<!\p{L})(recebi|recebido|entrou|ganhei)(?!\p{L})/iu,()=>{plus=true;return' '}).replace(/(?<!\p{L})(?:(?:no|na|do|da|pelo|pela|com)\s+)?(revolut|caixa|cgd)(?!\p{L})/iu,(_,c)=>{conta=/rev/i.test(c)?contas.find(x=>/revolut/i.test(x))||conta:contas.find(x=>/caixa/i.test(x))||conta;return' '})
    .replace(/(?<!\p{L})anteontem(?!\p{L})/iu,()=>{d=ymd(add(mid(),-2));return' '}).replace(/(?<!\p{L})ontem(?!\p{L})/iu,()=>{d=ymd(add(mid(),-1));return' '});
  const x=P.parse(t),today=ymd(mid());if(!d){d=x.kind==='e'?(/\d{1,2}\s*(h|:)/i.test(t)&&!/amanh/i.test(t)&&ymd(new Date(x.s))>today&&!/\d\/\d|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo|\bdia\b/i.test(t)?today:ymd(new Date(x.s))):x.due||today;
    if(d>today){if(/(?<!\p{L})dia\s+\d{1,2}(?!\d|\s*\/|\s*(?:de\s+)?(?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez))/iu.test(t)&&d.slice(0,7)>today.slice(0,7)){const[y,k,q]=d.split('-').map(Number);d=ymd(new Date(y,k-2,q))}else if(/segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo/i.test(t))d=ymd(add(pd(d),-7));else if((pd(d)-mid())/864e5>60)d=(+d.slice(0,4)-1)+d.slice(4)}}
  const text=x.text.replace(/^(de|em|no|na|da|do)\s+/i,'').replace(/\s+(de|em|no|na|da|do|por)$/i,'').trim(),v=plus?abs:-abs,fix=plus&&recIn.find(r=>/^(Semanada|Mesada)$/.test(r.tipo)&&text&&r.nome.toLowerCase().split(/[^\p{L}]+/u).at(-1)===text.toLowerCase().split(/\s+/).at(-1)),desc=fix?fix.key:text?cap(text):'',g=fix?{tipo:ENT,cat:fix.tipo,sub:fix.tipo}:guess(desc,v);
  ensure();
  return{text:desc,show:[h('b',{},plus?'Entrada':'Gasto'),' '+eur(abs)+', '+rel(pd(d))+', '+(g.sub==='Por classificar'?'por classificar':g.cat+(g.sub&&g.sub!==g.cat?' / '+g.sub:''))+', '+conta],
    run:async()=>{if(!mv){toast(state==='noid'?'Liga primeiro a tua folha, no separador Gastos.':state==='bad'?problem:'A abrir os gastos. Tenta outra vez daqui a uns segundos.');return false}return insert([{d,conta,tipo:plus?ENT:SAI,cat:g.tipo===(plus?ENT:SAI)?g.cat:plus?'Outras entradas':'Outros',sub:g.tipo===(plus?ENT:SAI)?g.sub:plus?'Outros':'Por classificar',desc,v,orig:'Manual'}])}};
};

/* ---- um movimento ---- */
const J=' / ',catOpts=t=>{const o={};for(const c of cats.filter(c=>c.tipo===t))(o[c.cat]??=[]).push(c.cat+J+c.sub);return Object.entries(o)};
function openMv(x,pre={}){
  const o=x||{d:st.m===ymd(mid()).slice(0,7)?ymd(mid()):st.m+'-01',tipo:SAI,conta:defConta(),desc:'',v:0,cat:'',sub:'',nota:'',...pre},int=x&&![SAI,ENT].includes(x.tipo);let touched=!!(x||pre.cat);
  if(int){return form(o.desc||o.tipo,[],()=>{},{note:[o.tipo+', '+eur(o.v),rel(pd(o.d))+', '+o.conta,o.cat+J+o.sub,o.nota,'As transferências e os acertos só se mudam na folha.'].filter(Boolean).join('\n'),link:['Abrir a folha',url()],ok:'Está bem'})}
  const sync=F=>{const t=F.tipo.value,cur=F.cat.value;F.cat.replaceChildren(...catOpts(t).map(([g,l])=>h('optgroup',{label:g},l.map(c=>h('option',{value:c},c)))));F.cat.value=cur;if(!F.cat.value)F.cat.value=t===SAI?'Outros'+J+'Por classificar':'Outras entradas'+J+'Outros';if(!F.cat.value)F.cat.selectedIndex=0};
  const F=form(x?'Editar movimento':'Novo gasto',[
    {id:'v',label:'Valor (€)',value:o.v?(Math.abs(o.v)/100).toFixed(2).replace('.',','):'',mode:'decimal',half:true,ph:'8,50'},{id:'d',label:'Dia',type:'date',value:o.d,half:true},
    {id:'desc',label:'O que foi',value:o.desc,on:F=>{if(touched)return;const g=guess(F.desc.value,F.tipo.value===SAI?-1:1);if(g.tipo===F.tipo.value){F.cat.value=g.cat+J+g.sub}}},
    {id:'tipo',label:'Tipo',opts:[SAI,ENT],value:o.tipo,half:true,on:sync},{id:'conta',label:'Conta',opts:contas,value:o.conta,half:true},
    {id:'cat',label:'Categoria',opts:catOpts(o.tipo),value:o.cat?o.cat+J+o.sub:'Outros'+J+'Por classificar',on:()=>touched=true},{id:'nota',label:'Notas',value:o.nota}],
    f=>{const v=num(f.v);if(!v)return'Falta o valor.';if(!f.d)return'Falta o dia.';if(!f.desc)return'Falta dizer o que foi.';const[c,s]=f.cat.split(J),n={d:f.d,conta:f.conta,tipo:f.tipo,cat:c,sub:s||'',desc:f.desc,v:f.tipo===SAI?-Math.abs(v):Math.abs(v),nota:f.nota,orig:'Manual'};
      mem.set('conta',f.conta);x?change(x,n):insert([n])},
    {remove:x&&(()=>wipe(x)),note:x?[x.bank&&'No banco: '+x.bank,x.orig&&'Origem: '+x.orig].filter(Boolean).join('\n')||null:null});
  if(!x&&!pre.desc)F.v.focus();
}

/* ---- juntar de um ficheiro ---- */
const lib=(src,ok)=>ok()?Promise.resolve():new Promise((r,j)=>{const s=h('script',{src,crossorigin:'anonymous',integrity:'sha512-r22gChDnGvBylk90+2e/ycr3RVrDi8DIOkIGNhJlKfuyQM4tIRAI062MaV8sfjQKYVGjOBaZBOA87z+IhZE9DA=='});s.onload=()=>r();s.onerror=()=>j({user:'Não consegui carregar o leitor deste tipo de ficheiro. Verifica a internet.'});document.head.append(s)});
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
function csv(buf){
  let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{t=new TextDecoder('windows-1252').decode(buf)}t=t.replace(/^\ufeff/,'');
  const L=t.split(/\r?\n/).slice(0,60),n=c=>{const k=L.map(l=>l.split(c).length-1).filter(x=>x>1);return k.length*Math.min(6,k.reduce((a,b)=>a+b,0)/(k.length||1))},s=[';','\t',',','|'].map(c=>[n(c),c]).sort((a,b)=>b[0]-a[0])[0][1];
  const out=[];let row=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"'&&!c.trim()){q=true;c=''}else if(x===s){row.push(c.trim());c=''}else if(x==='\n'||x==='\r'){if(x==='\r'&&t[i+1]==='\n')i++;row.push(c.trim());out.push(row);row=[];c=''}else c+=x}
  if(c||row.length){row.push(c.trim());out.push(row)}return out.filter(r=>r.some(Boolean));
}
/* devolve {head, date, desc, val, deb, cred, fee, state, revolut} com os números das colunas */
function columns(rows){
  const f=(r,re,no)=>r.findIndex(c=>re.test(c)&&!(no&&no.test(c)));
  for(let i=0;i<Math.min(rows.length,40);i++){const r=rows[i].map(c=>flat(c).toLowerCase().trim()),m={head:i,date:f(r,/^data|^date|started|^dt/),desc:f(r,/descri|movimento$|historico|comerciante|merchant|detalhe/,/^data/),val:f(r,/montante|valor|importancia|amount|quantia/,/^data|saldo/),deb:f(r,/debito|debit/,/saldo|cartao/),cred:f(r,/credito|credit/,/saldo|cartao/),fee:f(r,/comissao|^fee/),state:f(r,/^estado|^state/)};
    if(m.date>=0&&m.desc>=0&&(m.val>=0||m.deb>=0||m.cred>=0)){m.revolut=r.some(c=>/^produto|^product/.test(c))&&r.some(c=>/^tipo|^type/.test(c));return m}}
  const w=Math.max(0,...rows.map(r=>r.length)),S=rows.slice(0,200),sc=(g)=>[...Array(w)].map((_,c)=>S.filter(r=>g(r[c])).length),D=sc(x=>day(x)),V=sc(x=>num(x)!=null&&!day(x)&&/[.,]\d{1,2}\D*$|^-/.test(String(x))||typeof x==='number'&&!Number.isInteger(x)),X=[...Array(w)].map((_,c)=>S.reduce((a,r)=>a+(String(r[c]??'').match(/\p{L}/gu)||[]).length,0));
  const top=a=>a.indexOf(Math.max(...a));if(!w||Math.max(...D)<1||Math.max(...V)<1)return null;return{head:-1,date:top(D),desc:top(X),val:top(V),deb:-1,cred:-1,fee:-1,state:-1};
}
function fromTable(rows){
  const m=columns(rows);if(!m)return null;const out=[];
  for(const r of rows.slice(m.head+1)){const d=day(r[m.date]);if(!d||(m.state>=0&&/REVERT|DECLIN|RECUS|ANUL|CANCEL/i.test(flat(r[m.state]||''))))continue;
    let v=m.val>=0?num(r[m.val]):null;if(v==null){const a=m.deb>=0?num(r[m.deb]):null,b=m.cred>=0?num(r[m.cred]):null;v=a?-Math.abs(a):b?Math.abs(b):null}if(m.fee>=0&&v!=null)v-=Math.abs(num(r[m.fee])||0);
    if(!v)continue;out.push({d,v,bank:String(r[m.desc]??'').replace(/\s+/g,' ').trim()})}
  return{list:out,orig:m.revolut?'Extrato Revolut':'Extrato do banco',conta:m.revolut?contas.find(c=>/revolut/i.test(c)):contas.find(c=>/caixa/i.test(c))};
}
async function read(file){
  const n=file.name.toLowerCase();if(file.size>25e6)throw{user:'O ficheiro é grande demais (máximo 25 MB).'};
  if(/^image\//.test(file.type)||/\.(jpe?g|png|webp|gif|pdf)$/.test(n))throw{user:'Só dá com CSV ou Excel. No site do banco, exporta o extrato num desses formatos.'};
  const buf=await file.arrayBuffer();
  let rows;const sig=new Uint8Array(buf.slice(0,4));if(/\.(xlsx|xlsm|xls|ods)$/.test(n)||(sig[0]===80&&sig[1]===75)||(sig[0]===0xd0&&sig[1]===0xcf)){await lib(CDN+'xlsx/0.18.5/xlsx.full.min.js',()=>window.XLSX);
    let wb;try{wb=XLSX.read(buf,{type:'array'})}catch{throw{user:'Não consegui abrir este Excel.'}}rows=wb.SheetNames.map(s=>XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:''})).sort((a,b)=>b.length-a.length)[0]}
  else rows=csv(buf);
  const t=fromTable(rows||[]);if(!t||!t.list.length)throw{user:'Não encontrei movimentos neste ficheiro. Precisa de ter colunas com data, descrição e valor.'};return t;
}
/* marca o que já está na folha: igual no dia e valor, ou o mesmo valor por perto com o mesmo texto */
function mark(list,conta){
  const used=new Set(),pool=mv.filter(x=>x.conta===conta),near=(a,b)=>Math.abs(pd(a)-pd(b))/864e5<=4.1;
  for(const x of list){x.dup='';const k=pool.find(m=>!used.has(m)&&m.d===x.d&&m.v===x.v&&(key(m.bank)===key(x.bank)))||pool.find(m=>!used.has(m)&&m.d===x.d&&m.v===x.v);if(k){used.add(k);x.dup='Já está cá'}}
  for(const x of list)if(!x.dup){const amt=(Math.abs(x.v)/100).toFixed(2).replace('.',','),k=pool.find(m=>!used.has(m)&&m.v===x.v&&near(m.d,x.d)&&(m.orig==='Manual'||two(m.bank||m.desc)===two(x.bank)));if(k){used.add(k);x.dup='Parece ser “'+k.desc+'” de '+dd(pd(k.d))}else if(pool.some(m=>near(m.d,x.d)&&m.nota.includes('total '+amt)))x.dup='Já dividido'}
  for(const x of list){x.on=!x.dup;if(!x.set){const g=guess(x.bank,x.v);const a=!g.sure&&x.ai&&x.ai.tipo===(x.v<0?SAI:ENT)?x.ai:g;Object.assign(x,{tipo:a.tipo||g.tipo,cat:a.cat,sub:a.sub,desc:g.desc||nice(x.bank)})}}
}
const nice=s=>s===s.toUpperCase()?s.toLowerCase().replace(/(^|[\s.-])\p{L}/gu,c=>c.toUpperCase()):s;
let imp=null;
function openImport(file){
  if(state!=='ok')return toast('Os gastos ainda estão a abrir.');
  const D=imp=h('dialog',{class:'larga','aria-label':'Juntar de um ficheiro'}),body=h('div',{class:'imp'}),inp=h('input',{type:'file',id:'impf',accept:'.csv,.tsv,.txt,.xlsx,.xlsm,.xls,.ods',onchange:()=>inp.files[0]&&run(inp.files[0])});
  const drop=h('label',{class:'drop',for:'impf'},h('b',{},'Escolhe ou larga aqui o ficheiro'),h('span',{},'Extrato do banco em CSV ou Excel. É lido aqui no aparelho e não vai para lado nenhum.'),inp);
  const start=err=>body.replaceChildren(drop,...(err?[h('p',{class:'note err',role:'alert'},err)]:[]));
  async function run(f){body.replaceChildren(h('p',{class:'note',role:'status'},'A ler “'+f.name+'”…'));try{show(f.name,await read(f))}catch(e){inp.value='';start(e?.user||'Não consegui ler este ficheiro.')}}
  function show(name,res){
    let conta=res.conta||defConta();mark(res.list,conta);res.list.sort((a,b)=>a.d.localeCompare(b.d));
    const go=h('button',{type:'button',class:'go',onclick:async()=>{const L=res.list.filter(x=>x.on);if(!L.length)return D.close();go.disabled=true;go.textContent='A guardar…';if(await insert(L.map(x=>({...x,conta,orig:res.orig,nota:''}))))D.close();else{go.disabled=false;count()}}}),count=()=>{const n=res.list.filter(x=>x.on).length;go.textContent=n?'Juntar '+n+(n===1?' movimento':' movimentos'):'Fechar'};
    const row=x=>{const sel=h('select',{'aria-label':'Categoria de '+x.desc,onchange:()=>{[x.cat,x.sub]=sel.value.split(J);x.tipo=cats.find(c=>c.cat===x.cat&&c.sub===x.sub&&(c.tipo==='Transferência'||(x.v<0?c.tipo===SAI:c.tipo===ENT)))?.tipo||x.tipo;x.set=true}},[...catOpts(x.v<0?SAI:ENT),...catOpts('Transferência')].map(([g,l])=>h('optgroup',{label:g},l.map(c=>h('option',{value:c},c)))));sel.value=x.cat+J+x.sub;if(!sel.value){sel.prepend(h('option',{value:x.cat+J+x.sub},x.cat+J+x.sub));sel.selectedIndex=0}
      return h('li',{class:x.sub==='Por classificar'?'rv':''},h('label',{},h('input',{type:'checkbox',checked:x.on,onchange:e=>{x.on=e.target.checked;count()}}),h('span',{},h('b',{},x.desc),h('small',{},dd(pd(x.d))+(x.dup?'. '+x.dup:'')))),sel,h('strong',{class:x.v>0?'in':''},eur(x.v)))};
    const lists=()=>{const N=res.list.filter(x=>!x.dup),O=res.list.filter(x=>x.dup);box.replaceChildren(N.length?h('ul',{},N.map(row)):h('p',{class:'note'},'Já cá está tudo. Não há nada novo neste ficheiro.'),O.length?h('details',{},h('summary',{},O.length+' que já '+(O.length===1?'está':'estão')+' cá'),h('ul',{},O.map(row))):'');count()},box=h('div',{class:'rows'});
    const sc=h('select',{id:'impc',onchange:()=>{conta=sc.value;mark(res.list,conta);lists()}},contas.map(c=>h('option',{value:c},c)));sc.value=conta;
    body.replaceChildren(h('p',{class:'note'},'“'+name+'” tem '+res.list.length+(res.list.length===1?' movimento':' movimentos')+'. Confirma as categorias antes de juntar.'),h('label',{class:'f'},'Conta',sc),box,h('div',{class:'act'},h('button',{type:'button',onclick:()=>{inp.value='';start()}},'Outro ficheiro'),h('span',{class:'sp'}),go));lists();
  }
  start();D.append(h('div',{class:'dh2'},h('h2',{},'Juntar de um ficheiro'),h('button',{type:'button',class:'x','aria-label':'Fechar',onclick:()=>D.close()},'×')),body);D.addEventListener('close',()=>{D.remove();imp=null});
  D.addEventListener('dragover',e=>e.preventDefault());D.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)run(f)});document.body.append(D);D.showModal();if(file)run(file);
}

/* ---- desenho ---- */
const sum=(L,t)=>Math.abs(L.reduce((a,x)=>x.tipo===t?a+x.v:a,0));
const real=()=>mv.filter(x=>x.tipo===SAI||x.tipo===ENT);
const gate=B=>{
  ensure();if(state==='ok'&&mv)return false;
  const box=(...k)=>B.replaceChildren(h('div',{class:'empty'},k));
  if(state==='noid'){const i=h('input',{id:'fid',placeholder:'https://docs.google.com/spreadsheets/d/…','aria-label':'Link da folha'});box(h('h2',{},'Liga a tua folha de gestão financeira'),h('p',{},'Cola o link da folha do Google Sheets. Precisa das abas Movimentos, Recorrentes e Categorias.'),h('form',{class:'row2',onsubmit:e=>{e.preventDefault();const m=i.value.match(/\/d\/([\w-]{20,})/)||i.value.match(/^([\w-]{20,})$/);if(!m)return toast('Esse link não parece ser de uma folha do Google.');id=m[1];P.db()?.doc('prefs/folha').set({id}).catch(()=>toast('Não consegui guardar o link.'));connect(true)}},i,h('button',{class:'go'},'Ligar')))}
  else if(state==='bad')box(h('h2',{},'Os gastos não abriram'),h('p',{},problem),h('button',{type:'button',class:'go',onclick:()=>connect(true)},'Tentar de novo'));
  else box(h('p',{role:'status'},'A abrir…'));
  sig='';return true};
const bars=(L,max,color)=>h('div',{class:'hb'},L.map(x=>h(x.go?'button':'div',{class:'hr'+(x.on?' on':''),type:x.go?'button':null,onclick:x.go||null,'aria-pressed':x.go?String(!!x.on):null},h('span',{class:'n'},x.n,x.s&&h('small',{},x.s)),h('span',{class:'b'},h('i',{style:{width:Math.max(.6,x.v/max*100)+'%',background:color}})),h('strong',{},eur(x.v)))));
const by=(L,f)=>{const o={};for(const x of L)o[f(x)]=(o[f(x)]||0)+Math.abs(x.v);return Object.entries(o).sort((a,b)=>b[1]-a[1])};
const free=()=>mv.filter(x=>x.conta==='Caixa'||x.conta==='Revolut Principal').reduce((a,x)=>a+x.v,0);

function monthView(B){
  const m=st.m,all=real(),L=all.filter(x=>x.m===m),out=L.filter(x=>x.tipo===SAI),S=sum(L,SAI),E=sum(L,ENT),months=[...new Set(all.map(x=>x.m))].sort(),past=months.filter(x=>x<m&&x<ymd(mid()).slice(0,7)),now=ymd(mid()).slice(0,7);
  const[y,k]=m.split('-').map(Number),n=new Date(y,k,0).getDate(),perDay=[...Array(n)].map((_,i)=>out.filter(x=>+x.d.slice(8)===i+1).reduce((a,x)=>a-x.v,0)),mx=Math.max(1,...perDay),prevM=P.month(m,-1),upTo=m===now?mid().getDate():31;
  const pv=all.filter(x=>x.m===prevM&&x.tipo===SAI&&+x.d.slice(8)<=upTo),ps=sum(pv,SAI),df=S-ps;
  const jump=d=>{filter={q:'',cat:'',rever:false};drawList();const e=B.querySelector('[data-day="'+d+'"]');e?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  const chart=h('div',{class:'days',role:'group','aria-label':'Gastos por dia'},perDay.map((v,i)=>{const d=m+'-'+P.p2(i+1),b=h('button',{type:'button',class:d===ymd(mid())?'now':'',onclick:()=>jump(d),'aria-label':(i+1)+' de '+ML[k-1]+': '+eur(v)},h('i',{style:{height:v/mx*100+'%'}}),h('span',{},(i%5===4&&i<n-1)||i===0?String(i+1):''));return tip(b,dd(pd(d))+': '+eur(v))}));
  const avg=c=>past.length?Math.round(all.filter(x=>x.tipo===SAI&&x.cat===c&&past.includes(x.m)).reduce((a,x)=>a-x.v,0)/past.length):0,C=by(out,x=>x.cat);
  const cat=h('div'),list=h('div'),rv=L.filter(x=>/^rever/i.test(x.nota)||x.sub==='Por classificar');
  const drawCats=()=>{const mxC=C[0]?.[1]||1;cat.replaceChildren(bars(C.map(([c,v])=>({n:c,v,s:past.length?'média '+eur0(avg(c)):'',on:filter.cat===c,go:()=>{filter.cat=filter.cat===c?'':c;filter.rever=false;more=60;drawCats();drawList()}})),mxC,'var(--out)'),...(filter.cat?[h('div',{class:'subs'},h('h3',{},filter.cat),bars(by(out.filter(x=>x.cat===filter.cat),x=>x.sub||'Sem subcategoria').map(([n,v])=>({n,v})),C.find(c=>c[0]===filter.cat)[1],'var(--out)'))]:[]))};
  const q=h('input',{type:'search',id:'gq',placeholder:'Procurar','aria-label':'Procurar movimentos',value:filter.q,oninput:()=>{filter.q=q.value;more=60;drawList()}});
  const rb=h('button',{type:'button',class:'pill',hidden:!rv.length,onclick:()=>{filter.rever=!filter.rever;drawList()}},'Por rever ('+rv.length+')');
  function drawList(){
    rb.setAttribute('aria-pressed',String(filter.rever));const f=flat(filter.q);let R=(f?mv.filter(x=>x.m===m):L).filter(x=>(!filter.cat||(x.cat===filter.cat&&x.tipo===SAI))&&(!filter.rever||rv.includes(x))&&(!f||flat(x.desc+' '+x.cat+' '+x.sub+' '+x.nota+' '+x.bank).includes(f)||eur(x.v).includes(filter.q))).sort((a,b)=>b.d.localeCompare(a.d)||b.r-a.r);
    const T=R.length;R=R.slice(0,more);const D={};for(const x of R)(D[x.d]??=[]).push(x);
    list.replaceChildren(...(T?Object.entries(D).sort((a,b)=>b[0].localeCompare(a[0])).map(([d,X])=>h('section',{class:'dg','data-day':d},h('h3',{},cap(rel(pd(d)))),h('ul',{},X.map(x=>h('li',{},h('button',{type:'button',onclick:()=>openMv(x)},h('span',{},h('b',{},x.desc),h('small',{},[x.sub&&x.sub!==x.cat?x.cat+J+x.sub:x.cat,x.conta].join(', '))),h('strong',{class:x.v>0?'in':''},(x.v>0?'+':'')+eur(x.v)))))))):[h('p',{class:'note'},filter.q||filter.cat||filter.rever?'Nada com esse filtro neste mês.':'Ainda não há movimentos em '+mName(m)+'.')]),...(T>more?[h('button',{type:'button',class:'pill',onclick:()=>{more+=200;drawList()}},'Mostrar mais '+(T-more))]:[]));
  }
  B.replaceChildren(h('div',{class:'pad'},
    h('div',{class:'hero'},h('div',{class:'num'},h('strong',{},eur(S)),h('p',{},'gastos em '+mName(m)+(ps?'. '+(Math.abs(df)<50?'Igual a '+mName(prevM):eur0(Math.abs(df))+(df>0?' a mais':' a menos')+' do que em '+mName(prevM))+(m===now?' por esta altura':'')+'.':'.'))),
      h('dl',{},h('div',{},h('dt',{},'Entrou'),h('dd',{},eur(E))),h('div',{},h('dt',{},'Saldo do mês'),h('dd',{},(E-S>0?'+':'')+eur(E-S))))),
    chart,tools(),h('div',{class:'cols'},h('section',{},h('h2',{},'Para onde foi'),C.length?cat:h('p',{class:'note'},'Sem gastos neste mês.')),h('section',{},h('div',{class:'lh'},h('h2',{},'Movimentos'),rb),q,list))));
  if(filter.cat&&!C.some(c=>c[0]===filter.cat))filter.cat='';if(C.length)drawCats();drawList();
}
const tools=()=>h('div',{class:'tools'},h('button',{type:'button',class:'go',onclick:()=>openMv(null)},'Novo gasto'),h('button',{type:'button',onclick:()=>openImport()},'Juntar ficheiro'),P.poupa&&h('button',{type:'button',onclick:()=>P.poupa()},'Onde poupar'),'');

function totals(B){
  const all=real(),out=all.filter(x=>x.tipo===SAI),S=sum(all,SAI),E=sum(all,ENT),M=[...new Set(all.map(x=>x.m))].sort(),N=M.slice(-12).map(m=>{const L=all.filter(x=>x.m===m);return{m,s:sum(L,SAI),e:sum(L,ENT)}}),mx=Math.max(1,...N.flatMap(x=>[x.s,x.e])),C=by(out,x=>x.cat),lab=m=>MS[+m.slice(5)-1]+(m.slice(0,4)!==String(new Date().getFullYear())?' '+m.slice(2,4):'');
  const O={};for(const x of out){if(/Levantamentos|Amigos & MB Way|Família/.test(x.cat))continue;const k=two(x.desc);(O[k]??={n:x.desc.replace(/^Compras?\s+C\.?\s*Deb\.?\s+(?=\S)/i,''),v:0,c:0}).v-=x.v;O[k].c++}const top=Object.values(O).filter(x=>x.c>1).sort((a,b)=>b.v-a.v).slice(0,8);
  B.replaceChildren(h('div',{class:'pad'},
    h('div',{class:'hero'},h('div',{class:'num'},h('strong',{},eur(S)),h('p',{},'gastos desde '+(M[0]?mName(M[0]):'o início')+', '+eur0(S/(M.length||1))+' por mês em média.')),h('dl',{},h('div',{},h('dt',{},'Entrou'),h('dd',{},eur(E))),h('div',{},h('dt',{},'Diferença'),h('dd',{},(E-S>0?'+':'')+eur(E-S))))),
    h('p',{class:'leg'},h('span',{class:'k in'}),'Entrou',h('span',{class:'k out'}),'Saiu'),
    h('div',{class:'mons',role:'group','aria-label':'Entradas e saídas por mês'},N.map(x=>tip(h('button',{type:'button','aria-label':mName(x.m)+': entrou '+eur(x.e)+', saiu '+eur(x.s),onclick:()=>{st.m=x.m;st.gv='m';P.redraw();$('vw').scrollTop=0}},h('span',{class:'pair'},h('i',{class:'in',style:{height:x.e/mx*100+'%'}}),h('i',{class:'out',style:{height:x.s/mx*100+'%'}})),h('span',{},lab(x.m))),cap(mName(x.m))+': entrou '+eur(x.e)+', saiu '+eur(x.s)))),
    h('div',{class:'cols'},h('section',{},h('h2',{},'Por categoria'),bars(C.map(([n,v])=>({n,v,s:(v/S*100).toFixed(0)+'% do total'})),C[0]?.[1]||1,'var(--out)')),
      h('section',{},h('h2',{},'Mês a mês'),h('table',{class:'tb'},h('thead',{},h('tr',{},['Mês','Entrou','Saiu','Saldo'].map(t=>h('th',{},t)))),h('tbody',{},[...N].reverse().map(x=>h('tr',{},h('td',{},cap(lab(x.m))),h('td',{},eur0(x.e)),h('td',{},eur0(x.s)),h('td',{},(x.e-x.s>0?'+':'')+eur0(x.e-x.s)))))),
        top.length?h('h2',{class:'mt'},'Os teus sítios do costume'):'',top.length?bars(top.map(x=>({n:x.n,v:x.v,s:x.c+' vezes'})),top[0].v,'var(--out)'):'')))); 
}
P.views.gastos={title:()=>st.gv==='t'?'Gastos no total':'Gastos de '+mName(st.m),refresh:reload,draw(B,fresh){if(gate(B))return;const s=[st.m,st.gv,ymd(mid()),mv.length,mv.reduce((a,x)=>a+x.v*x.r%9973+x.cat.length+x.desc.length+x.sub.length,0),cats.length].join();if(!fresh&&s===sig)return;if(!sig.startsWith(st.m+',')){filter={q:'',cat:'',rever:false};more=60}sig=s;st.gv==='t'?totals(B):monthView(B)}};

/* ---- mensalidades ---- */
let sigM='',marks={};
/* mensalidades marcadas à mão como pagas: ficam só no planner, a folha não muda */
const mark1=(m,n,on)=>{const v={...marks[m],[n]:on};marks={...marks,[m]:v};P.redraw();return P.db().doc('mensal/'+m).set({m:v}).then(()=>true,()=>{toast('Não consegui guardar.');return false})};
function askPaid(x,m,pre){const D=h('dialog',{'aria-label':x.r.nome}),go=async f=>{D.close();f()};
  D.append(h('form',{method:'dialog'},h('h2',{},x.r.nome+': já está paga?'),
    h('button',{type:'button',class:'esc',onclick:()=>go(async()=>{if(await mark1(m,x.r.nome,true))toast(x.r.nome+' marcada como paga.',()=>mark1(m,x.r.nome,false))})},h('b',{},'Só marcar como paga'),h('span',{},'Não mexe nas entradas nem nas saídas. Para quando outra pessoa pagou, ou o dinheiro já está registado.')),
    h('button',{type:'button',class:'esc',onclick:()=>go(()=>pre(x))},h('b',{},'Registar o gasto de '+eur(x.left)),h('span',{},'Entra nas saídas.')),
    h('div',{class:'act'},h('span',{class:'sp'}),h('button',{type:'button',onclick:()=>D.close()},'Fechar'))));D.addEventListener('close',()=>D.remove());document.body.append(D);D.showModal()}
const paid=(r,m,t)=>mv.filter(x=>x.m===m&&x.tipo===t&&x.desc.toLowerCase().includes(r.key.toLowerCase()));
const novas=()=>h('div',{class:'tools'},h('button',{type:'button',class:'go',onclick:()=>edRec(null,'g')},'Nova mensalidade'),h('button',{type:'button',onclick:()=>edRec(null,'e')},'Nova entrada'));
function edRec(x,k){const R=LOCAL.rec(),L=R[k],o=x&&L.find(i=>i.nome===x.nome),g=async N=>{try{await LOCAL.poeRec({...LOCAL.rec(),[k]:N});return true}catch{toast('Não consegui guardar.')}};
  const F=form(o?o.nome:k==='g'?'Nova mensalidade':'Nova entrada de todos os meses',[{id:'nome',label:'Nome',value:o?.nome||'',ph:k==='g'?'Ginásio':'Mesada'},{id:'v',label:'Valor (€)',value:o?String(o.v).replace('.',','):'',mode:'decimal',half:true},{id:'dia',label:'Dia do mês',value:o?.dia||'',mode:'numeric',half:true},{id:'conta',label:'Conta',opts:contas,value:o?.conta||contas[0]}],
    f=>{const v=num(f.v),d=f.dia?+f.dia:'';if(!f.nome)return'Falta o nome.';if(L.some(i=>i!==o&&i.nome.toLowerCase()===f.nome.toLowerCase()))return'Já tens uma com esse nome.';if(/^(gasto$|entrada$|total|balanço)/i.test(f.nome))return'Escolhe outro nome, este é usado pelo planner.';if(!(v>0))return'Falta o valor.';if(d!==''&&!(Number.isInteger(d)&&d>=1&&d<=31))return'O dia tem de ser entre 1 e 31.';const n={nome:f.nome,v:v/100,dia:d,conta:f.conta};g(o?L.map(i=>i===o?n:i):[...L,n]).then(y=>y&&toast('Guardado.'))},
    {remove:o&&(()=>g(L.filter(i=>i!==o)).then(y=>y&&toast(o.nome+' apagada.',()=>g(L))))});if(!o)F.nome.focus()}
P.views.mensalidades={title:()=>'Mensalidades de '+mName(st.m),refresh:reload,draw(B,fresh){
  if(gate(B)){sigM='';return}const m=st.m,T=ymd(mid()),now=T.slice(0,7),k=+m.slice(5),s=[m,T,mv.length,JSON.stringify([rec,recIn,marks[m]]),mv.filter(x=>x.m===m).map(x=>x.desc+x.v).join()].join('|');if(!fresh&&s===sigM)return;sigM=s;
  const due=rec.filter(r=>!(r.ano===10&&(k===7||k===8))),L=due.map(r=>{const p=paid(r,m,SAI),v=-p.reduce((a,x)=>a+x.v,0),mk=v<r.v*.9&&!!marks[m]?.[r.nome],st=mk||v>=r.v*.9?'pago':v>0?'parte':'falta',d=r.dia?m+'-'+P.p2(Math.min(r.dia,new Date(+m.slice(0,4),k,0).getDate())):'';return{r,p,v,mk,st,d,left:Math.max(0,r.v-v)}}),ord={falta:0,parte:1,pago:2};
  L.sort((a,b)=>ord[a.st]-ord[b.st]||(a.d||'9').localeCompare(b.d||'9'));const ok=L.filter(x=>x.st==='pago').length,left=L.reduce((a,x)=>a+(x.st==='pago'?0:x.left),0);
  const word=x=>x.mk?'Marcada como paga'+(x.v?', '+eur(x.v)+' enviados por ti':''):x.st==='pago'?'Pago '+(x.p.length===1?rel(pd(x.p[0].d)).replace(/^(\p{L}{3}) /u,'$1, '):'em '+x.p.length+' vezes'):x.st==='parte'?'Pagaste '+eur(x.v)+' de '+eur(x.r.v)+(x.d?', dia '+ +x.d.slice(8):''):!x.d?'Falta pagar':x.d<T?'Falta desde dia '+ +x.d.slice(8):x.d===T?'É hoje':'Falta, dia '+ +x.d.slice(8);
  const pre=x=>{const g=guess(x.r.key,-1);openMv(null,{desc:x.r.key.length>3?x.r.nome:x.r.key,v:-x.left,conta:x.r.conta,cat:g.cat,sub:g.sub,d:m===now?T:x.d||m+'-01'})};
  B.replaceChildren(h('div',{class:'pad'},rec.length||recIn.length?[
    !L.length?h('p',{class:'note'},'Ainda não tens mensalidades para pagar.'):h('div',{class:'hero'},h('div',{class:'num'},h('strong',{},ok+' de '+L.length),h('p',{},left?'pagas. Faltam '+eur(left)+(m===now?'.':' em '+mName(m)+'.'):'pagas. Não falta nenhuma.'))),
    h('div',{class:'seg6','aria-hidden':'true'},[...L].reverse().map(x=>h('i',{class:x.st}))),
    h('ul',{class:'men'},L.map(x=>h('li',{class:x.st+(x.st!=='pago'&&x.d&&x.d<T?' late':'')},h('span',{class:'mk','aria-hidden':'true'}),h('button',{type:'button',class:'nm','aria-label':'Mudar '+x.r.nome,onclick:()=>edRec(x.r,'g')},h('b',{},x.r.nome),h('small',{},word(x))),h('strong',{},eur(x.st==='pago'&&!x.mk?x.v:x.r.v)),x.mk?h('button',{type:'button',class:'des',onclick:()=>mark1(m,x.r.nome,false)},'Desmarcar'):x.st!=='pago'&&m<=now?h('button',{type:'button',onclick:()=>askPaid(x,m,pre)},'Já paguei'):h('span')))),
    recIn.length?[h('h2',{},'O que costuma entrar'),h('ul',{class:'men ent'},recIn.map(r=>{const p=paid(r,m,ENT),v=p.reduce((a,x)=>a+x.v,0);return h('li',{class:v?'pago':'falta'},h('span',{class:'mk','aria-hidden':'true'}),h('button',{type:'button',class:'nm','aria-label':'Mudar '+r.nome,onclick:()=>edRec(r,'e')},h('b',{},r.nome),h('small',{},v?'Recebido'+(p.length>1?' em '+p.length+' vezes':' '+rel(pd(p[0].d))):'Ainda não entrou')),h('strong',{},eur(v||(r.ano>12?r.med:r.v))),h('span'))}))]:'',
    h('p',{class:'note'},'Uma mensalidade fica paga sozinha quando há um gasto com o nome dela. Carrega no nome para a mudar.'),novas()]
    :[h('h2',{},'Ainda não tens mensalidades'),h('p',{class:'note'},'Junta o que pagas todos os meses, como a renda, o passe ou o ginásio, e vês logo o que falta pagar.'),novas()]));
}};
$('vw').addEventListener('dragover',e=>{if(st.tab==='gastos'&&e.dataTransfer.types.includes('Files'))e.preventDefault()});
$('vw').addEventListener('drop',e=>{if(st.tab==='gastos'&&e.dataTransfer.files[0]){e.preventDefault();openImport(e.dataTransfer.files[0])}});
P.money={num,day,csv,columns,fromTable,mark,guess,take,stats:()=>({real:real(),sum,free:free(),SAI,ENT}),lib,CDN,openMv,openImport};
P.redraw();
}

/* Horário: a semana que se repete, com aulas, trabalho e o resto. Fica em horario/main; não mexe no Google Calendar. */
{
const {h,toast,DL,p2}=P,TI=[['aula','Aulas','Aula'],['trab','Trabalho','Trabalho'],['outro','Outros','Outro']],COR=['c7','c3','c2','c5','c1','c10','c4'],DN=[1,2,3,4,5,6,0].map(i=>DL[i].split('-')[0]);
let L=[],ok=false,tried=false,asked=false,sig='',ver='';
const mn=t=>{const m=/^(\d\d?):(\d\d)$/.exec(t||'');return m?+m[1]*60+ +m[2]:NaN},ate=b=>{const a=mn(b.i),f=mn(b.f);return f<=a?f+1440:f},hh=m=>p2(Math.floor(m/60)%24)+':'+p2(m%60),dur=m=>Math.floor(m/60)+'h'+(m%60?p2(m%60):'');
const certo=b=>b&&b.id&&b.n&&!isNaN(mn(b.i))&&!isNaN(mn(b.f))&&Array.isArray(b.d)&&b.d.length,cap=s=>s[0].toUpperCase()+s.slice(1);
const ensure=()=>{if(asked)return;asked=true;P.ready.db.then(d=>{if(!d){tried=true;return P.redraw()}d.doc('horario/main').onSnapshot(s=>{ok=true;L=(s.exists&&s.data().b||[]).filter(certo);P.redraw()},()=>{tried=true;P.redraw()})},()=>{tried=true;P.redraw()})};
const guarda=async X=>{if(!ok||!P.db()){toast('Não consegui guardar nesta vista.');return false}const a=L;L=X;P.redraw();try{await P.db().doc('horario/main').set({b:X});return true}catch{L=a;P.redraw();toast('Não consegui guardar o horário.');return false}};
const cor=b=>{if(b.t==='trab')return'c6';if(b.t==='outro')return'c8';const N=[...new Set(L.filter(x=>x.t==='aula').map(x=>x.n))];return COR[Math.max(0,N.indexOf(b.n))%COR.length]};

function abre(b,dia){
  if(!ok)return toast('O horário ainda não carregou.');
  const o=b||{n:'',t:ver||(L.length?L[L.length-1].t:'aula'),d:dia==null?[]:[dia],i:'',f:'',l:''},D=h('dialog',{'aria-label':b?b.n:'Juntar ao horário'}),err=h('p',{class:'note err',role:'alert',hidden:true});let t=o.t;const dias=new Set(o.d);
  const n=h('input',{value:o.n,autocomplete:'off',maxlength:'60',list:'hcad'}),i=h('input',{type:'time',value:o.i}),f=h('input',{type:'time',value:o.f}),l=h('input',{value:o.l||'',autocomplete:'off',maxlength:'60'}),dl=h('datalist',{id:'hcad'});
  const tipos=h('div',{class:'jans',role:'group','aria-label':'Tipo'}),ds=h('div',{class:'jans hdias',role:'group','aria-label':'Dias da semana'});
  /* os botões não contam como campos, por isso ficam também num campo escondido: assim “por guardar” dá por eles */
  const eco=h('input',{hidden:true,'aria-hidden':'true',tabindex:'-1'});
  const pinta=()=>{tipos.replaceChildren(...TI.map(([k,,s])=>h('button',{type:'button',class:'pill','aria-pressed':String(t===k),onclick:()=>{t=k;pinta()}},s)));ds.replaceChildren(...DN.map((d,k)=>h('button',{type:'button',class:'pill','aria-pressed':String(dias.has(k)),'aria-label':d,onclick:()=>{dias.has(k)?dias.delete(k):dias.add(k);pinta()}},cap(d.slice(0,3)))));dl.replaceChildren(...(t==='aula'?P.study?.cads?.()||[]:[]).map(v=>h('option',{value:v})));eco.value=t+[...dias].sort()};
  pinta();const go=h('button',{class:'go'},'Guardar');
  D.append(h('div',{class:'dh2'},h('h2',{},b?'Mudar horário':'Juntar ao horário'),h('button',{type:'button',class:'x','aria-label':'Fechar',onclick:()=>D.close()},'×')),
    h('form',{class:'imp',onsubmit:async e=>{e.preventDefault();if(go.disabled)return;const y={id:b?.id||Date.now().toString(36)+Math.random().toString(36).slice(2,6),n:n.value.trim(),t,d:[...dias].sort(),i:i.value,f:f.value,l:l.value.trim()};
      const m=!y.n?'Falta o nome.':!y.d.length?'Escolhe pelo menos um dia.':isNaN(mn(y.i))||isNaN(mn(y.f))?'Faltam as horas.':y.i===y.f?'A hora de acabar tem de ser diferente da de começar.':'';err.textContent=m;err.hidden=!m;if(m)return;
      go.disabled=true;if(ver&&ver!==t)ver='';if(await guarda(b?L.map(x=>x.id===b.id?y:x):[...L,y])){D.close();toast('Horário guardado.')}go.disabled=false}},
      tipos,h('label',{class:'f'},'Nome',n,dl),h('div',{class:'f'},'Dias',ds),h('div',{class:'two'},h('label',{class:'f'},'Começa',i),h('label',{class:'f'},'Acaba',f)),h('label',{class:'f'},'Sítio (opcional)',l),eco,err,
      h('div',{class:'act'},b?h('button',{type:'button',class:'del',onclick:async()=>{const a=L;if(await guarda(L.filter(x=>x.id!==b.id))){D.close();toast('“'+b.n+'” saiu do horário.',()=>guarda(a))}}},'Apagar'):'',h('span',{class:'sp'}),go)));
  D.addEventListener('close',()=>D.remove());document.body.append(D);D.showModal();if(!b)n.focus()}

/* blocos de um dia, lado a lado quando se sobrepõem */
function lado(B){B=[...B].sort((a,b)=>mn(a.i)-mn(b.i)||ate(b)-ate(a));const R=[];let G=[],fim=-1;const fecha=()=>{const c=Math.max(1,...G.map(x=>x.k+1));for(const x of G)x.c=c;R.push(...G);G=[]};
  for(const b of B){if(mn(b.i)>=fim){fecha();fim=-1}const us=new Set(G.filter(x=>ate(x.b)>mn(b.i)).map(x=>x.k));let k=0;while(us.has(k))k++;G.push({b,k});fim=Math.max(fim,ate(b))}fecha();return R}
const hoje=()=>(new Date().getDay()+6)%7,agora=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
/* o que está a decorrer agora (também o que começou ontem e passa da meia-noite) e o que vem a seguir hoje */
const estado=V=>{const d=hoje(),m=agora(),on=V.filter(b=>b.d.includes(d)&&mn(b.i)<=m&&m<ate(b)||b.d.includes((d+6)%7)&&m<ate(b)-1440),nx=V.filter(b=>b.d.includes(d)&&mn(b.i)>m).sort((a,b)=>mn(a.i)-mn(b.i))[0];return{on,nx}};

P.views.horario={title:()=>'Horário',draw(B,fresh){
  ensure();const d0=hoje(),m0=agora(),s=JSON.stringify([L,ok,tried,ver,d0,m0]);if(!fresh&&s===sig)return;sig=s;const y=B.scrollTop;
  if(!ok)return B.replaceChildren(h('div',{class:'empty'},h('p',{role:'status'},tried?'Não consegui abrir o horário nesta vista.':'A abrir o horário…')));
  const tem=TI.filter(([k])=>L.some(b=>b.t===k));if(ver&&!tem.some(x=>x[0]===ver))ver='';const V=L.filter(b=>!ver||b.t===ver),novo=h('button',{type:'button',class:'go',onclick:()=>abre()},'Juntar');
  if(!L.length)return B.replaceChildren(h('div',{class:'pad'},h('p',{class:'note'},'Ainda não tens nada no horário.'),h('div',{class:'tools'},novo)));
  const nd=V.some(b=>b.d.includes(6))?7:V.some(b=>b.d.includes(5))?6:5,a=Math.floor(Math.min(...V.map(b=>mn(b.i)))/60),z=Math.max(a+4,Math.ceil(Math.max(...V.map(ate))/60)),H=52,E=estado(V),px=m=>(m-a*60)/60*H,on=new Set(E.on);
  const quando=b=>b.i+' às '+b.f,bt=(b,k,x,cls)=>{const e=h('button',{type:'button',class:cls+' '+cor(b),'aria-label':b.n+', '+DN[k]+', '+quando(b)+(b.l?', '+b.l:''),onclick:()=>abre(b)},x);return e};
  const grelha=h('div',{class:'hgr',style:{'grid-template-columns':'48px repeat('+nd+',minmax(0,1fr))'}},h('span',{}),...DN.slice(0,nd).map((d,k)=>h('b',{class:k===d0?'hj':''},cap(d))),
    h('div',{class:'hho',style:{height:(z-a)*H+'px'}},...Array.from({length:z-a},(_,i)=>h('span',{style:{top:i*H+'px'}},p2((a+i)%24)+':00'))),
    ...DN.slice(0,nd).map((d,k)=>h('div',{class:'hcol',style:{height:(z-a)*H+'px'}},...lado(V.filter(b=>b.d.includes(k))).map(({b,k:c,c:n})=>{const e=bt(b,k,[h('b',{},b.n),h('span',{},b.i+' – '+b.f),b.l&&h('span',{},b.l)],'hb1'+(ate(b)-mn(b.i)<50?' curto':''));Object.assign(e.style,{top:px(mn(b.i))+'px',height:Math.max(22,px(ate(b))-px(mn(b.i))-2)+'px',left:'calc('+100*c/n+'% + 2px)',width:'calc('+100/n+'% - 4px)'});return e}),
      k===d0&&m0>=a*60&&m0<=z*60&&h('i',{class:'nowl',style:{top:px(m0)+'px'}}))));
  const lista=h('div',{class:'hli'},...DN.map((d,k)=>[d,k,V.filter(b=>b.d.includes(k)).sort((x,y)=>mn(x.i)-mn(y.i))]).filter(x=>x[2].length).map(([d,k,X])=>h('section',{},h('h3',{class:k===d0?'hj':''},cap(d)+(k===d0?', hoje':'')),X.map(b=>bt(b,k,[h('span',{class:'hq'},h('b',{},b.i),h('span',{},b.f)),h('span',{},h('b',{},b.n),b.l&&h('span',{},b.l))],'hb2')))));
  const tot=tem.filter(([k])=>!ver||k===ver).map(([k,nm])=>[nm,L.filter(b=>b.t===k).reduce((t,b)=>t+(ate(b)-mn(b.i))*b.d.length,0)]);
  B.replaceChildren(h('div',{class:'pad'},h('div',{class:'hver'},h('p',{class:'hag'},E.on.length?['Agora: ',h('b',{},E.on.map(b=>b.n).join(' e ')),' até às '+hh(ate(E.on[0]))+'.']:E.nx?['A seguir: ',h('b',{},E.nx.n),' às '+E.nx.i+'.']:'Hoje já não tens mais nada.'),novo),
    tem.length>1?h('div',{class:'jans hfil'},[['','Tudo'],...tem].map(([k,nm])=>h('button',{type:'button',class:'pill','aria-pressed':String(ver===k),onclick:()=>{ver=k;P.redraw()}},nm))):'',
    grelha,lista,h('p',{class:'note'},'Por semana: '+tot.map(([nm,m])=>nm.toLowerCase()+' '+dur(m)).join(', ')+'.')));B.scrollTop=y}};
setInterval(()=>{if(document.body.dataset.tab==='horario')P.redraw()},20000);
P.redraw();
}

/* Os teus dados: cópia de segurança, reposição e instalação como app. */
{
const {h,$,toast,mem,rel}=P,box=$('dados');
const est=h('p',{class:'hint'}),pinta=()=>{const t=+mem.get('copia')||0;est.textContent=(window.GOOG?.on()?'Guardado neste aparelho e no teu Google. ':'Está tudo guardado só neste aparelho e neste browser. ')+(t?'Última cópia: '+rel(new Date(t)).toLowerCase()+'.':'Ainda não fizeste nenhuma cópia.');dica.hidden=!!window.GOOG?.on()};
const dica=h('p',{class:'hint'},'Para usar em vários aparelhos, liga ao Google em Calendários.');
if(window.SINC)SINC.pinta=()=>pinta();
async function guarda(){try{const t=await LOCAL.copia(),d=P.ymd(new Date()),nome='planner-'+d+'.json',b=new Blob([t],{type:'application/json'}),a=h('a',{href:URL.createObjectURL(b),download:nome});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);mem.set('copia',String(Date.now()));pinta();toast('Cópia guardada nas transferências.')}catch{toast('Não consegui fazer a cópia.')}}
const fi=h('input',{type:'file',id:'cfile',accept:'.json,application/json',hidden:true,onchange:async()=>{const f=fi.files[0];fi.value='';if(!f)return;let j;try{j=LOCAL.le(await f.text())}catch(e){return toast(e?.user||'Não consegui abrir este ficheiro.')}
  const go=h('button',{type:'button',class:'go',onclick:async()=>{go.disabled=true;try{await LOCAL.repoe(j);location.reload()}catch{go.disabled=false;toast('Não consegui repor a cópia. Ficou tudo como estava.')}}},'Repor'),D=h('dialog',{'aria-label':'Repor uma cópia'},h('form',{method:'dialog'},h('h2',{},'Repor esta cópia?'),h('p',{class:'note'},'É de '+new Date(j.feita).toLocaleString('pt-PT',{dateStyle:'long',timeStyle:'short'})+'. Troca tudo o que está agora '+(window.GOOG?.on()?'em todos os teus aparelhos.':'neste aparelho.')),h('div',{class:'act'},h('span',{class:'sp'}),h('button',{type:'button',onclick:()=>D.close()},'Fechar'),go)));D.addEventListener('close',()=>D.remove());document.body.append(D);D.showModal()}});
/* links que já vêm na gaveta: [id, nome, endereço]. Cada um entra uma só vez; se for apagado não volta */
const PRONTOS=[['termo','Termo','https://term.ooo/'],['dueto','Dueto','https://term.ooo/2/'],['quarteto','Quarteto','https://term.ooo/4/']];
if(PRONTOS.length)claude.use('db').then(async d=>{const s=await d.doc('prefs/links').get(),ja=s.exists?s.data().ja||[]:[],F=PRONTOS.filter(x=>!ja.includes(x[0]));if(!F.length)return;for(const[id,n,u]of F)await d.doc('links/'+id).set({n,u,at:1e12+PRONTOS.findIndex(x=>x[0]===id)});await d.doc('prefs/links').set({ja:[...ja,...F.map(x=>x[0])]})}).catch(()=>{});
/* termos: aparecem uma vez em cada aparelho. Se mudarem a sério, subir V para voltar a perguntar */
const V='2',TERMOS=[
  ['O planner','É grátis, sem anúncios, e foi feito por uma pessoa, não por uma empresa. É para uso pessoal.'],
  ['Os teus dados','Ficam neste aparelho. Se ligares ao Google, ficam também numa pasta escondida no teu Google Drive, para os teres nos teus outros aparelhos. O planner não os envia a quem o fez, nem os vende ou partilha.'],
  ['A ligação ao Google','Só existe se quiseres. Dá ao planner acesso para ver a lista dos teus calendários, para ver, criar, mudar e apagar eventos, e para guardar os dados dele na pasta escondida. Não dá acesso aos teus emails, contactos ou outros ficheiros.'],
  ['Serviços de fora','O site está no GitHub e usa letras do Google. O tempo real pede a previsão ao Open-Meteo, só com a cidade. Abrir um ficheiro Excel vai buscar o leitor ao cdnjs. Como em qualquer site, estes serviços veem o teu endereço de internet.'],
  ['Sem garantias','Pode falhar ou perder dados. Guarda uma cópia de vez em quando e confirma as contas, as notas e os prazos importantes.'],
  ['Sair','Carrega em Desligar do Google e apaga os dados deste site no browser. A pasta escondida apaga-se no Google Drive, em Definições, Gerir aplicações.']];
function termos(novo){let sim=!novo;const D=h('dialog',{class:'termos','aria-labelledby':'teH'}),b=h('button',{type:'button',class:'go',onclick:()=>{if(novo)mem.set('termos',V);sim=true;D.close()}},novo?'Aceito':'Fechar');if(novo){D.dataset.fica=1;D.addEventListener('cancel',e=>e.preventDefault())}
  D.addEventListener('close',()=>{if(!sim)return D.showModal();D.remove()});
  D.append(h('h2',{id:'teH',tabindex:'-1'},'Termos e condições'),h('div',{class:'tet',tabindex:'0',role:'region','aria-labelledby':'teH'},TERMOS.map(t=>[h('h3',{},t[0]),h('p',{},t[1])]).flat(),h('p',{class:'leo'},'O LEO AMA MAIIIIIS')),h('div',{class:'act'},h('span',{class:'sp'}),b));document.body.append(D);D.showModal();D.querySelector('.tet').scrollTop=0;D.querySelector('h2').focus()}
if(mem.get('termos')!==V)termos(true);
box.replaceChildren(est,h('div',{class:'tools'},h('button',{type:'button',onclick:guarda},'Guardar cópia'),h('button',{type:'button',onclick:()=>fi.click()},'Repor cópia'),h('button',{type:'button',onclick:()=>termos()},'Termos'),fi),dica);pinta();
LOCAL.abre.then(()=>navigator.storage?.persist?.().catch(()=>{}),()=>{const m=$('msg');m.hidden=false;$('mtx').textContent='Este browser não deixa guardar dados (pode ser uma janela privada). O que escreveres aqui perde-se.'});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();const b=$('install');b.hidden=false;b.onclick=async()=>{b.hidden=true;e.prompt()}});
if('serviceWorker'in navigator&&/^http/.test(location.protocol)){
  /* versão nova: procura ao abrir e ao voltar à app, e só troca quando não há nada a meio */
  const sw=navigator.serviceWorker,tinha=!!sw.controller;let nova=false,mexeu=0,veio=Date.now(),viu=Date.now();
  const meio=()=>!!(document.querySelector('dialog[open],.ctl.mesa')||document.fullscreenElement||P.study?.S().run||P.study?.som?.()||[...document.querySelectorAll('input,textarea')].some(e=>/^(text|search|number|date|time|url|email|textarea)$/.test(e.type)&&e.value!==e.defaultValue&&e.getClientRects().length));
  const troca=()=>{const n=Date.now();if(nova&&!meio()&&(document.hidden?n-mexeu>4e3:mexeu<veio&&n-veio<15e3||n-Math.max(mexeu,veio)>6e4)){nova=false;location.reload()}};
  for(const t of['pointerdown','keydown','input','wheel','touchmove'])addEventListener(t,()=>mexeu=Date.now(),{capture:true,passive:true});
  sw.addEventListener('controllerchange',()=>{if(tinha){nova=true;troca()}});setInterval(troca,2e3);
  const procura=()=>sw.getRegistration().then(r=>r?.update()).catch(()=>{});
  sw.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)return;veio=Date.now();troca();if(veio-viu>6e4){viu=veio;procura()}});setInterval(()=>{if(!document.hidden)procura()},18e5);
}
}

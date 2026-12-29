import{leer,tablero,camino,numero,xy}from'./sgf.js?v=8';import{comentario,agrega}from'./traduce.js?v=8';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),LET='ABCDEFGHJKLMNOPQRST',COL=['Blanco','Negro'];
const APER={pd:'Hoshi (4-4)',qd:'Komoku (3-4)',qc:'San-san (3-3)',oc:'Mokuhazushi (5-3)',od:'Takamoku (5-4)',oe:'5-5',nc:'Oomokuhazushi (6-3)',nd:'Ootakamoku (6-4)',qj:'Reducción en el borde',pc:'Komoku (3-4)',pe:'Takamoku (5-4)',qe:'Mokuhazushi (5-3)'};
const CRED=`<p class="mut">Kogo’s Joseki Dictionary, de Gary Odom, con aportes de Andre Ay, Alexander Dinerchtein y Stefan Verstraeten. Traducido desde los comentarios de Gary Odom. <a href="https://waterfire.us/joseki.htm" target="_blank" rel="noopener">Página oficial</a></p>`;
const CAL={b:'Buena',d:'Dudosa',m:'Error'};
let dicc={},id='esenciales',n=null,T=0,inv=0,orig=false,busca='';
let aj={};try{aj=JSON.parse(localStorage.getItem('tj-ajustes'))||{}}catch{}T=aj.T&7;inv=aj.inv?1:0;
let fav=[];try{fav=JSON.parse(localStorage.getItem('tj-guardados'))||[]}catch{}
const graba=()=>{try{localStorage.setItem('tj-ajustes',JSON.stringify({T,inv,id}));localStorage.setItem('tj-guardados',JSON.stringify(fav))}catch{}};
// Las 8 posiciones de la esquina: 4 refleja sobre la diagonal, 1 y 2 cambian de lado
const gira=(x,y,t=T)=>{if(t&4)[x,y]=[18-y,18-x];if(t&1)x=18-x;if(t&2)y=18-y;return[x,y]},vuelve=(x,y,t=T)=>{if(t&1)x=18-x;if(t&2)y=18-y;if(t&4)[x,y]=[18-y,18-x];return[x,y]};
const coord=m=>{if(!m)return m===''?'Pasa':'';const[x,y]=gira(...xy(m));return LET[x]+(19-y)},letra=(x,y)=>String.fromCharCode(97+x,97+y),color=t=>COL[inv?1-t:t];
// Con colores cambiados, los nombres del texto también cambian
const tinta=s=>inv?s.replace(/\b(Negro|Blanco|Black|White|negras?|blancas?)\b/g,w=>({Negro:'Blanco',Blanco:'Negro',Black:'White',White:'Black',negra:'blanca',blanca:'negra',negras:'blancas',blancas:'negras'})[w]||w):s;

/* ---- diccionarios guardados en el teléfono ---- */
const bd=()=>new Promise((ok,no)=>{const r=indexedDB.open('tengen-josekis',1);r.onupgradeneeded=()=>r.result.createObjectStore('sgf',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function alma(modo,f){const d=await bd();try{return await new Promise((ok,no)=>{const t=d.transaction('sgf',modo),r=f(t.objectStore('sgf'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}}
async function dezip(b){const v=new DataView(b.buffer,b.byteOffset,b.byteLength);let e=b.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('No se pudo leer el archivo .zip');
 let p=v.getUint32(e+16,true);for(let i=v.getUint16(e+10,true);i--;){const met=v.getUint16(p+10,true),tam=v.getUint32(p+20,true),ln=v.getUint16(p+28,true),nom=new TextDecoder().decode(b.subarray(p+46,p+46+ln)),h=v.getUint32(p+42,true);
  if(/\.sgf$/i.test(nom)&&!nom.startsWith('__MACOSX')){const a=h+30+v.getUint16(h+26,true)+v.getUint16(h+28,true),c=b.subarray(a,a+tam);if(!met)return c;if(met!==8)break;return new Uint8Array(await new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
  p+=46+ln+v.getUint16(p+30,true)+v.getUint16(p+32,true)}throw Error('El .zip no trae un archivo .sgf que se pueda leer')}
function texto(b){const ca=new TextDecoder('latin1').decode(b.subarray(0,3000)).match(/CA\[([^\]]+)\]/)?.[1];if(!ca||/utf-?8/i.test(ca))try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{}try{return new TextDecoder(ca||'windows-1252').decode(b)}catch{return new TextDecoder('windows-1252').decode(b)}}
async function abrir(f){$('av').textContent='Abriendo…';try{if(f.size>3e7)throw Error('El archivo es demasiado grande');let b=new Uint8Array(await f.arrayBuffer());if(b[0]===0x50&&b[1]===0x4b)b=await dezip(b);const t=texto(b),{raiz,total}=leer(t);
  if(!raiz.k.length)throw Error('El archivo no trae jugadas');const kogo=/kogo/i.test((raiz.p.GN?.[0]||'')+(raiz.p.GC?.[0]||'')+f.name),nom=kogo?'Kogo':(raiz.p.GN?.[0]||f.name.replace(/\.(sgf|zip)$/i,'')).replace(/[-_]+/g,' ').trim().slice(0,40)||'Mi diccionario',k=kogo?'kogo':'x-'+nom.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  let guardado=true;try{await alma('readwrite',s=>s.put({id:k,nom,txt:t}));navigator.storage?.persist?.().catch(()=>{})}catch{guardado=false}
  dicc[k]={nom,raiz,total,kogo,propio:true,txt:t};if(kogo)dicc.todos={...FIJOS.todos};$('dlg').close();elige(k);avisa(`${nom}: ${total.toLocaleString('es-CL')} posiciones. `+(guardado?'Quedó guardado en este dispositivo.':'No se pudo guardar: habrá que abrirlo de nuevo la próxima vez.'))}
 catch(e){$('av').textContent=(e.message||'No se pudo abrir el archivo')+'.'}finally{$('arch').value=''}}
// Las explicaciones propias, por secuencia, para mostrarlas también en Kogo sin comentarios
let pro=null;const espejo=m=>/^[a-s]{2}$/.test(m)?letra(18-(m.charCodeAt(1)-97),18-(m.charCodeAt(0)-97)):m;
function indexa(r){pro=new Map();const s=[[r,'','']];while(s.length){const[x,a,b]=s.pop();for(const k of x.k){const p=a+k.m,q=b+espejo(k.m);if(!pro.has(q))pro.set(q,k);pro.set(p,k);s.push([k,p,q])}}}
const mio=x=>dicc[id]?.solo&&x.a&&pro?.get(ruta(x))||null;
const FIJOS={todos:{nom:'Todos',todos:true,ia:true,solo:true},esenciales:{nom:'Esenciales',url:'esenciales.sgf'},kogo:{nom:'Kogo',url:'kogo.sgf',kogo:true}},dan:{nom:'Nivel dan',url:'dan.sgf',solo:true,dan:true},ia:{nom:'IA Joseki',url:'ia.sgf',solo:true,ia:true};
// Une los cuatro diccionarios en un árbol. Kogo es la base; los demás se suman, reflejados si hace falta para calzar.
async function une(){const D=await Promise.all(['kogo','esenciales','ia','dan'].map(async k=>k==='kogo'?leer(dicc.kogo.txt??await baja(FIJOS.kogo.url)):carga(k))),raiz=D[0].raiz;let total=D[0].total;raiz.p={};
 for(const o of D.slice(1)){const s=[[raiz,o.raiz,false,true]];while(s.length){const[a,b,rf,sim]=s.pop();for(const h of b.k){if(h.m===null)continue;let r=rf,m=r?espejo(h.m):h.m,k=a.k.find(x=>x.m===m&&x.t===h.t);const eje=m===espejo(m);
   if(!k&&sim&&!eje){k=a.k.find(x=>x.m===espejo(m)&&x.t===h.t);if(k){r=!r;m=espejo(m)}}
   if(!k){k={m,t:h.t,p:{},k:[],a};a.k.push(k);total++}for(const q of['KP','KV','KT'])if(h.p[q])k.p[q]=h.p[q];if(o===D[3]&&h.p.C)k.dan={x:h,r};s.push([k,h,r,sim&&eje])}}}
 const s=[raiz];while(s.length){const x=s.pop();if(x.k.some(k=>k.p.KP))x.k.sort((a,b)=>(a.p.KP?+a.p.KP[0]:99)-(b.p.KP?+b.p.KP[0]:99));s.push(...x.k)}return{raiz,total}}
const baja=async u=>{const x=await fetch(u);if(!x.ok)throw Error('sin archivo');return x.text()};let conES=null;
const trads=()=>conES??=Promise.all(['kogo-es.json','dan-es.json'].map(baja)).then(v=>v.forEach(t=>agrega(JSON.parse(t)))).catch(()=>{conES=null});
async function carga(k){const d=dicc[k];if(d.kogo||d.todos||d.dan)await trads();if(d.todos&&!d.raiz){const r=await une();d.raiz=r.raiz;d.total=r.total}if(d.solo&&!pro)indexa((await carga('esenciales')).raiz);if(!d.raiz){const t=d.txt??await baja(d.url);const r=leer(t);d.raiz=r.raiz;d.total=r.total}return d}

/* ---- lectura de cada posición ---- */
const lee=x=>x.c??=comentario(x.a?(x.p.C?.[0]||''):''),nombre=x=>mio(x)?.p.N?.[0]||x.p.N?.[0]||lee(x).nombre||(x.a&&!x.a.a&&APER[x.m])||'';
const REF="'[A-Za-z](?: ?\\*)?'",GRU=new RegExp(`(${REF}(?:\\s*,\\s*${REF})*(?:\\s*,?\\s*(?:or|and|to|possibly)\\s*${REF})?)\\)?([^.;']*)`,'g');
const juzga=s=>/ for (Black|White)/.test(s)?null:/not (a mistake|bad|wrong)/.test(s)?'b':/mistake|wrong|\bbad\b|getting tricked|do(es)?n't work|fails?\b|nonsense|hopeless|suicid/.test(s)?'m':/not |questionable|disad|inferior|unreasonable|overplay|submissive|weak|premature|\btoo\b|timid|slack|vulgar|slow|heavy|reckless|less |crude|mild|trick/.test(s)?'d':/correct|joseki|usual|right|\bok\b|possible|better|best|necessary|good/.test(s)?'b':null;
function califica(x){if(x.cal)return x.cal;const r=new Map(),lb=new Map(),pr=new Set();for(const v of x.p.LB||[])lb.set(v.slice(3).replace(/[ *]/g,'').toLowerCase(),v.slice(0,2));
 const c=(x.p.C?.[0]||'').replace(/\s+/g,' ');for(const m of c.matchAll(GRU)){let L=[...m[1].matchAll(/'([A-Za-z])( ?\*)?'/g)].map(z=>[z[1].toLowerCase(),z[2]]);if(/' to '/.test(m[1])&&L.length>1){const a=L.at(-2)[0].charCodeAt(0),b=L.at(-1)[0].charCodeAt(0);for(let i=a+1;i<b;i++)L.push([String.fromCharCode(i)])}
  const antes=c.slice(Math.max(0,m.index-32),m.index);let q=juzga(m[2]);if(!q&&/(continues|play|try|starts|replies|responds|answers|joseki)[a-z ]*(with|at|on)? ?$/.test(antes)&&!/not/.test(antes))q='b';if(/\bnot $/.test(antes))q='d';if(!q&&/^\s*$/.test(m[2])&&/(^|[.-] ?|\) )$/.test(antes))q='b';
  for(const[l,e]of L){const p=lb.get(l);if(!p)continue;if(e)pr.add(p);if(q&&!r.has(p))r.set(p,q)}}
 let mejor=null;for(const k of x.k){if(k.p.KP){const l=+k.p.KP[0];r.set(k.m,l<=.3?'b':l<=1.5?'d':'m');if(l<.05&&!mejor){mejor=k.m;pr.add(k.m)}}else if(k.p.BM)r.set(k.m,'m');else if(k.p.DO)r.set(k.m,'d');else if(k.p.TE)r.set(k.m,'b');const m=(k.p.C?.[0]||'').replace(/\s+/g,' ').match(/^\s*(?:Black|White) (\d+) (is [^.;]*)/);if(m&&+m[1]===numero(k)){const q=juzga(m[2]);if(q)r.set(k.m,q)}}
 return x.cal={r,pr}}
// Continuaciones con su letra: la del diccionario si la trae, o la siguiente libre
function ramas(x){const lb=new Map();for(const v of x.p.LB||[])lb.set(v.slice(0,2),v.slice(3).replace(/ ?\*/,''));const usa=new Set([...lb.values()].map(v=>v.toUpperCase())),{r,pr}=califica(x);let i=0;
 return x.k.map(k=>{let l=k.m&&lb.get(k.m);if(!l&&k.m!==null){do l=String.fromCharCode(65+i++);while(usa.has(l)&&i<26)}return{k,l:l||'',per:k.p.KP?.[0],q:r.get(k.m)||null,pr:pr.has(k.m)}})}
function linea(x){const v=[];let y=x;for(let i=0;i<4&&y;i++){if(y.m!==null)v.push(coord(y.m));y=y.k[0]}return v.join(', ')+(y?'…':'')}
function resumen(k){const nom=nombre(k);if(nom)return nom;const f=lee(k).frases.find(z=>z[2]);return f?tinta(f[0]).replace(/\.$/,''):k.k.length?linea(k.k[0]):id==='ia'?'Sin más análisis':'Fin de la secuencia'}

/* ---- tablero ---- */
function pinta(){const d=dicc[id],b=tablero(n),R=ramas(n),ult=n.m,etiq=new Map();for(const v of n.p.LB||[])etiq.set(v.slice(0,2),v.slice(3).replace(/ ?\*/,'★'));
 const opuesta=m=>{const[x,y]=xy(m);return x<9&&y>9},usados=[...[...etiq.keys(),...R.map(r=>r.k.m).filter(Boolean)].filter(m=>!opuesta(m)),...b.flatMap((s,i)=>s?[letra(i%19,Math.floor(i/19))]:[])],lejos=usados.some(m=>{const[x,y]=xy(m);return x<6||y>12}),N=lejos?19:13;
 const x0=!lejos&&!(T&1)?6:0,y0=!lejos&&T&2?6:0,M=lejos?8:7,P=(x,y)=>[(x-x0)*10+5+M,(y-y0)*10+5],A=N*10;let s='';
 const izq=x0?0:5,der=x0+N<19?A:A-5,arr=y0?0:5,aba=y0+N<19?A:A-5;
 for(let i=0;i<N;i++){const z=i*10+5;s+=`<path class="ln" d="M${M+izq} ${z}H${M+der}M${M+z} ${arr}V${aba}"/>`}
 if(!x0)s+=`<path class="bo" d="M${M+5} ${arr}V${aba}"/>`;if(x0+N===19)s+=`<path class="bo" d="M${M+A-5} ${arr}V${aba}"/>`;if(!y0)s+=`<path class="bo" d="M${M+izq} 5H${M+der}"/>`;if(y0+N===19)s+=`<path class="bo" d="M${M+izq} ${A-5}H${M+der}"/>`;
 for(const x of[3,9,15])for(const y of[3,9,15])if(x>=x0&&x<x0+N&&y>=y0&&y<y0+N){const[a,c]=P(x,y);s+=`<circle class="es" cx="${a}" cy="${c}" r=".9"/>`}
 for(let i=0;i<N;i++)s+=`<text class="co" x="${M+i*10+5}" y="${A+5}">${LET[x0+i]}</text><text class="co" x="${M/2}" y="${i*10+6.6}">${19-y0-i}</text>`;
 b.forEach((p,i)=>{if(!p)return;const[a,c]=P(...gira(i%19,Math.floor(i/19))),t=inv?1-p.t:p.t,l=letra(i%19,Math.floor(i/19)),u=l===ult;s+=`<circle class="${t?'ne':'bl'}" cx="${a}" cy="${c}" r="4.75"/>`+(etiq.has(l)?`<text class="nu ${t?'nn':'nb'}" x="${a}" y="${c+1.5}">${esc(etiq.get(l))}</text>`:p.n?`<text class="nu ${t?'nn':'nb'}" x="${a}" y="${c+(p.n>99?1.2:1.5)}"${p.n>99?' style="font-size:3.4px"':''}>${p.n}</text>`:'')+(u?`<circle class="ul" cx="${a}" cy="${c}" r="4.75"/>`:'')});
 const hij=new Set();const fuera=m=>{const[x,y]=xy(m);return!lejos&&(x<6||y>12)};for(const r of R)if(r.k.m){hij.add(r.k.m);if(fuera(r.k.m))continue;const[a,c]=P(...gira(...xy(r.k.m)));s+=`<circle class="op ${r.q||'x'}" cx="${a}" cy="${c}" r="4.3"/><text class="ol" x="${a}" y="${c+1.6}">${esc(r.l)}</text>`}
 for(const[m,l]of etiq){const[a0,c0]=xy(m);if(hij.has(m)||b[c0*19+a0]||fuera(m))continue;const[a,c]=P(...gira(a0,c0));s+=`<circle class="fo" cx="${a}" cy="${c}" r="3.8"/><text class="le" x="${a}" y="${c+1.6}">${esc(l)}</text>`}
 for(const[k,f]of[['TR',(a,c)=>`M${a} ${c-2.6}L${a+2.4} ${c+1.6}H${a-2.4}Z`],['SQ',(a,c)=>`M${a-2} ${c-2}h4v4h-4Z`],['CR',(a,c)=>`M${a-2.3} ${c}a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0`],['MA',(a,c)=>`M${a-2} ${c-2}l4 4m0-4l-4 4`]])for(const m of n.p[k]||[])if(/^[a-s]{2}$/.test(m)){const[a0,c0]=xy(m),[a,c]=P(...gira(a0,c0)),q=b[c0*19+a0],t=q&&(inv?1-q.t:q.t);s+=(q?`<circle class="${t?'ne':'bl'}" cx="${a}" cy="${c}" r="3.6"/>`:'')+`<path class="mk ${q?t?'nn':'nb':''}" d="${f(a,c)}"/>`}
 $('tb').setAttribute('viewBox',`0 0 ${A+M} ${A+7}`);$('tb').innerHTML=s;$('tb')._v={x0,y0,N,M,A};
 const j=numero(n);$('tb').setAttribute('aria-label',n.a?`Tablero en la jugada ${j}. Las continuaciones están en la lista.`:'Tablero vacío. Elige la primera jugada en la lista.');
 $('ini').disabled=$('atr').disabled=!n.a;$('sig').disabled=!n.k.length;$('gua').disabled=!n.a;const g=fav.some(f=>f.id===id&&f.p===ruta(n));$('gua').setAttribute('aria-pressed',g);$('gua').lastElementChild.textContent=g?'Guardado':'Guardar';
 $('inv').setAttribute('aria-pressed',!!inv);panel(R,d);history.replaceState(null,'','#'+id+(n.a?'/'+ruta(n):''))}
// Comentarios del nivel dan: en Todos, cada letra se cambia por su coordenada, porque ahí las letras son otras
const deDan=n=>{const{x,r}=n.dan||{};if(!x)return[];const lb={};for(const v of x.p.LB||[])lb[v.slice(3).trim()]=v.slice(0,2);return lee(x).frases.map(([t,o,y])=>[t.replace(/'([A-Z])'/g,(z,l)=>lb[l]?coord(r?espejo(lb[l]):lb[l]):z),o,y])};
const ruta=x=>camino(x).slice(1).map(y=>y.m===null?'zz':y.m||'--').join('');
function busca1(p,r){let x=r;for(let i=0;i<p.length;i+=2){const m=p.slice(i,i+2),k=x.k.find(y=>(y.m===null?'zz':y.m||'--')===m);if(!k)return x;x=k}return x}
const pts=v=>(+v).toFixed(1).replace('.',','),pierde=v=>+v<.05?'Recomendada':`Pierde ${pts(v)}`;
// Balance y consejo de la IA para la posición
function iaDice(x,q){const v=+x.p.KV?.[0],t=x.p.KT?.[0],o=[];if(q?.per&&+q.per>=.35)o.push(`Esta jugada pierde ${pts(q.per)} ${+q.per===1?'punto':'puntos'}.`);if(!isNaN(v))o.push(Math.abs(v)<.35?'Resultado parejo.':`${color(v>0?1:0)} queda mejor por ${pts(Math.abs(v))} ${Math.abs(v)===1?'punto':'puntos'}.`);if(t!==undefined&&+t<=.15)o.push(`${color(1-x.t)} ya puede jugar en otra parte.`);return o.length?`<p class="ia"><b>KataGo</b> ${o.join(' ')}</p>`:''}
function item(r){const k=r.k,t=k.m===null?'Sigue el ejemplo':coord(k.m)||'';return`<button class="it" data-i="${n.k.indexOf(k)}"><i class="lt ${r.q||'x'}" aria-hidden="true">${esc(r.l||'·')}</i><span><b>${k.m===''?color(k.t)+' juega en otra parte':k.m===null?t:color(k.t)+' '+t}</b><small>${esc(resumen(k))}</small></span>${r.per?`<em class="${r.q}">${pierde(r.per)}</em>`:r.q||r.pr?`<em class="${r.q||'b'}">${r.pr&&r.q!=='m'?'Principal':CAL[r.q]}</em>`:''}</button>`}
function panel(R,d){let h='';if(!n.a){
  h+=d.todos?`<p>Todos los josekis en un solo lugar: ${d.total.toLocaleString('es-CL')} posiciones de Esenciales, Kogo, Nivel dan e IA Joseki. Cada jugada junta lo que dice cada uno.</p>${CRED}<p class="mut">Nivel dan: traducido desde los comentarios de Benjamin Mantle.</p>`:d.ia?`<p>Lo que recomienda KataGo, una inteligencia artificial de nivel sobrehumano. Cada jugada muestra cuántos puntos pierde frente a la mejor.</p><p class="mut">Análisis hecho para Tengen: ${d.total.toLocaleString('es-CL')} posiciones, con pocas lecturas en cada una. Una diferencia de 0,3 puntos o menos no importa. Las explicaciones son de Tengen.</p>`:id==='dan'?`<p>Una selección de josekis para jugadores hasta 1 dan, con ${d.total.toLocaleString('es-CL')} posiciones.</p><p class="mut">Jugadas de «Essential Joseki for 1st-dan and below», del <a href="https://github.com/benjaminmantle/baduk-study-material" target="_blank" rel="noopener">repositorio de estudio</a>. Traducido desde los comentarios de Benjamin Mantle.</p>`:d.kogo?`<p>El diccionario de josekis más conocido en internet, con ${d.total.toLocaleString('es-CL')} posiciones. Es de antes de la inteligencia artificial: algunas valoraciones han cambiado.</p>${CRED}`:id==='esenciales'?'<p>Los josekis que más aparecen, explicados en español. Toca una jugada en el tablero o en la lista.</p>':`<p>${esc(d.nom)}, con ${d.total.toLocaleString('es-CL')} posiciones.</p>`;
  h+=`<label class="bu"><span class="oc">Buscar en este diccionario</span><input id="bus" type="search" placeholder="Buscar: pinza, avalancha, 3-3" value="${esc(busca)}" autocomplete="off"></label><div id="res"></div><div id="lis">`;
  const F=fav.filter(f=>f.id===id);if(F.length)h+=`<h3>Guardados</h3>`+F.map(f=>`<div class="fv"><button class="it" data-p="${f.p}"><i class="lt x" aria-hidden="true">★</i><span><b>${esc(f.n)}</b><small>${f.p.length/2} jugadas</small></span></button><button class="qu" data-q="${f.p}" aria-label="Quitar ${esc(f.n)} de guardados">Quitar</button></div>`).join('');
  h+='<h3>Primera jugada</h3>'+R.map(item).join('')+'</div>'+(d.txt==null&&FIJOS[id]&&!d.propio?'':`<button class="tx" id="bor">${d.kogo?'Volver a la versión incluida de Kogo':'Quitar este diccionario del dispositivo'}</button>`)}
 else{const cm=lee(n),e=d.dan&&cm.frases.length?null:mio(n),dn=d.todos?deDan(n):[],c=e?{frases:(e.p.C?.[0]||'').split(/(?<=[.?!])\s+/).filter(f=>f&&!/diccionario de Kogo/.test(f)&&!(d.ia&&/parejo/.test(f))).map(f=>[f,f,true]).concat(d.todos?[]:cm.frases)}:d.todos?{frases:[]}:cm,ck=d.todos?cm.frases:[],j=numero(n),nom=nombre(n),q=ramas(n.a).find(r=>r.k===n),ot=c.frases.concat(ck,dn).some(f=>f[2]&&f[0]!==f[1]);
  h+=`<p class="mut ju">${n.m===null?'Ejemplo':`Jugada ${j}: ${color(n.t)} ${n.m?coord(n.m):'juega en otra parte'}`}${q?.q?` <em class="${q.q}">${q.per?pierde(q.per):CAL[q.q]}</em>`:''}</p>`+(nom?`<h2>${esc(nom)}</h2>`:'');
  if(c.frases.length)h+=`<p class="cm">${c.frases.map(([t,o,y])=>!y?(id==='esenciales'?esc(tinta(t)):`<span lang="en" class="en">${esc(tinta(o))}</span>`):orig&&t!==o?`<span lang="en" class="en">${esc(tinta(o))}</span>`:esc(tinta(t))).join(' ')}</p>`;
  if(ck.length)h+=`<p class="kg"><b>Kogo</b> ${ck.map(([t,o,y])=>!y||(orig&&t!==o)?`<span lang="en" class="en">${esc(tinta(o))}</span>`:esc(tinta(t))).join(' ')}</p>`;
  if(dn.length)h+=`<p class="kg"><b>Nivel dan</b> ${dn.map(([t,o,y])=>orig&&t!==o?`<span lang="en" class="en">${esc(tinta(o))}</span>`:esc(tinta(t))).join(' ')}</p>`;
  if(T&&c.frases.concat(ck,dn).some(f=>/derech|izquierd|arriba|superior|inferior|right|left|top|bottom/i.test(f[0])))h+='<p class="mut nt">Arriba, derecha e izquierda se refieren a la esquina superior derecha.</p>';
  if(ot&&id!=='esenciales')h+=`<button class="tx" id="ori">${orig?'Ver en español':'Ver en inglés'}</button>`;
  if(d.ia)h+=iaDice(n,q);
  h+=R.length?`<h3>${R.length===1?'Sigue':'Continuaciones'}</h3>`+R.map(item).join(''):`<p class="fin">${id==='ia'?'Hasta aquí llega el análisis.':'Fin de la secuencia.'}</p>`}
 $('pa').innerHTML=h;if(!n.a&&busca)halla()}
let ind=null;const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function halla(){const q=llano(busca.trim());$('lis').hidden=q.length>1;if(q.length<2){$('res').innerHTML='';return}
 if(ind?.id!==id||ind.r!==dicc[id].raiz){ind={id,r:dicc[id].raiz,v:[]};const s=[dicc[id].raiz];while(s.length){const x=s.pop();for(let i=x.k.length;i--;)s.push(x.k[i]);if(!x.a)continue;const c=x.p.C?.[0]||'',nom=mio(x)?.p.N?.[0]||x.p.N?.[0]||(/\n-{5}/.test(c)||!x.a.a?nombre(x):'');if(nom||c)ind.v.push([x,nom,llano(nom+' '+c+' '+(mio(x)?.p.C?.[0]||''))])}}
 const A=ind.v.filter(v=>v[2].includes(q)).sort((a,b)=>(llano(b[1]).includes(q)-llano(a[1]).includes(q))||numero(a[0])-numero(b[0])),B=A.slice(0,40);
 $('res').innerHTML=`<h3>${A.length?A.length===1?'1 resultado':`${A.length.toLocaleString('es-CL')} resultados`+(A.length>40?', los primeros 40':''):'Nada con ese nombre'}</h3>`+B.map(([x,nom])=>{const p=camino(x).slice(1).filter(y=>y.m!==null).map(y=>coord(y.m));return`<button class="it" data-p="${ruta(x)}"><i class="lt x" aria-hidden="true">${numero(x)}</i><span><b>${esc(nom||resumen(x))}</b><small>${(p.length>5?'… ':'')+p.slice(-5).join(', ')}</small></span></button>`}).join('')}
const va=x=>{n=x;orig=false;$('msg').textContent='';pinta()};
function avisa(t){$('msg').textContent=t}
function toca(e){const v=$('tb')._v,p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('tb').getScreenCTM().inverse()),X=Math.floor((p.x-v.M)/10)+v.x0,Y=Math.floor(p.y/10)+v.y0;if(p.x<v.M||p.y<0||X>=v.x0+v.N||Y>=v.y0+v.N)return;
 const hijo=t=>{const m=letra(...vuelve(X,Y,t));return n.k.find(k=>k.m===m)};let k=hijo(T);if(k)return va(k);
 const b=tablero(n);if(b[(([a,c])=>c*19+a)(vuelve(X,Y))])return;
 // La misma jugada en otra esquina o reflejada, si la posición es simétrica
 for(let t=0;t<8;t++){if(t===T)continue;let igual=true;for(let i=0;i<361&&igual;i++){const p=b[i];const[a,c]=vuelve(...gira(i%19,Math.floor(i/19)),t),q=b[c*19+a];igual=(p?.t??-1)===(q?.t??-1)}if(igual&&(k=hijo(t))){T=t;graba();return va(k)}}
 avisa(`${LET[X]+(19-Y)} no está en este diccionario para esta posición.`)}
async function elige(k,p=''){id=k;busca='';$('msg').textContent='';chips();const d=await carga(k);if(id!==k)return;n=p?busca1(p,d.raiz):d.raiz;graba();pinta()}
function chips(){$('ch').innerHTML=Object.entries(dicc).map(([k,d])=>`<button data-k="${esc(k)}" aria-pressed="${k===id}">${esc(d.nom)}</button>`).join('')+`<button id="ab">Abrir archivo</button>`}
$('tb').onclick=toca;$('ini').onclick=()=>va(dicc[id].raiz);$('atr').onclick=()=>n.a&&va(n.a);
const sigue=()=>{if(!n.k.length)return;const R=ramas(n);va((R.find(r=>r.pr&&r.q!=='m')||R.find(r=>r.q==='b')||R.find(r=>!r.q)||R[0]).k)};$('sig').onclick=sigue;
$('gua').onclick=()=>{const p=ruta(n),i=fav.findIndex(f=>f.id===id&&f.p===p);if(i>=0)fav.splice(i,1);else{let x=n,nom='';while(x&&!(nom=x.a?nombre(x):''))x=x.a;fav.unshift({id,p,n:(nom||'Posición')+(x!==n?`, jugada ${numero(n)}`:'')})}graba();pinta()};
$('gir').onclick=()=>{T=T&4|[2,0,3,1][T&3];graba();pinta()};$('ref').onclick=()=>{T^=4;graba();pinta()};$('inv').onclick=()=>{inv^=1;graba();pinta()};
$('ch').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='ab'){$('av').textContent='';$('dlg').showModal()}else elige(b.dataset.k)};
$('pa').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i){va(n.k[+b.dataset.i]);sube()}else if(b.dataset.p){va(busca1(b.dataset.p,dicc[id].raiz));sube()}else if(b.dataset.q){fav=fav.filter(f=>f.id!==id||f.p!==b.dataset.q);graba();pinta()}else if(b.id==='ori'){orig=!orig;pinta()}
 else if(b.id==='bor'){if(b.dataset.s){const k=id;alma('readwrite',s=>s.delete(k)).catch(()=>{});if(k==='kogo'){dicc.kogo={...FIJOS.kogo};dicc.todos={...FIJOS.todos};elige(k)}else{delete dicc[k];fav=fav.filter(f=>f.id!==k);elige('esenciales')}}else{b.dataset.s=1;b.textContent='Toca de nuevo para confirmar'}}};
const sube=()=>{const r=$('tb').getBoundingClientRect();if(r.top<0)$('tb').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
let esp;$('pa').oninput=e=>{if(e.target.id!=='bus')return;busca=e.target.value;clearTimeout(esp);esp=setTimeout(()=>$('res')&&halla(),180)};
$('sel').onclick=()=>$('arch').click();$('arch').onchange=e=>e.target.files[0]&&abrir(e.target.files[0]);$('cie').onclick=()=>$('dlg').close();
addEventListener('keydown',e=>{if(e.target.matches('input')||$('dlg').open||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'&&n?.a)va(n.a);else if(e.key==='ArrowRight'&&n)sigue();else if(e.key==='Home'&&n)va(dicc[id].raiz);else return;e.preventDefault()});
for(const k in FIJOS)dicc[k]={...FIJOS[k]};try{for(const x of await alma('readonly',s=>s.getAll())||[])dicc[x.id]={nom:x.nom,txt:x.txt,propio:true,kogo:x.id==='kogo'}}catch{}
const[hk,hp]=location.hash.slice(1).split('/');try{await elige(dicc[hk]?hk:dicc[aj.id]?aj.id:'todos',dicc[hk]?hp:'')}catch(e){console.error(e.stack);try{await elige("esenciales")}catch(e){console.error(e.stack);$('pa').innerHTML='<p>No se pudo cargar el diccionario. Revisa la conexión y vuelve a abrir la página.</p>'}}
navigator.serviceWorker?.register('sw.js').catch(()=>{});

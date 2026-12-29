// Primer día del calendario (hora de Chile). Cada nivel avanza un problema por día, en el orden de su archivo.
const INICIO='2026-12-29';
const NIVELES=[['15–10 kyu','nivel1.json'],['10–5 kyu','nivel2.json'],['5 kyu–1 dan','nivel3.json']];
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),LET='ABCDEFGHJKLMNOPQRST';
const xy=m=>[m.charCodeAt(0)-97,m.charCodeAt(1)-97],letra=(x,y)=>String.fromCharCode(97+x,97+y),coord=m=>{if(!m)return'pasa';const[x,y]=xy(m);return LET[x]+(19-y)};
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};

/* ---- fechas ---- */
const hoy=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const dia=f=>Date.parse(f+'T00:00Z')/864e5,indiceHoy=()=>Math.max(0,dia(hoy())-dia(INICIO));
const fecha=(i,op={weekday:'long',day:'numeric',month:'long'})=>new Intl.DateTimeFormat('es-CL',{timeZone:'UTC',...op}).format(new Date((dia(INICIO)+i)*864e5)).replace(',','');

/* ---- estado ---- */
let H=indiceHoy(),D=H,nivel=lee('td-nivel',0);if(!NIVELES[nivel])nivel=0;
// Respuestas por problema: {j:[jugadas], v:1 si ya vio la solución}
const resp=lee('td-respuestas',{});
const datos=[];let P=null,ruta=[],cuantos=7;
const carga=async n=>datos[n]??=await fetch(NIVELES[n][1]+'?v=4').then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
const problema=(n,d)=>datos[n][d%datos[n].length];
const suya=p=>resp[p.id]?.j||[],revelada=()=>D<H&&(suya(P).length>0&&!resp[P.id].t||!!resp[P.id]?.v);

/* ---- tablero ---- */
const V=[[1,0],[-1,0],[0,1],[0,-1]];
function grupo(b,i){const c=b[i].t,v=new Set([i]),q=[i];let l=0;while(q.length){const z=q.pop(),x=z%19,y=z/19|0;for(const[a,e]of V){const u=x+a,w=y+e;if(u<0||w<0||u>18||w>18)continue;const k=w*19+u;if(!b[k])l++;else if(b[k].t===c&&!v.has(k)){v.add(k);q.push(k)}}}return[v,l]}
const pos=m=>{const[x,y]=xy(m);return y*19+x};
function pon(b,m,t,n){if(!m)return true;const i=pos(m);if(b[i])return false;b[i]={t,n};const x=i%19,y=i/19|0;for(const[a,e]of V){const u=x+a,w=y+e;if(u<0||w<0||u>18||w>18)continue;const k=w*19+u;if(b[k]&&b[k].t!==t){const[g,l]=grupo(b,k);if(!l)for(const z of g)b[z]=null}}
 if(!grupo(b,i)[1]){b[i]=null;return false}return true}
function inicial(p){const b=Array(361).fill(null);for(let i=0;i<p.n.length;i+=2)b[pos(p.n.slice(i,i+2))]={t:1,n:0};for(let i=0;i<p.b.length;i+=2)b[pos(p.b.slice(i,i+2))]={t:0,n:0};return b}
function arma(p,js){const b=inicial(p);js.forEach((m,i)=>pon(b,m,i%2?0:1,i+1));return b}
const sello=b=>b.map(p=>p?p.t:'.').join('');
// Zona visible: las piedras, toda la solución y un margen; llega hasta el borde si está cerca
function zona(p){if(p.z)return p.z;let X=[18,0],Y=[18,0];const u=m=>{if(!m)return;const[x,y]=xy(m);X=[Math.min(X[0],x),Math.max(X[1],x)];Y=[Math.min(Y[0],y),Math.max(Y[1],y)]};
 for(const s of[p.n,p.b])for(let i=0;i<s.length;i+=2)u(s.slice(i,i+2));const S=[p.r];while(S.length){const n=S.pop();u(n.m);n.l?.forEach(v=>u(v.slice(0,2)));if(n.k)S.push(...n.k)}
 const aj=([a,b])=>{a=a<4?0:a-1;b=b>14?18:b+1;while(b-a<9){if(a===0)b++;else if(b===18)a--;else{a--;if(b<18)b++}}return[a,b]};return p.z=[aj(X),aj(Y)]}
const nodo=()=>ruta.at(-1)||P.r;
function pinta(){
 const sol=revelada(),js=sol?ruta.map(x=>x.m):suya(P),b=arma(P,js),n=sol?nodo():js.length?{}:P.r,ult=js.at(-1),[[x0,x1],[y0,y1]]=zona(P),W=x1-x0+1,A=y1-y0+1,M=8,w=W*10,h=A*10,PX=m=>{const[x,y]=xy(m);return[(x-x0)*10+5+M,(y-y0)*10+5]};let s='';
 const iz=x0?0:5,de=x1<18?w:w-5,ar=y0?0:5,ab=y1<18?h:h-5;let c='';for(let i=0;i<A;i++)c+=`M${M+iz} ${i*10+5}H${M+de}`;for(let i=0;i<W;i++)c+=`M${M+i*10+5} ${ar}V${ab}`;s+=`<path class="ln" d="${c}"/>`;
 c='';if(!x0)c+=`M${M+5} ${ar}V${ab}`;if(x1===18)c+=`M${M+w-5} ${ar}V${ab}`;if(!y0)c+=`M${M+iz} 5H${M+de}`;if(y1===18)c+=`M${M+iz} ${h-5}H${M+de}`;s+=`<path class="bo" d="${c}"/>`;
 for(const x of[3,9,15])for(const y of[3,9,15])if(x>=x0&&x<=x1&&y>=y0&&y<=y1){const[a,e]=PX(letra(x,y));s+=`<circle class="es" cx="${a}" cy="${e}" r=".9"/>`}
 for(let i=0;i<W;i++)s+=`<text class="co" x="${M+i*10+5}" y="${h+4.6}">${LET[x0+i]}</text>`;for(let i=0;i<A;i++)s+=`<text class="co" x="${M/2}" y="${i*10+6.6}">${19-y0-i}</text>`;
 const et=new Map((n.l||[]).map(v=>[v.slice(0,2),v.slice(2)]));
 b.forEach((p,i)=>{if(!p)return;const l=letra(i%19,i/19|0),[a,e]=PX(l),k=p.t?'nn':'nb',t=et.get(l)||p.n||'';s+=`<circle class="${p.t?'ne':'bl'}" cx="${a}" cy="${e}" r="4.75"/>`+(t?`<text class="nu ${k}" x="${a}" y="${e+1.5}">${esc(t)}</text>`:'')+(l===ult?`<circle class="ul" cx="${a}" cy="${e}" r="4.75"/>`:'')});
 const op=new Set();if(sol)for(const k of n.k||[])if(k.m){op.add(k.m);const[a,e]=PX(k.m),t=et.get(k.m);s+=`<circle class="op ${clase(k)}" cx="${a}" cy="${e}" r="4.1"/>`+(t?`<text class="ol" x="${a}" y="${e+1.6}">${esc(t)}</text>`:'')}
 for(const[m,t]of et)if(!op.has(m)&&!b[pos(m)]){const[a,e]=PX(m);s+=`<circle class="fo" cx="${a}" cy="${e}" r="3.8"/><text class="le" x="${a}" y="${e+1.6}">${esc(t)}</text>`}
 for(const m of n.s||[])if(!et.has(m)){const[a,e]=PX(m),q=b[pos(m)];s+=(q?.n?`<circle class="${q.t?'ne':'bl'}" cx="${a}" cy="${e}" r="3.6"/>`:'')+`<path class="mk ${q?q.t?'nn':'nb':''}" d="M${a} ${e-2.8}L${a+2.5} ${e+1.7}H${a-2.5}Z"/>`}
 $('tb').setAttribute('viewBox',`0 0 ${w+M+(x1===18?2:0)} ${h+7}`);$('tb').innerHTML=s;$('tb').setAttribute('aria-label',`Tablero. Piedras negras en ${pares(P.n)}. Piedras blancas en ${pares(P.b)}.${js.length?' Jugadas: '+js.map(coord).join(', ')+'.':''}`);
 botones(sol,js);panel(sol,js,n);archivo();cabecera()}
const pares=s=>s.match(/../g).map(coord).join(', ');
// Las jugadas de Negro son correctas o fallan; las respuestas de Blanco no se califican
const clase=k=>ruta.length%2?'x':k.g?'b':'m';

/* ---- interfaz ---- */
const IC={ini:'M6 5v14M19 5l-9 7 9 7z',atr:'M15 5l-7 7 7 7',sig:'M9 5l7 7-7 7',ver:'M5 12l5 5 9-10'};
const bot=(id,t,ic,dis,pr)=>`<button id="${id}"${dis?' disabled':''}${pr?' class="pr"':''}><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[ic]}"/></svg><span>${t}</span></button>`;
function botones(sol,js){const f=document.activeElement?.id;$('ba').innerHTML=sol?bot('ini','Inicio','ini',!ruta.length)+bot('atr','Atrás','atr',!ruta.length)+bot('sig','Siguiente','sig',!nodo().k?.length,1):bot('ini','Borrar todo','ini',!js.length)+bot('atr','Deshacer','atr',!js.length)+(D<H?bot('ver','Ver solución','ver',0,1):'');if(['ini','atr','sig','ver'].includes(f))($(f)?.disabled?$('ba').querySelector('button:not(:disabled)'):$(f))?.focus()}
function cabecera(){$('ni').innerHTML=NIVELES.map(([t],i)=>`<button data-n="${i}" aria-pressed="${i===nivel}">${t}</button>`).join('');const f=fecha(D);$('fe').textContent=D===H?'Hoy, '+f:D===H-1?'Ayer, '+f:f[0].toUpperCase()+f.slice(1);$('ant').disabled=D<=0;$('pos').disabled=D>=H}
const fuente=p=>{const[f,,n]=p.id.match(/^(.*)-(\d+)$/)?[p.id.replace(/-\d+$/,''),0,+p.id.match(/\d+$/)[0]]:[p.id];return({'ggg-easy':'Go Game Guru, fácil','ggg-intermediate':'Go Game Guru, intermedio','ggg-hard':'Go Game Guru, difícil',xuanxuan:'Xuanxuan Qijing',kanzufu:'Guanzi Pu'})[f]+`, n.º ${n}`};
const clasico=p=>!p.id.startsWith('ggg');
// Compara la respuesta con la solución: b acertó la primera jugada, m no
function juicio(p){const j=suya(p);if(!j.length||resp[p.id].t)return null;let x=p.r,n=0;for(const[i,m]of j.entries()){const k=x.k?.find(z=>z.m===m);if(!k||(i%2===0&&!k.g))break;x=k;n++}return{b:n>0,n,primera:j[0],fin:n>0&&!x.k?.length}}
const buenas=p=>p.r.k.filter(k=>k.g).map(k=>coord(k.m));
const o=v=>v.length>1?v.slice(0,-1).join(', ')+' o '+v.at(-1):v[0];
function panel(sol,js,n){let h='';
 if(!sol){h+=`<h2>Juega Negro</h2><p class="cm">${esc(P.r.c||'Encuentra la mejor jugada.')}</p>`;
  h+=js.length?`<div class="re n" style="margin-top:16px"><b>Tu respuesta</b><br>${js.map(coord).join(', ')}</div>`:`<p class="mut nt">Toca el tablero para jugar. Marca la primera jugada o sigue la secuencia completa, con ambos colores.</p>`;
  if(D===H)h+=`<p class="mut nt">${js.length?'Quedó guardada en este dispositivo. Puedes cambiarla hasta la medianoche. ':''}La solución aparece mañana.</p>`;else h+='<p class="mut nt">Piénsalo antes de ver la solución.</p>'}
 else{const v=juicio(P),B=buenas(P);
  if(!ruta.length){if(v)h+=v.b?`<div class="re"><b>¡Acertaste!</b> ${coord(v.primera)} es ${B.length>1?'una de las primeras jugadas correctas':'la primera jugada correcta'}.${v.fin&&v.n>2?' Seguiste la solución hasta el final.':v.n>2?` Coincidiste en las primeras ${v.n} jugadas.`:''}</div>`:`<div class="re m"><b>No era ${coord(v.primera)}.</b> ${clasico(P)?`La solución del libro empieza en ${o(B)}. Es una sola línea, así que podría haber otras.`:`La solución empieza en ${o(B)}.`}</div>`;
   h+=`<h2>Solución</h2><p class="cm">${P.r.c?esc(P.r.c)+' ':''}Negro juega en ${o(B)}.</p>`}
  else{const t=ruta.length,k=nodo(),neg=t%2;h+=`<p class="mut nt" style="margin:0">Jugada ${t}: ${neg?'Negro':'Blanco'} ${coord(k.m)}</p>`+(k.c?`<p class="cm">${esc(k.c)}</p>`:'');
   if(!k.k?.length){const bien=ruta.every((z,i)=>i%2||z.g);if(!k.c)h+=`<p class="cm">${bien?'Fin de la solución.':'Esto no funciona para Negro.'}</p>`}}
  if(n.k?.length)h+=`<h3>${ruta.length%2?'Respuesta de Blanco':ruta.length?'Sigue Negro':'Primera jugada'}</h3>`+n.k.map((k,i)=>`<button class="it" data-i="${i}"><i class="lt ${ruta.length%2?'w':''}" aria-hidden="true"></i><span>${coord(k.m)}</span>${ruta.length%2?'':`<em class="${k.g?'b':'m'}">${k.g?'Correcta':'Falla'}</em>`}</button>`).join('')}
 h+=`<p class="mut fu">${esc(fuente(P))}</p>`;$('pa').innerHTML=h}
function archivo(){if(!H){$('ar').innerHTML='';return}let h='<h3>Días anteriores</h3>';const d0=H-1,ult=Math.max(0,H-cuantos);for(let d=d0;d>=ult;d--){const p=problema(nivel,d),v=juicio(p);const f=fecha(d,{weekday:'long',day:'numeric',month:'short'});h+=`<button class="it" data-d="${d}"${d===D?' aria-current="date"':''}><span>${f[0].toUpperCase()+f.slice(1)}</span>${v?`<em class="${v.b?'b':'m'}">${v.b?'Acertado':'No acertado'}</em>`:resp[p.id]?.v?'<em>Visto</em>':'<em>Pendiente</em>'}</button>`}
 if(ult)h+='<button class="tx" id="mas">Ver más días</button>';$('ar').innerHTML=h}
const avisa=t=>$('msg').textContent=t;
async function abre(n=nivel,d=D){nivel=n;D=Math.min(d,H);guarda('td-nivel',n);avisa('');try{await carga(n)}catch{$('pa').innerHTML='<p>No se pudieron cargar los problemas. Revisa la conexión y vuelve a abrir la página.</p>';cabecera();return}if(n!==nivel)return;P=problema(nivel,D);ruta=[];pinta()}
function responde(j){const r=resp[P.id]||={};if(j.length)r.j=j;else delete r.j;if(!r.j&&!r.v)delete resp[P.id];else if(D<H&&!r.v)r.t=1;guarda('td-respuestas',resp);pinta()}
// t: jugada provisoria en un día pasado, hasta que pida la solución
function ver(){const r=resp[P.id]||={};delete r.t;r.v=1;guarda('td-respuestas',resp);ruta=[];pinta()}
$('tb').onclick=e=>{if(!P)return;avisa('');const[[x0,x1],[y0,y1]]=zona(P),p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('tb').getScreenCTM().inverse()),X=Math.floor((p.x-8)/10)+x0,Y=Math.floor(p.y/10)+y0;if(p.x<8||p.y<0||X>x1||Y>y1)return;const m=letra(X,Y);
 if(revelada()){const k=nodo().k?.find(z=>z.m===m);if(k){ruta.push(k);pinta()}else if(!arma(P,ruta.map(z=>z.m))[pos(m)])avisa(`${coord(m)} no está en la solución.`);return}
 if(D===H&&indiceHoy()!==H)return cambia();
 const j=suya(P),b=arma(P,j);if(b[pos(m)])return;const t=j.length%2?0:1;if(!pon(b,m,t,1))return avisa(`${t?'Negro':'Blanco'} no puede jugar en ${coord(m)}: quedaría sin libertades.`);
 if(j.length&&sello(b)===sello(arma(P,j.slice(0,-1))))return avisa('Es un ko: hay que jugar antes en otra parte.');responde([...j,m])};
const sigue=()=>{const k=nodo().k;if(k?.length){ruta.push(k.find(z=>z.g)||k[0]);avisa('');pinta()}};
const atras=()=>{avisa('');if(revelada()){ruta.pop();pinta()}else responde(suya(P).slice(0,-1))};
$('ba').onclick=e=>{const b=e.target.closest('button');if(!b)return;avisa('');if(b.id==='sig')sigue();else if(b.id==='atr')atras();else if(b.id==='ver')ver();else if(revelada()){ruta=[];pinta()}else responde([])};
$('ni').onclick=e=>{const b=e.target.closest('button');if(b)abre(+b.dataset.n)};$('ant').onclick=()=>D>0&&abre(nivel,D-1);$('pos').onclick=()=>D<H&&abre(nivel,D+1);
const sube=()=>{if($('tb').getBoundingClientRect().top<0)$('tb').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('pa').onclick=e=>{const b=e.target.closest('[data-i]');if(b){avisa('');ruta.push(nodo().k[+b.dataset.i]);pinta();sube()}};
$('ar').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='mas'){cuantos+=14;archivo()}else abre(nivel,+b.dataset.d).then(sube)};
addEventListener('keydown',e=>{if(!P||e.altKey||e.ctrlKey||e.metaKey||!revelada())return;if(e.key==='ArrowLeft'&&ruta.length)atras();else if(e.key==='ArrowRight')sigue();else return;e.preventDefault()});
// Al pasar la medianoche en Chile aparecen los problemas nuevos sin recargar
function cambia(){const h=indiceHoy();if(h===H)return;const enHoy=D===H;H=h;abre(nivel,enHoy?H:D)}
setInterval(cambia,30000);document.addEventListener('visibilitychange',()=>document.hidden||cambia());
$('vu').hidden=!/github\.io$/.test(location.hostname);
await abre();
if(/github\.io$/.test(location.hostname))navigator.serviceWorker?.register('sw.js').catch(()=>{});

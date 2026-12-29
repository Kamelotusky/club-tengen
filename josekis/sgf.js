// Lee el árbol completo de un SGF. Nodo: {m:'pd'|''(pasa)|null(sin jugada), t:1 negro|0 blanco, p:propiedades, k:hijos, a:padre}
export function leer(s){let i=s.indexOf('('),n=s.length,raiz=null,cur=null,total=0;const pila=[];if(i<0||!/^\(\s*;/.test(s.slice(i,i+50)))throw Error('No es un archivo SGF');
 while(i<n){const c=s[i];if(c==='('){pila.push(cur);i++}else if(c===')'){cur=pila.pop();i++;if(!pila.length)break}
  else if(c===';'){const x={m:null,t:0,p:{},k:[],a:cur};total++;if(cur)cur.k.push(x);else if(!raiz)raiz=x;cur=x;i++}
  else if(c>='A'&&c<='Z'&&cur){let j=i;while(/[A-Za-z]/.test(s[j]))j++;const k=s.slice(i,j).replace(/[a-z]/g,''),v=cur.p[k]??=[];i=j;
   for(;;){while(i<n&&s.charCodeAt(i)<=32)i++;if(s[i]!=='[')break;let j=++i,esc=false;for(;j<n&&s[j]!==']';j++)if(s[j]==='\\'){j++;esc=true}let z=s.slice(i,j);if(esc)z=z.replace(/\\\r?\n/g,'').replace(/\\([\s\S])/g,'$1');v.push(z);i=j+1}
   if(k==='B'||k==='W'){cur.t=k==='B'?1:0;cur.m=/^[a-s]{2}$/.test(v[0])?v[0]:''}}
  else i++}
 if(!raiz)throw Error('El archivo está vacío');if((raiz.p.SZ?.[0]||'19')!=='19')throw Error('Solo se pueden abrir archivos de 19x19');return{raiz,total}}
const V=[[1,0],[-1,0],[0,1],[0,-1]];
function captura(b,x,y,col){const vis=new Set([y*19+x]),q=[[x,y]];while(q.length){const[a,c]=q.pop();for(const[d,e]of V){const u=a+d,w=c+e;if(u<0||w<0||u>18||w>18)continue;const z=w*19+u;if(!b[z])return;if(b[z].t===col&&!vis.has(z)){vis.add(z);q.push([u,w])}}}for(const z of vis)b[z]=null}
export const xy=m=>[m.charCodeAt(0)-97,m.charCodeAt(1)-97];
const puntos=v=>(v||[]).flatMap(p=>{const m=p.match(/^([a-s])([a-s])(?::([a-s])([a-s]))?$/);if(!m)return[];const[a,b]=xy(m[1]+m[2]),[c,d]=m[3]?xy(m[3]+m[4]):[a,b],r=[];for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)r.push(y*19+x);return r});
export function camino(n){const r=[];for(;n;n=n.a)r.unshift(n);return r}
// Tablero de 361 casillas: null o {t:color, n:número de jugada}
export function tablero(n){const b=Array(361).fill(null);let j=0;for(const x of camino(n)){for(const z of puntos(x.p.AE))b[z]=null;for(const z of puntos(x.p.AB))b[z]={t:1,n:0};for(const z of puntos(x.p.AW))b[z]={t:0,n:0};
  if(x.m!==null){j++;if(x.m){const[a,c]=xy(x.m);b[c*19+a]={t:x.t,n:j};for(const[d,e]of V){const u=a+d,w=c+e;if(u>=0&&w>=0&&u<19&&w<19&&b[w*19+u]?.t===1-x.t)captura(b,u,w,1-x.t)}}}}return b}
export const numero=n=>camino(n).filter(x=>x.m!==null).length;

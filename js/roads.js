// Real roads as a network: shortest time between two places, road lines on the map, and the drive.
import * as THREE from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {Line2} from 'three/addons/lines/Line2.js';
import {LineGeometry} from 'three/addons/lines/LineGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {toWorld} from './world.js?v=2fc8dfea53';
const KMH=[45,40,28,22,18,15,10],TYPE=['Highway','Main road','Link road','Link road','Village road','Village road','Track'];
export const signs=[];let near=()=>'';export const setNear=f=>near=f;const unnamed=e=>{if(e.nn)return e.nn;const m=e.p[e.p.length>>1],p=near(m[0],m[1]);return e.nn=TYPE[e.cls]+(p?', '+p:'')};
let E=[],names=[],adj=[],kkhLine,linkLine,routeLine,routeEdge;const mats=[];
const mat=(o)=>{const m=new LineMaterial({worldUnits:false,transparent:true,...o});m.resolution.set(innerWidth,innerHeight);mats.push(m);return m};
export const resize=(w,h)=>mats.forEach(m=>m.resolution.set(w,h));

export function load(data,scene){names=data.names;adj=Array.from({length:data.n},()=>[]);
  E=data.edges.map(([a,b,len,cls,nm,flag,g],i)=>{let y=g[0],x=g[1],h=g[2];const pt=()=>[...toWorld(y/1e6,x/1e6),h/1000],p=[pt()];for(let k=3;k<g.length;k+=3){y+=g[k];x+=g[k+1];h+=g[k+2];p.push(pt())}adj[a].push(i);adj[b].push(i);return{a,b,len,cls,name:names[nm]||'',flag,p}});
  // places for road names: along every named road, about every 200 m
  signs.length=0;for(const e of E){if(!e.name||e.flag===1||e.len<35)continue;const q=e.p,T=[0];for(let k=1;k<q.length;k++)T.push(T[k-1]+Math.hypot(q[k][0]-q[k-1][0],q[k][1]-q[k-1][1]));const L=T[T.length-1],n=Math.max(1,Math.round(L/2)),P=s=>{s=Math.max(0,Math.min(L,s));let k=1;while(k<T.length-1&&T[k]<s)k++;const u=(s-T[k-1])/((T[k]-T[k-1])||1),a=q[k-1],b=q[k];return[a[0]+(b[0]-a[0])*u,a[2]+(b[2]-a[2])*u+.02,a[1]+(b[1]-a[1])*u]};for(let k=0;k<n;k++){const s=(k+.5)/n*L;signs.push({n:e.name,c:e.cls,len:e.len,m:P(s),a:P(s-.25),b:P(s+.25)})}}
  // seen from far, the highway gets its own colour and link roads a quiet asphalt line; close up the built roads speak for themselves
  const make=(list,o)=>{const seg=[];for(const e of list){const q=heights(e.p,.12);for(let k=0;k<q.length-1;k++)seg.push(...q[k],...q[k+1])}const g=new LineSegmentsGeometry();g.setPositions(seg);const m=new LineSegments2(g,mat({...o,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m};
  const open=E.filter(e=>e.flag!==1);kkhLine=make(open.filter(e=>e.cls===0),{color:'#f0a24a',linewidth:2.4});linkLine=make(open.filter(e=>e.cls>0&&e.cls<6),{color:'#4b4843',linewidth:1.3})}
// road points carry the height of the built road, with bridges and ramps
const heights=(p,lift)=>p.map(([x,z,y])=>[x,y+lift,z]);
export const showAll=(on,far)=>{if(!kkhLine)return;const f=(a,b)=>on?Math.max(0,Math.min(1,(far-a)/(b-a))):0,k=f(6,22)*.9,l=f(14,40)*.6*(far>260?.5:1);kkhLine.visible=k>.02;kkhLine.material.opacity=k;linkLine.visible=l>.02;linkLine.material.opacity=l};

export function nearest(x,z){let best={d:1e9};E.forEach((e,i)=>{if(e.flag===1)return;for(let k=0;k<e.p.length-1;k++){const [x0,z0]=e.p[k],[x1,z1]=e.p[k+1],dx=x1-x0,dz=z1-z0,t=Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz||1e-9))),d=Math.hypot(x-x0-dx*t,z-z0-dz*t);if(d<best.d)best={d,i,k,t,p:[x0+dx*t,z0+dz*t,e.p[k][2]+(e.p[k+1][2]-e.p[k][2])*t]}}});return best}
const plen=p=>{let s=0;for(let k=1;k<p.length;k++)s+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);return s};
export function route(A,B){const a=nearest(A[0],A[2]),b=nearest(B[0],B[2]),ea=E[a.i],eb=E[b.i],cost=e=>e.len/KMH[e.cls];
  const headA=[a.p,...ea.p.slice(0,a.k+1).reverse()],tailA=[a.p,...ea.p.slice(a.k+1)],toB0=[...eb.p.slice(0,b.k+1),b.p],toB1=[...eb.p.slice(b.k+1).reverse(),b.p];
  const part=(e,p)=>({e,p,len:e.len*Math.min(1,plen(p)/(plen(e.p)||1))});let direct=null;
  if(a.i===b.i){const f=a.k<b.k||a.k===b.k&&a.t<=b.t,mid=f?ea.p.slice(a.k+1,b.k+1):ea.p.slice(b.k+1,a.k+1).reverse();direct=[part(ea,[a.p,...mid,b.p])]}
  const D=new Float64Array(adj.length).fill(Infinity),from=new Int32Array(adj.length).fill(-1),heap=[];
  const push=(c,n)=>{heap.push([c,n]);let i=heap.length-1;while(i){const q=(i-1)>>1;if(heap[q][0]<=heap[i][0])break;[heap[q],heap[i]]=[heap[i],heap[q]];i=q}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[i],heap[c]]=[heap[c],heap[i]];i=c}}return t};
  const pa=part(ea,headA),pt=part(ea,tailA),q0=part(eb,toB0),q1=part(eb,toB1),K=KMH[ea.cls],Q=KMH[eb.cls];
  D[ea.a]=pa.len/K;push(D[ea.a],ea.a);if(pt.len/K<D[ea.b]){D[ea.b]=pt.len/K;push(D[ea.b],ea.b)}
  while(heap.length){const [c,n]=pop();if(c>D[n])continue;for(const i of adj[n]){const e=E[i],m=e.a===n?e.b:e.a,w=c+cost(e);if(w<D[m]){D[m]=w;from[m]=i;push(w,m)}}}
  const c0=D[eb.a]+q0.len/Q,c1=D[eb.b]+q1.len/Q;let legs;
  if(direct&&direct[0].len/K<=Math.min(c0,c1))legs=direct;else{if(!isFinite(Math.min(c0,c1)))return null;let n=c0<=c1?eb.a:eb.b;legs=[c0<=c1?q0:q1];while(from[n]>=0){const e=E[from[n]],rev=e.a===n;legs.unshift({e,p:rev?[...e.p].reverse():e.p,len:e.len});n=rev?e.b:e.a}legs.unshift(n===ea.a?pa:pt)}
  legs=legs.filter(l=>l.p.length>1&&l.len>.5);let km=0,h=0;const steps=[];for(const l of legs){km+=l.len/1000;h+=l.len/1000/KMH[l.e.cls];const n=l.e.name||TYPE[l.e.cls],s=steps[steps.length-1];if(s&&s.n===n){s.len+=l.len;if(l.len>s.big){s.big=l.len;s.e=l.e}}else steps.push({n,len:l.len,cls:l.e.cls,big:l.len,e:l.e})}
  // short unnamed bits between two pieces of the same road are part of it
  for(let i=1;i<steps.length-1;i++)if(steps[i].len<60&&steps[i-1].n===steps[i+1].n){steps[i-1].len+=steps[i].len+steps[i+1].len;steps.splice(i,2);i--}
  for(const s of steps)if(!s.e.name)s.n=unnamed(s.e);
  return{legs,km,min:h*60,steps,walkA:a.d*100,walkB:b.d*100}}

let track=null;
export function draw(r,scene){clear(scene);const pts=[];track=[];let s=0;for(const l of r.legs){const q=heights(l.p,0);q.forEach((p,k)=>{if(track.length&&k===0)return;const o=track[track.length-1];if(o)s+=Math.hypot(p[0]-o.p[0],p[2]-o.p[2]);track.push({p,s,l})})}
  // even out small height noise so that the car does not hop
  const y=track.map(t=>t.p[1]);for(let r_=0;r_<2;r_++)for(let k=1;k<y.length-1;k++)y[k]=Math.max(y[k],(y[k-1]+y[k]*2+y[k+1])/4);track.forEach((t,k)=>{t.p[1]=y[k];pts.push(t.p[0],y[k]+.10,t.p[2])});if(pts.length<6)return;
  const g=new LineGeometry();g.setPositions(pts);routeEdge=new Line2(g,mat({color:'#14262e',linewidth:9,opacity:1,depthWrite:false}));routeLine=new Line2(g,mat({color:'#f59a3c',linewidth:5.5,opacity:1,depthWrite:false}));for(const[m,o]of[[routeEdge,5],[routeLine,6]]){m.renderOrder=o;m.frustumCulled=false;scene.add(m)}}
export function clear(scene){for(const m of[routeLine,routeEdge])if(m){scene.remove(m);m.geometry.dispose()}routeLine=routeEdge=null;track=null}
export const lineWidth=k=>{if(routeLine){routeLine.material.linewidth=5.5*k;routeEdge.material.linewidth=9*k;routeLine.visible=routeEdge.visible=k>.05}};
export const bounds=()=>{const b=new THREE.Box3();track.forEach(t=>b.expandByPoint(new THREE.Vector3(...t.p)));return b};
export const length=()=>track?track[track.length-1].s:0;
let last=0;
export function at(s){const T=track,n=T.length;s=Math.max(0,Math.min(T[n-1].s,s));if(!(last<n-1&&T[last].s<=s))last=0;while(last<n-2&&T[last+1].s<s)last++;const a=T[last],b=T[last+1],u=(s-a.s)/((b.s-a.s)||1);return{x:a.p[0]+(b.p[0]-a.p[0])*u,y:a.p[1]+(b.p[1]-a.p[1])*u,z:a.p[2]+(b.p[2]-a.p[2])*u,e:b.l.e,road:b.l.e.name||unnamed(b.l.e)}}
// a small red jeep, the usual taxi of the valley
export function jeep(){const g=new THREE.Group(),b=(w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.5}));m.position.set(x,y,z);m.castShadow=true;g.add(m)};
  b(.019,.007,.042,0,.0085,0,'#c8321f');b(.0175,.0075,.022,0,.0155,.004,'#e9eef0');b(.018,.004,.0215,0,.0155,.0042,'#1c2b33');b(.0165,.0012,.021,0,.0198,.004,'#c8321f');for(const x of[-.0095,.0095])for(const z of[-.013,.013]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.0042,.0042,.004,12),new THREE.MeshStandardMaterial({color:'#15191b'}));w.rotation.z=Math.PI/2;w.position.set(x,.0042,z);g.add(w)}
  for(const x of[-.0065,.0065])b(.003,.002,.001,x,.0095,-.0212,'#fff6d8');return g}

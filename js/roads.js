// Real roads as a network: shortest time between two places, road lines on the map, and the drive.
import * as THREE from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {Line2} from 'three/addons/lines/Line2.js';
import {LineGeometry} from 'three/addons/lines/LineGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {toWorld} from './world.js?v=e6c9f46843';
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

export const nameOf=i=>E[i].name||'';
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
// tunnels on the route: a lit tube with road, lines and lamps, from portal to portal
export const tubes=[];
export function buildTubes(scene){dropTubes(scene);let run=null,b4=0;const R=[];for(const t of track){if(t.l.e.flag===1){if(!run)R.push(run=[b4,t.s]);run[1]=t.s}else run=null;b4=t.s}
  for(const [s0,s1] of R){if(s1-s0<.3)continue;const n=Math.max(4,Math.round((s1-s0)/.06)),v=[],c=[],ix=[],A=[[-.052,-.002],[-.052,.026]];for(let k=0;k<=12;k++){const a=Math.PI*(1-k/12);A.push([Math.cos(a)*.052,.03+Math.sin(a)*.046])}A.push([.052,.026],[.052,-.002]);const m=A.length;
    const strip=(u0,u1,y,col,on)=>{for(let i=0;i<n;i++){if(on&&!on(i))continue;const o=v.length/3;for(const j of[i,i+1]){const q=F[j];for(const u of[u0,u1]){v.push(q.x+q.nx*u,q.y+y,q.z+q.nz*u);const g=.55+.45*lamp(j);c.push(col[0]*g,col[1]*g,col[2]*g)}}ix.push(o,o+1,o+2,o+1,o+3,o+2)}},lamp=j=>Math.pow(.5+.5*Math.cos(j*Math.PI*2/6),2),F=[];
    for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,p=at(s),a=at(s-.05),b=at(s+.05),L=Math.hypot(b.x-a.x,b.z-a.z)||1;F.push({x:p.x,y:p.y,z:p.z,nx:-(b.z-a.z)/L,nz:(b.x-a.x)/L})}
    F.forEach((q,i)=>A.forEach(([u,y],k)=>{v.push(q.x+q.nx*u,q.y+y,q.z+q.nz*u);const h=k/(m-1),top=Math.sin(Math.PI*h),g=(.30+.34*top)*(.62+.5*lamp(i)),t=k<2||k>m-3?.8:1;c.push(1.02*g*t,.90*g*t,.70*g*t)}));for(let i=0;i<n;i++)for(let k=0;k<m-1;k++){const a=i*m+k;ix.push(a,a+m,a+1,a+1,a+m,a+m+1)}
    strip(-.052,.052,.0002,[.13,.13,.135]);for(const u of[-.036,.036])strip(u-.0009,u+.0009,.0008,[.72,.48,.10]);strip(-.0009,.0009,.0008,[.72,.72,.70],i=>i%3===0);strip(-.007,.007,.0752,[1.7,1.6,1.35],i=>i%6===0);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false}));o.frustumCulled=false;o.visible=false;scene.add(o);tubes.push({s0,s1,o})}}
export function dropTubes(scene){for(const t of tubes){scene.remove(t.o);t.o.geometry.dispose()}tubes.length=0}
export const length=()=>track?track[track.length-1].s:0;
let last=0;
export function at(s){const T=track,n=T.length;s=Math.max(0,Math.min(T[n-1].s,s));if(!(last<n-1&&T[last].s<=s))last=0;while(last<n-2&&T[last+1].s<s)last++;const a=T[last],b=T[last+1],u=(s-a.s)/((b.s-a.s)||1);return{x:a.p[0]+(b.p[0]-a.p[0])*u,y:a.p[1]+(b.p[1]-a.p[1])*u,z:a.p[2]+(b.p[2]-a.p[2])*u,e:b.l.e,road:b.l.e.name||unnamed(b.l.e)}}
// a red off-roader, the usual car on these roads. One unit is 100 m, the nose looks to -z
export function jeep(){const g=new THREE.Group(),M=(c,r=.45,m=.25,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),red=M('#a3241a',.35,.35),dk=M('#15191b',.8,0),gl=M('#1b2a33',.12,.5),st=M('#b9bec0',.35,.7);
  const add=(geo,mat,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o},box=(w,h,d,m,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const side=(pts,w,mat,bev)=>{const s=new THREE.Shape();pts.forEach((p,k)=>k?s.lineTo(...p):s.moveTo(...p));const e=new THREE.ExtrudeGeometry(s,{depth:w-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,steps:1});e.translate(0,0,-(w-2*bev)/2);e.rotateY(Math.PI/2);return add(e,mat)};
  // side view: first number runs from tail (-) to nose (+)
  const arc=(x,r)=>[1,.8,.5,.0,-.5,-.8,-1].map(k=>[x-k*r,.0046+Math.sqrt(1-k*k)*r]);side([[-.0225,.0052],...arc(-.0135,.0053),...arc(.0140,.0053),[.0225,.0056],[.0227,.0105],[.0215,.0122],[.0080,.0130],[-.0226,.0128]],.0186,red,.0006);
  side([[-.0222,.0128],[.0082,.0128],[.0042,.0186],[-.0212,.0188]],.0168,gl,.0006);side([[-.0216,.0184],[.0040,.0184],[.0034,.0194],[-.0210,.0195]],.0166,red,.0005);
  for(const x of[-.0082,.0082]){for(const z of[.0218,.0118,.0022])box(.0008,.0060,.0012,red,x,.0157,z);box(.0006,.0008,.0220,dk,x*.9,.0202,.0085)}
  box(.0190,.0022,.0016,dk,0,.0066,.0233);box(.0190,.0022,.0016,dk,0,.0068,-.0236);box(.0120,.0030,.0005,dk,0,.0104,-.0233);
  for(const x of[-.0079,.0079]){box(.0016,.0034,.0005,M('#c01812',.3,0,{emissive:'#7a0a06'}),x,.0104,.0233);box(.0026,.0022,.0005,M('#fff3cf',.2,0,{emissive:'#8a7f60'}),x,.0104,-.0233);box(.0022,.0014,.0008,dk,x*1.32,.0143,-.0066)}
  box(.0050,.0014,.0004,M('#e9e6d8',.6,0),.0045,.0092,.0235);const sp=add(new THREE.CylinderGeometry(.0040,.0040,.0022,20),dk,-.0012,.0122,.0244);sp.rotation.x=Math.PI/2;const sc=add(new THREE.CylinderGeometry(.0024,.0024,.0024,16),st,-.0012,.0122,.0245);sc.rotation.x=Math.PI/2;
  for(const x of[-.0083,.0083])for(const z of[.0135,-.0140]){const w=add(new THREE.CylinderGeometry(.0044,.0044,.0028,22),dk,x,.0044,z);w.rotation.z=Math.PI/2;const h=add(new THREE.CylinderGeometry(.0023,.0023,.0030,14),st,x,.0044,z);h.rotation.z=Math.PI/2}
  return g}

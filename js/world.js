// The 3D world: ground, houses, forts, bridges, water and trees, built from the packed data files.
import * as THREE from 'three';
import {VERSION} from './version.js?v=b95a6e9dea';

export let M,S,R;let small,touch,paint;
const P={},land={},pic={},clock={value:0};
export {P,clock};
export const X=j=>M.X0+j*M.dx,Z=i=>M.Z0+i*M.dy;
export const toWorld=(la,lo)=>{const[c,f,a]=M.geo;return[X((lo-c)/a),Z((f-la)/a)]};
const pause=()=>new Promise(r=>setTimeout(r));
export function init(meta,scene,renderer,isSmall,onChange){M=meta;S=scene;R=renderer;small=isSmall;touch=onChange}

// ---------- ground
const tex=async(b,max)=>{let bm=await createImageBitmap(new Blob([b],{type:'image/webp'}),{imageOrientation:'none'});if(bm.width>max||bm.height>max){const k=max/Math.max(bm.width,bm.height),c=new OffscreenCanvas(Math.round(bm.width*k),Math.round(bm.height*k));c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm=c}const t=new THREE.CanvasTexture(bm);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
// close to the ground, fine grain is added so that it does not look like a blurred photo
const grain=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wp;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}').replace('#include <map_fragment>','#include <map_fragment>\nfloat gd=length(vViewPosition);vec2 gp=mod(wp.xz,64.);float gn=(ns(gp*22.)-.5)*.34*exp(-gd*.16)+(ns(gp*90.+wp.y*40.)-.5)*.42*exp(-gd*.7)+(ns(gp*340.)-.5)*.35*exp(-gd*3.);diffuseColor.rgb*=1.+gn;float gq=smoothstep(-.02,.09,diffuseColor.g-diffuseColor.r)*exp(-gd*.55),gs=ns(vec2(gp.x*150.,gp.y*150.))*.55+ns(gp*520.)*.45,gt=ns(gp*9.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(.62,.72,.5),vec3(1.22,1.18,.92),smoothstep(.28,.72,gs)),gq*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.33,.24)*(.7+.6*gs),gq*.45*smoothstep(.62,.80,gt));float gr=(1.-smoothstep(-.02,.09,diffuseColor.g-diffuseColor.r))*exp(-gd*.8);diffuseColor.rgb*=mix(1.,.72+.56*smoothstep(.3,.7,ns(gp*260.)),gr*.6);')};return m};

export async function paintGround(k,blob){const t=await tex(blob,Math.min(R.capabilities.maxTextureSize,small?3072:8192)),m=land[k];m.map=t;m.color.set('#fff');m.needsUpdate=true;touch()}

// Heights come as 16 bit steps, row by row. Finer pieces sit in holes of the coarser ones.
export function buildGround(hb){const HB=new Uint8Array(hb);let off=0;
for(const [n,k] of [...M.keys].entries()){
  const [i0,i1,j0,j1]=M.box[k],s=M.step[k],h=Math.round((i1-i0-1)/s)+1,w=Math.round((j1-j0-1)/s)+1,q=new Float32Array(h*w);for(let i=0,a=0;i<h;i++){let v=0;for(let j=0;j<w;j++,a++){v=(v+HB[off+a]+HB[off+h*w+a]*256)&65535;q[a]=M.lo+v*M.sc}}off+=q.length*2;P[k]={i0,j0,s,h,w,q};
  const ps=new Float32Array(h*w*3),nr=new Float32Array(h*w*3),uv=new Float32Array(h*w*2);
  for(let i=0,a=0;i<h;i++)for(let j=0;j<w;j++,a++){ps[a*3]=X(j0+j*s);ps[a*3+1]=q[a];ps[a*3+2]=Z(i0+i*s);const l=q[a-(j>0)],r=q[a+(j<w-1)],u=q[a-(i>0?w:0)],d=q[a+(i<h-1?w:0)],gx=(l-r)/(((j>0)+(j<w-1))*s*M.dx),gz=(u-d)/(((i>0)+(i<h-1))*s*M.dy),L=1/Math.hypot(gx,1,gz);nr[a*3]=gx*L;nr[a*3+1]=L;nr[a*3+2]=gz*L;uv[a*2]=(j*s+.5)/(j1-j0);uv[a*2+1]=(i*s+.5)/(i1-i0)}
  const hole=Object.keys(M.par).filter(o=>M.par[o]===k),ix=[];
  for(let i=0;i<h-1;i++)for(let j=0;j<w-1;j++){const I=i0+i*s,J=j0+j*s;let cut=false;for(const o of hole){const b=M.box[o];if(I>=b[0]-1e-6&&I+s<=b[1]-1+1e-6&&J>=b[2]-1e-6&&J+s<=b[3]-1+1e-6)cut=true}if(cut)continue;const a=i*w+j,b=a+1,c=a+w,d=c+1;(i+j)%2?ix.push(a,c,b,b,c,d):ix.push(a,c,d,a,d,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('normal',new THREE.BufferAttribute(nr,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,grain(new THREE.MeshStandardMaterial({color:'#8d8069',roughness:.95})));m.receiveShadow=true;m.castShadow=true;S.add(m);land[k]=m.material}

{ // sides of the block
  const p=P.D,v=[],n=[],ix=[],bs=M.lo-5;const edge=(pt,cnt,nn)=>{const o=v.length/3;for(let k=0;k<cnt;k++){const [x,y,z]=pt(k);v.push(x,y,z,x,bs,z);n.push(...nn,...nn);if(k)ix.push(o+2*k-2,o+2*k-1,o+2*k,o+2*k,o+2*k-1,o+2*k+1)}};
  const A=(i,j)=>[X(j*p.s),p.q[i*p.w+j],Z(i*p.s)];edge(k=>A(0,k),p.w,[0,0,-1]);edge(k=>A(p.h-1,k),p.w,[0,0,1]);edge(k=>A(k,0),p.h,[-1,0,0]);edge(k=>A(k,p.w-1),p.h,[1,0,0]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);S.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#4a4037',side:THREE.DoubleSide})))}
}
export const ground=(x,z)=>{const j=(x-M.X0)/M.dx,i=(z-M.Z0)/M.dy;for(const k of 'ABNKLPHCGVWMYD'){const p=P[k],u=(i-p.i0)/p.s,v=(j-p.j0)/p.s;if(u<0||v<0||u>=p.h-1||v>=p.w-1)continue;const a=Math.floor(u),b=Math.floor(v),fu=u-a,fv=v-b,o=a*p.w+b,q=p.q,A=q[o],B=q[o+1],C=q[o+p.w],D=q[o+p.w+1];return (a+b)%2?(fu+fv<=1?A+fv*(B-A)+fu*(C-A):D+(1-fv)*(C-D)+(1-fu)*(B-D)):(fu>=fv?A+fu*(C-A)+fv*(D-C):A+fv*(B-A)+fu*(D-B))}return 15};

// colours and switches for the page that shows how sure every building is
export const check={};
export async function buildHouses(ho){
// ---------- houses, from the outline of every building
paint=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});
{ const ft=new THREE.TextureLoader().load('data/m_facade.jpg?v='+VERSION,touch);ft.flipY=false;ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.colorSpace=THREE.SRGBColorSpace;ft.anisotropy=8;const uv=[],n=M.nh,y=new Float32Array(ho,0,n*2),r=new Float32Array(ho,n*8,M.nr*2),c=new Uint8Array(ho,n*8+M.nr*8,n),cw=new Uint8Array(ho,n*9+M.nr*8,n*2),st=new Uint8Array(ho,n*11+M.nr*8,n),SC=[0,'#2a9d8f','#e9c02e','#ea5a2f','#4a86d8'].map(x=>new THREE.Color(x||'#fff').toArray()),D=[],v=[],N=[],C=[],ix=[];let q=0;
  let own=0;for(let b=0;b<n;b++){if(st[b]===3&&!own)own=ix.length;const v0=v.length;let g=[];for(let k=0;k<c[b];k++,q++)g.push(new THREE.Vector2(r[q*2],r[q*2+1]));if(THREE.ShapeUtils.area(g)<0)g.reverse();const y0=y[b*2],y1=y[b*2+1],w=M.pal[cw[b*2]],f=M.pal[cw[b*2+1]];
    g.forEach((a,k)=>{const d=g[(k+1)%g.length],o=v.length/3,L=Math.hypot(d.x-a.x,d.y-a.y)||1,nx=(d.y-a.y)/L,nz=-(d.x-a.x)/L;v.push(a.x,y0,a.y,a.x,y1,a.y,d.x,y1,d.y,d.x,y0,d.y);const nb=Math.round(L/.036),fv=(y1-y0)/.034;if(nb>0)uv.push(0,fv,0,0,nb,0,nb,fv);else for(let t=0;t<4;t++)uv.push(.02,.02);for(let t=0;t<4;t++){N.push(nx,0,nz);C.push(...w)}ix.push(o,o+1,o+2,o,o+2,o+3)});
    const o=v.length/3;for(const a of g){v.push(a.x,y1,a.y);N.push(0,1,0);C.push(...f);uv.push(.02,.02)}for(const t of THREE.ShapeUtils.triangulateShape(g,[]))ix.push(o+t[0],o+t[2],o+t[1]);for(let k=v0;k<v.length;k+=3)D.push(...SC[st[b]])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:ft,vertexColors:true,roughness:.9}));m.castShadow=m.receiveShadow=true;S.add(m);const ca=g.getAttribute('color'),cd=new THREE.Float32BufferAttribute(D,3);check.colour=on=>g.setAttribute('color',on?cd:ca);check.houses=on=>g.setDrawRange(0,on?Infinity:own)}

touch()}

export async function buildObjects(ob){let cnt=0;
// ---------- forts, bazaars, bridges, highway line
for(const m of M.mats){const t=new THREE.TextureLoader().load('data/m_'+m+'.jpg?v='+VERSION,touch);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;pic[m]=new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:m==='steel'||m==='glass'?.45:.92,metalness:m==='steel'?.6:0})}
// moving water: small waves run down the valley, white water where the river is steep
const wet=(m,flow,deep,light)=>{const w=new THREE.MeshStandardMaterial({color:deep,roughness:.16,metalness:.05,transparent:true,opacity:flow?.93:.96,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});w.onBeforeCompile=s=>{s.uniforms.tm=clock;s.uniforms.lc={value:new THREE.Color(light)};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 flowuv;varying vec2 fu;varying vec3 wp;varying float fo;').replace('#include <begin_vertex>','#include <begin_vertex>\nfu=flowuv;wp=position;fo=color.r;').replace('#include <color_vertex>','vColor=vec3(1.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 fu;varying vec3 wp;varying float fo;uniform float tm;uniform vec3 lc;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float wv(vec2 p){'+(flow?'float t=tm*(.55+1.3*fo);return ns(vec2(p.x*7.,p.y*9.-t*1.5))*.5+ns(vec2(p.x*16.+2.,p.y*20.-t*3.4))*.3+ns(vec2(p.x*38.,p.y*44.-t*7.))*.2;':'float t=tm*.5;return ns(p*5.+t*.35)*.5+ns(p*13.-vec2(t*.6,t*.2))*.3+ns(p*31.+t)*.2;')+'}').replace('#include <color_fragment>','#include <color_fragment>\nfloat vd=length(vViewPosition);float hh=wv(fu);'+(flow?'float ed=smoothstep(.0,.10,fu.x)*smoothstep(.0,.10,1.-fu.x);float fm=smoothstep(.62-.30*fo,.80-.22*fo,hh)*(.18+.95*fo)+(1.-ed)*.30*smoothstep(.4,.7,hh);diffuseColor.rgb=mix(diffuseColor.rgb,lc,smoothstep(.35,.75,hh)*.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.92,.92),clamp(fm*mix(.45,1.,exp(-vd*.10)),0.,.92));diffuseColor.a*=mix(.55,1.,ed);':'diffuseColor.rgb=mix(diffuseColor.rgb,lc,mix(.18,smoothstep(.3,.8,hh)*.35,exp(-vd*.5)));')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat ee=.012;float fade=exp(-vd*'+(flow?'.12':'.3')+');vec2 gr=vec2(wv(fu+vec2(ee,0.))-hh,wv(fu+vec2(0.,ee))-hh)/ee;normal=normalize(normal+(viewMatrix*vec4(-gr.x,0.,-gr.y,0.)).xyz*'+(flow?'.055':'.03')+'*('+(flow?'.2':'.04')+'+fade));')};return w};
pic.water=wet('water',true,'#56817d','#a3bdb7');pic.lake=wet('lake',false,'#1288a3','#45bccb');
for(const o of M.obj){if(++cnt%14===0)await pause();let at=o.o;const cut=(n)=>{const b=ob.slice(at,at+n);at+=n;return b},n=o.v,pa=o.w?new Float32Array(cut(n*12)):new Uint16Array(cut(n*6)),uv=o.t?new Float32Array(cut(n*8)):null,na=new Int8Array(cut(n*3)),ca=new Uint8Array(cut(o.t?n:n*3)),ix=new Int32Array(cut(o.f*4)),f=new Float32Array(n*3),nn=new Float32Array(n*3),c=new Float32Array(n*3);
  for(let k=0;k<n*3;k++){f[k]=o.w?pa[k]:o.lo[k%3]+pa[k]*o.sc;nn[k]=na[k]/127;const v=ca[o.t?(k/3|0):k]/255;c[k]=o.t?Math.pow(v,1.5):v}for(let k=1;k<ix.length;k++)ix[k]+=ix[k-1];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));if(uv){g.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(o.m==='water'||o.m==='lake')g.setAttribute('flowuv',new THREE.BufferAttribute(uv,2))}g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix.buffer),1));
  const line=o.n.startsWith('Karakoram'),m=new THREE.Mesh(g,line?new THREE.MeshBasicMaterial({color:'#ff6a2b',side:THREE.DoubleSide}):o.m?pic[o.m]:paint);if(line)continue;else{m.receiveShadow=true;m.castShadow=o.m!=='water'&&o.m!=='lake'}S.add(m);if(o.n==='Bazaar shops'){const q=new THREE.MeshStandardMaterial({color:'#ea5a2f',roughness:.9});check.shops=on=>m.visible=on;check.shopColour=on=>m.material=on?q:paint}}

touch()}

export function buildTrees(tb){
// ---------- trees: a leafy core and crossed leaf cards, so that they stand well from the road and from above
{ const T=new Float32Array(tb),n=T.length/6;let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const leaf=pop=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#6a6a6a';x.fillRect(0,0,64,256);const blob=(a,b,s,l)=>{x.fillStyle=`rgb(${l},${l},${l})`;x.beginPath();x.ellipse(a,b,s,s*(pop?1.9:.8),rnd()*3,0,7);x.fill()};
    for(let k=0;k<9000;k++)blob(rnd()*64,rnd()*256,.6+rnd()*.8,105+rnd()*145);x.clearRect(64,0,192,256);x.fillStyle='#5a4a3a';x.fillRect(157,pop?205:150,6,60);
    for(let k=0;k<(pop?9500:9000);k++){const t=rnd();let a,b;if(pop){const y=t*.93,wd=Math.pow(Math.sin(Math.PI*Math.min(1,y*.86+.12)),.6)*(.42+.5*(1-y))*34;b=236-y*232;a=160+(rnd()+rnd()-1)*wd}else{const an=rnd()*6.283,q=Math.sqrt(rnd())*(.84+.16*Math.sin(an*5+1));a=160+Math.cos(an)*q*88;b=96+Math.sin(an)*q*84}const lit=(1-b/256)*70+(a>160?16:0);blob(a,b,pop?.5+rnd()*.75:.9+rnd()*1.2,Math.min(250,55+rnd()*115+lit))}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  const make=(ls,wd,cards)=>{const v=[],N=[],u=[],ix=[],k=6;ls.forEach(([y,r],q)=>{for(let a=0;a<=k;a++){const t=a/k*6.283;v.push(Math.cos(t)*r,y,Math.sin(t)*r);N.push(Math.cos(t)*.8,.6,Math.sin(t)*.8);u.push(.01+.22*a/k,y)}});for(let q=0;q<ls.length-1;q++)for(let a=0;a<k;a++){const A=q*(k+1)+a,B=A+k+1;ix.push(A,B,A+1,A+1,B,B+1)}
    for(let c=0;c<cards;c++){const t=c/cards*Math.PI+.3,X=Math.cos(t)*wd,Zz=Math.sin(t)*wd,o=v.length/3;v.push(-X,0,-Zz,X,0,Zz,X,1.03,Zz,-X,1.03,-Zz);for(const s of[-1,1,1,-1])N.push(s*Math.cos(t)*.45,.85,s*Math.sin(t)*.45);u.push(.26,.01,.99,.01,.99,.99,.26,.99);ix.push(o,o+1,o+2,o,o+2,o+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g};
  const kind=[[make([[.34,.12],[.46,.33],[.66,.36],[.85,.22],[.95,0]],.56,small?2:3),leaf(false),'#5f7f3c','#9db45c',0],[make([[.10,.012],[.3,.040],[.6,.036],[.86,.016],[.96,0]],.165,small?2:3),leaf(true),'#6d9440','#a3bf5e',1]],m4=new THREE.Matrix4(),qq=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),a=new THREE.Color(),b=new THREE.Color();
  for(const [g,tx,c0,c1,pop] of kind){const id=[];for(let k=0;k<n;k++)if((T[k*6+4]>.5?1:0)===pop)id.push(k);
    const im=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({map:tx,alphaTest:.45,side:THREE.DoubleSide,roughness:1}),id.length);
    im.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal=normalize(vNormal);\n#endif')};
    a.set(c0);b.set(c1);id.forEach((k,t)=>{const h=T[k*6+3],s=T[k*6+5],w=pop?h*(.9+.35*s):h*(.9+.35*s);m4.compose(new THREE.Vector3(T[k*6],T[k*6+1]-.006,T[k*6+2]),qq.setFromAxisAngle(up,s*40),new THREE.Vector3(w,h,w));im.setMatrixAt(t,m4);im.setColorAt(t,a.clone().lerp(b,(s*7.3)%1))});im.castShadow=!small;im.receiveShadow=false;im.frustumCulled=false;S.add(im)}}

touch()}

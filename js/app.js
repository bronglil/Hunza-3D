import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {expect,get,json,unpack} from './data.js?v=34d40de027';
import * as W from './world.js?v=34d40de027';
import * as Roads from './roads.js?v=34d40de027';
import {KIND,MENU,group,icon} from './kinds.js?v=34d40de027';
import {look,near,setForts,WHOLE,HOME} from './look.js?v=34d40de027';
import {STORY,START} from './stories.js?v=34d40de027';
import {SKY} from './skyline.js?v=34d40de027';
const $=i=>document.getElementById(i),phone=()=>innerWidth<=760,small=matchMedia('(max-width:760px),(pointer:coarse)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('l0').setAttribute('d',SKY);$('l1').setAttribute('d',SKY);
const put=(id,k,s)=>$(id).innerHTML=icon(k,s);put('findicon','search');put('go','route',24);put('back','back');put('zin','plus');put('zout','minus');put('tn','tag');put('tc','check',24);put('tr','road');put('hplay','pause',24);
const main=async()=>{
// ---------- first view: heights and the four large ground pictures
const dirS=small?'data/s_':'data/',G=k=>get(dirS+k+'.webp');
expect(small?4.9e6:11.3e6,(f,b)=>{$('lr').setAttribute('width',f*1000);$('lt').textContent=`Loading the mountains, ${(b/1e6).toFixed(0)} MB`});
const[mb,pb,h0,...pic]=await Promise.all([get('data/meta.json'),get('data/places.json'),get('data/height.json'),...[...'DCGH'].map(G)]);
expect(1,()=>{});const M=json(mb),PL=json(pb);setForts(M.forts);for(const p of PL){if(p.u)p.u=p.u.split(' - ')[0];if(/^(Chumarkhan|Dagaan Das)$/.test(p.v||''))delete p.v}
const R=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=!small;R.shadowMap.type=THREE.PCFSoftShadowMap;
let dirty=true;const touch=()=>{dirty=true};
const S=new THREE.Scene();S.fog=new THREE.FogExp2('#c3d6ea',.0006);const dir=new THREE.Vector3(-.62,.56,.55).normalize();
const sky=new THREE.Mesh(new THREE.SphereGeometry(5000,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{sd:{value:dir}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 sd;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}void main(){float h=max(v.y,0.);vec3 c=mix(vec3(.80,.88,.95),vec3(.16,.36,.70),pow(h,.5));if(v.y>.015){vec2 q=v.xz/(v.y+.12)*1.5;float n=fb(q+7.),k=smoothstep(.50,.78,n)*smoothstep(.015,.16,v.y);c=mix(c,mix(vec3(.80,.84,.90),vec3(1.05,1.03,1.),smoothstep(.45,.85,fb(q+7.+sd.xz*.12)+.28)),k*.85);}float d=max(dot(normalize(v),sd),0.);c+=vec3(1.,.85,.6)*(pow(d,8.)*.12+pow(d,600.)*2.);gl_FragColor=vec4(c,1.);}'}));sky.renderOrder=-1;S.add(sky);
const sun=new THREE.DirectionalLight('#fff0d8',3.5);sun.castShadow=!small;sun.shadow.mapSize.set(4096,4096);S.add(sun,sun.target,new THREE.HemisphereLight('#c4d8f0','#7a6a55',1.35));
W.init(M,S,R,small,touch);W.buildGround(await unpack(h0));const ground=W.ground;
for(const[i,k]of[...'DCGH'].entries())await W.paintGround(k,pic[i]);

// ---------- camera
const cam=new THREE.PerspectiveCamera(48,1,.01,9000),oc=new OrbitControls(cam,$('view'));Object.assign(oc,{enableDamping:!still,dampingFactor:.09,zoomToCursor:true,minDistance:.25,maxDistance:2200,maxPolarAngle:1.62,zoomSpeed:1.3,screenSpacePanning:false,mouseButtons:{LEFT:THREE.MOUSE.PAN,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.ROTATE},touches:{ONE:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_ROTATE}});oc.listenToKeyEvents($('view'));oc.keyPanSpeed=30;
let w,h,driving=null;const nc=$('names'),cx=nc.getContext('2d'),dpr=Math.min(devicePixelRatio,2);
const size=()=>{w=innerWidth;h=innerHeight;R.setSize(w,h,false);nc.width=w*dpr;nc.height=h*dpr;cam.aspect=w/h;if(driving)cam.setViewOffset(w,h,0,h*(phone()?.2:.17),w,h);else if(!phone())cam.setViewOffset(w,h,-Math.round(($('sheet').offsetWidth+16)/2),0,w,h);else $('sheet').dataset.s==='low'?cam.clearViewOffset():cam.setViewOffset(w,h,0,h*.2,w,h);cam.updateProjectionMatrix();Roads.resize(w,h);dirty=true};addEventListener('resize',size);
let fly=null;const to=(a,ms=2600)=>{const p=new THREE.Vector3(...a[0]),t=new THREE.Vector3(...a[1]);spin=false;if(still){cam.position.copy(p);oc.target.copy(t);touch();return}const d=cam.position.distanceTo(p);fly={a:cam.position.clone(),b:p,c:oc.target.clone(),d:t,t0:performance.now(),ms:Math.min(ms,900+d*22),up:Math.min(160,d*.16)}};
let spin=false;const stop=()=>{fly=null;spin=false};$('view').addEventListener('pointerdown',stop);$('view').addEventListener('wheel',stop,{passive:true});
const zoom=k=>{const v=cam.position.clone().sub(oc.target).multiplyScalar(k);v.setLength(Math.max(.3,Math.min(2000,v.length())));to([oc.target.clone().add(v).toArray(),oc.target.toArray()],350)};$('zin').onclick=()=>zoom(.55);$('zout').onclick=()=>zoom(1.8);
const turn=(az,pol)=>{const v=cam.position.clone().sub(oc.target),s=new THREE.Spherical().setFromVector3(v);s.theta=az??s.theta;s.phi=pol??s.phi;const p=oc.target.clone().add(v.setFromSpherical(s));p.y=Math.max(p.y,ground(p.x,p.z)+.1);to([p.toArray(),oc.target.toArray()],700)};
$('north').onclick=()=>turn(0);$('tilt').onclick=()=>{const top=oc.getPolarAngle()>.3;turn(top?0:null,top?.02:1.05)};
const toast=t=>{$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('on'),2600)};

// ---------- panel
const slug=n=>n.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),byName=n=>PL.find(p=>p.n===n),bySlug=Object.fromEntries(PL.map(p=>[slug(p.n),p]));
const el=(t,a={},...c)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(a))k==='html'?e.innerHTML=v:k.startsWith('on')?e[k]=v:k in e&&k!=='style'?e[k]=v:e.setAttribute(k,v);e.append(...c.filter(x=>x!=null&&x!==false));return e};
const dot=k=>el('span',{className:'dot',style:`--c:${KIND[k].c}`,html:icon(k,19)}),dist=m=>m<950?`${Math.round(m/10)*10} m`:`${(m/1000).toFixed(m<9950?1:0)} km`;
const area=p=>p.v&&!p.n.includes(p.v)?p.v:p.g==='Nagar'?'Nagar':'Hunza',body=$('body');
let sel=null,cat='',view='home',past=[],roadsReady=false;const show=(...c)=>{body.replaceChildren(...c.flat().filter(Boolean));body.scrollTop=0};
const snap=s=>{if(phone()){$('sheet').dataset.s=s;size()}};
const row=(p,right)=>el('li',{},el('button',{className:p===sel?'on':'',onclick:()=>open(p)},dot(p.k),el('span',{},el('b',{textContent:p.n}),el('span',{textContent:`${one(p)}, ${area(p)}`})),el('small',{textContent:right??''})));
const count={};for(const p of PL)count[group(p.k)]=(count[group(p.k)]||0)+1;
function home(){view='home';cat='';sel=null;past=[];document.title='Hunza Valley in 3D';$('back').hidden=true;$('q').value='';hash('');Roads.clear(S);
  show(el('h1',{textContent:'Hunza Valley'}),el('p',{className:'sub',textContent:`${PL.length} places, from Chalt to Khunjerab Pass`}),
    el('div',{className:'cats'},...MENU.slice(0,10).map(k=>catBtn(k))),
    el('button',{className:'main wide',onclick:startTour,html:icon('play',20)+'Fly through the valley'}),el('h3',{textContent:'Start here'}),el('div',{className:'pics'},...START.map(n=>{const p=byName(n);return el('button',{onclick:()=>open(p)},el('img',{src:`img/${slug(n)}.webp`,alt:'',loading:'lazy',width:320,height:200}),n)})),
    el('h3',{textContent:'More on the map'}),el('div',{className:'cats'},...MENU.slice(10).map(k=>catBtn(k)),el('button',{onclick:()=>to(WHOLE())},el('span',{className:'dot',style:'--c:#52656e',html:icon('view',19)}),'See all of Hunza')),el('p',{className:'note'},'Prefer to read? ',el('a',{href:'/guide/',textContent:'Hunza Valley guide'}),' and ',el('a',{href:'/map/',textContent:'maps to save'}),'.'))}
const catBtn=k=>el('button',{onclick:()=>list(k)},dot(k),KIND[k].n,el('small',{textContent:count[k]}));
const back=()=>{const f=past.pop();f?f():home()};$('back').onclick=back;const later=f=>{past.push(f);$('back').hidden=false};
function list(k,again){if(!again)later(home);view='list';cat=k;sel=null;touch();const A=PL.filter(p=>group(p.k)===k),big=k==='peak'||k==='pass';A.sort((a,b)=>big?b.e-a.e:(a.k==='town'||a.k==='fort'?0:1)-(b.k==='town'||b.k==='fort'?0:1)||a.n.localeCompare(b.n));
  show(el('h2',{textContent:KIND[k].n}),el('p',{className:'sub',textContent:`${A.length} on the map`}),el('ul',{className:'rows'},...A.map(p=>row(p,p.e.toLocaleString('en')+' m'))));snap('mid')}
const WORD={stay:'hotel hotels guest house hostel stay room',eat:'restaurant food cafe eat dinner',jamat:'jamatkhana jamat khana mosque',school:'school college academy',health:'hospital doctor health clinic medical',service:'fuel petrol pump diesel bank atm police',ground:'shabaran polo ground cricket stadium',heritage:'fort heritage history',village:'village town',peak:'mountain peak',lake:'lake',glacier:'glacier',bridge:'bridge tunnel',view:'viewpoint'};
const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u0600-\u06ff ]/g,' ').trim();for(const p of PL)p.q=flat(p.n)+' '+flat(p.v||'')+' '+(p.u||'');
const search=(q,max=40)=>{const t=flat(q).split(/\s+/).filter(Boolean);if(!t.length)return[];const s=[];for(const p of PL){const wd=WORD[group(p.k)]||'';if(!t.every(x=>p.q.includes(x)||x.length>3&&wd.includes(x)))continue;const n=flat(p.n);s.push([(n===t.join(' ')?-20:n.startsWith(t[0])?-6:n.includes(t[0])?-3:0)+KIND[p.k].r,p])}return s.sort((a,b)=>a[0]-b[0]||a[1].n.length-b[1].n.length).slice(0,max).map(x=>x[1])};
function find(){const q=$('q').value;if(!q.trim()){if(view==='find')home();return}if(view!=='find'){later(home)}view='find';cat='';const A=search(q);show(A.length?el('ul',{className:'rows'},...A.map(p=>row(p))):el('p',{className:'empty',textContent:`No place called “${q.trim()}” yet. Try a village name, or a word like hotel, school or fort.`}));snap('high')}
$('q').oninput=find;$('q').onfocus=()=>{if(phone())snap('high')};$('q').onkeydown=e=>{if(e.key==='Enter'){const p=search($('q').value,1)[0];if(p){$('q').blur();open(p)}}};
addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT/.test(document.activeElement.tagName)){e.preventDefault();$('q').focus()}if(e.key==='Escape'){if(tour)endTour();else if(driving)endDrive();else if(view!=='home')back()}});
const hash=s=>history.replaceState(null,'',s?'#'+s:location.pathname+location.search);
const PIC=new Set(START);
function leave(){if(!document.body.classList.contains('intro'))return;document.body.classList.remove('intro');$('intro').hidden=true;stop();size();touch()}
function open(p,o={}){if(!o.again){const v=view,k=cat,q=$('q').value,s=sel;later(v==='list'?()=>list(k,1):v==='find'?()=>{$('q').value=q;view='';find();past.pop();view='find'}:v==='place'&&s?()=>open(s,{again:1}):home)}
  view='place';sel=p;hash(slug(p.n));document.title=p.n+', Hunza Valley in 3D';leave();if(!o.stay)to(look(p));Roads.clear(S);touch();
  const nr=roadsReady&&Roads.nearest(p.p[0],p.p[2]),close=PL.filter(q=>q!==p&&['stay','eat','jamat','health','service','heritage','fort','view','lake','bridge','ground','bazaar'].includes(q.k)).map(q=>[Math.hypot(q.p[0]-p.p[0],q.p[2]-p.p[2])*100,q]).filter(a=>a[0]<4000).sort((a,b)=>a[0]-b[0]),kinds={},nb=[];for(const a of close){const g=group(a[1].k);kinds[g]=(kinds[g]||0)+1;if(kinds[g]<=(g==='stay'||g==='eat'?2:1))nb.push(a);if(nb.length>6)break}
  show(PIC.has(p.n)&&el('img',{src:`img/${slug(p.n)}.webp`,alt:'',className:'hero',style:'width:calc(100% + 36px);margin:0 -18px 14px;display:block;aspect-ratio:16/8;object-fit:cover'}),
    p.u&&el('p',{className:'ur',lang:'ur',textContent:p.u}),el('h2',{textContent:p.n}),el('p',{className:'tag sub'},dot(p.k),`${one(p)}, ${area(p)}`),
    el('p',{className:'story',textContent:STORY[p.n]||about(p,nr)}),
    el('div',{className:'acts'},el('button',{className:'main',onclick:()=>plan(null,p),html:icon('route',20)+'Directions'}),el('button',{className:'quiet',onclick:()=>{spin=!spin;touch()},title:'Look around',html:icon('spin',20)+'Look around'}),el('button',{className:'quiet',title:'Copy link',ariaLabel:'Copy link',onclick:async()=>{try{await navigator.clipboard.writeText(location.href);toast('Link copied')}catch{toast('Copy the address from your browser')}},html:icon('link',20)})),
    el('dl',{className:'facts'},el('dt',{textContent:'Height'}),el('dd',{textContent:p.e.toLocaleString('en')+' m'}),el('dt',{textContent:'Position'}),el('dd',{textContent:`${p.la.toFixed(4)}, ${p.lo.toFixed(4)}`}),nr&&el('dt',{textContent:'Nearest road'}),nr&&el('dd',{textContent:nr.d<.35?'At the road':dist(nr.d*100)+' away'}),p.c&&el('dt',{textContent:'Source'}),p.c&&el('dd',{textContent:SURE[p.c]})),
    p.x&&el('p',{className:'note',textContent:'The exact position is not on any map we can use. It is placed from descriptions, so it can be a few hundred metres off.'}),
    ...[['stay','Where to sleep'],['eat','Where to eat'],['see','What to see'],['help','Health, fuel and money']].flatMap(([k,t])=>{const L=close.filter(a=>PART[k].includes(a[1].k)).slice(0,3);return L.length?[el('h3',{textContent:t}),el('ul',{className:'rows'},...L.map(a=>row(a[1],dist(a[0]))))]:[]}));snap('mid')}
const one=p=>p.n.startsWith('Swimming')?'Swimming pool':/pump|petrol|filling|fuel|PSO|Parco|State Oil/i.test(p.n)&&p.k==='service'?'Petrol pump':/bank|atm/i.test(p.n)&&p.k==='service'?'Bank or cash machine':KIND[p.k].one;
const PART={stay:['stay'],eat:['eat'],see:['fort','heritage','view','lake','bridge','jamat','ground','bazaar'],help:['health','service']};
// a few plain facts for places without their own text
function about(p,nr){const at=p.v&&!p.n.includes(p.v)?` in ${p.v}`:'',on=nr&&nr.d<.35&&Roads.nameOf(nr.i),far=nr&&nr.d>=.35?` The nearest road is ${dist(nr.d*100)} away.`:'',a=/^[aeiou]/i.test(one(p))?'An':'A';
  if(p.k==='peak')return `A peak of ${p.e.toLocaleString('en')} m${p.g==='Nagar'?' on the Nagar side':''}.`;if(p.k==='glacier')return `A glacier at about ${p.e.toLocaleString('en')} m.${far}`;
  if(p.k==='jamat'&&!/mosque/i.test(p.n))return `Prayer and meeting house of the Ismaili community${at}, with its own lawn.${on?` It stands on ${on}.`:far}`;
  return `${a} ${one(p).toLowerCase()}${at}, ${p.e.toLocaleString('en')} m above the sea.${on?` It stands on ${on}.`:far}`}

// ---------- directions
let A=null,B=null,trip=null;
function plan(a,b){if(!roadsReady)return toast('The roads are still loading. Try again in a moment.');if(view!=='plan'){const s=sel;later(s?()=>open(s,{again:1}):home)}view='plan';sel=null;cat='';if(a)A=a;if(b)B=b;if(A===B)A=null;
  const res=el('div'),fld=(cls,label,p,set)=>{const i=el('input',{type:'text',ariaLabel:label,placeholder:label,value:p?p.n:'',autocomplete:'off'});i.onfocus=()=>{i.select();if(phone())snap('high')};i.oninput=()=>{const L=search(i.value,8);res.replaceChildren(el('ul',{className:'rows'},...L.map(q=>{const r=row(q);r.firstChild.onclick=()=>{set(q);draw()};return r})))};i.onkeydown=e=>{if(e.key==='Enter'){const q=search(i.value,1)[0];if(q){set(q);i.blur();draw()}}};return el('div',{className:'f '+cls},i)};
  const draw=()=>{show(el('h2',{textContent:'Directions'}),el('div',{id:'ends'},fld('a','Start from',A,q=>A=q),fld('b','Go to',B,q=>B=q),el('button',{id:'swap',ariaLabel:'Swap start and end',title:'Swap',html:icon('swap',22),onclick:()=>{[A,B]=[B,A];draw()}})),res);res.replaceChildren();if(A&&B)calc();else res.append(el('p',{className:'empty',textContent:'Choose two places. The route follows the mapped roads.'}),el('h3',{textContent:'Popular drives'}),el('ul',{className:'rows'},...[['Aliabad','Karimabad'],['Karimabad','Attabad Lake'],['Aliabad','Passu'],['Sost','Khunjerab Pass']].map(([x,y])=>el('li',{},el('button',{onclick:()=>{A=byName(x);B=byName(y);draw()}},el('span',{className:'dot',style:'--c:#f59a3c;color:#14262e',html:icon('route',19)}),el('b',{textContent:`${x} to ${y}`}))))));if(!A)body.querySelector('.a input').focus({preventScroll:true})};
  const calc=()=>{hash(`from=${slug(A.n)}&to=${slug(B.n)}`);trip=Roads.route(A.p,B.p);if(!trip||!trip.legs.length){res.replaceChildren(el('p',{className:'empty',textContent:'No mapped road connects these two places.'}));return}
    Roads.draw(trip,S);const b=Roads.bounds(),c=b.getCenter(new THREE.Vector3()),r=Math.max(3,b.getSize(new THREE.Vector3()).length()*.62)*Math.max(1,1.2/cam.aspect);to([[c.x,c.y+r*1.35,c.z+r*.95],[c.x,c.y,c.z]]);const m=Math.max(1,Math.round(trip.min)),t=m<60?`${m} min`:`${Math.floor(m/60)} h ${m%60} min`,foot=(d,p)=>d>90?`${dist(d)} on foot or by track at ${p.n}`:null,ft=[foot(trip.walkA,A),foot(trip.walkB,B)].filter(Boolean);
    res.replaceChildren(...[el('p',{className:'sum'},trip.km<1?dist(trip.km*1000):`${trip.km.toFixed(trip.km<10?1:0)} km `,el('span',{textContent:` about ${t}`})),el('div',{className:'acts'},el('button',{className:'main',onclick:startDrive,html:icon('play',20)+'Drive this road'})),
      el('ol',{className:'steps'},...trip.steps.filter(s=>s.len>25).map(s=>el('li',{},s.n,el('small',{textContent:dist(s.len)})))),ft.length&&el('p',{className:'note',textContent:'Not included: '+ft.join(', ')+'.'}),el('p',{className:'note',textContent:'Time is an estimate for a normal car. Landslides, snow and roadworks can close roads here, so ask locally before you set out.'})].filter(Boolean));snap('mid')};
  draw()}
$('go').onclick=()=>plan(sel,null);

// ---------- drive
let car=null;const SP=[1,2,6];$('hspeed').append(...SP.map(v=>el('button',{textContent:v+'×',onclick:()=>{driving.v=v;speed()}})));const speed=()=>[...$('hspeed').children].forEach((b,i)=>b.setAttribute('aria-pressed',SP[i]===driving.v));
function startDrive(){car=car||Roads.jeep();S.add(car);Roads.buildTubes(S);cam.fov=52;driving={s:0,L:Roads.length(),v:2,on:true,t:0,yaw:null,cold:true};document.body.classList.add('driving');$('hud').hidden=false;put('hplay','pause',24);speed();stop();oc.enabled=false;size();const p=Roads.at(0);cam.position.set(p.x,p.y+3,p.z+3);$('hplay').focus()}
function endDrive(){const p=Roads.at(driving.s);if(driving.inn)for(const o of S.children)if('v'in o.userData){o.visible=o.userData.v;delete o.userData.v}driving=null;S.remove(car);Roads.dropTubes(S);cam.fov=48;sign('');document.body.classList.remove('driving');$('hud').hidden=true;$('tunnel').hidden=true;oc.enabled=true;oc.target.set(p.x,p.y,p.z);size();touch()}
$('hend').onclick=endDrive;$('hplay').onclick=()=>{driving.on=!driving.on;if(driving.s>=driving.L)driving.s=0;put('hplay',driving.on?'pause':'play',24);$('hplay').setAttribute('aria-label',driving.on?'Pause':'Drive on')};
const passing=p=>{let b=null;for(const q of PL){if(['peak','glacier','school'].includes(q.k))continue;const d=Math.hypot(q.p[0]-p.x,q.p[2]-p.z);if(d<(q.k==='town'?5:q.k==='village'?4:1)&&(!b||d<b.d))b={d,q}}return b?.q.n};
const town=p=>{let b=null;for(const q of PL){if(q.k!=='town'&&q.k!=='village'&&q.k!=='bazaar')continue;const d=Math.hypot(q.p[0]-p.x,q.p[2]-p.z);if(d<(q.k==='town'?6:4)&&(!b||d<b.d))b={d,q}}return b?.q.n};
const sign=t=>{const s=$('sign');clearTimeout(sign.t);s.textContent=t||s.textContent;s.classList.toggle('on',!!t);if(t&&!tour)sign.t=setTimeout(()=>s.classList.remove('on'),4200)};
// ---------- the valley from the air, one place after the other
let tour=null;const STOPS=['Rakaposhi','Ghulmet','Minapin','Nagar Khas','Hopar Glacier','Aliabad Bazaar','Ismaili Tower','Ganish old village','Karimabad Bazaar','Baltit Fort','Altit Fort',"Eagle's Nest",'Attabad Lake','Gulmit','Hussaini Suspension Bridge','Passu Glacier','Passu Cones','Khunjerab Pass'].map(byName).filter(Boolean);
function tourTo(i){if(i>=STOPS.length){endTour();return}const p=STOPS[i];tour={i,t:0,on:true};sel=p;sign(p.n);$('tstep').textContent=`${i+1} of ${STOPS.length}`;const a=look(p),d=Math.hypot(cam.position.x-a[0][0],cam.position.z-a[0][2]);to(a,still?0:Math.max(2600,Math.min(6000,d*9)))}
function startTour(){stop();document.body.classList.add('driving','touring');$('tbar').hidden=false;size();tourTo(0);$('tnext').focus()}
function endTour(){tour=null;sign('');document.body.classList.remove('driving','touring');$('tbar').hidden=true;spin=false;size();touch()}
$('tnext').onclick=()=>tourTo(tour.i+1);$('tend').onclick=endTour;
const tourStep=dt=>{if(!fly){if(!still)spin=true;if((tour.t+=dt)>6.5)tourTo(tour.i+1)}};
function driveStep(dt){const D=driving,here=Roads.at(D.s),tun=here.e.flag===1;if(D.on)D.s=Math.min(D.L,D.s+dt*.14*D.v*(tun?1.8:1)*(here.e.cls===0?1.25:.7));if(D.s>=D.L&&D.on){D.on=false;put('hplay','play',24);toast('You have arrived at '+B.n)}
  const p=Roads.at(D.s),q=Roads.at(D.s+.09),r=Roads.at(Math.max(0,D.s-.03));let y=Math.atan2(q.x-r.x,q.z-r.z);if(D.yaw==null)D.yaw=y;let d=((y-D.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;D.yaw+=d*Math.min(1,dt*2.6*Math.sqrt(D.v));
  const g=p.y+.001;car.position.set(p.x,g,p.z);car.rotation.set(0,y+Math.PI,0);car.rotateX(Math.atan2(q.y-r.y,Math.hypot(q.x-r.x,q.z-r.z)||1));
  const tb=Roads.tubes.find(t=>D.s-.15>t.s0&&D.s-.15<t.s1),inn=!!tb,bk=.155,bx=p.x-Math.sin(D.yaw)*bk,bz=p.z-Math.cos(D.yaw)*bk,rear=Roads.at(D.s-bk),cy=inn?Math.min(p.y,rear.y)+.036:Math.max(g+.052,rear.y+.034,ground(bx,bz)+.022);
  if(inn){cam.position.set(rear.x+(bx-rear.x)*.3,rear.y+.036,rear.z+(bz-rear.z)*.3)}else{const f=D.cold?1:Math.min(1,dt*9);cam.position.x+=(bx-cam.position.x)*f;cam.position.z+=(bz-cam.position.z)*f;cam.position.y+=(cy-cam.position.y)*(D.cold?1:Math.min(1,dt*6))}D.cold=false;
  oc.target.set(p.x+Math.sin(D.yaw)*.4,g+(inn?.03:.042),p.z+Math.cos(D.yaw)*.4);cam.lookAt(oc.target);
  if(inn!==D.inn){D.inn=inn;for(const o of S.children)if(o.isMesh&&o!==sky&&!Roads.tubes.some(t=>t.o===o)){if(inn){o.userData.v=o.visible;o.visible=false}else if('v'in o.userData){o.visible=o.userData.v;delete o.userData.v}}D.cold=!inn}for(const t of Roads.tubes)t.o.visible=t===tb;
  const gl=inn?Math.max(0,1-(tb.s1-(D.s-.15))/.9):Math.max(0,(D.gl||0)-dt*1.6);D.gl=gl;$('tunnel').hidden=gl<.01;$('tunnel').style.opacity=Math.min(1,gl*gl*1.1);
  if((D.t+=dt)>.25){D.t=0;$('hroad').textContent=p.road;const n=passing(p);$('hnext').textContent=D.inn?'in the tunnel':n?'near '+n:'';const vil=D.inn?(PL.filter(q=>q.n.includes('Tunnel')).map(q=>[Math.hypot(q.p[0]-p.x,q.p[2]-p.z),q.n]).filter(q=>q[0]<25).sort((a,b)=>a[0]-b[0])[0]||[0,'Tunnel'])[1]:town(p);if(vil&&vil!==D.vil){D.vil=vil;sign(vil)}$('hleft').textContent=dist((D.L-D.s)*100)+' left';$('hprog').firstChild.style.width=D.s/D.L*100+'%'}touch()}

// ---------- how sure is every building
let checking=false,own=true;const checkOn=on=>{checking=on;$('tc').setAttribute('aria-pressed',on);W.check.colour?.(on);W.check.houses?.(own);touch()};
const num=n=>n.toLocaleString('en');
function checkPage(){if(view!=='check')later(home);view='check';sel=null;checkOn(true);const q=M.q,li=(c,t,n,s)=>el('li',{},el('i',{style:'--c:'+c}),el('b',{textContent:t}),el('span',{textContent:num(n)}),el('small',{textContent:s}));
  const box=el('input',{type:'checkbox'});box.checked=own;box.onchange=()=>{own=box.checked;checkOn(true)};
  show(el('h2',{textContent:'How sure is every building'}),el('p',{className:'sub',textContent:'The colours on the map show where each building comes from.'}),
    el('ul',{className:'legend'},li('#2a9d8f','Mapped',q.mapped,'Place, outline and direction come from OpenStreetMap, traced from satellite pictures.'),li('#e9c02e','Mapped, then adjusted',q.moved,'The outline touched a road, so it was moved up to 6 m or trimmed.'),li('#4a86d8','Read from satellite',q.sat,'A computer at Microsoft found these outlines on satellite pictures. A few can be wrong.'),li('#ea5a2f','Estimated',q.drawn,'Drawn by us, because no outline is known: the old houses of Chumarkhan and below Altit Fort.')),
    el('label',{className:'switch'},box,'Show estimated buildings'),
    el('p',{className:'note',textContent:`Hotels, schools, shops and Jamatkhanas with a name keep their own look. ${num(q.outline)} of them stand on a mapped outline and ${num(q.pin)} on a map pin only. Each page says which.`}),
    el('p',{className:'note',textContent:'Heights, windows and wall colours of ordinary houses are estimates everywhere, because almost no house has its height on a map.'}));snap('mid')}
$('tc').onclick=()=>checking?(checkOn(false),view==='check'&&back()):checkPage();
const SURE={m:'Seen on satellite pictures',s:'Shaped after photos and satellite pictures',o:'Mapped outline',p:'Map pin, building shape estimated',l:'Confirmed by a local'};
// ---------- names on the picture: settlements as plain map names, everything else with its small sign
let names=true,roads=true;$('tn').onclick=()=>{names=!names;$('tn').setAttribute('aria-pressed',names);touch()};$('tr').onclick=()=>{roads=!roads;$('tr').setAttribute('aria-pressed',roads);touch()};
const BIG=new Set(['Rakaposhi','Ultar Sar','Distaghil Sar','Batura Sar','Khunjerab Pass','Attabad Lake','Shimshal','Passu','Misgar','Zoodkhun','Passu Cones','Batura Glacier','Hispar Glacier']),glyph={};for(const k in KIND){const im=new Image();im.onload=touch;im.src='data:image/svg+xml,'+encodeURIComponent(icon(k,36).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"').replace('currentColor','#fff').replace('"1.7"','"2"'));glyph[k]=im}
let hits=[];const v3=new THREE.Vector3(),seen=(x,y,z)=>{const c=cam.position,n=26;for(let k=2;k<n;k++){const t=k/n,px=c.x+(x-c.x)*t,pz=c.z+(z-c.z)*t,py=c.y+(y-c.y)*t;if(ground(px,pz)>py)return false}return true};
const labels=()=>{cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,w,h);hits=[];if(driving?.inn)return;const sh=$('sheet').getBoundingClientRect(),L=[],ends=view==='plan'||driving?[A,B]:[];
  for(const p of PL){const mine=p===sel||ends.includes(p);if(!mine&&(!names||cat&&group(p.k)!==cat))continue;const K=KIND[p.k],[x,y,z]=p.p,d=Math.hypot(x-cam.position.x,y-cam.position.y,z-cam.position.z);if(!mine&&d>K.far*(BIG.has(p.n)?6:cat?9:1))continue;const lift=p.k==='fort'?.24:driving?.05:Math.min(1.6,d*.03);v3.set(x,y+lift,z).project(cam);if(v3.z>1||Math.abs(v3.x)>1||Math.abs(v3.y)>1)continue;L.push({p,K,mine,lift,x:(v3.x*.5+.5)*w,y:(-v3.y*.5+.5)*h,s:(mine?-99:0)+K.r-(BIG.has(p.n)?2:0)+d/200})}
  L.sort((a,b)=>a.s-b.s);const B_=[];cx.textBaseline='middle';cx.lineJoin='round';
  for(const l of L){if(B_.length>(small?34:64))break;const p=l.p,town=p.k==='town',area_=town||p.k==='village'||p.k==='pasture',fs=l.mine?18:town?20:area_?16:15;cx.font=`${town||l.mine?700:600} ${fs}px Anek,Arial,sans-serif`;const t=p.n+(p.s?'  '+p.e.toLocaleString('en')+' m':''),ic=area_&&!l.mine?0:22,tw=cx.measureText(t).width,W_=tw+ic+(l.mine?22:6),H_=l.mine?34:24,x=l.x-(area_||l.mine?W_/2:11),y=l.y-H_-(area_&&!l.mine?0:l.mine?14:-12);
    if(x<4||x+W_>w-4||y<4||y+H_>h-22)continue;if(!driving&&x<sh.right&&x+W_>sh.left&&y+H_>sh.top&&y<sh.bottom)continue;if(!driving&&x+W_>w-68&&y<290)continue;if(B_.some(b=>x<b[0]+b[2]+5&&x+W_+5>b[0]&&y<b[1]+b[3]+3&&y+H_+3>b[1]))continue;if(!l.mine&&!seen(p.p[0],p.p[1]+Math.max(l.lift,.3),p.p[2]))continue;B_.push([x,y,W_,H_]);hits.push([x,y,W_,H_,p]);
    if(l.mine){cx.fillStyle='#f59a3c';cx.strokeStyle='#14262e';cx.lineWidth=2;cx.beginPath();cx.moveTo(l.x-7,y+H_-1);cx.lineTo(l.x,y+H_+11);cx.lineTo(l.x+7,y+H_-1);cx.fill();cx.beginPath();cx.roundRect(x,y,W_,H_,10);cx.fill();cx.fillStyle='#14262e';cx.beginPath();cx.roundRect(x+6,y+6,22,22,6);cx.fill();if(glyph[p.k].complete)cx.drawImage(glyph[p.k],x+9,y+9,16,16);cx.fillText(t,x+34,y+H_/2+2);continue}
    if(ic){cx.fillStyle='#fff';cx.beginPath();cx.roundRect(x-1,y+1,22,22,7);cx.fill();cx.fillStyle=l.K.c;cx.beginPath();cx.roundRect(x+.5,y+2.5,19,19,5.5);cx.fill();if(glyph[p.k].complete)cx.drawImage(glyph[p.k],x+3,y+5,14,14)}
    cx.strokeStyle='#0f1f26d9';cx.lineWidth=4;cx.strokeText(t,x+ic+3,y+H_/2+1.5);cx.fillStyle='#fff';cx.fillText(t,x+ic+3,y+H_/2+1.5)}roadNames(B_)};
// road names lie along their road, like on a street map
function roadNames(B_){if(!roads||!names)return;const c=cam.position,q=[];for(const s of Roads.signs){const d=Math.hypot(s.m[0]-c.x,s.m[1]-c.y,s.m[2]-c.z);if(d<[70,45,26,18,9,9,14][s.c]&&(c.y-s.m[1])/d>.2&&!driving)q.push([d,s])}q.sort((a,b)=>a[0]-b[0]);const done={};let n=0;
  for(const [d,s] of q){if(n>(small?6:14))break;const f=p=>{v3.set(...p).project(cam);return v3.z>1?null:[(v3.x*.5+.5)*w,(-v3.y*.5+.5)*h]},m=f(s.m);if(!m||m[0]<30||m[0]>w-30||m[1]<20||m[1]>h-30)continue;const a=f(s.a),b=f(s.b);if(!a||!b)continue;
    const D_=done[s.n]||(done[s.n]=[]);if(D_.some(o=>Math.hypot(o[0]-m[0],o[1]-m[1])<(s.c?300:420)))continue;let an=Math.atan2(b[1]-a[1],b[0]-a[0]);if(an>Math.PI/2)an-=Math.PI;if(an<-Math.PI/2)an+=Math.PI;const fs=s.c<1?15:14;cx.font=`600 ${fs}px Anek,Arial,sans-serif`;const tw=cx.measureText(s.n).width,W_=Math.abs(Math.cos(an))*tw+Math.abs(Math.sin(an))*16+6,H_=Math.abs(Math.sin(an))*tw+Math.abs(Math.cos(an))*16+6,x=m[0]-W_/2,y=m[1]-H_/2;
    if(x<4||x+W_>w-4||y<4||y+H_>h-22)continue;const sh=$('sheet').getBoundingClientRect();if(!driving&&x<sh.right&&x+W_>sh.left&&y+H_>sh.top&&y<sh.bottom)continue;if(!driving&&x+W_>w-68&&y<290)continue;if(B_.some(o=>x<o[0]+o[2]+3&&x+W_+3>o[0]&&y<o[1]+o[3]+2&&y+H_+2>o[1]))continue;if(!seen(s.m[0],s.m[1]+.15,s.m[2]))continue;
    B_.push([x,y,W_,H_]);D_.push(m);n++;cx.save();cx.translate(m[0],m[1]);cx.rotate(an);cx.textAlign='center';cx.strokeStyle=s.c<1?'#7a4408e6':'#2b3439e6';cx.lineWidth=4;cx.strokeText(s.n,0,1);cx.fillStyle=s.c<1?'#ffe2b8':'#fff';cx.fillText(s.n,0,1);cx.restore()}}
let dn;const cv=$('view'),hit=e=>hits.find(b=>e.clientX>=b[0]&&e.clientX<=b[0]+b[2]&&e.clientY>=b[1]&&e.clientY<=b[1]+b[3]);cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);cv.addEventListener('pointerup',e=>{if(!driving&&dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<6){const b=hit(e);if(b)open(b[4])}});cv.addEventListener('pointermove',e=>{cv.style.cursor=e.buttons?'grabbing':hit(e)&&!driving?'pointer':'grab'});
// phone panel: tap or drag the handle
{const g=$('grip'),st=['low','mid','high'];let y0=null,moved;g.onpointerdown=e=>{y0=e.clientY;moved=0;g.setPointerCapture(e.pointerId)};g.onpointermove=e=>{if(y0!=null)moved=e.clientY-y0};g.onpointerup=()=>{const i=st.indexOf($('sheet').dataset.s||'mid');snap(st[Math.abs(moved)<12?(i===1?0:1):Math.max(0,Math.min(2,i+(moved<0?1:-1)))]);y0=null}}
$('about').onclick=()=>{later(home);view='about';sel=null;show(el('h2',{textContent:'What is real here'}),...['Mountains, valleys and heights come from satellite measurements. Roads, rivers, glaciers, many houses and most places come from OpenStreetMap, made by volunteers. The other houses are outlines that Microsoft read from satellite pictures.','Forts, pools, bridges and stairs were shaped by hand from photos. Hotels, schools and Jamatkhanas stand at their mapped position, but their look is a design, not a portrait.','Trees, shop fronts, house windows and ground colours are drawn. Trees stand where the satellite picture is green.','A few places have no exact position on any map. Their page says so.','Always check road conditions and opening times locally.'].map(t=>el('p',{className:'story',textContent:t})));snap('mid')};

// dragging moves the map: the grabbed point stays over the ground and inside the mapped area
let lx=0,lz=0;const BX=PL.reduce((b,p)=>[Math.min(b[0],p.p[0]),Math.max(b[1],p.p[0]),Math.min(b[2],p.p[2]),Math.max(b[3],p.p[2])],[1e9,-1e9,1e9,-1e9]);
const follow=()=>{const t=oc.target;if(Math.abs(t.x-lx)+Math.abs(t.z-lz)<1e-5)return;const x=Math.max(BX[0]-30,Math.min(BX[1]+30,t.x)),z=Math.max(BX[2]-30,Math.min(BX[3]+30,t.z)),dy=(ground(x,z)-t.y)*(cam.position.distanceTo(t)>60?.06:.14);cam.position.x+=x-t.x;cam.position.z+=z-t.z;cam.position.y+=dy;t.set(x,t.y+dy,z);lx=x;lz=z;dirty=true};
// ---------- picture loop
oc.addEventListener('change',touch);let lastW=0,prev=performance.now();
const step=now=>{const dt=Math.min(.1,(now-prev)/1000);prev=now;
  if(fly){const u=Math.max(0,Math.min(1,(now-fly.t0)/fly.ms)),e=u<.5?4*u*u*u:1-(-2*u+2)**3/2;cam.position.lerpVectors(fly.a,fly.b,e);cam.position.y+=Math.sin(Math.PI*e)*fly.up;oc.target.lerpVectors(fly.c,fly.d,e);dirty=true;if(u===1){lx=oc.target.x;lz=oc.target.z;if(fly.intro)spin=true;fly=null}}
  if(tour)tourStep(dt);if(driving)driveStep(dt);else{oc.autoRotate=spin&&!fly;oc.autoRotateSpeed=document.body.classList.contains('intro')?.5:1.6;oc.update(dt);if(!fly)follow();const g=ground(cam.position.x,cam.position.z)+.06;if(cam.position.y<g){cam.position.y=g;cam.lookAt(oc.target);dirty=true}}
  const up=cam.position.y-ground(cam.position.x,cam.position.z);if(!still&&!document.hidden&&now-lastW>(small?66:40)&&up<45){lastW=now;W.clock.value=now/1000%2000;dirty=true}
  if(dirty){dirty=false;const d=driving?1.9:cam.position.distanceTo(oc.target),r=Math.max(2.5,Math.min(560,d*1.5));sky.position.copy(cam.position);S.fog.density=.0011/Math.max(1,cam.position.y/60);sun.target.position.copy(oc.target);sun.position.copy(oc.target).addScaledVector(dir,900);const c=sun.shadow.camera;c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=10;c.far=1800;c.updateProjectionMatrix();sun.shadow.normalBias=r*.0012;Roads.showAll(roads&&!driving,d);Roads.lineWidth(driving?0:d<6?.6:1);
    $('north').firstElementChild.style.transform=`rotate(${oc.getAzimuthalAngle()}rad)`;$('tilt').textContent=oc.getPolarAngle()>.3?'2D':'3D';$('tilt').setAttribute('aria-label',oc.getPolarAngle()>.3?'From above':'3D view');R.render(S,cam);labels()}requestAnimationFrame(step)};
{const o=()=>{try{if(localStorage.hzmove)return;localStorage.hzmove=1}catch{}toast(phone()?'One finger moves the map, two fingers turn it':'Drag to move the map, right-drag to turn it')};$('view').addEventListener('pointerdown',()=>setTimeout(o,400),{once:true})}
const start=decodeURIComponent(location.hash.slice(1));home();if(phone())$('sheet').dataset.s='mid';size();const s0=HOME();cam.position.set(...s0[0]);oc.target.set(...s0[1]);
// opening: the camera glides down the valley to Baltit Fort, with three ways to go on
const intro=!start;if(intro){document.body.classList.add('intro');$('intro').hidden=false;size();const b=byName('Baltit Fort').p,k=look(byName('Baltit Fort'));if(phone()){k[0]=k[0].map((v,i)=>k[1][i]+(v-k[1][i])*1.75);k[1]=[k[1][0],k[1][1]-.12,k[1][2]]}
  const far=[near(36.2985,74.6560,900),[b[0],b[1]+1,b[2]]];if(still){cam.position.set(...k[0]);oc.target.set(...k[1])}else{cam.position.set(...far[0]);oc.target.set(...far[1]);const f={a:cam.position.clone(),b:new THREE.Vector3(...k[0]),c:oc.target.clone(),d:new THREE.Vector3(...k[1]),t0:performance.now()+900,ms:9500,up:0,intro:1};fly=f;$('i1').onfocus=null}}
$('i1').onclick=()=>{leave();snap('mid')};$('i2').onclick=()=>{leave();startTour()};$('i3').onclick=()=>{if(!roadsReady){toast('The roads are still loading, one moment');return}leave();plan(byName('Aliabad'),byName('Karimabad'));setTimeout(startDrive,1200)};
const first=bySlug[start];if(first)open(first);R.render(S,cam);document.fonts?.ready.then(touch);requestAnimationFrame(step);$('load').classList.add('off');setTimeout(()=>$('load').remove(),700);
window.hz={near,look,byName,cam,oc,open,plan,startDrive,drive:v=>{driving.s=v*driving.L},set:a=>{stop();cam.position.set(...a[0]);oc.target.set(...a[1]);touch()}};

// ---------- everything else follows while you already look around
const[ho,ob,tb,rj]=await Promise.all(['houses','objects','trees','roads'].map(n=>get(`data/${n}.json`)));
{const T=PL.filter(p=>p.k==='town'||p.k==='village');Roads.setNear((x,z)=>{let b=[25];for(const p of T){const d=Math.hypot(p.p[0]-x,p.p[2]-z);if(d<b[0])b=[d,p.n]}return b[1]||''})}
Roads.load(json(rj),S);roadsReady=true;if(view==='place'&&sel)open(sel,{again:1,stay:1});touch();
await W.buildHouses(await unpack(ho));await W.buildObjects(await unpack(ob));W.buildTrees(await unpack(tb));
await Promise.all([...'VWMYLPABNK'].map(async k=>W.paintGround(k,await G(k))));

const m=start.match(/^from=([^&]+)&to=(.+)$/);if(m&&bySlug[m[1]]&&bySlug[m[2]]&&view==='home')plan(bySlug[m[1]],bySlug[m[2]]);hz.ready=true};

main().catch(e=>{console.error(e);const L=$('load');if(!L){const t=$('toast');t.textContent='Some details did not load. Reload the page to see them.';t.classList.add('on');return}
  $('lt').textContent=(e?.message||'The 3D map could not start.')+' ';const b=document.createElement('button');b.textContent='Try again';b.className='main';b.onclick=()=>location.reload();$('lt').append(b)});

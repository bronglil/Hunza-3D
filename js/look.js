// Where the camera stands for every place.
import {ground,toWorld} from './world.js?v=34d40de027';
import {KIND} from './kinds.js?v=34d40de027';
let F;export const setForts=f=>F=f;
export const near=(la,lo,up)=>{const[x,z]=toWorld(la,lo);return[x,ground(x,z)+up/100,z]};
const frame=(f,free)=>(u,v,h)=>{const x=f.a[0]+(f.u[0]*u+f.v[0]*v)*.01,z=f.a[1]+(f.u[1]*u+f.v[1]*v)*.01;return[x,(free?ground(x,z):f.y)+h*.01,z]};
// fort frames: camera (along, across, up) and target, in metres
const SET={'Ganish old pool':['ganish',-20,-38,26,1,3,0],'Ganish old village':['ganish',-40,-26,34,14,16,0],'Attabad boats':['boats',-30,52,13,4,9,1],'Khunjerab gate':['gate',-26,-62,11,0,0,9],"Eagle's Nest Hotel":['eagle',-34,-48,16,0,2,2],'Queen Victoria Monument':['ruin',-13,-15,8,0,0,1],
  'Baltit Fort':['baltit',4,-66,10,19,5,1],'Altit Fort':['altit',-34,-66,30,6,6,0],'Dhonay Das tower':['dhonay',-62,48,22,0,0,19],'Ismaili Tower':['ismaili',5,-34,15,0,0,4],'Altit old town pool':['altit',-16,-92,24,-3,-49,-11],'Sacred Rocks (Haldeikish)':['sacred',-32,-31,6,2,4,5]};
const VIEW={'KKH bridge, Ganish':()=>[near(36.3117,74.67235,16),near(36.3122,74.67361,-4)],'Lady Finger (Bublimotin)':()=>[near(36.335,74.6625,1500),near(36.39,74.6685,-150)],'Passu Cones':()=>[near(36.464,74.8925,60),near(36.52,74.918,-300)],'Rakaposhi':()=>[near(36.312,74.63,900),near(36.1427,74.4884,-900)],
  'Ondra Poygah':()=>[near(36.3897,74.8668,190),near(36.3921,74.8612,0)],'Ondra Fort':()=>[near(36.3943,74.8611,38),near(36.39497,74.86036,2)],'Hussaini Suspension Bridge':()=>[near(36.42262,74.88165,34),near(36.42385,74.8826,2)],'Passu Suspension Bridge':()=>[near(36.4476,74.8989,45),near(36.44755,74.9006,4)],
  'Attabad Lake':()=>[near(36.2995,74.8560,1700),near(36.338,74.862,-100)],'Dagaan Das':()=>[near(36.3184,74.6799,85),near(36.3200,74.6822,0)],'Altit Shabaran':()=>[near(36.3183,74.6797,70),near(36.3196,74.6812,0)],'Hassanabad Shabaran':()=>[near(36.2963,74.5990,60),near(36.29735,74.5987,0)],'Chumarkhan':()=>[near(36.3161,74.6423,85),near(36.3182,74.6427,0)],'Gulmit Shabaran':()=>[near(36.3874,74.8664,75),near(36.3892,74.8651,0)],'View from Duikar':()=>{const p=near(36.3222,74.6904,25);return[p,[p[0]-7.66,p[1]-1.5,p[2]+6.43]]}};
export const WHOLE=()=>[[-60,560,820],[0,20,40]],HOME=()=>[near(36.245,74.61,2700),near(36.335,74.67,0)];
export function look(p){const s=SET[p.n];if(s){const at=frame(F[s[0]]),c=at(s[1],s[2],s[3]);c[1]=Math.max(c[1],ground(c[0],c[2])+.02);return[c,at(s[4],s[5],s[6])]}
  if(VIEW[p.n])return VIEW[p.n]();
  if(p.n.endsWith(' Bazaar')){const k=p.n[0]==='K',at=frame(F[k?'kbaz':'abaz'],1);return[at(-26,k?1:3,k?7:9),at(30,0,2)]}
  const[x,y,z]=p.p;
  if(p.d){const b=KIND[p.k].d*.8*(p.c==='m'?.72:p.c==='s'?innerWidth<760?1.75:1.35:1),q=p.n==='Hunza Petroleum'?-.8:1,c=[x+(p.d[0]*b+p.d[1]*.32)*q,0,z+(p.d[1]*b-p.d[0]*.32)*q];c[1]=Math.max(y+b*.42,ground(c[0],c[2])+.18);return[c,[x,y+.05,z]]}
  let d=p.n.startsWith('Attabad Tunnel')?1.6:p.k==='bridge'?2.6:KIND[p.k].d,best=null;
  for(const a of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.14]){const c=[x+Math.sin(a)*d*.82,0,z+Math.cos(a)*d*.82];c[1]=Math.max(y+d*(p.k==='bridge'?.2:.5),ground(c[0],c[2])+d*.12);const e=c[1]-y;if(!best||e<best.e-.05*d)best={e,c}}
  return[best.c,[x,y+d*.02,z]]}

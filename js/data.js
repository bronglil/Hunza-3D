import {VERSION} from './version.js?v=760923f07b';
// Loading: the files needed for the first view come first, the rest follows in the background.
let got=0,total=1,onStep=()=>{};
export const expect=(bytes,fn)=>{got=0;total=bytes;onStep=fn};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// mountain networks drop: every file gets several tries before we give up
export async function get(file,tries=6){
  for(let t=1;;t++){let n=0;try{
    const r=await fetch(file+'?v='+VERSION);if(!r.ok)throw new Error('HTTP '+r.status);
    const rd=r.body.getReader(),parts=[];
    for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got+=value.length;onStep(Math.min(1,got/total),got)}
    const o=new Uint8Array(n);let k=0;for(const v of parts){o.set(v,k);k+=v.length}return o.buffer}
  catch(e){got-=n;if(t>=tries)throw new Error('The connection was lost while loading.');if(!navigator.onLine)await Promise.race([new Promise(r=>addEventListener('online',r,{once:true})),wait(15000)]);await wait(400*2**t)}}}
export const json=b=>JSON.parse(new TextDecoder().decode(b));
// packed files are gzip in base64 pieces, so that every host can serve them
export async function unpack(b){const t=json(b),n=t.map(x=>atob(x)),o=new Uint8Array(n.reduce((a,x)=>a+x.length,0));let k=0;for(const x of n)for(let i=0;i<x.length;i++)o[k++]=x.charCodeAt(i);
  return new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}

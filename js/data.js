// Loading: the files needed for the first view come first, the rest follows in the background.
let got=0,total=1,onStep=()=>{};
export const expect=(bytes,fn)=>{got=0;total=bytes;onStep=fn};
export async function get(file){
  const r=await fetch(file);if(!r.ok)throw new Error(file+' did not load. Reload the page to try again.');
  const rd=r.body.getReader(),parts=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got+=value.length;onStep(Math.min(1,got/total),got)}
  const o=new Uint8Array(n);let k=0;for(const v of parts){o.set(v,k);k+=v.length}return o.buffer}
export const json=b=>JSON.parse(new TextDecoder().decode(b));
// packed files are gzip in base64 pieces, so that every host can serve them
export async function unpack(b){const t=json(b),n=t.map(x=>atob(x)),o=new Uint8Array(n.reduce((a,x)=>a+x.length,0));let k=0;for(const x of n)for(let i=0;i<x.length;i++)o[k++]=x.charCodeAt(i);
  return new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}

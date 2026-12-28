// Copyright © 2026 Nankong. 保留所有权利
// Display renderer output only. Keep pointer capture and image requests local to this view.
export function spin(canvas, {count, image, index=0, initial, onready, onerror, signal, keyControl=true, state, panOnly=false}) {
 const own=new AbortController(), cfg={signal:own.signal};
 const ctx=canvas.getContext('2d'),cache=new Map(),pointers=new Map();
 let current=state?.index??index, x=state?.x??0,y=state?.y??0,z=state?.z??1,seq=0,bitmap,down,disposed=false;
 let size=()=>[canvas.clientWidth,canvas.clientHeight];
 function render(){
  if(disposed||!bitmap)return;
  const [w,h]=size(),ratio=Math.min(2,devicePixelRatio||1);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  }
  const k=Math.min(w/bitmap.naturalWidth,h/bitmap.naturalHeight)*z;
  x=Math.max(-w*.45,Math.min(w*.45,x));y=Math.max(-h*.45,Math.min(h*.45,y));
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  const W=k*bitmap.naturalWidth,H=k*bitmap.naturalHeight;
  ctx.drawImage(bitmap,(w-W)*.5+x,(h-H)*.5+y,W,H);
  canvas.dataset.scale=z.toFixed(2);canvas.dataset.offset=Math.round(x)+','+Math.round(y)
 }
 function file(i){
  const src=image(i);
  if(cache.has(src))return cache.get(src);
  const el=new Image();el.decoding='async';
  const future=new Promise((resolve,reject)=>{
   el.onload=()=>resolve(el);el.onerror=()=>{cache.delete(src);reject(new Error('preview'))};el.src=src
  });
  if(cache.size>=6)cache.delete(cache.keys().next().value);
  cache.set(src,future);return future
 }
 async function load(i){
  if(disposed)return;
  current=((i%count)+count)%count;
  let id=++seq;
  try{
   const pic=await file(current);
   if(disposed||id!==seq)return;
   bitmap=pic;canvas.dataset.frame=String(current);
   onready?.(current);render();
   if(current!==initial&&count>1&&navigator.connection?.saveData!==true){
    for(const v of [-1,1])file((current+count+v)%count).catch(()=>{})
   }
  }catch(e){if(id===seq&&!disposed)onerror?.()}
 }
 function zoom(f,px=0,py=0){
  const next=Math.min(5,Math.max(.55,z*f));x=px+(x-px)*next/z;y=py+(y-py)*next/z;z=next;render()
 }
 function action(cmd){
  if(cmd==='left'||cmd==='right'){if(count>1)load(current+(cmd==='left'?-1:1));else{x+=(cmd==='left'?24:-24);render()}}
  if(cmd==='up'||cmd==='down'){y+=(cmd==='up'?24:-24);render()}
  if(cmd==='in'||cmd==='out')zoom(cmd==='in'?1.23:1/1.23);
  if(cmd==='home'){x=0;y=0;z=1;load(index)}
 }
 function info(){
  const [a,b]=[...pointers.values()];
  if(!a)return null;
  const r=canvas.getBoundingClientRect();
  return {cx:(b?(a.x+b.x)/2:a.x)-r.left-r.width/2,cy:(b?(a.y+b.y)/2:a.y)-r.top-r.height/2,
   dist:b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):0,pan:a.pan||!!b||panOnly||count===1,x,y,z,current}
 }
 canvas.style.touchAction='none';canvas.style.cursor='grab';
 canvas.addEventListener('contextmenu',e=>e.preventDefault(),cfg);
 canvas.addEventListener('pointerdown',e=>{
  if(disposed)return;
  canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button!==0||e.shiftKey});
  down=info()
 },cfg);
 canvas.addEventListener('pointermove',e=>{
  const pt=pointers.get(e.pointerId);if(!pt||!down)return;
  pt.x=e.clientX;pt.y=e.clientY;const now=info();
  const dx=now.cx-down.cx,dy=now.cy-down.cy;
  if(down.pan){
   if(down.dist&&now.dist)z=Math.max(.55,Math.min(5,down.z*now.dist/down.dist));
   x=now.cx+(down.x-down.cx)*z/down.z;y=now.cy+(down.y-down.cy)*z/down.z;render()
  }else{
   const n=down.current-Math.round(dx/Math.max(10,Math.min(40,canvas.clientWidth*.75/count)));
   if((n%count+count)%count!==current)load(n);
   if(z>1){y=down.y+dy;render()}
  }
 },cfg);
 function release(e){pointers.delete(e.pointerId);down=info();if(!down)canvas.style.cursor='grab'}
 for(const ev of ['lostpointercapture','pointercancel','pointerup'])canvas.addEventListener(ev,release,cfg);
 canvas.addEventListener('wheel',e=>{
  if(e.ctrlKey&&e.deltaMode!==0)return;
  e.preventDefault();e.stopPropagation();const r=canvas.getBoundingClientRect();
  zoom(Math.exp(-.0018*e.deltaY*(e.deltaMode===1?14:1)),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
 },{...cfg,passive:false});
 if(keyControl){
  canvas.tabIndex=0;
  canvas.addEventListener('dblclick',()=>action('home'),cfg);
  canvas.addEventListener('keydown',e=>{
   const cmd={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Home:'home','+':'in','=':'in','-':'out'}[e.key];
   if(cmd&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();action(cmd)}
  },cfg)
 }
 const observer=new ResizeObserver(render);observer.observe(canvas);
 function dispose(){disposed=true;seq++;own.abort();observer.disconnect();cache.clear();pointers.clear();bitmap=null}
 if(signal?.aborted)dispose();else{signal?.addEventListener('abort',dispose,{once:true});load(current)}
 return {action,dispose,again:()=>load(current),state:()=>({index:current,x,y,z})}
}

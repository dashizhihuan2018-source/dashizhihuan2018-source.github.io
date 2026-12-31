// Copyright © 2026 Nankong. 保留所有权利
import * as T from './gallery-r4/three.module.min.js';
import {GLTFLoader,OrbitControls,HDRLoader,MeshoptDecoder} from './gallery-r4/viewer-tools.js';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
let render,scene,cam,orbit,raf=0,resize,active=0,model,place,sky,frame,drift=false;
function draw(){
 if(!model)return;
 const d=cam.position.distanceTo(orbit.target);
 cam.near=Math.max(.0008,d/2200);cam.far=Math.max(180,d*20);cam.updateProjectionMatrix();
 render.render(scene,cam);
}
function loop(){
 if(!drift)return;
 orbit.update();raf=requestAnimationFrame(loop);
}
export function spin(on){cancelAnimationFrame(raf);drift=on;orbit.autoRotate=on;if(on)loop()}
function release(root){
 const textures=new Set(),materials=new Set(),meshes=new Set();
 root.traverse(o=>{if(o.geometry)meshes.add(o.geometry);if(o.material)for(const mat of [].concat(o.material))materials.add(mat)});
 for(const mat of materials){for(const v of Object.values(mat))if(v?.isTexture)textures.add(v);mat.dispose()}
 for(const tex of textures){tex.dispose();tex.image?.close?.()}
 for(const geo of meshes)geo.dispose();
}
function init(el,onMove){
 render=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 render.setPixelRatio(Math.min(2,devicePixelRatio));render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.06;
 render.domElement.setAttribute('aria-label','可拖动三维模型');el.append(render.domElement);
 cam=new T.PerspectiveCamera(38,1,.01,180);
 scene=new T.Scene();scene.add(new T.HemisphereLight(0xfff8ed,0xe5e9fa,1.54));
 const sun=new T.DirectionalLight(0xffebcd,2.25);sun.position.set(-4,9,6);scene.add(sun);
 const rim=new T.DirectionalLight(0xe5efff,1.85);rim.position.set(5,6,-6);scene.add(rim);
 orbit=new OrbitControls(cam,render.domElement);orbit.minDistance=.09;orbit.maxDistance=55;orbit.autoRotateSpeed=1.12;
 orbit.zoomToCursor=true;orbit.addEventListener('change',draw);orbit.addEventListener('start',onMove);
 new HDRLoader().load(new URL('./gallery-r4/light.hdr',import.meta.url).href,t=>{sky=t;t.mapping=T.EquirectangularReflectionMapping;scene.environment=t;scene.environmentIntensity=.63;draw()},undefined,()=>{});
 resize=new ResizeObserver(()=>{if(!el.clientWidth||!el.clientHeight)return;layout(el);if(model)fit()});resize.observe(el);
}
function layout(el){
 cam.aspect=el.clientWidth/Math.max(1,el.clientHeight);cam.updateProjectionMatrix();render.setSize(el.clientWidth,el.clientHeight,false);
}
export function fit(){
 if(!model)return;
 orbit.target.set(0,0,0);
 const dir=new T.Vector3(...frame).normalize();cam.position.copy(dir).multiplyScalar(10);cam.lookAt(orbit.target);cam.updateMatrixWorld();
 const mx=cam.matrixWorldInverse,half=Math.tan(T.MathUtils.degToRad(cam.fov/2));
 let distance=0;
 for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
  const v=new T.Vector3(x,y,z).multiply(place).applyMatrix4(mx);
  const ratio=Math.max(Math.abs(v.x)/cam.aspect,Math.abs(v.y));
  distance=Math.max(distance,v.z+10+ratio/half*1.08);
 }
 cam.position.copy(dir).multiplyScalar(distance);orbit.update();draw();
}
let pending;
export function clear(){
 pending?.abort();pending=null;
 ++active;cancelAnimationFrame(raf);drift=false;
 if(!render)return;orbit.autoRotate=false;
 if(model){scene.remove(model);release(model);model=null}
 render.clear();render.renderLists.dispose();render.domElement.hidden=true;
}
export async function show(el,url,id,onMove,note=()=>{}){
 clear();const ticket=active;
 if(!render)init(el,onMove);
 render.domElement.hidden=false;layout(el);
 const ctrl=pending=new AbortController();
 const payload=await downloadModel(url,ctrl,note);
 if(active!==ticket)return false;
 note('正在还原几何与材质…');
 const root=(await loader.parseAsync(payload,new URL('.',new URL(url,location.href)).href)).scene;
 if(active===ticket)pending=null;
 if(active!==ticket){release(root);return false}
 const box=new T.Box3().setFromObject(root,true),size=box.getSize(new T.Vector3());
 const k=4/Math.max(size.x,size.y,size.z);
 if(!Number.isFinite(k))throw Error('空模型');
 model=new T.Group();model.add(root);root.position.sub(box.getCenter(new T.Vector3()));model.scale.setScalar(k);
 place=size.multiplyScalar(k*.5);
 frame=id.startsWith('JZ')?[.6,.59,1]:id.startsWith('RW')?[.08,.07,1]:id.startsWith('SM')?[.32,.14,1]:id.startsWith('CL')?[.9,.44,1]:[.62,.47,1];
 scene.add(model);fit();return true;
}

export async function downloadModel(url,owner,note){
 const step=2*1024*1024,signal=owner.signal;
 let total=0,bytes=null,served=0,last=0;
 const inFlight=new Map();
 function progress(){
  if(signal.aborted||performance.now()-last<170)return;
  const size=served+[...inFlight.values()].reduce((a,b)=>a+b,0);
  last=performance.now();
  note('加载模型　'+(total?Math.min(100,Math.round(size*100/total))+'% · ':'')+(size/1e6).toFixed(1)+' MB');
 }
 function validate(raw){
  const view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
  if(raw.length<28||view.getUint32(0,true)!==0x46546c67||view.getUint32(8,true)!==raw.length)throw Error('GLB 数据不完整');
  return raw.buffer;
 }
 async function part(start,ranged){
  for(let trial=0;trial<4;trial++){
   if(signal.aborted)throw signal.reason;
   const req=new AbortController(),cancel=()=>req.abort();
   signal.addEventListener('abort',cancel,{once:true});
   let timer;
   const heartbeat=()=>{clearTimeout(timer);timer=setTimeout(cancel,30000)};
   try{
    heartbeat();
    const end=Math.min(start+step,total||Infinity)-1;
    const response=await fetch(url,{credentials:'omit',headers:ranged?{Range:'bytes='+start+'-'+end}:{},signal:req.signal});
    if(!response.ok)throw Error('HTTP '+response.status);
    const range=response.status===206;
    if(range){
     const parsed=/^bytes (\d+)-(\d+)\/(\d+)$/i.exec(response.headers.get('content-range')||'');
     if(!parsed||Number(parsed[1])!==start||Number(parsed[2])!==Math.min(end,Number(parsed[3])-1)||(total&&Number(parsed[3])!==total))throw Error('分段范围错误');
     total=Number(parsed[3]);if(total>100000000||!total)throw Error('模型大小错误');
     if(!bytes)bytes=new Uint8Array(total);
    }else if(start){
     await response.body?.cancel();throw Error('服务器不支持分段读取');
    }else total=Number(response.headers.get('content-length'))||0;
    const expected=range?Math.min(step,total-start):0;
    const reader=response.body?.getReader();
    let seen=0;const pieces=[];
    if(reader){
     for(;;){
      const {done,value}=await reader.read();if(done)break;
      heartbeat();seen+=value.length;inFlight.set(start,seen);progress();
      if(range)bytes.set(value,start+seen-value.length);else pieces.push(value);
     }
    }else{
     const chunk=new Uint8Array(await response.arrayBuffer());seen=chunk.length;
     if(range)bytes.set(chunk,start);else pieces.push(chunk);
    }
    if(range){
     if(seen!==expected)throw Error('分段文件不完整');
     served+=seen;return null;
    }
    const all=new Uint8Array(seen);let at=0;
    for(const chunk of pieces){all.set(chunk,at);at+=chunk.length}
    return validate(all);
   }catch(err){
    req.abort();
    if(signal.aborted||trial===3)throw err;
    if(!start&&trial===2){ranged=false;total=0;bytes=null}
    await new Promise(done=>setTimeout(done,350*(trial+1)));
   }finally{clearTimeout(timer);inFlight.delete(start);signal.removeEventListener('abort',cancel)}
  }
 }
 try{
  const complete=await part(0,true);if(complete)return complete;
  let cursor=step;
  async function work(){while(cursor<total){const pos=cursor;cursor+=step;await part(pos,true)}}
  await Promise.all([work(),work(),work()]);
  if(served!==total)throw Error('模型传输不完整');
  return validate(bytes);
 }catch(error){owner.abort();throw error}
}

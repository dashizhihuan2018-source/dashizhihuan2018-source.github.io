// Copyright © 2026 Nankong. 保留所有权利
import * as T from './three.module.min.js';
import {GLTFLoader,OrbitControls,HDRLoader,MeshoptDecoder} from './viewer-tools.js';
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
 new HDRLoader().load(new URL('./light.hdr',import.meta.url).href,t=>{sky=t;t.mapping=T.EquirectangularReflectionMapping;scene.environment=t;scene.environmentIntensity=.63;draw()},undefined,()=>{});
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
export function clear(){
 ++active;cancelAnimationFrame(raf);drift=false;
 if(!render)return;orbit.autoRotate=false;
 if(model){scene.remove(model);release(model);model=null}
 render.clear();render.renderLists.dispose();render.domElement.hidden=true;
}
export async function show(el,url,id,onMove){
 clear();const ticket=active;
 if(!render)init(el,onMove);
 render.domElement.hidden=false;layout(el);
 const root=(await loader.loadAsync(url)).scene;
 if(active!==ticket){release(root);return false}
 const box=new T.Box3().setFromObject(root,true),size=box.getSize(new T.Vector3());
 const k=4/Math.max(size.x,size.y,size.z);
 if(!Number.isFinite(k))throw Error('空模型');
 const white=url.includes('/simready/geometry/');
 render.toneMappingExposure=white ? .71:1.06;
 if(white){
  const parts=[];
  root.traverse(o=>{if(o.isMesh)parts.push(o)});
  for(const mesh of parts){
   mesh.material.color.setHex(0xb7c3bd);
   mesh.material.roughness=.63;
   if(mesh.geometry.index?.count<360000){
    const edge=new T.LineSegments(new T.EdgesGeometry(mesh.geometry,38),
      new T.LineBasicMaterial({color:0x1b3633,transparent:true,opacity:.22,depthWrite:false}));
    mesh.add(edge);
   }
  }
 }
 model=new T.Group();model.add(root);root.position.sub(box.getCenter(new T.Vector3()));model.scale.setScalar(k);
 place=size.multiplyScalar(k*.5);
 frame=white?[1,.44,.56]:id==='tank'?[-4,1.7,4.6]:id.startsWith('JZ')?[.6,.59,1]:id.startsWith('RW')?[.08,.07,1]:id.startsWith('SM')?[.32,.14,1]:id.startsWith('CL')?[.9,.44,1]:[.62,.47,1];
 scene.add(model);fit();return true;
}

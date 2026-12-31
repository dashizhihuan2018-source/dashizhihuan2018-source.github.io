// Copyright © 2026 Nankong. 保留所有权利
// 还原所有网格并将共享材质写入同一 GLB，支持离线导入。
import { MeshoptDecoder } from './gallery-r4/viewer-tools.js';
import { downloadModel } from './engine-hd.js?v=hd6';
const pad=n=>Math.ceil(n/4)*4;
async function imagePNG(bytes){
 const picture=await createImageBitmap(new Blob([bytes],{type:'image/webp'}),{premultiplyAlpha:'none'});
 const canvas=document.createElement('canvas');
 canvas.width=picture.width;canvas.height=picture.height;
 canvas.getContext('2d').drawImage(picture,0,0);picture.close();
 const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!png)throw Error('贴图转换失败');
 return new Uint8Array(await png.arrayBuffer());
}
export async function standalone(url,note){
 const data=await downloadModel(url,new AbortController(),note);
 const size=new DataView(data).getUint32(12,true);
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,size)));
 const ext='EXT_meshopt_compression';
 if(!json.extensionsUsed?.includes(ext)&&!json.images?.some(i=>i.uri))return new Blob([data],{type:'model/gltf-binary'});
 note('正在整合网格与贴图…');
 const raw=new Uint8Array(data,28+size),parts=[];
 let length=0;
 function append(bytes){
  const offset=length;
  parts.push(bytes);
  length+=bytes.byteLength;
  if(length%4){parts.push(new Uint8Array(4-length%4));length=pad(length)}
  return {buffer:0,byteOffset:offset,byteLength:bytes.byteLength};
 }
 await MeshoptDecoder.ready;
 const views=json.bufferViews;
 const webps=new Set(json.images?.filter(x=>x.mimeType==='image/webp').map(x=>x.bufferView));
 for(let i=0;i<views.length;i++){
  const v=views[i],c=v.extensions?.[ext];
  let bytes;
  if(c){
   bytes=new Uint8Array(c.count*c.byteStride);
   MeshoptDecoder.decodeGltfBuffer(bytes,c.count,c.byteStride,raw.subarray(c.byteOffset||0,(c.byteOffset||0)+c.byteLength),c.mode,c.filter||'NONE');
   delete v.extensions[ext];if(!Object.keys(v.extensions).length)delete v.extensions;
  }else{
   if(v.buffer!==0)throw Error('模型缓冲区无效');
   bytes=raw.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
  }
  if(webps.has(i))bytes=await imagePNG(bytes);
  Object.assign(v,append(bytes));
 }
 for(const img of json.images||[]){
  if(img.uri){
   const link=new URL(img.uri,new URL(url,location.href));
   if(link.origin!==location.origin||!/^\/world-hd-[\w-]+\/hd\/shared\/[a-f0-9]+\.(jpg|png)$/.test(link.pathname))throw Error('贴图路径无效');
   const res=await fetch(link);
   if(!res.ok)throw Error('贴图缺失');
   const bytes=new Uint8Array(await res.arrayBuffer());
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),i=>i.toString(16).padStart(2,'0')).join('');
   if(!link.pathname.includes(hash.slice(0,24)))throw Error('贴图校验失败');
   img.bufferView=views.push(append(bytes))-1;delete img.uri;
  }
  if(img.mimeType==='image/webp')img.mimeType='image/png';
 }
 for(const tx of json.textures||[]){
  if(!tx.extensions?.EXT_texture_webp)continue;
  tx.source=tx.extensions.EXT_texture_webp.source;
  delete tx.extensions.EXT_texture_webp;if(!Object.keys(tx.extensions).length)delete tx.extensions;
 }
 for(const key of ['extensionsUsed','extensionsRequired']){
  if(!json[key])continue;
  json[key]=json[key].filter(x=>x!==ext&&x!=='EXT_texture_webp');
  if(!json[key].length)delete json[key];
 }
 json.buffers=[{byteLength:length}];
 const msg=new TextEncoder().encode(JSON.stringify(json)),len=pad(msg.length);
 const head=new Uint32Array([0x46546c67,2,28+len+length,len,0x4e4f534a]);
 return new Blob([head,msg,new Uint8Array(len-msg.length).fill(32),new Uint32Array([length,0x004e4942]),...parts],{type:'model/gltf-binary'});
}

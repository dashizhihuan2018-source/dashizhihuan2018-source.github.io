// Copyright © 2026 Nankong. 保留所有权利
// Multi-angle frames from the original scene, drawn with the panorama's pose and range map.
(()=>{
 const overlay=document.createElement('canvas'),c=overlay.getContext('2d');
 overlay.id='activity';overlay.setAttribute('aria-hidden','true');canvas.after(overlay);
 const images=new Map();
 let depth,mask;
 function sheet(name){
  if(!images.has(name)){const img=new Image();img.onload=()=>paint();img.src=name+'.webp';images.set(name,img)}
  return images.get(name)
 }
 function shown(dx,dy,dz,az,d){
  if(!window.maskImage)return true;
  if(mask!==window.maskImage){
   mask=window.maskImage;
   const m=document.createElement('canvas');m.width=mask.naturalWidth;m.height=mask.naturalHeight;
   const q=m.getContext('2d');q.drawImage(mask,0,0);depth=q.getImageData(0,0,m.width,m.height)
  }
  const u=((.5+(Math.atan2(dx,dy)-az)/TAU)%1+1)%1,v=.5-Math.asin(dz/d)/Math.PI;
  return d<2**(8*depth.data[4*(Math.floor(v*depth.height)*depth.width+Math.floor(u*depth.width))]/255)+.3
 }
 window.livePeople=(h,aspect,rain)=>{
  const w=canvas.width,H=canvas.height;
  if(overlay.width!==w||overlay.height!==H){overlay.width=w;overlay.height=H}
  overlay.hidden=!walking;canvas.dataset.cast=walking?(rain?'1/1/1':'1/1/0'):'0/0/0';
  if(!walking)return;
  c.clearRect(0,0,w,H);
  const [a,b,z,az]=station,phi=az+yaw,focal=w*.5/h;
  function draw(name,theta,r,rot,step){
   const img=sheet(name+(rain?'-rain':''));
   if(!img.naturalWidth)return;
   const dx=25.42+r*Math.sin(theta)-a,dy=16.65-r*Math.cos(theta)-b,dz=(active===3?.078:.02)+1.16-z;
   const x=dx*Math.cos(phi)-dy*Math.sin(phi),f=dx*Math.sin(phi)+dy*Math.cos(phi);
   const range=f*Math.cos(pitch)+dz*Math.sin(pitch),y=dz*Math.cos(pitch)-f*Math.sin(pitch);
   if(range<.6)return;
   const size=focal*2.68/range,cx=w/2+focal*x/range,cy=H/2-focal*y/range;
   if(cx<-size||cx>w+size||cy<-size||cy>H+size||!shown(dx,dy,dz,az,Math.hypot(dx,dy,dz)))return;
   const frame=Math.floor(8*(step%1)),v=((Math.round((Math.atan2(-dx,dy)-rot)*8/TAU)%8)+8)%8;
   c.globalAlpha=Math.max(.22,Math.exp(-Math.max(0,range-3)*air[2]));
   c.drawImage(img,frame*192,v*192,192,192,cx-size/2,cy-size/2,size,size)
  }
  const t=elapsed,u=t*1.19,d=t*3.64,p=1.003-u/18.43,q=-.56+d/20.25;
  const k=Math.max(0,Math.min(1,(Math.cos(q-.59)-.78)/.14));
  draw('cycle',q,20.25+(active===1?2.23*k*k*(3-2*k):0),Math.PI/2+q,d/(.982*TAU));
  draw('walk',p,18.43,1.5*Math.PI+p,u/1.4)
 };
 paint()
})();

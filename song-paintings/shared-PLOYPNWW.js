/*! Copyright © 2026 Nankong. 保留所有权利 | Third-party notices in NOTICE.txt */
import{a as We,b as Ue}from"./shared-W2BQBEHL.js";import{A as ze,B as se,C as ue,E as re,Ha as Pe,I as Ie,J as ne,N as Se,Na as Ce,Pa as Re,T as Ye,W as we,X as De,Y as le,Z as ce,aa as be,f as Ae,fa as me,g as Le,m as pe,o as Fe,qa as Ee,r as de,s as Te}from"./shared-KU4IDGIY.js";import"./shared-2O2GRECI.js";function Be(i,f){let Y=new We().setMeshoptDecoder(Ue),V=async n=>{let d=new URL("assets/"+n,i),l=await fetch(d,{signal:f});if(!l.ok)throw Error("资源 "+n+" 读取失败 ("+l.status+")");return l};async function T(n){let d=await V(n+".bin");if(typeof DecompressionStream>"u")throw Error("当前浏览器缺少解压支持，请更新浏览器");let l=d.body||new Blob([await d.arrayBuffer()]).stream();return new Response(l.pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()}async function P(n){let d=await V(n+".web.glb");return(await Y.parseAsync(await d.arrayBuffer(),"")).scene}async function W(n,d=!1){let l=await(await V(n+".jpg")).blob(),s=await createImageBitmap(l,{colorSpaceConversion:"none",premultiplyAlpha:"none"}),e=document.createElement("canvas"),h=e.width=s.width/(d?2:1),u=e.height=s.height/(d?2:1),L=e.getContext("2d",{willReadFrequently:!0}),F=d?4:1,z=new Uint8Array(h*u*F);for(let x=0;x<F;x++){L.drawImage(s,x%2*h,Math.floor(x/2)*u,h,u,0,0,h,u);let C=L.getImageData(0,0,h,u).data;for(let c=0;c<h*u;c++)z[c*F+x]=C[c*4]}s.close(),e.width=e.height=1;let b=new me(z,h,u,d?de:Te);return b.generateMipmaps=!0,b.minFilter=Fe,b.magFilter=pe,d&&(b.wrapS=b.wrapT=Le),b.needsUpdate=!0,b}async function U(n){let d=await T(n),[l,s]=new Uint32Array(d,0,2);if(d.byteLength!==8+4*l*l||l>8192)throw Error("投影贴图尺寸异常");let e=new Uint8Array(d,8),h=new Uint8Array(4*l*l),u=l*l;for(let F=0;F<2;F++){let z=F*2*u,b=z+u;for(let x=0;x<u;x+=l){let C=0;for(let c=x;c<x+l;c++){let o=e[z+c]|e[b+c]<<8;C+=o>>>1^-(o&1);let g=C<<16-s;h[4*c+2*F]=g>>>8,h[4*c+2*F+1]=g&255}}}let L=new me(h,l,l,de);return L.minFilter=L.magFilter=pe,L.needsUpdate=!0,L}async function w(){let n=new Uint8Array(await T("banks"));if(n.length!==3072*768*3)throw Error("岸线贴图尺寸异常");let d=new Uint8Array(3072*768*4);for(let s=0,e=0;s<n.length;s+=3,e+=4)d[e]=n[s],d[e+1]=n[s+1],d[e+2]=n[s+2],d[e+3]=255;let l=new me(d,3072,768,de);return l.minFilter=l.magFilter=pe,l.needsUpdate=!0,l}async function p(n){let d=await T(n),[l,s,e,h]=new Uint32Array(d,0,4);if(l!==910904905||d.byteLength!==28+s*e*6)throw Error("姿态文件异常");let u=[...new Float32Array(d,16,3)],L=new Uint8Array(d,28),F=s*e,z=new Int16Array(F*3);for(let b=0;b<3;b++){let x=b*F;for(let C=0;C<e;C++){let c=C*s;for(let o=c;o<c+s;o++){let g=x+o,S=L[g]|L[3*F+g]<<8,v=S>>>1^-(S&1),k=o*3+b;C===1&&(v+=z[k-3*s]),C>1&&(v+=2*z[k-3*s]-z[k-6*s]),z[k]=v}}}return function(x,C){let c=x.geometry.attributes.position;if(!c||c.count!==s||c.isInterleavedBufferAttribute)throw Error("姿态和网格不匹配");let o=c.array,g=C*30,S=Math.floor(g)%e,v=S*s*3,k=(S+1)%e*s*3,_=(g-Math.floor(g))/h,H=1/h-_;for(let G=0;G<o.length;G+=3)o[G]=u[0]+z[v+G]*H+z[k+G]*_,o[G+1]=u[2]+z[v+G+2]*H+z[k+G+2]*_,o[G+2]=-u[1]-z[v+G+1]*H-z[k+G+1]*_;c.needsUpdate=!0}}return{glb:P,gray:W,sunlight:U,shore:w,motion:p,paths:async()=>new Float32Array(await T("paths"))}}var Ve=`
uniform float time;
uniform vec4 weave;
varying vec3 point;
varying vec4 tint;
varying vec2 brush;
#ifdef GLYPHS
attribute vec4 _stroke;
varying vec4 stroke;
#endif
void main(){
  vec4 ws=modelMatrix*vec4(position,1.);
  point=vec3(ws.x,-ws.z,ws.y);
  brush=uv*weave.zw+weave.xy;
  tint=color;
#ifdef GLYPHS
  stroke=_stroke;
#endif
#if FAMILY == 3
  float a=brush.y+time*1.05;
  point+=brush.x*brush.x*vec3(.048*sin(a*1.35)+.014*sin(a*2.51),
                    .0221*sin(a*.82+1.81),.0083*sin(a*1.66));
#elif FAMILY == 6
  point.z+=.0044*sin(time*3.02+brush.x)+.0027*sin(time*4.5+brush.y);
#elif FAMILY == 5
  if(brush.x>1.5){
    float angle=6.2831853*brush.x;
    float h=fract(time*(.83+.26*abs(sin(4.*angle)))+brush.y);
    point+=vec3(3.7*cos(angle)*h,(-1.26+1.84*sin(angle))*h,
                .26+(3.57+2.2*brush.y)*h-7.3*h*h);
  }else{
    point+=vec3(.16*sin(8.*brush.y-1.8*time)+.04*sin(39.*brush.y-5.*time),
                    .04*sin(brush.y+1.05*time),.0);
  }
#endif
  gl_Position=projectionMatrix*viewMatrix*vec4(point.x,point.z,-point.y,1.);
}`,Ke=`
uniform sampler2D ink, cliff, dry, sun, banks, mirror;
uniform float time, hour, mist, train, flight, sunSize, reflected, hasMirror;
uniform vec2 resolution;
varying vec3 point;
varying vec4 tint;
varying vec2 brush;
#ifdef GLYPHS
varying vec4 stroke;
#endif
vec4 wash(vec2 st){return texture2D(ink,st);}
float nearEdge(vec2 st){return min(min(st.x,st.y),min(1.-st.x,1.-st.y));}
float sunShadow(vec3 p,bool wall){
  vec2 sunPos=p.xy+p.zz*vec2(1.04,.54);
  vec2 st=wall?(sunPos+vec2(630.,228.))/2048.:(sunPos+vec2(64.,58.))/256.;
  float inner=clamp(48.*nearEdge(st),0.,1.);
  if(inner<=0.)return 0.;
  float self=wall?.87:.087;
  float fade=wall?2.45:.298;
  float shadow=0.;
  // Filter the packed two-channel depth values after unpacking.
#ifdef SMALL
  const int ns=4;
#else
  const int ns=9;
#endif
  for(int i=0;i<ns;i++){
#ifdef SMALL
    vec2 texel=(vec2(i%2,i/2)-.5)*1.6;
#else
    vec2 texel=(vec2(i%3,i/3)-1.)*(wall?1.18:1.26);
#endif
    vec4 at=texture2D(sun,st+texel/sunSize);
    float height=dot(wall?at.ba:at.rg,vec2(256./257.,1./257.))*(wall?640.:128.)-8.;
    shadow+=smoothstep(self,fade,height-p.z);
  }
  return shadow*inner/float(ns);
}
vec3 shade(){
  vec3 p=point;
  vec3 eye=vec3(cameraPosition.x,-cameraPosition.z,cameraPosition.y);
  vec3 ray=normalize(p-eye);
  float d=length(p-eye);
  float t=time;
  float late=hour;
  vec2 uv=brush;
  vec3 c=tint.rgb;
  float ao=1.-tint.a;
  vec3 pearl=mix(vec3(.906,.904,.86),vec3(.977,.912,.775),late);
  vec3 silver=mix(vec3(.81,.858,.86),vec3(.94,.895,.791),late);
  vec3 blue=mix(vec3(.516,.624,.65),vec3(.644,.684,.655),late);
#if FAMILY == 0
  vec2 ruv=ray.xz/vec2(.97,.61)+vec2(0.,.036*ray.y);
  vec3 ca=wash(ruv*.41+vec2(t*.001,.23)).rgb-.5;
  vec3 cb=wash(ruv*vec2(.95,1.68)+vec2(t*.00141,.47)).rgb-.5;
  float high=smoothstep(.03,.9,ray.z+.064*ca.r);
  float warm=exp(-6.5*length(vec2(ray.x+.335,ray.z-.26)));
  return mix(pearl,blue,high*.64)+.052*ca.r+.029*cb.r+.012*ca.g+vec3(.13,.081,.024)*warm;
#else
  vec2 a=p.xz+p.yy*vec2(.552,.227);
  vec3 normal=cross(dFdx(p),dFdy(p));
  normal*=inversesqrt(max(dot(normal,normal),1.e-20));
  normal*=dot(normal,ray)>0.?-1.:1.;
  float lit=dot(normal,normalize(vec3(-.59,-.52,.67)));
  vec4 gran=wash(a/68.);
  bool wall=(FAMILY==1||FAMILY==2||((FAMILY==3||FAMILY==4)&&p.y>232.));
#if FAMILY == 1 || FAMILY == 2
  vec4 striae=wash(a/338.);
  vec4 fine=wash(a/145.+.008*striae.rr);
  vec3 salt=wash(a/41.+.0015*striae.bg).rgb;
  float val=c.g+.037*lit;
  float inImg=smoothstep(0.,.052,min(uv.x,1.-uv.x));
  float crest=1.-smoothstep(385.,466.,p.z);
  val+=.19*(1.-inImg)*(fine.a-.57)+.22*(1.-inImg)*(striae.r-.5);
  val-=.119*(1.-crest)+.13*(1.-smoothstep(.15,.85,crest))*max(0.,.55-fine.r);
  float crack=smoothstep(.11,.31,abs(striae.a-.5));
  float needles=1.-smoothstep(.16,.41,fine.b*.73+gran.b*.27);
  val+=.14*(striae.a-.5)+.101*(fine.a-.5)+.117*(fine.r-.5)+.078*(salt.r-.5);
  val-=.091*crack+.081*needles;
#if FAMILY == 1
  float strokes=texture2D(cliff,uv*vec2(1.,4096./2880.)).r-.5;
  val+=mix(-.00808,strokes,inImg);
  vec2 eddy=vec2(.23*p.y+.71*p.x-.12*p.z,.46*p.z+.05*p.y);
  vec4 droplets=wash(eddy/vec2(102.,212.)+.015*striae.rb);
  float accent=1.-smoothstep(.225,.43,droplets.b+.45*(droplets.a-.52));
  val-=.066*accent*inImg*clamp(.88-strokes,0.,1.);
#else
  vec2 faintAt=vec2(.29,.2)+vec2(.163,.129)*sin(a*.011+fine.r*.023);
  float trace=texture2D(cliff,faintAt*vec2(1.,4096./2880.)).r-.5;
  val+=.113*(striae.r-.56)+.33*trace;
#endif
  vec3 crush=mix(vec3(.035,.057,.061),vec3(.077,.066,.05),late);
  c=mix(crush,vec3(.912,.865,.74),clamp(val+.022,0.,1.));
  c+=vec3(-.035,.015,.020)*(1.-late)*(1.-val)+vec3(.033,.008,-.034)*late*lit;
#elif FAMILY == 3 || FAMILY == 7
  vec4 coat=wash(a/7.);
  c=c*(.925+.081*lit+.131*(gran.r-.5))+.054*(coat.b-.5)+.076*(coat.a-.5);
  c+=vec3(-.019,.006,.010)*(1.-late);
#if FAMILY == 7
  if(p.z<4. && p.y<2.2){
    vec4 rings=wash(uv/vec2(3.76,.33));
    vec4 split=wash(uv/vec2(1.64,.133));
    float angle=uv.y*434.+.83*sin(uv.x*4.3+uv.y*24.)+4.2*rings.r+2.6*split.b;
    float deep=pow(1.-abs(sin(angle)),3.)*(1.-smoothstep(.65,3.7,fwidth(angle)));
    float fissure=(1.-smoothstep(.0,.16,abs(rings.r-.43)))*smoothstep(.49,.72,split.a);
    float moss=1.-smoothstep(.012,.44,p.z+.073*rings.r);
    c*=1.+.216*(rings.a-.5)+.204*(rings.r-.5)+.108*(split.r-.5)-.158*deep-.211*fissure;
    c+=vec3(.017,.014,.009)*pow(clamp(1.-abs(rings.r-.531)*12.,0.,1.),3.);
    c=mix(c,c*vec3(.69,.94,.86),moss);
  }
#endif
#elif FAMILY == 4 || FAMILY == 10
  vec2 surf=p.xz+p.yy*vec2(.61,.795);
  vec4 dryField=wash(surf/6.3);
  vec4 sand=wash(surf/1.87);
  vec4 stipple=wash(surf/12.);
  vec2 ru=(vec2(.072,.062)*a+.023*gran.r)/6.2831853;
  float stone=(texture2D(dry,fract(ru)*vec2(.5,1.)).r-.5)/2.1;
  float value=.115*(dryField.r-.5)+.125*(dryField.a-.5)+.093*(stipple.b-.5)+.044*(sand.g-.5)+.063*(sand.r-.5);
  value+=stone-.099*pow(clamp(1.28-2.74*stipple.b,0.,1.),3.);
  vec2 whorl=p.xz+p.yy*vec2(.517,.419)+vec2(.2*stipple.r,.12*stipple.a);
  vec2 gu=(whorl*vec2(.16,.12)+.021*gran.r)/6.2831853;
  float dryWash=(texture2D(dry,fract(gu)*vec2(.5,1.)+vec2(.5,0.)).r-.5)/2.1;
  c+=value*(FAMILY==10?.60:1.)+.049*lit;
  c+=dryWash*(FAMILY==4?.55:.35);
#if FAMILY == 4
  vec2 rockCoord=vec2(p.x+.24*p.y-.13*p.z,p.z-.82*p.y+.057*p.x);
  vec4 cliffs=wash(rockCoord/vec2(12.,18.));
  float fracture=abs(cliffs.r+.16*stipple.r-.486);
  float dryline=(1.-smoothstep(.0,.027,fracture))*(.27+.73*smoothstep(.1,.51,dryField.a));
  c+=.14*(cliffs.b-.5)+.123*(cliffs.a-.5)-.11*dryline;
  vec4 hand=wash(rockCoord/vec2(1.81,1.29)+.021*dryField.rg);
  float vein=abs(.66*dryField.r+.30*stipple.a-.444+.053*(hand.a-.5));
  float seam=(1.-smoothstep(.0,.026+fwidth(vein)*.5,vein))*smoothstep(.34,.59,cliffs.a);
  c+=.081*(hand.a-.5)+.065*(hand.r-.5)-.064*seam;
  float lichen=smoothstep(.46,.84,normal.z)*smoothstep(.38,.73,.36*cliffs.r+.32*dryField.r+.32*hand.b);
  c=mix(c,c*vec3(.69,.88,.69)+vec3(.018,.026,.004),.62*lichen);
  c-=vec3(.041,.027,.003);
#endif
  c-=vec3(.075,.069,.061)*(1.-smoothstep(.04,.31+stipple.r*.15,p.z));
  c*=.90+.10*smoothstep(-.15,1.2,p.z);
#elif FAMILY == 5
  vec2 speed=uv*vec2(.021,.58)+vec2(.08,-.048*t);
  vec4 veil=wash(speed);
  vec4 hair=wash(speed*vec2(2.2,2.3)+vec2(.63,-.078*t));
  float froth=clamp(.44+.56*veil.a+.34*(hair.a-.5)+.22*(veil.r-.5)-.211*pow(abs(uv.x-.5)*2.,1.8),0.,1.);
  c=mix(blue*.33,pearl*1.08,froth)+.126*(hair.r-.5);
  if(uv.x>1.5)c=mix(blue,pearl,.74);
#elif FAMILY == 6
  vec2 coord=p.xy;
  float pier=0.;
  for(int ib=0;ib<2;ib++){
    vec2 wake=coord-vec2(ib==0?-11.1:-4.9,-.91);
    float axis=abs(wake.x),flood=-wake.y,curl=length(wake*vec2(1.06,.81));
    float track=abs(axis-.25-.195*flood);
    float wavePhase=flood*11.3-3.61*t+axis*8.2;
    float ridge=pow(clamp(.52+.48*sin(wavePhase),0.,1.),3.);
    float bow=(1.-smoothstep(.15,.27,curl))*(.74+.23*ridge);
    pier+=bow+exp(-8.3*track-.81*abs(flood))*(.46+.45*ridge)*smoothstep(.01,.31,flood);
  }
  coord+=vec2(.23,.19)*pier;
  vec2 coast=(coord+vec2(54.,30.))/vec2(144.,36.);
  vec3 ck=texture2D(banks,coast).rgb;
  float cp=clamp(90.*nearEdge(coast),0.,1.);
  float gap=mix(15.,3.*ck.g,cp);
  vec4 current=wash(coord/vec2(15.,5.3)+vec2(t*.016,t*.043));
  vec4 ripple=wash(coord/vec2(4.2,1.6)+vec2(-.014*t,t*.057));
  float distort=.87*current.r+.30*ripple.r-.585;
  vec2 delta=vec2((ripple.a-.5)*.007+distort*.037,distort*.081+(current.a-.5)*.021+.0021*sin(dot(coord,vec2(.62,16.))+t*1.9));
  vec2 view=gl_FragCoord.xy/resolution;
  vec3 refl=hasMirror>.5?texture2D(mirror,vec2(view.x,1.-view.y)+vec2(delta.x,-delta.y)).rgb:mix(silver,blue,.22+.33*current.r);
  float strokes=smoothstep(.688,.814,.72*current.r+.28*ripple.r)*.26;
  float foam=pow(clamp(1.-abs(current.a-.58)*19.,0.,1.),3.)*smoothstep(.53,.72,ripple.r);
  c=mix(vec3(.177,.351,.336)+.25*current.r,refl*1.06+.006,.41+.33*pow(1.-abs(ray.z),3.));
  c+=.04*(ripple.a-.5)+strokes+.24*foam;
  float coastWash=1.-smoothstep(.0,.81,gap);
  float fil=sin(33.*gap-3.7*t+5.7*current.r+1.61*ripple.b);
  float wrink=pow(clamp(fil*.5+.5,0.,1.),5.);
  float wave=(.46*wrink+.51*smoothstep(.28,.74,current.r*ripple.b*2.6))*(1.-smoothstep(.031,.47,gap+.095*distort));
  float flash=pow(clamp(1.-abs(current.a-.42)*7.,0.,1.),3.)*smoothstep(.44,.65,ripple.b);
  c*=1.-.26*ck.b*cp;
  c=mix(c,pearl,min(.69,.72*wave+.26*flash*coastWash+.17*wrink*coastWash));
  c+=vec3(.12,.149,.138)*flash;
  c=mix(c,vec3(.49,.54,.483)+.79*(dot(c,vec3(.3,.6,.1))-.5),.39)+vec3(.012,.0,-.016);
  vec4 weft=wash(coord/vec2(4.2,1.8)+vec2(-.02,.087)*t);
  float strand=(1.-smoothstep(.017,.066,abs(weft.r-.526)))*smoothstep(.44,.69,current.r);
  c=mix(c,pearl,clamp(.48*pier+.17*pier*weft.r+.11*strand*coastWash+.06*strand*weft.a,0.,1.));
#elif FAMILY == 8
  vec4 cloth=wash(uv/1.8);
  c=c*(.953+.086*lit)+.054*(cloth.a-.5)+.046*(cloth.r-.5);
#elif FAMILY == 9
  c*=.78;
#endif

#if FAMILY != 9 && FAMILY != 5
  float shadow=sunShadow(p,wall);
  float occ=clamp(ao,0.,1.);
  float dark=(FAMILY==6?.17:(FAMILY==8?.28:(wall?.42:.52)))*shadow;
  float darken=occ*(wall?.36:.45);
  vec3 steel=mix(vec3(.074,.116,.119),vec3(.138,.145,.124),late);
  vec3 lightWash=mix(vec3(1.036,1.044,1.032),vec3(1.123,1.058,.984),late);
  vec3 shaded=c*lightWash*(1.135-darken);
  c=mix(shaded,shaded*vec3(.297,.36,.43)+steel*.44,dark);
  c+=vec3(.069,.051,.028)*(1.-shadow)*(1.-occ)*max(0.,lit);
#if FAMILY == 8
  c+=vec3(.018,.004,-.009);
#elif FAMILY == 7
  if(p.z>37.){
    float screen=smoothstep(.07,.18,tint.r-tint.b)*smoothstep(.28,.52,tint.r);
    c+=vec3(.24,.108,.014)*screen+vec3(.043,.017,.003)*smoothstep(.012,.13,tint.r-tint.b);
  }
#elif FAMILY == 10
  if(abs(p.y)<2.6){
    vec2 foot=(p.xy-vec2(train,0.)+vec2(7.2,1.45))/vec2(15.6,3.9);
    float fi=mod(flight*30.,36.);
    float f1=mod(floor(fi)+1.,36.);
    vec2 limb=(clamp(foot,.003,.997)+vec2(mod(floor(fi),6.),floor(fi/6.)))/6.;
    vec2 limb2=(clamp(foot,.003,.997)+vec2(mod(f1,6.),floor(f1/6.)))/6.;
    float so=mix(texture2D(banks,limb).r,texture2D(banks,limb2).r,fract(fi));
    c*=1.-.63*so*clamp(60.*nearEdge(foot),0.,1.);
  }
#endif
#endif
  vec2 bank=p.xz*vec2(.0011,.0038)+p.yy*vec2(.00084,.00071);
  vec4 puff=wash(bank+vec2(t*.00135,.17));
  vec4 lace=wash(bank*2.43+vec2(t*.0021,.39));
  float cloud=puff.r-.5+.36*(lace.r-.5);
  float z=p.z+cloud*93.+.015*(p.y-500.);
  float distwash=1.-exp(-max(0.,d-4.)*(.0033-.00301*smoothstep(49.,365.,d))*mist);
  float reach=smoothstep(82.,405.,p.y);
  float curtain=exp(-pow(abs((z-51.)/93.),2.))*reach;
  float middle=exp(-pow(abs((z-25.)/38.),2.))*smoothstep(58.,292.,p.y);
  float undertow=smoothstep(85.,212.,p.y)*(1.-smoothstep(-18.,41.,z));
  float air=clamp((curtain*.85+middle*.36+.38*undertow)*mist,0.,1.);
  air*=.94+.048*lace.r;
#if FAMILY == 1 || FAMILY == 2
  vec3 runoff=wash(vec2(p.x+.32*p.y-.22*p.z,p.z+.13*p.y)/vec2(245.,412.)).rab;
  c-=.056*vec3(.96,.86,.76)*smoothstep(.56,.79,runoff.y);
#endif
  vec2 mistDelta=(p.xz-vec2(142.,92.))/vec2(21.,19.)+vec2(puff.r-.5,lace.r-.5)*.46;
  float lens=exp(-dot(mistDelta,mistDelta));
  if(FAMILY==5)air*=.49+.51*(1.-smoothstep(43.,112.,p.z));
  if(p.y>415.)air=clamp(air*(1.-.5*exp(-abs(p.z-112.)*.014))+.25*lens*(.74+lace.r),0.,1.);
  if(!wall&&FAMILY!=5&&FAMILY!=9)air+=.18*exp(-abs(p.z-27.)/18.)*smoothstep(16.,140.,p.y);
  float bright=exp(-abs(z-62.)*.013);
  distwash=clamp(distwash+.036*cloud*smoothstep(85.,230.,d),0.,1.);
  vec3 cloudy=mix(silver,pearl,.21+.36*bright)+cloud*.061;
  if(!wall&&FAMILY!=5)distwash*=.76;
  if(!wall && (FAMILY==4||FAMILY==10||FAMILY==3||FAMILY==7)){
    float light=smoothstep(10.,31.,d)*(1.-smoothstep(37.,78.,d));
    distwash+=.256*light*smoothstep(3.1,14.,p.y)*(1.-smoothstep(22.,40.,p.z));
    distwash+=.095*smoothstep(51.,90.,d)*smoothstep(85.,115.,p.y);
  }
  if(FAMILY==9){distwash*=.31;air*=.134;}
  c=mix(c,mix(blue,silver,.47),distwash);
  return mix(c,cloudy,air);
#endif
}
void main(){
#if FAMILY != 0
  if(reflected>.5 && point.z<0.)discard;
#endif
  vec3 colorOut=shade();
#ifdef GLYPHS
  // One brush chart per actual world-space sprig. Break up broad, reduced
  // foliage at the silhouette without camera-facing sprites or flat billboards.
  if(stroke.w>.5){
    vec2 q=stroke.xy;
    float t=q.x;
    float side=q.y-.5;
    vec2 washUV=vec2(point.x+.31*point.y,point.z+.57*point.y);
    float scale=1.-smoothstep(.08,.66,fwidth(t)+fwidth(q.y));
    vec4 spread=wash(washUV*vec2(.12,.093));
    float vein=abs(fract(t*7.6-side*5.5+.33*spread.b)-.5);
    float shape=stroke.z>.65?(.54-abs(t-.5)):(.5-.46*t);
    float edge=abs(side)/max(.025,shape);
    float cut=.48*(1.-spread.b)+.29*(1.-spread.a)+.31*edge+.46*vein;
    if(cut*scale>.762 || (edge>.56+.39*spread.r && scale>.5))discard;
    colorOut*=.95+.16*spread.r-.13*vein;
  }
#endif
  // The render-target alpha stores log eye distance, not transparency.
  float dist=length(vec3(point.x,point.z,-point.y)-cameraPosition);
  gl_FragColor=vec4(colorOut,clamp(log2(1.+dist)*.1,0.,1.));
}`;var je=`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,Oe=`
varying vec2 st;
uniform sampler2D picture;
uniform vec2 resolution;
uniform float hour, style;
float lum(vec3 p){return dot(p,vec3(.28,.609,.111));}
float fiber(vec2 p){
  vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z)-.5;
}
vec4 sampleInk(vec2 xy){return texture2D(picture,xy);}
void main(){
  vec2 px=1./resolution;
  float h=min(resolution.x,resolution.y);
  vec4 src=sampleInk(st);
  vec3 pigment=src.rgb;
  float v=lum(pigment), z=exp2(src.a*10.)-1.;
  float radius=max(1.,h*.00088), d2=max(2.,h*.00244);
  float avg=0.,stepHi=0.,stepLo=0.,mark=0.,reach=0.,weight=0.;
  vec2 dirs[8];
  dirs[0]=vec2(1,0);dirs[1]=vec2(0,1);dirs[2]=vec2(-1,0);dirs[3]=vec2(0,-1);
  dirs[4]=vec2(1,1);dirs[5]=vec2(-1,1);dirs[6]=vec2(-1,-1);dirs[7]=vec2(1,-1);
  vec3 colorAvg=vec3(0.);
  for(int i=0;i<8;i++){
    vec4 close=sampleInk(st+dirs[i]*px*radius);
    float u=lum(close.rgb);
    colorAvg+=close.rgb;
    avg+=u;
    float d=exp2(close.a*10.)-1.;
    float dif=(d-z)/max(.1,d+z);
    float limit=max(.012,1.7*radius/h);
    stepHi+=smoothstep(limit,limit+.075,dif);
    stepLo+=smoothstep(limit,limit+.10,-dif);
    mark+=max(0.,u-v-.054);
    if(i<4){
      vec4 farSample=sampleInk(st+dirs[i]*px*d2);
      float m=exp2(farSample.a*10.)-1.;
      reach+=smoothstep(.019,.093,(m-z)/max(.1,m+z));
      weight+=lum(farSample.rgb);
    }
  }
  avg*=.125;weight*=.25;
  vec2 pos=gl_FragCoord.xy;
  float paper0=1.47*fiber(floor(pos))+.86*fiber(floor(pos*vec2(.093,1.)))+.77*fiber(floor(pos*vec2(1.,.12)));
  float paper1=1.72*fiber(floor(pos*.333))+.58*fiber(floor(pos*.101))+.57*fiber(floor(pos*.056));
  vec2 mid=st-.5;
  float rad=dot(mid,mid), farFactor=smoothstep(75.,560.,z);
  float sketch=clamp(.21*stepHi+.042*reach+.023*stepLo,0.,1.);
  float edge=clamp(.22*mark+.60*max(0.,weight-v-.039),0.,1.);
  float ink=(.167*sketch+.236*edge)*(.82+.21*paper1);
  ink*=.94-.24*farFactor;ink*=.46+.54*smoothstep(.012,.28,v);
  float field=weight;
#ifndef SMALL
  vec2 reachPx=px*max(4.,h*.009);
  float broad=0.;
  for(int i=4;i<8;i++)broad+=lum(sampleInk(st+dirs[i]*reachPx).rgb);
  field=mix(weight,broad*.25,.62);
#endif
  float glow=pow(clamp((field-.48)*1.93,0.,1.),2.);
  float hi=smoothstep(.51,.93,v);
  float base=v+.057*(v-avg)+.057*(v-weight);
  // A restrained luma-limited soften keeps bright subpixel needles stable.
  float soften=.068+.095*farFactor+.11*smoothstep(.085,.34,abs(avg-v));
  base=mix(base,.61*avg+.39*weight,soften);
  float vig=.174*rad+.41*rad*rad;
  float wash=.07*field+.93*base;
  float grad=(wash-.5)*1.035+.5;
  float tone=.017+.943*mix(grad,smoothstep(.041,.963,grad),.46);
  tone+=glow*(.055+.084*farFactor)*(1.-.63*hi)-.63*vig*(.54+.56*base);
  tone+=.008+.031*(field-.46)-ink*style;
  tone+=(.0078*paper0+.0057*paper1)*(.78+.37*(1.-hi));
  float a=smoothstep(.05,.84,tone),b=1.-smoothstep(.08,.46,tone),gl=smoothstep(.17,.85,hour);
  float chroma=min(1.16,.86+.21*(1.-gl)+.09*smoothstep(.09,.2,abs(pigment.r-pigment.b)));
  chroma+=.17*clamp((pigment.r-pigment.b)*2.4,0.,1.);
  chroma*=.86+.14*smoothstep(.02,.28,tone);
  vec3 rgb=tone+(pigment-v)*chroma+vec3(.012+.013*a+.005*gl-.021*b,
      .011-.007*a+.007*b,.016-.042*a-.009*gl+.018*b);
  float top=max(rgb.r,max(rgb.g,rgb.b));
  if(top>.974)rgb-=top-(.974+.025*(1.-exp(-38.*(top-.974))));
  gl_FragColor=vec4(clamp(rgb,0.,1.),1.);
}`;var ve=[{id:"peak",title:"溪山全景",u:.4778834,v:.1812029,note:"仰望主峰，林木沿着山脊起伏，右侧一线白瀑落入云烟。",key:878},{id:"bridge",title:"溪桥",u:.2617962,v:.9060888,note:"贴近水面看溪流穿过木桥，岸石和松影随涟漪散开。",key:68},{id:"crossing",title:"过桥",u:.167685,v:.9057919,note:"踏上木桥，在栏杆之间抬头看山。步行模式沿原片路线走到岸边。",walk:22},{id:"train",title:"行旅",u:.832976,v:.9001653,note:"两位行者牵着四头驮驴穿过树荫，货包系绳随蹄步起落。",key:214},{id:"temple",title:"山寺",u:.6145914,v:.5273939,note:"松柏之间露出重檐和格扇，暖色木构隐在山腰。",key:405},{id:"falls",title:"飞瀑",u:.7450374,v:.3971003,note:"从雁群飞过的峡口望去，细瀑越过岩台，在潭边散作水雾。",key:557}],R=se.clamp,_e=se.smoothstep,He=Math.PI/180,Xe=Math.PI,fe=(i=0,f=0,Y=0)=>new re(i,f,Y),$e=i=>i<133?"bridge":i<322?"train":i<489?"temple":i<666?"falls":"peak",he=new Map(ve.map(i=>[i.id,i]));function Ne(i,f,Y,V,T){let P=new Set,W=new Map,U=[],w=fe(),p=fe(),n=fe(),d=fe(),l=fe(0,1,0),s=new Ce,e={id:"peak",mode:"orbit",time:0,paused:!1,progress:0,hour:.77,mist:1,clock:0,train:35.4,flight:7.13,goose:18.55},h=1,u=0,L=0,F=null,z=-1,b=!1,x=(t=!1)=>{(t||Math.abs(z-e.time)>.075)&&(z=e.time,e.progress=e.time/30,V({...e}))};function C(t,a=!1){let y=R(t,0,899),I=Math.floor(y),B=I*11+(a?19800:0),E=B+(I<899?11:0),O=y-I,$=i.aspect,q=a?1:_e($,.6,1.51),N=(D,K)=>se.lerp(Y[D+K],Y[D+K+(E-B)],O),r=D=>q===1?N(B,D):se.lerp(N(B+9900,D),N(B,D),q);p.set(r(0),r(2),-r(1)),w.set(r(3),r(5),-r(4));let m=r(6)*He,Q=a?R($,.94,1.89):R($,.5,1.78),A=Math.tan(m/2)/Q;i.fov=R(2*Math.atan(A/h)/He,10,94),e.hour=r(7),e.mist=r(8),e.train=r(10),e.flight=e.goose=e.clock=y/30}function c(){if(e.mode==="walk"&&Math.abs(u)+Math.abs(L)>0){n.copy(w).sub(p);let a=n.length();s.setFromVector3(n),s.theta+=u,s.phi=R(s.phi+L,.09,Xe-.09),w.copy(p).add(n.setFromSpherical(s).setLength(a))}p.y=R(p.y,.25,880),i.position.copy(p),i.lookAt(w);let t=p.y;i.near=R(.055+Math.max(0,t-4)*.00125,.055,.61),i.far=6800,i.updateProjectionMatrix(),i.updateMatrixWorld()}function o(){let t=he.get(e.id),a=t.key??t.walk;if(C(a,t.walk!==void 0),e.id==="peak"){let y=_e(i.aspect,.65,1.48);w.x+=y*68,w.y+=y*9}e.id==="falls"&&(e.goose=a/30),e.id==="crossing"&&(w.y+=1.7)}function g(){b=!1,h=1,u=0,L=0,P.clear(),W.clear()}function S(t){if(!he.has(t))return!1;let a=e.id;return g(),e.mode="orbit",e.id=t,e.paused=!1,o(),e.time=e.clock,c(),a!==t&&T(t,he.get(t)),x(!0),!0}function v(){let t=Math.min(899,e.time*30);if(e.mode==="tour"||e.mode==="walk"){let a=e.mode==="walk"?"crossing":$e(t),y=e.id;e.id=a,C(t,e.mode==="walk"),y!==a&&T(a,he.get(a))}else{e.clock=e.flight=e.goose=e.time;let a=42.95-1.05*e.time;e.id==="train"&&(w.x+=a-e.train,p.x+=a-e.train),e.train=a}c()}function k(t){if(!["orbit","fly","walk","tour"].includes(t))return!1;if(t===e.mode&&!(e.paused&&(t==="tour"||t==="walk")))return!0;let a=t==="walk"||t==="tour";return g(),e.mode=t,a?(e.paused=!1,e.time=0,v()):(b=!0,c()),x(!0),!0}function _(t=!0){e.paused=!!t,x(!0)}function H(t){e.time=R(Number(t)||0,0,30),v(),x(!0)}function G(){if(e.mode==="walk"||e.mode==="tour")v();else if(b)c();else{let t={...e};o(),e.id==="train"&&(p.x+=t.train-e.train,w.x+=t.train-e.train),Object.assign(e,t),c()}}function oe(t,a){if(e.mode==="tour"&&k("orbit"),b=!0,e.mode==="walk"){u-=t,L+=a,L=R(L,-1.27,1.24),v();return}let y=e.mode==="orbit";n.copy(y?p:w).sub(y?w:p),s.setFromVector3(n),s.theta-=t,s.phi=R(s.phi+(y?-a:a),.055,Xe-.055),(y?p:w).copy(y?w:p).add(n.setFromSpherical(s)),c()}function Z(t,a,y){if(e.mode==="tour"&&k("orbit"),e.mode==="walk"){H(e.time+y);return}b=!0,i.getWorldDirection(n),d.crossVectors(n,l).normalize();let I=d.multiplyScalar(t).addScaledVector(l,a).addScaledVector(n,y),B=R(p.x+I.x,-690,715)-p.x,E=R(p.y+I.y,.36,880)-p.y,O=R(p.z+I.z,-990,526)-p.z;I.set(B,E,O),p.add(I),w.add(I),c()}function X(t){if(e.mode==="tour"&&k("orbit"),e.mode==="walk"){H(e.time-t*4);return}if(e.mode==="fly"){Z(0,0,-t*R(p.distanceTo(w)*.4,2,56));return}b=!0,n.copy(p).sub(w);let a=R(n.length()*Math.exp(t),.8,1420);p.copy(w).add(n.setLength(a)),c()}function ee(t){let a=F===null?0:R(t-F,0,.25);if(F=t,!e.paused)if(e.mode==="walk"||e.mode==="tour")e.time=R(e.time+a,0,30),e.time>=30&&(e.paused=!0),v(),x(e.paused);else{e.clock+=a,e.flight+=a,e.goose+=a,e.goose>31&&(e.goose-=31),e.flight>=33.6&&(e.flight%=33.6);let N=42.95-e.flight*1.05;e.id==="train"&&e.mode==="orbit"&&(p.x+=N-e.train,w.x+=N-e.train,c()),e.train=N}if(!P.size)return;let y=(N,r)=>Number(P.has(N))-Number(P.has(r)),I=y("KeyD","KeyA"),B=y("KeyW","KeyS"),E=y("KeyE","KeyQ"),O=y("ArrowRight","ArrowLeft"),$=y("ArrowDown","ArrowUp"),q=(P.has("ShiftLeft")||P.has("ShiftRight")?3.9:1)*a;if((O||$)&&oe(O*q*.88,$*q*.69),I||E||B)if(e.mode==="walk")B&&(e.paused||_(!0),H(e.time+q*B*1.55)),(I||E)&&oe(I*q*.84,-E*q*.58);else{let N=R(p.distanceTo(w)*.29,2.7,106)*q;Z(I*N,E*N,B*N)}}function M(t,a,y,I){t.addEventListener(a,y,I),U.push(()=>t.removeEventListener(a,y,I))}let te=f.style.touchAction,ie=f.getAttribute("tabindex");ie===null&&(f.tabIndex=0),f.style.touchAction="none",M(f,"contextmenu",t=>t.preventDefault()),M(f,"pointerdown",t=>{t.button!==0&&t.button!==1&&t.button!==2||(f.focus({preventScroll:!0}),f.setPointerCapture?.(t.pointerId),W.set(t.pointerId,{x:t.clientX,y:t.clientY,button:t.button,moved:0}))}),M(f,"pointermove",t=>{let a=W.get(t.pointerId);if(!a)return;let y=t.clientX-a.x,I=t.clientY-a.y;a.moved+=Math.abs(y)+Math.abs(I);let B=Math.max(80,Math.min(f.clientWidth,f.clientHeight));if(W.size>=2){let E=[...W.values()].find(q=>q!==a),O=Math.hypot(a.x-E.x,a.y-E.y),$=Math.hypot(t.clientX-E.x,t.clientY-E.y);O>3&&$>3&&X(Math.log(O/$)),e.mode==="fly"&&Z(y*.017,0,-I*.017)}else if(a.button||t.shiftKey){let E=R(p.distanceTo(w),1,290)/B;Z(-y*E,I*E,0)}else a.moved>2&&oe(y*2.4/B,I*2.4/B);a.x=t.clientX,a.y=t.clientY});for(let t of["pointerup","pointercancel","lostpointercapture"])M(f,t,a=>W.delete(a.pointerId));M(f,"wheel",t=>{t.preventDefault(),X(R(t.deltaY*(t.deltaMode===1?.032:.00156),-.44,.44))},{passive:!1}),M(f,"dblclick",()=>S(e.id)),M(window,"keydown",t=>{t.defaultPrevented||t.metaKey||t.ctrlKey||t.altKey||/INPUT|SELECT|TEXTAREA|BUTTON/.test(t.target.tagName)||t.target.isContentEditable||f.clientWidth<2||!f.getClientRects().length||(t.code==="KeyW"||t.code==="KeyA"||t.code==="KeyS"||t.code==="KeyD"||t.code==="KeyE"||t.code==="KeyQ"||t.code.startsWith("Arrow")||t.code.startsWith("Shift"))&&(P.add(t.code),t.code.startsWith("Shift")||t.preventDefault())}),M(window,"keyup",t=>P.delete(t.code)),M(window,"blur",()=>{P.clear(),W.clear()});function ae(){for(let t of U)t();for(let t of W.keys())f.hasPointerCapture?.(t)&&f.releasePointerCapture(t);W.clear(),P.clear(),f.style.touchAction=te,ie===null?f.removeAttribute("tabindex"):f.setAttribute("tabindex",ie)}return{go:S,mode:k,pause:_,seek:H,tick:ee,resize:G,dispose:ae,settings:e}}var qe=[null,["bridge","溪上木桥","营造"],["temple","山寺楼阁","营造"],["guide","领路人","人物"],["porter","后行人","人物"],["donkey1","头驴","驮畜"],["donkey2","第二头驴","驮畜"],["donkey3","第三头驴","驮畜"],["donkey4","末驴","驮畜"],["pine","溪岸松","林木"],["oak","道旁古木","林木"],["goose","领雁","飞禽"]],xe=[[0,17474,33239,5],[15316,29400,32102,6],[29839,40626,32693,7],[45431,54232,34262,8],[61895,2689,31764,3],[69494,61149,31751,4],[77944,4516,32633,0]],Je=xe.slice(0,-1).map((i,f)=>"if(gl_VertexID>="+i[0]+" && gl_VertexID<"+xe[f+1][0]+") label="+i[3]+".;").join(`
`);function Ze(i){let f=i.geometry,Y=f.attributes.position.count,V=f.index?.count/3;if(i.name==="Bridge"&&Y===57978&&V===113144)return 1;if(i.name==="Temple"&&Y===239143&&V===293405)return 2;if(i.name==="Travellers"&&Y===78015&&V===151220){let T=f.attributes.uv;return T&&xe.every(([P,W,U])=>Math.round(65535*T.getX(P))===W&&Math.round(65535*T.getY(P))===U)?3:0}return i.name==="WildGeese"&&Y===25956&&V===49840?4:i.name==="Grove_hero"&&(Y===478359&&V===343479||Y===177842&&V===161817)?5:0}var et=`uniform int selectionGroup;
flat out float label;
`,tt=`
void main(){
  inkMain();
  label=0.;
  if(selectionGroup==1)label=1.;
  if(selectionGroup==2)label=2.;
  if(selectionGroup==3){
    ${Je}
  }
  // Only the leader. All seven birds retain their original vertex order.
  if(selectionGroup==4 && gl_VertexID<3708)label=11.;
  // A tree's wind phase is constant over its connected components.
  // Root positions in metres: (24.65, 3.90) and (34.54, 3.52).
  if(selectionGroup==5){
    if(abs(brush.y-3.50870)<.00012)label=9.;
    if(abs(brush.y-4.76476)<.00012)label=10.;
  }
}`,ot=`
void main(){
  inkMain();
  // The quadratic code rejects MSAA mixtures along an uncertain edge.
  gl_FragColor=vec4(label*16.,2.*label*label,label>0.?251.:0.,255.)/255.;
}`;function Qe(i){let f=/void\s+main\s*\(\s*\)\s*\{/;if(!f.test(i))throw new Error("无法匹配当前场景材质");return i.replace(f,"void inkMain(){")}var ge=new WeakMap;function rt({canvas:i,world:f,signal:Y,onSelect:V}){if(ge.get(i)?.(),Y?.aborted||!f||typeof V!="function")return()=>{};let{renderer:T,scene:P,camera:W}=f,U=P.getObjectByName("Sky")?.material,w=8,p=new ue,n=new ce,d=new Se,l=new Uint8Array(4),s=new Map,e=[],h=null,u=null,L=!1;function F(o){let g=o.material,S=s.get(g);if(S)return S.copy;let v=new le({uniforms:{...g.uniforms,selectionGroup:{value:Ze(o)}},defines:{...g.defines},vertexColors:g.vertexColors,side:g.side,toneMapped:!1,depthTest:g.depthTest,depthWrite:g.depthWrite,depthFunc:g.depthFunc,vertexShader:et+Qe(g.vertexShader)+tt,fragmentShader:`flat in float label;
`+Qe(g.fragmentShader)+ot}),k=()=>{g.removeEventListener("dispose",k),s.delete(g),v.dispose()};return g.addEventListener("dispose",k),s.set(g,{copy:v,drop:k}),v}function z(o,g){if(L||Y?.aborted||T.getContext().isContextLost())return 0;let S=i.getBoundingClientRect();if(!S.width||!S.height)return 0;T.getDrawingBufferSize(p);let v=Math.floor((o-S.left)*p.x/S.width),k=p.y-1-Math.floor((g-S.top)*p.y/S.height);if(v<0||k<0||v>=p.x||k>=p.y)return 0;let _=(v&-2)-2,H=(k&-2)-2;d.makeScale(p.x/w,p.y/w,1).setPosition((p.x-2*_)/w-1,(p.y-2*H)/w-1,0),n.copy(W,!1),n.projectionMatrix.premultiply(d),n.projectionMatrixInverse.copy(n.projectionMatrix).invert();let G=T.getRenderTarget(),oe=T.getActiveCubeFace(),Z=T.getActiveMipmapLevel();h??=new ne(w,w,{samples:Math.min(4,T.capabilities.maxSamples),depthBuffer:!0,stencilBuffer:!1});let X=[];try{for(let M of P.children){if(!M.isMesh||!M.visible)continue;if(!M.material.isShaderMaterial||!M.material.name.startsWith("ink-"))return 0;let te=F(M);X.push([M,M.material]),M.material=te}l.fill(0),T.setRenderTarget(h),T.render(P,n),T.readRenderTargetPixels(h,v-_,k-H,1,1,l)}finally{for(let[M,te]of X)M.material=te;T.setRenderTarget(G,oe,Z)}let ee=l[0]/16;return Number.isInteger(ee)&&qe[ee]&&l[1]===2*ee*ee&&l[2]===251&&l[3]===255?ee:0}function b(o,g){i.addEventListener(o,g),e.push(()=>i.removeEventListener(o,g))}let x=()=>{u=null};b("pointerdown",o=>{if(u||!o.isPrimary||o.button!==0||o.shiftKey||o.ctrlKey||o.altKey||o.metaKey){x();return}u={id:o.pointerId,x:o.clientX,y:o.clientY,travel:0}});function C(o){if(!(!u||u.id!==o.pointerId)){if(u.travel+=Math.abs(u.x-o.clientX)+Math.abs(u.y-o.clientY),u.travel>2){x();return}u.x=o.clientX,u.y=o.clientY}}b("pointermove",C),b("pointercancel",x),b("lostpointercapture",x),b("wheel",x),b("pointerup",o=>{if(C(o),!u||u.id!==o.pointerId||o.button!==0){x();return}x();let g=z(o.clientX,o.clientY);if(g&&!L&&!Y?.aborted){let[S,v,k]=qe[g];V("object-"+S,{key:S,title:v,kind:k})}});function c(){if(!L){L=!0,x(),U?.removeEventListener("dispose",c),Y?.removeEventListener("abort",c);for(let o of e)o();for(let o of[...s.values()])o.drop();h?.dispose(),h=null,ge.get(i)===c&&ge.delete(i)}}return U?.addEventListener("dispose",c),Y?.addEventListener("abort",c,{once:!0}),ge.set(i,c),c}var j=i=>({value:i}),ke=()=>{};function ye(i){i?.traverse(f=>{if(f.geometry?.dispose(),f.material)for(let Y of[f.material].flat())Y.dispose()})}async function vt({canvas:i,onChange:f=ke,onSelect:Y=ke,onProgress:V=ke,quality:T="auto",baseURL:P=new URL("../",import.meta.url),signal:W}={}){let U=T==="low"||T==="mobile"||T==="auto"&&(window.matchMedia?.("(pointer:coarse)").matches||navigator.deviceMemory<=3),w=new URL(P,document.baseURI);w.pathname.endsWith("/")||(w.pathname+="/");let p=new AbortController,n=Be(w,p.signal),d=new be,l=new ce(41,1,.08,6800),s=new Re({canvas:i,alpha:!1,powerPreference:U?"low-power":"high-performance",antialias:!1,stencil:!1,depth:!0,precision:"highp"});s.setClearColor(15918280,1),s.info.autoReset=!1;let e={ink:j(null),cliff:j(null),dry:j(null),banks:j(null),sun:j(null)},h={...e,time:j(0),hour:j(.7),mist:j(1),train:j(35.6),flight:j(7),reflected:j(0),hasMirror:j(0),mirror:j(null),sunSize:j(4096),resolution:j(new ue(1,1))},u=new ne(1,1,{depthBuffer:!0,stencilBuffer:!1}),L=new ne(1,1,{depthBuffer:!0,stencilBuffer:!1}),F=new ce,z=new be,b=new Pe(-1,1,1,-1,0,2),x=new le({uniforms:{picture:j(u.texture),resolution:h.resolution,hour:h.hour,style:j(.92)},vertexShader:je,fragmentShader:Oe,defines:U?{SMALL:1}:{},depthTest:!1,depthWrite:!1,toneMapped:!1}),C=new we(new Ee(2,2),x);C.frustumCulled=!1,z.add(C);let c=new Map,o=!1,g=!1,S="core",v=null,k,_,H=()=>({...v?.settings,ready:g,quality:S}),G=()=>{o||f(H())},oe=(r,m)=>{o||Y(r,m)};function Z(r,m=[0,0,1,1]){return new le({name:"ink-"+r,vertexShader:Ve,fragmentShader:Ke,vertexColors:!0,side:Ae,toneMapped:!1,uniforms:{...h,weave:j(new Ie(...m))},defines:{FAMILY:r,...U?{SMALL:1}:{}}})}let X=new we(new De(5600,5600,5600),Z(0));X.geometry.setAttribute("color",new Ye(new Uint8Array(4*X.geometry.attributes.position.count).fill(255),4,!0)),X.material.depthWrite=!1,X.name="Sky",X.renderOrder=10,X.frustumCulled=!1,d.add(X);function ee(r,m){if(o){ye(r);return}let Q=[];r.traverse(A=>{A.isMesh&&Q.push(A)});for(let A of Q){let{kind:D,weave:K}=A.userData;if(!Number.isInteger(D))throw Error("缺少材质 "+A.name);A.material.dispose(),A.material=Z(D,K),A.geometry.hasAttribute("_stroke")&&(A.material.defines.GLYPHS=1),A.userData.chunk=m,A.renderOrder=D===6?2:D===3?1:0,A.geometry.computeBoundingSphere(),(D===8||D===9)&&(A.geometry.attributes.position.setUsage(ze),A.geometry.boundingSphere.radius+=2);let J=c.get(A.name);J&&(d.remove(J),ye(J)),c.set(A.name,A),d.add(A)}}function M(r,m){if(o){m.dispose();return}e[r].value?.dispose(),e[r].value=m,r==="sun"&&(h.sunSize.value=m.image.width)}function te(){if(o)return;let r=Math.max(1,i.clientWidth||i.width||800),m=Math.max(1,i.clientHeight||i.height||600),Q=U?145e4:8294400,A=Math.min(U?1.8:2.25,window.devicePixelRatio||1,Math.sqrt(Q/(r*m))),D=Math.max(1,Math.round(r*A)),K=Math.max(1,Math.round(m*A));s.setSize(D,K,!1),l.aspect=r/m,l.updateProjectionMatrix(),h.resolution.value.set(D,K);let J=U||D*K>455e4?2:4;J!==u.samples&&(u.dispose(),u.samples=J),u.setSize(D,K);let Me=U?.32:.48;L.setSize(Math.max(1,Math.round(D*Me)),Math.max(1,Math.round(K*Me))),v?.resize()}let ie=0,ae=!1,t=new re,a=new re,y=new re,I=new re;function B(r){if(o||!v)return;v.tick(r);let m=v.settings;h.time.value=m.clock,h.hour.value=m.hour,h.mist.value=m.mist,h.train.value=m.train,h.flight.value=m.flight;let Q=c.get("Travellers"),A=c.get("WildGeese");Q&&(Q.position.x=m.train,k&&k(Q,m.flight)),A&&(A.position.set(-14*(m.goose-17),1.2*Math.sin(m.goose*.7)+.9*(m.goose-17),-9*(m.goose-17)),_&&_(A,m.goose));let D=c.get("Stream");s.info.reset();let K=l.position;l.getWorldDirection(t);let J=D&&K.y<23&&t.y<.58&&K.z<115&&K.z>-98;h.hasMirror.value=J?1:0,J&&(!ae||ie%(U?4:3)===0||y.distanceToSquared(K)>.001||t.distanceToSquared(I)>1e-5)?(F.copy(l),F.position.y=-K.y,I.copy(t),y.copy(K),t.y=-t.y,F.lookAt(a.copy(F.position).add(t)),F.updateMatrixWorld(),X.position.copy(F.position),D.visible=!1,h.reflected.value=1,h.mirror.value=null,s.setRenderTarget(L),s.render(d,F),D.visible=!0,h.reflected.value=0,h.mirror.value=L.texture,ae=!0):J||(ae=!1),X.position.copy(K),s.setRenderTarget(u),s.render(d,l),s.setRenderTarget(null),s.render(z,b),ie++}function E(){if(!o){o=!0,p.abort(),W?.removeEventListener("abort",E),v?.dispose(),v=null,k=_=null;for(let r of Object.values(e))r.value?.dispose(),r.value=null;ye(d),ye(z),d.clear(),z.clear(),c.clear(),u.dispose(),L.dispose(),s.dispose()}}if(W?.aborted)throw E(),new DOMException("aborted","AbortError");W?.addEventListener("abort",E,{once:!0});async function O(r){let m=await n.glb(r);ee(m,r)}let $=0,q=[["溪山地貌",O("valley")],["山寺",O("temple")],["行旅与飞雁",O("cast")],["行旅步态",n.motion("mules").then(r=>{o||(k=r)})],["雁群展翅",n.motion("geese").then(r=>{o||(_=r)})],["松烟",n.gray("grain",!0).then(r=>M("ink",r))],["绝壁",n.gray("rock").then(r=>M("cliff",r))],["皴纹",n.gray("dry").then(r=>M("dry",r))],["山影",n.sunlight("shadow").then(r=>M("sun",r))],["溪流",n.shore().then(r=>M("banks",r))],["拍摄路线",n.paths()]];try{let r=await Promise.all(q.map(async([m,Q])=>{let A=await Q;return o||V(.95*++$/q.length,m),A}));if(o)throw new DOMException("aborted","AbortError");te(),v=Ne(l,i,r.at(-1),G,oe),v.go("peak"),g=!0,B(0),G(),V(1,"溪山入画")}catch(r){throw E(),r}async function N(){if(U)return!0;let r=[()=>O("ground"),()=>O("summit"),()=>n.gray("cliff").then(m=>M("cliff",m)),()=>n.gray("ink",!0).then(m=>M("ink",m)),()=>O("grove"),()=>O("cypress"),()=>n.sunlight("sun").then(m=>M("sun",m))];try{for(let m of r){if(o)return!1;await m(),ae=!1}return o||(S="fine",G()),!o}catch(m){return o||(S="partial",f({...H(),warning:"部分高清细节读取失败",detail:String(m)})),!1}}return{scene:d,camera:l,renderer:s,stops:ve,tick:B,resize:te,dispose:E,ready:N(),state:H,go:r=>v?.go(r),mode:r=>v?.mode(r),tour:()=>v?.mode("tour"),pause:r=>v?.pause(r),seek:r=>v?.seek(r)}}export{vt as createWorld,rt as pickObjects,ve as stops};

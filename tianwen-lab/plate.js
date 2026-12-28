(()=>{"use strict";const h=t=>document.querySelector(t),z=h(".stage"),y=h(".hero"),f=h(".scene"),B=h(".plate-base"),r=h("#drawing"),F=h(".traces"),G=[...document.querySelectorAll("[data-mode]")],n=matchMedia("(prefers-reduced-motion: reduce)"),L=t=>Math.max(0,Math.min(1,t));let p,u=0,c=0,x=0,E=0,b=0,w=0,R=!0,M=0,D=!0,U=0,P=0,A=!0,T,O=-1;const v=()=>{const t=-z.getBoundingClientRect().top,o=Math.max(1,z.offsetHeight-y.offsetHeight),e=n.matches?0:L(t/o);p&&!n.matches&&Math.abs(p.at-t)>19&&(p=null),u=p?p.index:e*2;const s=Math.round(u);s!==O&&(O=s,G.forEach((k,S)=>k.setAttribute("aria-pressed",S===s)),f.dataset.view=s),g()};function g(){D=!0,R&&!document.hidden&&!M&&(M=requestAnimationFrame(N))}function N(t){if(M=0,!R||document.hidden)return;if(!D&&t-U<29){M=requestAnimationFrame(N);return}const o=Math.min(.07,(t-U)/1e3||.035);U=t;const e=n.matches?1:1-Math.exp(-o*7);x+=(b-x)*e,E+=(w-E)*e,c+=(u-c)*e,Math.abs(c-u)<.002&&(c=u),n.matches?P=0:P+=o;const s=n.matches?0:Math.sin(P*.58);F.style.opacity=String(.66-.54*L(c/2)),F.style.transform="translate("+(x*7+s*2)+"px,"+E*6+"px)",T&&T(c,P,x,E,A),A=!1,D=!1,!n.matches&&T&&(c<1.96||Math.abs(x-b)>.001||Math.abs(E-w)>.001||c!==u)&&(M=requestAnimationFrame(N))}G.forEach((t,o)=>t.addEventListener("click",()=>{p={index:o,at:-z.getBoundingClientRect().top},v()})),y.addEventListener("pointermove",t=>{if(t.pointerType==="touch"||n.matches)return;const o=f.getBoundingClientRect();b=L((t.clientX-o.left)/o.width)*2-1,w=L((t.clientY-o.top)/o.height)*2-1,g()},{passive:!0}),y.addEventListener("pointerleave",()=>{b=w=0,g()}),window.addEventListener("scroll",v,{passive:!0}),window.addEventListener("resize",()=>{A=!0,v()},{passive:!0}),window.addEventListener("pageshow",v),n.addEventListener("change",()=>{b=w=0,p=null,v()}),document.addEventListener("visibilitychange",g),new IntersectionObserver(([t])=>{R=t.isIntersecting,R&&g()}).observe(y),v();function W(t,o){const e=r.getContext("webgl2",{antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power",premultipliedAlpha:!0});if(!e)throw Error("No WebGL 2");const s=(i,d)=>{const a=e.createShader(i);if(e.shaderSource(a,`#version 300 es
precision highp float;
`+d),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(a));return a};function k(i,d){let a=e.createProgram();if(e.attachShader(a,s(e.VERTEX_SHADER,i)),e.attachShader(a,s(e.FRAGMENT_SHADER,d)),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS))throw Error(e.getProgramInfoLog(a));e.useProgram(a);const l=q=>e.getUniformLocation(a,q);return e.uniform1i(l("colorMap"),0),e.uniform1i(l("rangeMap"),1),{p:a,view:l("view"),size:l("size"),time:l("time"),px:l("px")}}[t,o].forEach((i,d)=>{e.activeTexture(e.TEXTURE0+d),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i),e.generateMipmap(e.TEXTURE_2D)});const S=`
      uniform sampler2D colorMap,rangeMap;
      uniform vec3 view;
      uniform vec2 size;
      uniform float time,px;
      float hash(vec2 p){
        vec3 s=fract(p.xyx*vec3(.1031,.1030,.0973));
        s+=dot(s,s.yzx+33.33);
        return fract((s.x+s.y)*s.z);
      }
      float oval(vec2 uv){
        float d=length((uv-vec2(.56,.44))*vec2(1.42,1.04));
        return (1.-smoothstep(.34,.62,d))*smoothstep(.117,.348,uv.x)*(1.-smoothstep(.84,1.02,uv.x));
      }
      float energy(vec3 rgb){return dot(rgb,vec3(.33,.53,.14));}
    `,Y=k(`
      out vec2 uv;
      void main(){
        vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        uv=vec2(p.x,1.-p.y);
        gl_Position=vec4(2.*p-1.,0.,1.);
      }
    `,S+`
      in vec2 uv;
      out vec4 pixel;
      float sense(vec2 p){
        vec4 sampleColor=texture(colorMap,p);
        return mix(1.,energy(sampleColor.rgb),sampleColor.a);
      }
      void main(){
        float frame=view.x;
        float cloud=1.-abs(frame-1.);
        float finish=smoothstep(1.,2.,frame);
        vec2 p=uv;
        float z=texture(rangeMap,p).r;
        float wrap=clamp(z-.46,-.36,.42);
        vec2 offset=view.yz*vec2(.007,.006);
        p-=offset*(.24+wrap)*(1.-cloud);
        vec4 base=texture(colorMap,p);
        float lum=energy(base.rgb);
        float mask=oval(p)*base.a;
        if(mask<.001){pixel=vec4(0);return;}
        vec2 unit=1./size;
        vec2 side=vec2(unit.x,0.)*max(.83,px*.68);
        vec2 up=vec2(0.,unit.y)*max(.83,px*.68);
        float edge=abs(sense(p-side)-sense(p+side))+abs(sense(p-up)-sense(p+up));
        float rim=abs(texture(rangeMap,p-side).r-texture(rangeMap,p+side).r)
                  +abs(texture(rangeMap,p-up).r-texture(rangeMap,p+up).r);
        edge=smoothstep(.017,.18,edge+.88*rim);
        float speck=hash(floor(p*size));
        float shade=clamp(1.19-lum*1.48,0.,1.);
        float line=.5+.5*cos((p.y*1.1+p.x)*1260.);
        float etch=smoothstep(.66,.91,line)*.22;
        float deep=smoothstep(.05,.72,shade);
        float blend=clamp(1.34-p.y*.65+(.53-p.x)*.19,.37,1.);
        float dark=shade*(.51+etch*1.4)+edge*.79;
        float grain=(speck-.47)*(.035+.168*shade);
        float stipple=smoothstep(.84,1.,speck+shade*.22)*.12;
        float fade=1.-smoothstep(.68,.93,p.y);
        float brush=mask*mix(fade,1.,finish);
        float concentration=clamp((dark+grain+stipple)*mix(.16,1.,blend),0.,1.);
        vec3 ink=mix(vec3(.07,.325,1.),vec3(.022,.189,.72),deep*.73+edge*.17);
        vec3 coat=mix(vec3(.97,.989,1.),ink,concentration);
        float broken=clamp((1.-blend)*.47+(1.-fade)*.76+(.32-p.x)*.27,0.,1.);
        float scatter=smoothstep(.08,.78,speck-broken);
        float opacity=mix(brush*(.88+.12*scatter)*(.98-.92*cloud),mask,finish);
        vec3 rgb=mix(coat,base.rgb,finish);
        pixel=vec4(rgb*opacity,opacity);
      }
    `),K=k(S+`
      out vec4 ink;
      void main(){
        float n=float(gl_VertexID);
        vec2 seed=vec2(mod(n,1021.),floor(n/1021.));
        vec2 p=vec2(hash(seed+19.),hash(seed+71.));
        vec4 c=textureLod(colorMap,p,0.);
        float z=textureLod(rangeMap,p,0.).r;
        float l=energy(c.rgb);
        float mask=oval(p);
        float cloud=1.-abs(view.x-1.);
        float rush=smoothstep(.1,.8,cloud);
        float second=smoothstep(1.,2.,view.x);
        float f=hash(seed.yx+9.1),g=hash(seed+62.5);
        float haze=smoothstep(.47,.86,p.y)+smoothstep(.2,.48,abs(p.x-.57));
        float spread=pow(f,4.)*(.062+.15*haze)*(1.-.92*rush);
        float speed=.3+.86*g;
        float phase=time*speed+g*180.;
        vec2 plume=vec2(sin(phase*.71)+cos(phase*.37),cos(phase*.63)-.29)*spread*.76;
        float depth=(z-.51)*.12;
        vec2 q=p+plume+vec2(view.y*depth,view.z*depth)*(.12+.82*rush);
        q.x+=rush*(z-.52)*.026*sin(time*.7);
        float density=clamp(.95-l*.89,.09,1.);
        float alpha=c.a*mask*(.27+.73*density)*(1.-second);
        alpha*=mix(.13+haze*.28,.97,rush)*(.86+.14*sin(phase));
        float radius=mix(.65,1.41,g);
        gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);
        gl_PointSize=radius*px*mix(1.,1.24,rush);
        ink=vec4(mix(vec3(.08,.27,.95),vec3(.01,.07,.54),density),alpha);
      }
    `,`
      in vec4 ink;
      out vec4 pixel;
      void main(){
        float a=ink.a*(1.-smoothstep(.24,.5,length(gl_PointCoord-.5)));
        pixel=vec4(ink.rgb*a,a);
      }
    `);e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0);let I=1,_=0;return(i,d,a,l,q)=>{(q||!_)&&(_=r.clientWidth,I=Math.min(2,Math.max(devicePixelRatio||1,1.35),2200/Math.max(_,1)),r.width=Math.round(_*I),r.height=Math.round(r.clientHeight*I),e.viewport(0,0,r.width,r.height));const V=m=>{e.useProgram(m.p),e.uniform3f(m.view,i,a,l),e.uniform2f(m.size,r.width,r.height),e.uniform1f(m.time,d),e.uniform1f(m.px,I)};if(e.clear(e.COLOR_BUFFER_BIT),V(Y),e.drawArrays(e.TRIANGLES,0,3),i<1.99){V(K);const m=Math.min(1.35,(_/1050)**1.5);e.drawArrays(e.POINTS,0,Math.floor(m*(114e3+268e3*(1-Math.abs(i-1)))))}}}const C=new Image;C.src="media/range.webp";function X(){f.classList.remove("illuminated"),T=null,f.classList.add("static-plate")}function H(){try{T=W(B,C),A=!0,f.classList.remove("static-plate"),f.classList.add("illuminated"),g()}catch{X()}}Promise.all([B.decode(),C.decode()]).then(H,X),r.addEventListener("webglcontextlost",t=>{t.preventDefault(),X()}),r.addEventListener("webglcontextrestored",H)})();

'use strict'
;(()=>{
const {source:S,case:C,order,stats:T,subjects,topics,version}=window.YZ
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s))
const el=$('main'),dialog=$('#zoom')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const join=arr=>arr.join(''),range=n=>Array.from({length:n},(_,i)=>i)
const num=(n,d=2)=>Number(n).toFixed(d),pad=n=>String(n).padStart(2,'0')
const icons={share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.3 10.7 15.7 6.3M8.3 13.3l7.4 4.4"/>',full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',turn:'<path d="M8 7C4 8 2 9.6 2 12c0 3 4.5 5 10 5s10-2 10-5c0-2.4-2.2-4-6-5M5 4l4 3-3 4"/>',find:'<circle cx="10" cy="10" r="6.7"/><path d="m15 15 5 5"/>',book:'<path d="M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 1-4-2-9-1zM12 6v14"/>',photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-4 3 3 5-6 5 6"/>'}
const ic=k=>'<svg class="svg" viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'
const path=(id,part='overview',extra='')=>'#/case/'+id+'/'+part+(extra!==''?'/'+extra:'')
const src=(k,f)=>'./media/'+k+'/'+f+'.webp'
const active=(v,b)=>v===b?' aria-current="page"':''
const anchor=(url,txt,cl='')=>'<a class="'+cl+'" href="'+esc(url)+'">'+txt+'</a>'
const ext=(url,txt,cl='inlineLink',tip='')=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" class="'+cl+'" title="'+esc(tip||txt)+'">'+esc(txt)+' ↗</a>'
const h2=(title,extra='')=>'<div class="sectionBar"><h2>'+esc(title)+'</h2>'+extra+'</div>'
const tag=title=>'<div class="eyebrow">'+esc(title)+'</div>'
const share='<button type="button" data-share class="action" title="复制此页链接" aria-label="复制此页链接">'+ic('share')+'<span class="shareTxt">复制链接</span></button>'
const big='<button class="iconButton enlarge" aria-label="放大图像" title="放大">'+ic('full')+'</button>'
const attribution=p=>esc(p.author||'署名见原页')+(p.license?'　'+ext(p.terms,p.license,''):'')+(p.date?'　'+esc(p.date):'')
const jump=(href,txt)=>anchor(href,esc(txt)+'　→','jump')
const sourceUrl=k=>'#/source/'+encodeURIComponent(k)
const first=k=>C[k]?.name||({liao:'八大辽构',tang:'唐构',song:'走入宋画'})[k]||''
const values=rows=>'<dl class="kv">'+join(rows.map(([l,v])=>'<div><dt>'+esc(l)+'</dt><dd>'+esc(v)+'</dd></div>'))+'</dl>'
const table=(head,rows,cl='')=>'<div class="scrollTable"><table class="'+cl+'"><thead><tr>'+join(head.map(h=>'<th scope="col">'+esc(h)+'</th>'))+'</tr></thead><tbody>'+join(rows.map(r=>'<tr>'+join(r.map(t=>'<td>'+t+'</td>'))+'</tr>'))+'</tbody></table></div>'
function refs(t){
 return '<div class="biblio">'+join(t.refs.map(r=>ext(r.url,r.key.replace('@p',' · PDF ').replace('@',' · 页 '),'',r.title)))+'</div>'
}
function sourceCard(code){
 let a=S[code],desc=esc(a.status)
 return '<article class="refCard"><div class="stack"><span class="letter">'+code+'</span><span class="kind">'+esc(a.kind)+' · '+desc+'</span>'+ext(a.url,'出处','jump',a.name)+'</div><h3>'+anchor(sourceUrl(code),esc(a.name))+'</h3><div class="desc">'+esc(a.who)+'</div><p>'+esc(a.how)+'</p><div class="row">'+jump(sourceUrl(code),'引用位置')+join((a.other||[]).map(([n,u])=>ext(u,n)))+'</div>'+(a.note?'<div class="auxText">'+esc(a.note)+'</div>':'')+'</article>'
}
function imgCard(k,p){
 return '<article class="photoCard">'+(p.local?'<a href="'+src(k,p.id)+'" target="_blank" rel="noopener"><img src="'+src(k,p.id)+'" alt="'+esc(p.title)+'" loading="lazy"></a>':'')+'<div class="micro">'+p.id+'　'+p.purpose+'</div>'+ext(p.url,p.title)+'<div class="auxText">'+attribution(p)+'</div></article>'
}
function figLink(p){return '<a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer"><span class="letter">'+p.id+'</span>'+esc(p.title)+'<i>↗</i></a>'}
function caseSources(k){
 const c=C[k],photo=c.photos.filter(t=>t.local),other=c.photos.filter(t=>!t.local)
 return '<section class="caseRefs" id="refs">'+h2('文献与资料 · '+c.ids.length,jump('#/library/'+k,'本栋索引'))+'<div class="refGrid">'+join(c.ids.map(sourceCard))+'</div>'+
 h2('参考照片 · '+c.photos.length)+'<div class="photoCards">'+join(photo.map(p=>imgCard(k,p)))+'</div>'+(other.length?'<p class="fine" style="margin-top:16px">补充观察，仅链接原页</p><div class="biblio">'+join(other.map(p=>ext(p.url,p.id,'',p.title)))+'</div>':'')+
 (c.figs.length?h2('图谱图版 · '+c.figs.length,ext(S.V.url,'图谱入口'))+'<p class="fine">编号沿用图谱自 0 起算的顺序，每项直接链接原站图像。编号与出版物页码分列。</p><div class="figureLinks">'+join(c.figs.map(figLink))+'</div>':'')+'</section>'
}
const modes={overview:'整座',front:'正面',end:'侧面',split:'分解',photo:'照片核对'}
function tabs(k,part,d){
 const a=[['overview','总览'],...Object.entries(subjects),['detail','斗栱拆件']]
 return '<div class="parts" aria-label="按构件查看">'+join(a.map(([id,label])=>'<a href="'+path(k,id)+'"'+active(id,part)+'>'+esc(label)+'</a>'))+'</div>'
}
function photoArea(k,c,j){
 let t=c.shots[j],ph=c.photos[j]
 let v='<div class="stage photoStage">'+big+'<div class="canvas" id="camera"><div class="stackPhoto"><img src="'+src(k,ph.id)+'" alt="'+esc(ph.title)+'" draggable="false"><img id="compareModel" src="'+src(k,'cam'+j)+'" alt="相同机位的三维模型投影" draggable="false"><svg aria-hidden="true" id="pins" viewBox="0 0 '+t.w+' '+t.h+'"></svg><div class="splitMark"></div></div></div><div class="turnbar"><span>照片</span><input aria-label="叠合比例" type="range" min="0" max="100" value="50" id="blend"><span>模型</span><button id="resetPhoto">复位</button></div></div>'
 v+='<div class="toggles"><button id="wipe" aria-pressed="true">卷帘</button><button id="fade" aria-pressed="false">叠合</button><button id="pt" aria-pressed="true">标点</button><button id="eave" aria-pressed="false">檐线</button></div><div class="legend"><span><i class="dot" style="background:#63fff4"></i>定位</span><span><i class="dot" style="background:#fff340"></i>核查</span><span> <b style="color:#c32833">×</b> 模型投影</span><span>图宽 800 px</span></div>'
 v+='<p class="auxText">'+ext(ph.url,ph.id+' · '+ph.title)+'<br>'+attribution(ph)+'　缩放、标点和模型叠合沿用原图许可。</p>'
 return v
}
function mediaArea(k,c,part,n){
 if(part==='photo')return photoArea(k,c,n)
 let free=part==='overview',detail=part==='detail'
 let label=detail?c.details[n]:subjects[part]||modes[part]
 let file=detail?'d'+n:free?'hero':part
 let rot='<span class="name">'+ic('turn')+' <b>360°</b></span><span class="label">拖动旋转</span><input type="range" aria-label="展示角度" id="angle" min="0" step="10" max="350" value="30"><span class="num" id="deg">27°</span><button id="reset">复位</button>'
 let foot=free?rot:'<span>'+esc(label)+'</span><span style="margin-left:auto">'+jump(path(k),'返回整座')+'</span>'
 let html='<div class="stage">'+big+'<div class="canvas'+(free?' turn':'')+'"'+(free?' tabindex="0" role="group" aria-label="拖动或用左右方向键旋转，按 Home 复位"':'')+'><img id="view" alt="'+esc(c.name+' · '+label)+'" src="'+src(k,file)+'" draggable="false"></div><span class="corner">'+(free?'轴测视图':esc(label))+'</span><div class="turnbar">'+foot+'</div></div>'
 if(detail)html+='<div class="labelRow"><label for="sample">选择局部</label><select id="sample">'+join(c.details.map((t,i)=>'<option value="'+i+'"'+(i===n?' selected':'')+'>'+esc(t)+'</option>'))+'</select>'+anchor(path(k,part,(n+c.details.length-1)%c.details.length),'上一朵','action')+anchor(path(k,part,(n+1)%c.details.length),'下一朵','action')+'</div>'
 return html
}
function rail(k,c,part,n){
 let ch=c.checks
 if(part==='photo'){
  let t=c.shots[n],l=t.lines,arr=t.compare['核查'],e=l.points.filter(x=>x[4]==='核查'&&x[3]!=null).map(x=>Math.abs(x[3]))
  return tag('同机位对照')+'<h2>'+esc(c.photos[n].purpose)+' · '+esc(t.ref)+'</h2><div class="pills">'+join(c.shots.map((s,i)=>'<a href="'+path(k,'photo',i)+'"'+active(n,i)+'>'+s.ref+'</a>'))+'</div>'+values([['参与定位',t.fit.n+' 点'],['留作核查',t.check.n+' 点'],['遮挡排除',t.hidden+' 点'],['核查均距',num(t.check.mean)+' px'],['檐线核查均差',num(e.reduce((a,b)=>a+b,0)/e.length)+' px']])+'<p class="auxText">核查点均距从初版的 '+num(arr[1])+' px 到锁定机位换模的 '+num(arr[2])+' px，再到重新拟合后的 '+num(t.check.mean)+' px。各阶段使用相同点位。</p>'+jump('#/method','计算口径与局限')
 }
 let item=c.parts[part==='detail'?'bracket':part]
 if(item){
  return tag(item.level)+'<h2>'+esc(item.title)+'</h2><p>'+esc(item.body)+'</p><div class="rule"></div><p class="fine">'+esc(item.loc)+'</p>'+refs(item)+(part==='bracket'?anchor(path(k,'detail'),'查看 '+c.details.length+' 种局部示例 →','action solid'):jump(path(k,'photo',0),'与照片对读'))
 }
 return tag('形制与尺度')+'<h2>'+esc(c.roof)+' · '+esc(c.size)+'</h2><p>'+esc(c.clue)+'</p>'+
 values([[k==='ta'?'底层尺度':'柱网尺寸',c.span],['铺作组数',ch.assemblies+' 组'],['可看局部',c.details.length+' 种'],['参考机位','2 处']])+
 '<div class="factRow"><a href="#/library/'+k+'"><b>'+c.ids.length+'</b>条出处</a><a href="'+path(k,'refs')+'"><b>'+(c.photos.length+c.figs.length)+'</b>项图像</a></div>'+
 anchor(path(k,'bracket'),ic('book')+' 查阅铺作依据','action solid')+anchor(path(k,'refs'),'全部建模依据　↓','action')
}
function reading(k,c,part,n){
 if(part==='photo'){
  let t=c.shots[n]
  return h2('逐点复核',anchor('./tables/points.csv','下载 CSV ↓','jump'))+'<p class="fine">点击点名查看对应位置。点距按二维欧氏距离计算，向右、向下为正。遮挡点仅在逐点表中保留编号。</p>'+
  table(['点位','类型','分组','照片坐标','模型投影','点距 px'],t.points.map((p,i)=>['<button data-pin="'+i+'">'+esc(p.code+' · '+p.name)+'</button>',esc(p.family),p.role,p.x+' , '+p.y,num(p.u,1)+' , '+num(p.v,1),num(p.error)]),'tight')+
  '<details><summary>同一横坐标的檐线偏差 · '+t.lines.count+' 个读数</summary>'+table(['檐层','横坐标 x','照片 y','垂直偏差 px','分组'],t.lines.points.map(([a,b,c,d,e])=>[a,b,c,d??'越界',e]))+'</details>'
 }
 let key=part==='detail'?'bracket':part
 if(c.parts[key]){
  let a=c.parts[key]
  return h2('采用值与来源',jump('#/library/'+k,'查看本栋索引'))+table(['项目','采用值','性质'],a.values.map(r=>r.map(esc)))+'<div class="refGrid">'+join(Array.from(new Set(a.refs.map(r=>r.id).filter(code=>S[code]))).map(sourceCard))+'</div><div class="note">复核范围　'+esc(c.doubt)+'</div>'
 }
 return '<div class="reading"><div>'+tag('采用尺度')+'<h2>'+esc(c.name)+'</h2><p>'+esc(c.used)+'</p>'+jump(path(k,'column'),'查柱网与分间')+'</div><div>'+tag('判断边界')+'<p>'+esc(c.doubt)+'</p>'+jump(path(k,'photo',0),'核对照片与偏差')+'</div></div>'+h2('构件与出处',jump('#/library/'+k,'检索本栋'))+
 '<div class="refGrid">'+join(Object.entries(c.parts).map(([id,p])=>'<div class="refCard"><div class="stack"><span class="letter">'+p.label+'</span><span class="kind">'+p.level+'</span>'+jump(path(k,id),'分层看')+'</div><h3>'+anchor(path(k,id),esc(p.title))+'</h3><p>'+esc(p.loc)+'</p>'+refs(p)+'</div>'))+'</div>'
}
function showCase(k,part,n){
 if(!order.includes(k))k='guan'
 let c=C[k],toRefs=part==='refs'
 if(![...Object.keys(modes),...Object.keys(subjects),'detail'].includes(part))part='overview'
 n=Number.isInteger(+n)&&+n>=0&&+n<(part==='detail'?c.details.length:2)?+n:0
 document.title=c.name+' · 中式营造'
 const left='<aside class="sidebar"><div class="eyebrow"><a href="#/liao">八大辽构</a><span class="num">'+pad(order.indexOf(k)+1)+' / 08</span></div><div class="monuments">'+join(order.map((id,i)=>'<a class="monument" href="'+path(id,part==='detail'?'bracket':part)+'"'+active(k,id)+'><img src="'+src(id,'thumb')+'" alt=""><span><b>'+esc(C[id].name)+'</b><small>'+esc(C[id].addr)+'</small></span></a>'))+'</div></aside>'
 const header='<div class="titleRow"><div><div class="crumb"><span class="number">图录 '+pad(order.indexOf(k)+1)+'</span><i></i>'+esc(c.addr)+'<i></i>'+(c.date==='辽'?'辽代':'辽 · '+esc(c.date)+' 年')+'</div><h1>'+esc(c.name)+'</h1></div>'+share+'</div>'
 const bar='<div class="modes">'+join(Object.entries(modes).map(([i,t])=>'<a href="'+path(k,i)+'"'+active(part,i)+'>'+(i==='photo'?ic('photo')+' ':'')+t+'</a>'))+'</div>'
 el.innerHTML='<div class="caseLayout">'+left+'<article class="mainCase">'+header+'<div class="deck"><div class="stageArea">'+mediaArea(k,c,part,n)+bar+'</div><aside class="rail">'+rail(k,c,part,n)+'</aside></div>'+tabs(k,part,n)+reading(k,c,part,n)+caseSources(k)+'</article></div>'
 if(part==='overview')turntable(k)
 if(part==='photo')compare(c.shots[n])
 if(part==='detail')$('#sample').onchange=e=>location.hash=path(k,'detail',e.target.value)
 const list=$('.monuments'),focus=$('.monument[aria-current]')
 if(list.scrollWidth>list.clientWidth)list.scrollLeft=focus.offsetLeft-list.offsetLeft-(list.clientWidth-focus.offsetWidth)/2
 $('.enlarge').onclick=()=>{
  const panel=$('#zoomContent');panel.replaceChildren()
  if(part==='photo'){
   let copy=$('.stackPhoto').cloneNode(true)
   copy.querySelectorAll('[id]').forEach(t=>t.removeAttribute('id'))
   const t=c.shots[n],w=Math.min(innerWidth*.90,innerHeight*.85*t.w/t.h,1390)
   Object.assign(copy.style,{width:w+'px',height:w*t.h/t.w+'px'})
   panel.append(copy)
  }else{
   let img=new Image();img.src=$('#view').src;img.alt=$('#view').alt;panel.append(img)
  }
  dialog.showModal()
 }
 if(toRefs)$('#refs').scrollIntoView({block:'start'})
}
let dispose=()=>{},notifier=0
function turntable(k){
 const pane=$('.canvas'),img=$('#view'),slider=$('#angle'),degree=$('#deg')
 let angle=3,start=null,pending=0
 const show=(v,hero=false)=>{
  angle=(v%36+36)%36;slider.value=angle*10;degree.textContent=(hero?27:angle*10)+'°'
  let req=++pending,pic=new Image();pic.decoding='async'
  pic.onload=()=>{if(req===pending){img.src=pic.src;$('.corner').textContent=hero?'轴测视图':'旋转视图'}}
  pic.src=src(k,hero?'hero':'v'+angle)
 }
 slider.oninput=()=>show(+slider.value/10)
 $('#reset').onclick=()=>show(3,true)
 pane.onpointerdown=e=>{if(e.button!==0)return;start=[e.clientX,angle];pane.setPointerCapture(e.pointerId)}
 pane.onpointermove=e=>{if(!start)return
  let n=Math.round((start[0]-e.clientX)/(pane.clientWidth/26))
  if((start[1]+n+3600)%36!==angle)show(start[1]+n)
 }
 pane.onlostpointercapture=pane.onpointercancel=pane.onpointerup=()=>{start=null}
 pane.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')show(3,true);else show(angle+(e.key==='ArrowLeft'?-1:1))}
 }
 dispose=()=>{pending++}
}
function compare(t){
 const area=$('#camera'),stack=$('.stackPhoto'),overlay=$('#compareModel'),svg=$('#pins'),split=$('.splitMark'),slider=$('#blend')
 let wipe=true,pins=true,line=false,sel=-1
 const size=()=>{
  const w=Math.min(area.clientWidth,t.w*area.clientHeight/t.h)
  Object.assign(stack.style,{width:w+'px',height:w*t.h/t.w+'px'})
 }
 const observer=new ResizeObserver(size);observer.observe(area);size()
 const draw=()=>{
  let a=Number(slider.value)
  split.hidden=!wipe;split.style.left=a+'%'
  overlay.style.opacity=wipe?'1':String(1-a*.01)
  overlay.style.clipPath=wipe?'inset(0 0 0 '+a+'%)':'none'
  for(let [id,state] of Object.entries({wipe,fade:!wipe,pt:pins,eave:line}))$('#'+id).setAttribute('aria-pressed',String(state))
  const pin=(x,y,u,v,role,name)=>{
   let r=sel>=0?7:4
   return '<g><title>'+esc(name)+'</title><path d="M'+x+','+y+'L'+u+','+v+'" stroke="white" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(role==='定位'?'#63fff4':'#fff340')+'" stroke="#17241d" stroke-width="1.25"/><path d="M'+(u-r)+','+(v-r)+'l'+2*r+','+2*r+'m0,-'+2*r+'l-'+2*r+','+2*r+'" stroke="#ed213a" stroke-width="3"/></g>'
  }
  let shapes=[]
  if(pins)t.points.forEach((b,i)=>{if(sel<0||i===sel)shapes.push(pin(b.x,b.y,b.u,b.v,b.role,b.name))})
  if(line)for(const [name,x,y,d,r] of t.lines.points)if(d!=null)shapes.push(pin(x,y,x,y+d,r,name))
  svg.innerHTML=join(shapes)
  $$('[data-pin]').forEach(e=>{e.closest('tr').classList.toggle('focus',+e.dataset.pin===sel);e.setAttribute('aria-pressed',String(+e.dataset.pin===sel))})
 }
 slider.oninput=draw
 $('#wipe').onclick=()=>{wipe=true;draw()}
 $('#fade').onclick=()=>{wipe=false;draw()}
 $('#pt').onclick=()=>{pins=!pins;sel=-1;draw()}
 $('#eave').onclick=()=>{line=!line;draw()}
 $('#resetPhoto').onclick=()=>{slider.value=50;wipe=pins=true;sel=-1;line=false;draw()}
 $$('[data-pin]').forEach(b=>b.onclick=()=>{
  let j=+b.dataset.pin;sel=sel===j?-1:j;pins=true;line=false;draw()
  if(area.getBoundingClientRect().top<0)area.scrollIntoView({block:'center'})
 })
 let pressed=false
 function slide(e){const rect=stack.getBoundingClientRect();slider.value=Math.max(0,Math.min(100,(e.clientX-rect.left)/rect.width*100));draw()}
 area.onpointerdown=e=>{if(e.button===0&&wipe){pressed=true;area.setPointerCapture(e.pointerId);slide(e)}}
 area.onpointermove=e=>{if(pressed)slide(e)}
 area.onpointerup=area.onlostpointercapture=area.onpointercancel=()=>{pressed=false}
 dispose=()=>observer.disconnect()
 draw()
}
const {tang,song}=window.YZ.collections
const mark=(no,txt)=>'<div class="issue"><span>'+no+'</span><i></i>'+esc(txt)+'</div>'
const arrow='<svg aria-hidden="true" class="go" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 14h21m-7-7 7 7-7 7"/></svg>'
const heading=(label,txt,memo)=>'<div class="folioHead"><div>'+tag(label)+'<h1>'+esc(txt)+'</h1><p>'+esc(memo)+'</p></div>'+share+'</div>'
function bayGrid(t,small=false){
 // The drawing encodes a count of bays only. It never assigns real coordinates to columns.
 const W=t.width,D=t.depth,unit=small?37:Math.min(91,510/W,263/D),w=W*unit,d=D*unit
 const ox=(620-w)/2,oy=(368-d)/2-5,x=i=>ox+unit*i,y=i=>oy+unit*i
 let lines='',dots='',marks=''
 for(let a=0;a<=W;a++){
  lines+='<path d="M'+x(a)+' '+(y(0)-12)+'V'+(y(D)+12)+'"/>'
  for(let b=0;b<=D;b++)if(!a||!b||a===W||b===D)dots+='<circle cx="'+x(a)+'" cy="'+y(b)+'" r="5.8"/>'
 }
 for(let i=0;i<=D;i++)lines+='<path d="M'+(x(0)-12)+' '+y(i)+'H'+(x(W)+12)+'"/>'
 for(let i=0;i<W;i++)marks+='<text x="'+x(i+.5)+'" y="'+(y(D)+28)+'">'+(i+1)+'</text>'
 for(let i=0;i<D;i++)marks+='<text x="'+(x(W)+24)+'" y="'+(y(i+.5)+5)+'">'+(i+1)+'</text>'
 return '<svg class="baySketch" role="img" aria-label="'+esc(t.name)+'，面阔'+W+'间，进深'+D+'间，等距计数示意" viewBox="0 0 620 380" fill="none"><g stroke="currentColor" stroke-width="1" stroke-dasharray="5 5" opacity=".42">'+lines+'</g><rect x="'+ox+'" y="'+oy+'" width="'+w+'" height="'+d+'" stroke="currentColor" stroke-width="2"/><g fill="currentColor">'+dots+'</g><g text-anchor="middle" fill="currentColor" font-size="16">'+marks+'</g><g stroke="#cf815a" stroke-width="3.5"><path d="M'+(x(0)+10)+' '+y(D)+'H'+(x(W)-10)+'"/></g><path fill="#cf815a" d="M304 357l6-10 6 10z"/></svg>'
}
function bays(t,i=0){
 const w=t.width,g=375/(w+1),x=n=>260+(n-w*.5)*g,y=42+73*i
 return '<g fill="none" stroke="currentColor" stroke-width="1.35">'+
 '<path opacity=".67" stroke-dasharray="5 3" d="M72 '+(y+29)+'H448"/>'+
 join(range(w+1).map(k=>'<path d="M'+x(k)+' '+(y-8)+'v34m-3-34h6m-9 34h12m-10-4h8" />'))+
 '<path d="M'+(x(0)-16)+' '+(y-9)+'H'+(x(w)+16)+'m-4-5H'+(x(0)-12)+'"/>'+
 join(range(w).map(k=>'<path opacity=".72" stroke-width=".9" d="M'+(x(k)+5)+' '+(y+8)+'H'+(x(k+1)-5)+'m-4-3 4 3-4 3M'+(x(k)+9)+' '+(y+5)+'l-4 3 4 3"/>'))+
 '<text x="36" y="'+(y+11)+'" text-anchor="middle" font-size="19" stroke="none" fill="#ffd7aa">'+['三','五','七'][i]+'</text>'+
 '<text x="484" y="'+(y+11)+'" text-anchor="middle" font-size="14" stroke="none" fill="currentColor">'+t.date+'</text></g>'
}
const tangent='<svg class="tangInk" viewBox="0 0 520 226" role="img" aria-label="三、五、七间的正面分间示意">'+join(tang.map(bays))+'</svg>'
function home(){
 document.title='中式营造'
 const collection=(id,n,title,sub,caption,art)=>'<a href="#/'+id+'" class="folioTile tile-'+id+'"><div class="cover">'+art+'</div><div class="tileName"><span>'+n+'</span><h2>'+title+'</h2>'+arrow+'</div><p>'+sub+'</p><div class="folioMeta">'+caption+'</div></a>'
 el.innerHTML='<div class="portal"><section class="panorama"><img src="./peak.webp" alt=""><div class="headingArt"><p class="folioLine">中国古建筑研究图录</p><h1>中式营造</h1><p>从柱网到屋脊，读古建与画中楼阁。</p></div><a href="#/song/xishan" class="sceneLabel">范宽《溪山行旅图》 · 漫游场景 ↗</a></section>'+
 '<div class="volumes" aria-label="专题目录">'+
 collection('liao','壹','八大辽构','看木构分层，核对实景照片。','8 座建筑 · 61 组局部 · 16 个机位','<img src="'+src('guan','hero')+'" alt="独乐寺观音阁研究模型"><span class="coverNote">独乐寺观音阁</span>')+
 collection('tang','贰','唐构','三间、五间与七间殿堂对读。','南禅寺　·　广仁王庙　·　佛光寺',tangent)+
 collection('song','叁','走入宋画','循溪访山寺，沿汴河过虹桥。','溪山行旅图　·　清明上河图','<img src="./hongqiao.webp" alt="清明上河图漫游中的虹桥">')+
 '</div><section class="deskLinks">'+anchor('#/library',ic('find')+'<span><b>研究索引</b><small>查著录、图版、参数和馆藏</small></span>'+arrow)+
 anchor('#/method',ic('photo')+'<span><b>校准方法</b><small>核对机位、取点和测量偏差</small></span>'+arrow)+
 anchor('#/library/liao/法式',ic('book')+'<span><b>《营造法式》</b><small>查原书、卷次和大木图样</small></span>'+arrow)+'</section></div>'
}
function liaoPage(){
 document.title='八大辽构 · 中式营造'
 el.innerHTML='<article class="folio">'+heading('研究模型　/　壹','八大辽构','选择一座建筑，按构件查看模型、文献与照片。每座各有两个核对机位。')+
 '<div class="monumentShelf">'+join(order.map((k,i)=>{
 const t=C[k]
 return '<article class="plate">'+anchor(path(k),'<div class="plateImg"><img src="'+src(k,'hero')+'" alt="'+esc(t.name)+'模型"><span>'+pad(i+1)+'</span></div><h2>'+esc(t.name)+arrow+'</h2>')+
 '<p>'+esc(t.addr)+'　/　'+esc(t.roof)+'</p><div class="row">'+jump(path(k,'photo',0),'核对照片')+jump(path(k,'refs'),'建模依据')+'</div></article>'}))+
 '</div><div class="folioTrail">'+jump('#/method','复核方法')+jump('#/library/liao','辽构研究索引')+'</div></article>'
}
function collectionEntry(section,t){
 const k=section==='tang'?'唐构':'走入宋画',url='#/'+section+'/'+t.id
 return {id:t.id,kind:section,b:[section],data:[k,t.name,t.feature,t.body,t.limit,t.artist,t.date,t.era,t.form,t.addr,...t.sources.flatMap(s=>[s.name,s.who,s.scope])],render:()=>'<article class="refCard"><div class="stack"><span class="letter">'+k+'</span><span>'+esc(t.addr||t.artist)+'</span>'+jump(url,section==='tang'?'查分间':'读画')+'</div><h3>'+anchor(url,esc(t.name))+'</h3><p>'+esc(t.feature)+'</p><div class="folioRefs">'+join(t.sources.map(r=>ext(r.url,r.name,'inlineLink',r.who)))+'</div></article>'}
}
function papers(t){
 return '<div class="paperList">'+join(t.sources.map((a,i)=>'<article><span>'+pad(i+1)+'</span><div><h3>'+ext(a.url,a.name,'')+'</h3><div class="subtle">'+esc(a.who)+'</div><p>'+esc(a.scope)+'</p></div></article>'))+'</div>'
}
function tangPage(id){
 let t=tang.find(q=>q.id===id)??tang[0]
 document.title=(id===t.id?t.name+' · ':'')+'唐构 · 中式营造'
 el.innerHTML='<article class="folio">'+heading('文献研究　/　贰','唐构','比较三座殿堂的面阔和进深。示意图只表示分间数量，尚未建立实测模型。')+
 '<div class="tabStrip">'+join(tang.map(c=>'<a href="#/tang/'+c.id+'"'+active(t.id,c.id)+'><span>'+c.date+'</span>'+c.name+'</a>'))+'</div>'+
 '<div class="tangPlate"><div class="bayArt">'+mark(t.width+' × '+t.depth,'分间示意')+bayGrid(t)+'<p>正面朝下　·　小圆点标示分间交点　·　非比例图</p></div>'+
 '<section class="bayNotes">'+tag(t.addr)+'<h2>'+esc(t.name)+'</h2><p class="period">'+t.era+'（'+t.date+'） · '+t.event+'</p><p>'+esc(t.body)+'</p>'+values([['面阔',t.width+' 间'],['进深',t.depth+' 间'],['形制',t.form]])+
 '<p class="caveat">'+esc(t.limit)+'</p></section></div>'+
 h2('三殿对读',jump('#/library/tang','唐构索引'))+table(['殿堂','面阔','进深','观察要点'],tang.map(a=>[anchor('#/tang/'+a.id,a.name,'jump'),a.width+' 间',a.depth+' 间',a.feature]))+
 h2(t.name+' · 出处与原照')+papers(t)+'<div class="folioTrail">'+jump('#/liao','八大辽构')+jump('#/song','走入宋画')+'</div></article>'
}
function songPage(id){
 const focus=song.find(t=>t.id===id)
 document.title=(focus?focus.name+' · ':'')+'走入宋画 · 中式营造'
 el.innerHTML='<article class="folio">'+heading('绘画与空间　/　叁','走入宋画','选择一幅画，进入三维漫游、细赏与影厅。封面取自公开漫游场景，可对照下方馆藏记录读画。')+
 '<div class="songPair">'+join(song.map(t=>'<article class="scrollPlate" id="painting-'+t.id+'"><a class="scrollImage" target="_blank" rel="noopener noreferrer" href="'+esc(t.entry)+'" aria-label="进入'+t.name+'漫游"><img src="./'+t.cover+'.webp" alt="'+esc(t.alt)+'"><span>进入画卷　↗</span></a>'+
 '<div class="songTitle"><div>'+tag('北宋　/　'+t.artist+'　/　'+t.format)+'<h2>'+esc(t.name)+'</h2></div>'+ext(t.entry,'进入漫游','action solid')+'</div>'+
 '<p>'+esc(t.body)+'</p><p class="caveat">'+esc(t.limit)+'</p>'+h2('馆藏与场景出处')+papers(t)+'</article>'))+
 '</div><div class="folioTrail">'+jump('#/library/song','画卷索引')+jump('#/','回到首页')+'</div></article>'
 if(focus)$('#painting-'+focus.id).scrollIntoView({block:'start'})
}

const lists={all:'全部',part:'构件',...topics,photo:'照片',fig:'图版',tang:'唐构',song:'走入宋画'}
const entries=[]
for(let [id,t] of Object.entries(S)){
 entries.push({id,kind:t.kind,b:t.cases,data:[t.name,t.who,t.how,t.status,t.kind,id],render:()=>sourceCard(id)})
}
for(let [id,c] of Object.entries(C)){
 for(let [key,t] of Object.entries(c.parts)){
  entries.push({id:id+'-'+key,kind:'part',b:[id],data:[t.label,t.title,t.body,t.loc,t.values.flat().join(' '),...t.refs.map(t=>t.id)],render:()=>'<article class="refCard"><div class="stack"><span class="letter">'+t.label+'</span><span class="kind">'+t.level+'</span>'+jump(path(id,key),'看模型')+'</div><h3>'+anchor(path(id,key),esc(c.name+' · '+t.title))+'</h3><p>'+esc(t.body)+'</p>'+refs(t)+'</article>'})
 }
 c.photos.forEach((p,i)=>entries.push({id:p.id,kind:'photo',b:[id],data:[p.id,p.title,p.purpose,p.author,p.date,p.license],render:()=>'<div class="refCard">'+imgCard(id,p)+(i<2?jump(path(id,'photo',i),'查看叠图'):jump(path(id),'查看建筑'))+'</div>'}))
 for(let p of c.figs)entries.push({id:p.id,kind:'fig',b:[id],data:[p.id,p.title],render:()=>'<article class="refCard"><span class="letter">'+p.id+'</span><h3>'+ext(p.url,p.title,'')+'</h3>'+jump(path(id,'refs'),c.name+' · 图版出处')+'</article>'})
}
for(let [section,items]of Object.entries(window.YZ.collections))for(let t of items)entries.push(collectionEntry(section,t))
function normalize(s){
 return String(s).normalize('NFKC').toLowerCase().replaceAll('斗拱','斗栱').replaceAll('鬥栱','斗栱').replace(/華/g,'华').replace(/閣/g,'阁').replace(/門/g,'门').replace(/營/g,'营').replace(/觀/g,'观').replace(/釋/g,'释').replace(/塔刹/g,'塔刹')
}
for(let a of entries)a.hay=normalize([a.id,...a.data,...a.b.flatMap(b=>C[b]?['八大辽构',C[b].name,C[b].addr,C[b].roof,...C[b].keywords]:[b]),a.kind].join(' '))
function downloads(){
 return '<div class="downloads">'+join(Object.entries({collections:'唐构与宋画',dimensions:'建模参数',sources:'文献著录',figures:'图像索引',points:'逐点偏差',cameras:'固定机位对照',eaves:'檐线偏差',index:'完整索引 JSON'}).map(([f,n])=>'<a class="action" href="./tables/'+f+(f==='index'?'.json':'.csv')+'" download>'+n+' ↓</a>'))+'</div>'
}
function library(b,kind,search,focus){
 let building=[...order,'liao','tang','song'].includes(b)?b:'all',topic=Object.hasOwn(lists,kind)?kind:'all'
 document.title='研究索引 · 中式营造'
 el.innerHTML='<article class="wide">'+tag('文献、图像与模型')+'<div class="titleRow"><h1>研究索引</h1>'+share+'</div><p class="fine">按建筑、画卷、作者、构件或图号查询。八大辽构含 '+T.sources+' 条文献与技术著录、'+T.photos+' 项参考照片、'+T.figs+' 幅图版索引及 48 组构件说明。另收唐构三殿和两幅宋画的资料与出处。</p><div class="filters"><label class="input">'+ic('find')+'<input type="search" placeholder="如　善化寺 斜栱、梁思成、Z137、材分" aria-label="研究资料检索" id="query"></label><select class="filter" id="building" aria-label="建筑筛选"><option value="all">全部板块</option><option value="liao">八大辽构</option><option value="tang">唐构</option><option value="song">走入宋画</option><optgroup label="单座辽构">'+join(order.map(id=>'<option value="'+id+'">'+C[id].name+'</option>'))+'</optgroup></select><select class="filter" id="type" aria-label="资料类型">'+join(Object.entries(lists).map(([k,v])=>'<option value="'+k+'">'+v+'</option>'))+'</select></div><div class="pills" id="topics"></div><div class="libSum"><span aria-live="polite" id="count"></span><button id="clear" class="jump">重置筛选</button></div><div class="libraryRows" id="results"></div>'+h2('研究表格')+downloads()+'</article>'
 const q=$('#query'),buildingEl=$('#building'),typeEl=$('#type')
 q.value=search||'';buildingEl.value=building;typeEl.value=topic
 function refresh(save=true){
  let term=normalize(q.value.trim()),parts=term.split(/\s+/),id=buildingEl.value
  let eligible=entries.filter(r=>(id==='all'||(id==='liao'?!['song','tang'].includes(r.kind):r.b.includes(id)))&&parts.every(s=>r.hay.includes(s)))
  let tag=typeEl.value
  let visible=eligible.filter(r=>tag==='all'||tag===r.kind).sort((a,b)=>Number(normalize(b.id)===term)-Number(normalize(a.id)===term))
  $('#topics').innerHTML=join(Object.entries(lists).map(([k,v])=>{
   let n=eligible.filter(r=>k==='all'||r.kind===k).length
   return '<button data-t="'+esc(k)+'"'+active(tag,k)+'>'+esc(k==='all'||k==='part'||k==='fig'||k==='photo'||k==='tang'||k==='song'?v:k)+' '+n+'</button>'
  }))
  $('#count').textContent='找到 '+visible.length+' 项'+(id==='all'?'':' · '+first(id))
  $('#results').innerHTML=join(visible.map(a=>a.render()))||'<p class="empty">没有符合条件的记录。可减少关键词或重置筛选。</p>'
  if(save){
   let hash='#/library/'+id+'/'+encodeURIComponent(tag)+'/'+encodeURIComponent(q.value.trim())
   try{history.replaceState(null,'',hash)}catch{}
  }
 }
 q.oninput=buildingEl.onchange=typeEl.onchange=()=>refresh()
 $('#topics').onclick=e=>{if(e.target.dataset.t){typeEl.value=e.target.dataset.t;refresh()}}
 $('#clear').onclick=()=>{q.value='';buildingEl.value=typeEl.value='all';refresh();q.focus()}
 refresh(false)
 if(focus)q.focus()
}
function sourceView(id){
 if(!Object.hasOwn(S,id))return library()
 let a=S[id];document.title=a.name+' · 中式营造'
 let links=[]
 for(let k of a.cases){
  let c=C[k]
  for(let [subject,t] of Object.entries(c.parts)){
   let used=t.refs.filter(p=>p.id===id)
   if(used.length)links.push('<div class="refCard"><div class="stack"><span class="letter">'+t.label+'</span><span>'+esc(c.name)+'</span>'+jump(path(k,subject),'看构件')+'</div><h3>'+anchor(path(k,subject),esc(t.title))+'</h3><p>'+esc(t.loc)+'</p>'+refs({refs:used})+'</div>')
  }
 }
 el.innerHTML='<article class="wide sourcePage"><p>'+anchor('#/library','← 返回研究索引','jump')+'</p>'+tag(id+' · '+a.kind+' · '+a.status)+'<h1>'+esc(a.name)+'</h1><p class="fine">'+esc(a.who)+'</p><p>'+esc(a.how)+'</p>'+ext(a.url,'打开来源','action solid')+share+(a.note?'<div class="note">'+esc(a.note)+'</div>':'')+'<div class="biblio">'+join((a.other||[]).map(([label,u])=>ext(u,label)))+'</div>'+h2('关联位置')+'<div class="biblio">'+join(a.cases.map(k=>anchor(path(k,'refs'),esc(C[k].name))))+'</div><div class="refGrid">'+join(links)+'</div>'+(!links.length?'<p class="fine">'+(a.cases.length?'用于书目、沿革或对照。该条没有直接确定本版构件尺寸。':'用于跨建筑的制度比较或技术调研。')+'</p>':'')+'</article>'
}
function method(section){
 document.title='校准方法 · 中式营造'
 const n=T.total
 let sheets=order.flatMap(k=>C[k].shots.map((t,j)=>{
  let a=t.compare['核查']
  return [anchor(path(k,'photo',j),esc(C[k].name)+' · '+t.ref),t.fit.n+' / '+t.check.n+' / '+t.hidden,num(a[1]),num(a[2]),num(t.check.mean),num(t.lines.mae)]
 }))
 let groups=order.map(k=>{
  let ch=C[k].checks
  return [anchor(path(k,'bracket'),esc(C[k].name)),ch.assemblies,ch.detached,ch.solids.toLocaleString('en-US'),ch.components,ch.faces,ch.above,ch.outside]
 })
 let families=Object.entries(T.groups).map(([k,r])=>[k,r.visible.n,num(r.visible.mean),num(r.visible.median),num(r.visible.max),r.check.n,r.check.n?num(r.check.mean):'—'])
 const s='<article class="wide method">'+tag('研究方法 · '+version)+'<div class="titleRow"><h1>从出处到构件，再回到照片</h1>'+share+'</div>'+
 '<p>这套图录呈现八座建筑的研究模型。每座按现有调查、修缮资料、历史照片与现状照片分别取舍。整座、分层和斗栱近景均由同一套构件生成器离屏绘制。转台提供 36 个角度，初始轴测另取一帧。可编辑模型和生成程序不在公开站分发。</p>'+
 '<div class="summaryBand">'+join([[8,'座木构建筑'],[16,'个实景机位'],[n.check.n,'个核查地标'],[T.detail,'个斗栱局部示例']].map(([a,b])=>'<div><strong>'+a+'</strong><span>'+b+'</span></div>'))+'</div>'+
 '<h2>一　取值分层</h2><p>优先记录实测表的起止面、测次和单位。研究复原注明作者的模型，历史调查注明识别文本或图版范围。图像估读、对称补足、程序插值和存在异说的做法分别列出。只知书目或摘要的条目用于追查来源。</p>'+
 '<p>辽代木构逐座处理。宋代李诫《营造法式》用来解释材分、铺作和举折，清代斗口与斗科不直接代入。卷四常用的 15 分 × 10 分材截面是比较对象，薄伽教藏殿依具体研究采用不同分法。后世录文、清代传本、近现代注释与旧调查按版本分列。</p><div class="biblio">'+join(['AE','AF','YS30','YS31','AJ','BK2'].map(k=>anchor(sourceUrl(k),esc(S[k].name))))+'</div>'+
 '<p>歇山檐坡在山花边界收束，檐槫位置与椽架折点共同约束瓦皮。庑殿以四坡共享角脊，奉国寺按不等架距重排。木塔每层单设柱圈和檐层。模型保留彩画、瓦垄与斗耳的概化，没有逐榫复原。</p>'+
 '<h2>二　校准与误差</h2><p>每张照片等比换算至 800 像素宽。按可见柱头、柱脚、檐角、屋脊等设置同名点，估计相机朝向、距离、焦距和主点。几何采用同一份模型。定位点 '+n.fit.n+' 个，另留 '+n.check.n+' 个核查点，'+n.hidden+' 个遮挡点不评分。照片参与过建模取舍，结果只反映图像对照，不能当作独立盲测、实物长度误差或现场验收。</p>'+
 '<p>点距为照片坐标和模型投影之间的二维欧氏距离，按有效点等权平均。所有核查点均距由 '+num(T.checks['核查'][1])+' px，变为固定相机换模后的 '+num(T.checks['核查'][2])+' px。当前机位重新拟合后为 '+num(n.check.mean)+' px，中位数 '+num(n.check.median)+' px，最大值 '+num(n.check.max)+' px。分阶段旧表按百分位小数存档，存在微小舍入差。</p>'+
 '<p>另外在瓦口外缘手读 '+T['全部'][0]+' 个位置。每一层自左向右交替取样，'+T['定位'][0]+' 个加入机位拟合，'+T['核查'][0]+' 个保留作檐线核查。按固定横坐标与前方瓦皮边缘求交，核查读数的平均绝对纵差为 '+num(T['核查'][1])+' px。点距和檐线纵差分开报告。</p>'+
 table(['建筑与机位','定位 / 核查 / 遮挡','初版 px','固定机位 px','重拟机位 px','檐线全样本 px'],sheets,'tight')+
 '<p class="fine">每行前三列误差均指核查地标，最后一列含该张照片全部檐线读数。点击建筑名回到对应机位。善化寺吻距、阁院寺近景透视、木塔两种总高及奉国寺全景拼接仍需进一步核对。</p>'+
 table(['构件','可见点','均距 px','中位 px','最大 px','核查点','核查均距 px'],families,'tight')+
 '<h2>三　几何复验</h2><p>共检查 '+T.sets+' 组铺作和 '+T.levels+' 道檐面。检查上下承接、组内连通，并把柱、梁、门窗与匾板加入接地连通检查。逐三角形比较梁架及铺作与对应外层瓦皮的重叠投影，纵向超出 2 mm 记为穿出。塔心、腰檐内空以及外檐水平边界之外的顶点不在该比较范围。</p>'+
 table(['建筑','铺作组','接触异常','含门窗实体','连通分量','檐面','穿出','外伸最大 m'],groups,'tight')+
 '<p>分解视图人为拉开间距，接触检查只针对合拢状态。铺作组含隐出和模型化附角。实体检查只纳入有体积的建模件，外伸值记录超出投影边界的水平距离。连通不证明内部没有搭接，也不能证明榫卯、承载、安全或修缮方案成立。</p>'+
 '<h2>四　表格和引用</h2><p>资料索引包含图版题名和原站链接、构件说明、采用值、点位分组及计算结果。引用时请保留单体、构件、资料版本和判定性质，直接链接可用页面的复制按钮获取。</p>'+downloads()+
 '<h2 id="rights">五　使用范围与署名</h2><p>项目图录、模型推演和页面设计由 Nankong 整理。文献链接指向外部网站，全文获取遵守各发布方规则。两幅宋画封面取自 Nankong 已公开的《走入宋画》场景，唐构仅作分间示意。图谱仅作引文定位，未将原书图版、受限全文或完整模型复制到本站。研究和图像的原作者与许可可从各建筑的“全部建模依据”查阅。</p><p>'+T.public+' 张公开照片经等比缩放和 WebP 转码，部分在页面中叠加标点和模型。照片与相关合成视图沿用各图标明的许可。其他图像仅链接原站。'+jump('#/library/all/photo','逐图查看作者与许可')+'</p><p>合作与下载申请可联系 <a href="mailto:archseuyang@163.com">archseuyang@163.com</a>。</p></article>'
 el.innerHTML=s
 if(section==='rights')$('#rights').scrollIntoView()
}
function navigate(){
 dispose();dispose=()=>{}
 if(dialog.open)dialog.close()
 let [view,k,part,n]=location.hash.replace(/^#\/?/,'').split('/').map(t=>{try{return decodeURIComponent(t)}catch{return ''}})
 if(view==='content'){$('#content').focus();return}
 const nav=view==='method'?'navMethod':['library','search','source'].includes(view)?'navLibrary':view==='tang'?'navTang':view==='song'?'navSong':['liao','case'].includes(view)?'navCase':'navHome'
 for(let a of $$('nav a')){if(a.id===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}

 window.scrollTo(0,0)
 if(view==='liao')liaoPage()
 else if(view==='song')songPage(k)
 else if(view==='tang')tangPage(k)
 else if(view==='method')method(k)
 else if(view==='search'||view==='library')library(k,part,n,view==='search')
 else if(view==='source')sourceView(k)
 else if(view==='case')showCase(order.includes(k)?k:'guan',part,n)
 else home()
}
$('#version').textContent='v'+window.YZ.siteVersion
$('.dismiss').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
document.addEventListener('click',async e=>{
 const jsonButton=e.target.closest('a[download][href$="index.json"]')
 if(jsonButton){
  e.preventDefault()
  const blob=new Blob([JSON.stringify(window.YZ,null,1)+'\n'],{type:'application/json;charset=utf-8'})
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download='index.json';document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
  return
 }
 if(e.target.closest('.skip')){e.preventDefault();el.focus();return}
 if(!e.target.closest('[data-share]'))return
 const url=location.protocol==='file:'?'https://dashizhihuan2018-source.github.io/zhongshi-yingzao/'+location.hash:location.href
 const note=$('#notice')
 try{await navigator.clipboard.writeText(url);note.textContent='当前链接已复制'}catch{note.textContent=url}
 clearTimeout(notifier);notifier=setTimeout(()=>{note.textContent=''},3600)
})
document.addEventListener('keydown',e=>{
 if(e.key!=='/'||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||dialog.open)return
 e.preventDefault()
 if($('#query'))$('#query').focus()
 else location.hash='#/search'
})
window.addEventListener('hashchange',navigate);navigate()
})()

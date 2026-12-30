// Copyright © 2026 Nankong. 保留所有权利
'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const num=n=>String(n).padStart(2,'0'), url=id=>'./media/'+id+'.webp'
const reader=$('#reader'),catalog=$('#catalog'), zoom=$('#zoom'),pane=$('#pane')
const seq=chapters.flatMap(([id,name,steps],c)=>steps.map((data,n)=>({id:id+'-'+(n+1),c,name,n,data})))
const baseTitle=document.title, key='nk-housing-course-v1'
let current, saved, alertTimer
try{saved=seq.find(s=>s.id===localStorage.getItem(key))}catch{}
function inform(message){
 $('#status').textContent=message
 clearTimeout(alertTimer)
 alertTimer=setTimeout(()=>$('#status').textContent='',2200)
}
function resume(s){
 if(!s)return
 $('#start').href='#'+s.id
 $('#start').innerHTML='继续学习 · '+num(s.c+1)+' <span>→</span>'
}
resume(saved)
function pageLink(sel,target,label){
 const a=$(sel);a.href='#'+target;a.textContent=label
}
function tag(s){
 if(s.id==='furniture-3')return '正式网页 · 101'
 if(s.id==='sun-2')return 'Mac 113 本机版 · 教学示意'
 if(s.id==='sun-3')return '专项验证 · 逐户复核'
 if(s.id==='sun-4')return '独立复算 · 设计筛选'
 return '全流程 R6 · 独立试用'
}
function photo(id,caption,hot){
 return '<button class="photo" data-full="'+id+'" aria-label="放大查看，'+caption+'"><img loading="lazy" src="'+url(id)+'" alt="'+caption+'">'+
 (hot?'<span class="pin" style="left:'+hot[0]+'%;top:'+hot[1]+'%"></span>':'')+'</button>'
}
function buttons(items,active=0){
 return '<div class="options">'+items.map((n,i)=>'<button aria-pressed="'+(active===i)+'">'+n+'</button>').join('')+'</div>'
}
function bindOptions(el,fn){
 const btns=all(el+' .options button')
 btns.forEach((b,i)=>b.onclick=()=>{btns.forEach(btn=>btn.setAttribute('aria-pressed',btn===b));fn(i)})
}
function render(s){
 current=s
 const [title,img,cap,point,one,two,check,extra]=s.data
 const idx=seq.indexOf(s), prev=seq[idx-1], next=seq[idx+1]
 const group=seq.filter(t=>s.c===t.c)
 $('#rail').innerHTML=chapters.map(([id,n],c)=>'<a href="#'+id+'-1" '+(c===s.c?'aria-current="step"':'')+'><b>'+num(c+1)+'</b>'+n+'</a>').join('')
 $('#location').textContent='第 '+num(s.c+1)+' 章　/　'+s.name+'　·　'+(s.n+1)+' / '+group.length+'　⌄'
 $('#label').textContent=tag(s)
 $('#title').textContent=title
 $('#instructions').innerHTML='<p>'+one+'</p><p>'+two+'</p>'
 $('#check').innerHTML='<strong>核对</strong>'+check
 const stage=$('#stage')
 stage.innerHTML='<div id="visual"></div><div class="row fig"><span>'+cap+'</span></div>'
 const visual=$('#visual')
 if(img==='compare')compare(visual)
 else if(img==='sunChart')chart(visual)
 else if(img==='distance')distance(visual)
 else {
   visual.innerHTML=photo(img,cap,point)
   $('.fig').insertAdjacentHTML('beforeend','<button class="enlarge" data-full="'+img+'">定位放大 ⤢</button>')
 }
 $('#extra').innerHTML=''
 if(extra)augment(extra)
 pageLink('#prev',prev?prev.id:'top',prev?'← 上一步':'← 首页')
 pageLink('#next',next?next.id:'top',!next?'完成学习 ↑':next.c!==s.c?'下一章 · '+next.name+' →':'下一步 →')
 $('#steps').innerHTML=group.map((item,i)=>'<a href="#'+item.id+'" '+(item===s?'aria-current="step"':'')+'><b>'+num(i+1)+'</b>'+item.data[0]+'</a>').join('')
}
function compare(el){
 el.innerHTML='<div class="split"><img src="'+url('before')+'" alt="原来的卧室窗"><img src="'+url('after')+'" alt="窗洞右移 300 毫米后"><i></i><input type="range" aria-label="左侧改前画面占比" min="0" max="100" value="44"></div>'+buttons(['改前','拖动对照','改后'],1)
 const slider=$('.split input')
 function change(){
  $('.split').dataset.side=slider.value
  $('.split').style.setProperty('--cut',slider.value+'%')
  all('#visual .options button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(slider.value==='100'?0:slider.value==='0'?2:1)))
 }
 slider.oninput=change
 bindOptions('#visual',i=>{slider.value=[100,44,0][i];change()})
 change()
 $('.fig').insertAdjacentHTML('beforeend','<div class="fullPair"><button data-full="before">改前全图</button><button data-full="after">改后全图</button></div>')
}
function distance(el){
 el.innerHTML='<form id="practice"><div class="eyebrow">窗位练习　/　卧室</div><h3>向右移 300 毫米</h3><div class="wall"><i></i><b></b></div><div class="row"><small>本户左边界</small><small>卧室右墙</small></div><label for="axis">窗中心距本户左边界（mm）</label><div class="entry"><input id="axis" value="2000" type="number" step="1" inputmode="numeric" required><button>检查位置</button></div><output for="axis" aria-live="polite">虚线为原窗中心，实线为输入位置。</output></form>'
 const input=$('#axis')
 $('#practice').onsubmit=e=>{
  e.preventDefault()
  const n=input.valueAsNumber, valid=Number.isInteger(n)&&n>1000&&n<3000
  $('#practice output').textContent=!valid?'本例窗宽 2,000 毫米。请把整扇窗留在卧室内，输入 1,001 至 2,999 的整数。':n===2300?'正确，窗中心右移 300 毫米。下一步复核当前日照。':n===2000?'仍在原位，请在 2,000 的基础上加 300。':'现在向'+(n<2000?'左':'右')+'移了 '+Math.abs(n-2000)+' 毫米。再试一次。'
  if(valid)$('.wall b').style.left=n/40+'%'
 }
}
function chart(el){
 el.innerHTML='<div class="plot">'+buttons(['原场景','模拟遮挡 18 m'],1)+'<div id="bars" aria-live="polite"></div><div class="legend">虚线为本例目标 120 分钟　·　单位为分钟</div></div>'
 function draw(i){
  $('#bars').innerHTML=(i?[[124,110],[305,305]]:[[360,360],[360,360]]).map(([x,y],j)=>'<h3>3 层 0'+(j+1)+' 户</h3>'+[x,y].map((n,k)=>'<div class="measure"><span>改'+(k?'后':'前')+'</span><div><b class="'+(n<120?'low':k?'new':'')+'" style="width:'+n/3.6+'%"></b></div><strong>'+n+'</strong></div>').join('')).join('')
 }
 bindOptions('#visual',draw);draw(1)
}
function augment(id){
 const el=$('#extra')
 if(id==='styles'){
  el.innerHTML='<a class="solid" href="https://housingdesign.maip.top/" target="_blank" rel="noopener">去正式网页跟练 ↗</a>'
  $('#stage').insertAdjacentHTML('beforeend','<div id="styles"><img alt="宜家风格的沙发" src="'+url('ikea')+'">'+buttons(['宜家','北欧','中式','日式'])+'</div>')
  bindOptions('#styles',i=>{const pic=$('#styles img');pic.src=url(['ikea','nordic','chinese','japanese'][i]);pic.alt=['宜家','北欧','中式','日式'][i]+'风格的沙发'})
 }else if(id==='road'){
  $('#stage').insertAdjacentHTML('beforeend','<div class="road"><label for="walk">单侧人行道 <output id="width"></output></label><input id="walk" type="range" min="1" max="4" step=".1" value="2"><span id="total"></span></div>')
  const walk=$('#walk')
  function calc(){
   $('#width').textContent=(+walk.value).toFixed(1)+' m'
   $('#total').textContent='总宽 '+(9+2*walk.value).toFixed(1)+' m'+(walk.value==='2.4'?' ✓':'')
  }
  walk.oninput=calc;calc()
 }else if(id==='floor')el.innerHTML='<button class="solid" data-full="floor">查看整层分户图 ⤢</button>'
 else if(id==='skip')el.innerHTML='<a href="#save-1" class="solid">R6 继续存版 →</a>'
 else {
  const save=id==='saveQuiz'
  el.innerHTML='<div class="quiz"><h3>'+(save?'恢复旧版本后，手动版本会增加吗？':'两扇窗的日照可以相加吗？')+'</h3>'+buttons(save?['会','不会']:['可以','不能'],-1)+'<output aria-live="polite"></output></div>'
  bindOptions('#extra',i=>$('.quiz output').textContent=(i?'答对了。':'再想一想。')+(save?'恢复只载入工作稿，手动保存才增加版本。':'本例取同一户的最佳单窗，不能合计时长。'))
 }
}
function listLessons(){
 const q=$('#catalog input').value.trim().toLowerCase().replace(/[\s,，]/g,'')
 const matches=seq.filter(t=>(t.name+tag(t)+t.data.join('')).toLowerCase().replace(/[\s,，]/g,'').includes(q))
 $('#results').innerHTML=matches.length?matches.map(s=>'<a href="#'+s.id+'" '+(s===current?'aria-current="step"':'')+'><b>'+num(s.c+1)+' '+s.name+'</b><span>'+s.data[0]+'</span><small>↗</small></a>').join(''):'<p>没有找到这个步骤，试试「窗」或「家具」。</p>'
 $('#results').scrollTop=0
}
function directory(){
 $('#catalog input').value='';listLessons()
 catalog.showModal();$('#catalog input').focus()
}
all('.openIndex').forEach(b=>b.onclick=directory)
$('#catalog input').oninput=listLessons
$('#clear').onclick=()=>{$('#catalog input').value='';listLessons();$('#catalog input').focus()}
let scale=1,focusPoint=[50,50]
function size(factor,center){
 const img=$('#pane img')
 if(!img?.naturalWidth)return
 const x=center?focusPoint[0]/100:(pane.scrollLeft+pane.clientWidth/2)/img.width
 const y=center?focusPoint[1]/100:(pane.scrollTop+pane.clientHeight/2)/img.height
 scale=Math.max(1,Math.min(7,factor))
 const target=Math.min(pane.clientWidth,pane.clientHeight*img.naturalWidth/img.naturalHeight)*scale
 img.style.width=Math.floor(target)+'px'
 pane.scrollLeft=x*img.width-pane.clientWidth/2
 pane.scrollTop=y*img.height-pane.clientHeight/2
 $('#minus').disabled=scale===1;$('#plus').disabled=scale===7
}
function full(id){
 const label={before:'改前 · 第三层最左窗',after:'改后 · 第三层最左窗',floor:'3 层 · 整层分户图'}[id]||current.data[2]
 focusPoint=id==='floor'?[29,60]:current.data[3]||[19.5,67]
 $('#zoomTitle').textContent=label
 pane.innerHTML=''
 zoom.showModal()
 const img=new Image();img.alt=label;img.draggable=false
 img.onload=()=>{if(zoom.open&&img.isConnected)size(id==='floor'?1:pane.clientWidth<660?3.4:1.75,true)}
 pane.append(img);img.src=url(id)
}
let grip
pane.onpointerdown=e=>{
 if(e.pointerType!=='mouse')return
 grip=[e.clientX+pane.scrollLeft,e.clientY+pane.scrollTop]
 pane.setPointerCapture(e.pointerId)
}
pane.onpointermove=e=>{
 if(!grip)return
 pane.scrollLeft=grip[0]-e.clientX;pane.scrollTop=grip[1]-e.clientY
}
pane.onlostpointercapture=()=>{grip=null}
$('#plus').onclick=()=>size(scale*1.5)
$('#minus').onclick=()=>size(scale/1.5)
$('#fit').onclick=()=>size(1)
addEventListener('resize',()=>{if(zoom.open)size(scale,true)})
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d)d.close()}
})
function sync(){
 const hash=location.hash.slice(1)
 const s=seq.find(t=>t.id===hash)
 if(s){
  render(s)
  document.title=s.name+' · '+s.data[0]+' | 住宅设计教程'
  try{localStorage.setItem(key,s.id);resume(s)}catch{}
  $('#title').focus({preventScroll:true})
  reader.scrollIntoView()
 }else{
  document.title=baseTitle
  if(!current)render(seq[0])
  if(hash==='versions')$('#versions').scrollIntoView()
  else if(hash==='top'||!hash)scrollTo(0,0)
  else if(hash){inform('未找到该步骤，已打开课程目录');directory()}
 }
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-full]')
 if(btn){e.preventDefault();full(btn.dataset.full);return}
 const a=e.target.closest('a[href^="#"]')
 if(!a)return
 if(catalog.open)catalog.close()
 if(a.hash===location.hash){e.preventDefault();sync()}
})
$('#copy').onclick=async()=>{
 const link=location.href.split('#')[0]+'#'+current.id
 try{await navigator.clipboard.writeText(link);inform('本步链接已复制')}catch{prompt('请复制本步链接',link)}
}
document.addEventListener('keydown',e=>{
 if(catalog.open||zoom.open||e.target.matches('input,textarea')||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='/'){e.preventDefault();directory();return}
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 const b=reader.getBoundingClientRect()
 if(b.top<innerHeight*.45&&b.bottom>innerHeight*.55){e.preventDefault();$(e.key==='ArrowLeft'?'#prev':'#next').click()}
})
document.addEventListener('error',e=>{
 const img=e.target
 if(!(img instanceof HTMLImageElement))return
 let holder=img.closest('.photo,.split')||img
 const retry=document.createElement('button')
 retry.className='retry';retry.textContent='图片未能加载，点此重试'
 retry.onclick=()=>{retry.replaceWith(holder);img.src=img.src}
 holder.replaceWith(retry)
},true)
addEventListener('hashchange',sync)
history.scrollRestoration='manual'
sync()

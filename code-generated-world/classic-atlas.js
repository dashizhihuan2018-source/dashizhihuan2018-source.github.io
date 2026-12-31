import {mountExhibit,syncScene} from './site/exhibit.js?v=1227a';
// Copyright © 2026 Nankong. 保留所有权利
'use strict';
const $=id=>document.getElementById(id);
function node(tag,content,kind){const el=document.createElement(tag);if(content!=null)el.textContent=content;if(kind)el.className=kind;return el}
function button(text,onclick){const b=node('button',text);b.type='button';b.onclick=onclick;return b}
function external(text,href){const a=node('a',text+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
const topic=document.body.dataset.topic||'';
const projects={JZ:'world-building-atlas',SM:'world-plant-atlas',CL:'world-vehicle-studio'};
function folder(id){if(SimReady.is(items.get(id)))return "./";const prefix=id.slice(0,2);return !topic&&Object.hasOwn(projects,prefix)?'/'+projects[prefix]+'/':'./'}
async function load(path){const r=await fetch(folder(path)+'data/'+path+'.json?v=4.5-nv1');if(!r.ok)throw Error(path);return r.json()}
const fmt=n=>n.toLocaleString('zh-CN'), categories={buildings:'建筑',people:'人物',vehicles:'车辆',trees:'树木',roads:'道路与地形',props:'配景',animals:'动物',water:'水体',weather:'天气'};
const dialog=$('detail'),hero=$('exhibit-video'),items=new Map(),cache=new Map();
let catalog=[],scenes={},aliases={},cases=[],paint={},list=[],pages=1,current=null,revision=0,slide=0,mode='',state={},timer;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused=reduced;

const canvas=$('paint'),ctx=canvas.getContext('2d',{willReadFrequently:true});
let pixels,limits,selected='',compare=false;
function notice(text){$('busy').textContent=text;$('busy').hidden=!text}
function open(a,type){
 $('actions').querySelector('.nv-original')?.remove();$('ask').hidden=false;

 ++revision;mode=type;current=a;slide=0;pixels=limits=null;compare=false;selected='';
 $('image').hidden=type!=='still';canvas.hidden=type!=='car';$('film').hidden=type!=='movie';
 $('colors').hidden=type!=='car';$('actions').hidden=type==='movie';
 $('angles').replaceChildren();$('angles').hidden=type==='movie'||(a.views===1&&type!=='car');
 $('number').textContent=type==='movie'?'Codevember 2026　/　'+a.id:a.number+'　/　'+categories[a.category];
 $('title').textContent=type==='movie'?a.title+' · '+a.name:a.name;
 $('description').textContent=a.description||'';$('facts').replaceChildren();$('credit').replaceChildren();
 $('copy').textContent='复制编号';notice('');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.panel').scrollTop=0;
 syncScene();syncURL();
}
dialog.addEventListener('close',()=>{
 ++revision;current=null;mode='';pixels=limits=null;
 $('film').pause();$('film').removeAttribute('src');$('film').load();$('image').removeAttribute('src');
 syncURL();syncScene();
});
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function film(c){
 open(c,'movie');$('film').src='./motion/'+c.id+'.mp4';$('film').play().catch(()=>{});
 $('description').textContent='Codevember 2026 · Theo Tillberg';
 $('credit').append(node('p','© 2026 Theo Tillberg · MIT'),external('案例与署名','./cases/#case-'+c.id));
}
function addNotes(line){
 const p=node('p');let last=0;
 for(const m of line.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g)){
  p.append(line.slice(last,m.index),external(m[1],m[2]));last=m.index+m[0].length;
 }
 p.append(line.slice(last));$('credit').append(p);
}
function fact(label,value,unit=''){if(value!=null&&value!=='')$('facts').append(node('dt',label),node('dd',value+unit))}
async function openItem(id){
 const n=aliases[id]||id,r=items.get(n);if(!r){$('notice').hidden=false;$('notice').textContent='此编号已停用或未收录。';jump('library');return}
 if(SimReady.is(r)){
  SimReady.details(r,{open,setView,fact,addNotes,external});

  return;
 }
 const k=n.slice(0,4),rev=++revision;
 try{
  if(!cache.has(k))cache.set(k,await load(k));
  if(rev!==revision)return;
  const a=cache.get(k)[n];
  const vehicle=Object.hasOwn(paint,n);
  open(a,vehicle?'car':'still');
  if(id!==n)$('number').textContent+='　原编号 '+id;
  if(vehicle){
   try{const color=localStorage.getItem('world.paint.'+n);if(/^#[0-9a-f]{6}$/i.test(color))selected=color}catch{}
   $('hint').textContent=selected?'已恢复此浏览器保存的配色。':'八个实渲视角可试色，配色仅保存在当前浏览器。';
   updateColor();setView(paint[n]);
  }else setView(0);
  fact('学名',a.taxon);fact('科名',a.family);fact('场景',a.scene);fact('登记年份',a.year);fact('高度',a.height,' m');fact('冠幅',a.crown,' m');fact('胸径',a.dbh,' cm');fact('占地',a.area,' m²');fact('实测记录',a.measurement);
  fact('网格三角面',r[8]?fmt(r[8]):null);if(a.triangles>r[8])fact('含实例面数',fmt(a.triangles));fact('细节',a.structure);fact('观察',a.viewNote);fact('作者',a.author);fact('许可',a.license);
  if(a.url)$('credit').append(external('原始出处',a.url));if(a.licenseUrl)$('credit').append(external('许可',a.licenseUrl));
  if(a.commonNameSource)$('credit').append(external('中文名来源',a.commonNameSource));
  if(a.attribution&&a.attribution!==a.author)addNotes(a.attribution);
  if(a.modifier)addNotes(String(a.modifier));
  for(const line of a.notes||[])addNotes(line);
  if(vehicle)addNotes('配色为浏览器中的实渲图试色效果，局部材质及反光可能存在色差。');
  if(a.views>1)addNotes('各视角来自同一模型。入选作品可在原面数精选专题查看下载说明。');
  $('ask').href='mailto:archseuyang@163.com?subject='+encodeURIComponent('作品咨询 · '+n+' '+a.name)+'&body='+encodeURIComponent('南空你好，\n我想了解 '+n+' '+a.name+'。\n用途和范围：\n使用期限：\n');
 }catch(err){console.error(err);$('notice').hidden=false;$('notice').textContent='详情暂时不可用，请刷新重试。'}
}
$('copy').onclick=async()=>{const id=current?.number;if(!id)return;try{await navigator.clipboard.writeText(id);$('copy').textContent='已复制'}catch{$('copy').textContent=id}};
async function picture(url){const img=new Image();img.src=url;await img.decode();return img}
async function setView(v){
 if(!current||mode==='movie')return;
 const car=mode==='car',n=current.number,labels=car?['1','2','3','4','5','6','7','8']:current.views===5?['全身','侧面','背面','细节','另一侧']:current.views===1?['全图']:current.category==='buildings'?['街面','屋顶']:['正面','侧面'];
 slide=(v+labels.length)%labels.length;
 $('angles').replaceChildren(...labels.map((label,i)=>{const b=button(label,()=>setView(i));b.setAttribute('aria-pressed',String(i===slide));b.setAttribute('aria-label','视角 '+label);return b}));
 const rev=++revision;notice('正在读取预览…');
 try{
  if(!car){
   const src=imagePath(items.get(n),slide);$('image').alt=current.name+' · '+labels[slide];$('image').src=src;await $('image').decode();
  }else{
   const path=folder(n)+'paint/'+n+'/';pixels=limits=null;ctx.clearRect(0,0,768,518);
   const [shot,mask]=await Promise.all([picture(path+slide+'.webp'),picture(path+'m'+slide+'.webp')]);if(rev!==revision)return;
   const t=node('canvas');t.width=768;t.height=1036;const c=t.getContext('2d');c.drawImage(mask,0,0);limits=c.getImageData(0,0,768,1036).data;
   ctx.drawImage(shot,0,0);pixels=ctx.getImageData(0,0,768,518);draw();
  }
  if(rev===revision)notice('');
 }catch(e){if(rev===revision)notice('视角读取失败，请重试。')}
}
dialog.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||mode==='movie')return;if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();setView(slide+(e.key==='ArrowRight'?1:-1))}});
let start=null;
$('visual').addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
$('visual').addEventListener('touchend',e=>{if(start){const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5)setView(slide+(dx<0?1:-1))}start=null},{passive:true});
function draw(){
 if(!pixels)return;
 if(compare||!selected){ctx.putImageData(pixels,0,0);return}
 const c=[1,3,5].map(p=>parseInt(selected.slice(p,p+2),16)/255),image=new ImageData(new Uint8ClampedArray(pixels.data),768,518),dst=image.data;
 // Per-view shaded base and paint response, measured at the same camera and lighting.
 for(let i=0,l=dst.length;i<l;i+=4){
  const gain=limits[l+i];if(gain<6)continue;
  const bias=limits[i],weight=Math.min(1,(gain-6)/12);
  for(let k=0;k<3;k++)dst[i+k]+=(bias+c[k]*gain-dst[i+k])*weight;
 }
 ctx.putImageData(image,0,0);
}
function updateColor(){
 const v=selected||'#326a5f';$('color').value=v;$('hex').value=v.toUpperCase();
 $('compare').textContent=compare?'返回试色':'对比原车';$('compare').disabled=!selected;
 for(const e of $('palette').children)e.setAttribute('aria-pressed',String(e.dataset.color===selected.toLowerCase()));
 draw();
}
function apply(v){selected=v;compare=false;updateColor();$('hint').textContent='在不同视角查看配色，保存后可在此浏览器恢复。'}
for(const [name,v] of Object.entries({'瓷白':'#f7f6eb','石墨':'#292d30','银灰':'#a0a6aa','朱红':'#c23527','橙黄':'#f9a723','松绿':'#326a5f','靛蓝':'#245abb','丁香':'#a593cd'})){
 const b=button('',()=>apply(v));b.title=name;b.setAttribute('aria-label',name);b.dataset.color=v;b.style.backgroundColor=v;$('palette').append(b);
}
$('color').oninput=e=>apply(e.target.value);
$('hex').onchange=e=>{const v=e.target.value.replace(/^#/,'');if(/^[\da-f]{6}$/i.test(v))apply('#'+v);else{updateColor();$('hint').textContent='请使用六位十六进制色值。'}};
$('compare').onclick=()=>{compare=!compare;updateColor()};
$('original').onclick=()=>{apply('');$('hint').textContent='已恢复原色。点击保存配色可清除已存颜色。'};
$('save').onclick=()=>{try{const k='world.paint.'+current.number;if(selected)localStorage.setItem(k,selected);else localStorage.removeItem(k);$('hint').textContent=selected?'配色已保存在当前浏览器。':'已清除保存的配色。'}catch{$('hint').textContent='浏览器未允许保存，可继续试色。'}};

const pageSize=32;
const labels={trees:'树木',vehicles:'车辆',people:'人物',props:'配景',weather:'天气',water:'水体',animals:'动物',buildings:'建筑',roads:'道路与地形'};
const keys=['family','subtype','display','collection','category','source','set','place','sort','q','page'];
let ready=false,anchor='library';
function jump(id){$(id)?.scrollIntoView({behavior:'instant',block:'start'})}
function syncURL(){
 if(!ready)return;
 const u=new URL(location.href);
 for(const key of [...keys,'asset','id','case','number','preview','paint'])u.searchParams.delete(key);
 for(const k of keys)if(state[k]&&!(k==='page'&&state.page===1))u.searchParams.set(k,state[k]);
 if(current){
  if(mode==='movie')u.searchParams.set('case',current.id);
  else{u.searchParams.set('asset',current.number);if(mode==='car')u.searchParams.set('paint','1')}
 }
 u.hash=mode==='movie'?'cases':anchor;
 history.replaceState(null,'',u);
}
function readURL(){
 const p=new URLSearchParams(location.search);
 state=Object.fromEntries(keys.map(k=>[k,p.get(k)||'']));
 state.page=Number(state.page)||1;
 const moved={'digital-twin':'seu',cities:'hangzhou'};
 if(Object.hasOwn(moved,state.collection))state.collection=moved[state.collection];
 if(!Object.hasOwn(scenes,state.collection)||state.source==='nvidia')state.collection='';
 if(!Object.hasOwn(categories,state.category))state.category='';
 if(state.sort!=='number')state.sort='';
 $('order').value=state.sort;$('q').value=state.q;$('special').value=state.source;state.source=$('special').value;
 anchor=location.hash.slice(1)||(location.search?'library':'');
}
function imagePath(r,i=0){if(SimReady.is(r))return SimReady.photo(r);return (!r[3]&&/^(DW|PJ|ST|DL|TQ)/.test(r[0])?'/world-field-guide/':folder(r[0]))+(r[3]?'views/'+r[0].slice(0,4)+'/'+r[0]+'-'+i+(r[2]==='people'?'.webp':'.avif'):'plates/'+r[0]+'.webp')}
function activate(e,on){e.classList.toggle('active',on);e.setAttribute('aria-pressed',String(on))}
function setOptions(id,field,label,names){
 const el=$(id);el.replaceChildren(new Option(label,''),...names.map(k=>new Option(k,k)));
 if(!names.includes(state[field]))state[field]='';
 el.value=state[field];
}
function reset(scene='',category=''){
 clearTimeout(timer);state={collection:scene,category,sort:'',source:'',place:'',set:'',q:'',page:1};
 $('q').value=$('order').value=$('special').value='';update();
}
function selectProject(k){reset(k);jump('library')}
function actions(){
 const jumpSelect=$('sceneJump');
 for(const k of ['',...Object.keys(scenes)]){
  const label=k?scenes[k].label:'总库';
  const b=button(label,()=>selectProject(k));b.dataset.project=k;$('projects').append(b);
  jumpSelect.add(new Option(label+' · '+(k?scenes[k].numbers.length:catalog.length),k));
 }
 jumpSelect.disabled=false;jumpSelect.onchange=()=>{const k=jumpSelect.value;jumpSelect.selectedIndex=0;selectProject(k)};
 for(const [k,label]of Object.entries({'':'全部',...labels})){
  const b=button(label,()=>{state.category=k;state.place='';update()});b.dataset.value=k;b.append(node('span','','tally'));$('categories').append(b);
 }
 for(const a of document.querySelectorAll('a[href="#library"]'))a.onclick=e=>{if(modified(e))return;e.preventDefault();selectProject('')};
 for(const a of document.querySelectorAll('#featured .featured-group header a')){
  a.onclick=e=>{if(modified(e))return;e.preventDefault();reset('',new URL(a.href).searchParams.get('category'));jump('library')};
 }
 $('q').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{state.q=$('q').value;state.place='';update()},130)};
 $('clear').onclick=()=>{reset();$('q').focus({preventScroll:true})};
 for(const [id,key]of Object.entries({housingSet:'set',place:'place',special:'source',order:'sort'}))$(id).onchange=()=>{state[key]=$(id).value;if(key==='source')SimReady.select(state);if(key!=='place'&&key!=='sort')state.place='';update()};
 for(const [id,fn]of Object.entries({first:()=>1,prev:()=>state.page-1,next:()=>state.page+1,last:()=>pages}))$(id).onclick=()=>go(fn());
 $('page').onchange=()=>go($('page').valueAsNumber);
 $('page').onkeydown=e=>{if(e.key==='Enter')$('page').blur()};
}
function modified(e){return e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0}
function update(first=true,write=true){
 if(first)state.page=1;
 const sc=scenes[state.collection];
 const names=Object.keys(sc?.sets||{});
 $('housingPanel').hidden=!names.length;
 setOptions('housingSet','set','全部组合',names);
 const group=sc?new Set(state.set?sc.sets[state.set]:sc.numbers):null;
 const pool=group?catalog.filter(r=>group.has(r[0])):catalog;
 const counted=state.source==='nvidia'?pool.filter(SimReady.is):pool;
 const tally={};for(const r of counted)tally[r[2]]=(tally[r[2]]||0)+1;
 if(state.category&&!tally[state.category])state.category='';
 for(const b of $('projects').children)activate(b,b.dataset.project===state.collection);
 for(const b of $('categories').children){
  const k=b.dataset.value,n=k?(tally[k]||0):counted.length;
  activate(b,k===state.category);b.disabled=!n;b.lastElementChild.textContent=String(n);
 }
 const raw=state.q.trim().toUpperCase(),old=Object.hasOwn(aliases,raw)?aliases[raw]:'';
 const terms=(old||raw).split(/\s+/).filter(Boolean);
 list=pool.filter(r=>(!state.category||state.category===r[2])&&(!state.source||(state.source==='atlas'?!!r[3]&&!SimReady.is(r):state.source==='people'?r[2]==='people':r[3]===state.source)));
 list=SimReady.filter(list,state,update);
 if(terms.length)list=findTags?findTags(list,state.q):list.filter(r=>terms.every(t=>r.search.includes(t)));
 const cities=[...new Set(list.filter(r=>r[3]==='3DBAG'&&r[4]).map(r=>r[4]))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
 setOptions('place','place','全部城市',cities);$('placeFilter').hidden=!cities.length;
 if(state.place)list=list.filter(r=>r[4]===state.place);
 if(state.sort==='number')list.sort((a,b)=>a[0].localeCompare(b[0]));
 if(state.set&&state.sort!=='number'){
  const order=new Map(sc.sets[state.set].map((v,i)=>[v,i]));list.sort((a,b)=>order.get(a[0])-order.get(b[0]));
 }
 $('count').textContent=(list.length===pool.length?'':'当前 '+fmt(list.length)+' 件 · ')+(sc?sc.label+' '+fmt(pool.length)+' 件 · ':'')+'总库 '+fmt(catalog.length)+' 件';
 $('notice').hidden=!!list.length&&!old;$('notice').textContent=!list.length?'没有找到对应作品，请更换关键词或重置筛选。':old?'原编号 '+raw+' 已合并到 '+old+'。':'';
 pages=Math.max(1,Math.ceil(list.length/pageSize));
 render(write);
}
function modelCard(r){
 const [id,name,cat,source,place,,,author,faces]=r;
 const linked=folder(id)!=='./';
 const card=linked?node('a'):button('',()=>{anchor='library';openItem(id)});
 if(linked)card.href=folder(id)+'?asset='+id+(cat==='vehicles'?'&paint=1':'')+'#library';
 card.className='card';card.dataset.id=id;card.dataset.faces=faces;
 const art=node('span',null,'art'),img=new Image();img.loading='lazy';img.decoding='async';img.alt='';img.src=imagePath(r);
 const type=SimReady.is(r)?SimReady.kind(r):cat==='vehicles'&&Object.hasOwn(paint,id)?'试色 ↗':linked?'分站预览 ↗':source?'多角度预览':'在线预览';
 art.append(img,node('span',type,'type'));
 const header=node('span',null,'cardhead');header.append(node('strong',name),node('small',id+' · '+labels[cat]));
 const extra=SimReady.is(r)?[r[5],r[6],'NVIDIA'].join(' · '):[place,source||author,faces?fmt(faces)+' 面':'体积素材'].filter(Boolean).join(' · ');
 card.append(art,header,node('span',extra,'summary'));return card;
}
function render(write=true){
 state.page=Math.max(1,Math.min(pages,Math.floor(state.page)||1));
 $('grid').replaceChildren(...list.slice((state.page-1)*pageSize,state.page*pageSize).map(modelCard));
 $('pager').hidden=pages===1;$('page').max=pages;$('page').value=state.page;$('total').textContent=' / '+pages;
 $('prev').disabled=$('first').disabled=state.page<=1;$('next').disabled=$('last').disabled=state.page>=pages;
 if(write){anchor='library';syncURL()}
}
function go(n){state.page=n;render();jump('count')}
function playCase(item,where){
 anchor=where||'cases';film(item);
}
function enableCases(){
 for(const a of document.querySelectorAll('a[data-case]'))a.addEventListener('click',e=>{
  if(modified(e))return;
  const c=cases.find(v=>v.id===a.dataset.case);if(!c)return;e.preventDefault();
  playCase(c,a.closest('.exhibit')?'top':'cases');
 });
}
let findTags;
async function startAtlas(){
 const tags=import('/code-generated-world/tag-search.js?v=2').then(m=>m.loadTags())
  .catch(error=>{console.warn('暂用原图鉴检索',error);return null});
 const [db,movies,views]=await Promise.all([load('index'),load('cases'),load('paint')]);
 catalog=db.items.sort((a,b)=>b[8]-a[8]||a[0].localeCompare(b[0]));
 scenes=db.scenes;aliases=db.aliases;cases=movies;paint=views;
 for(const [key,label]of Object.entries({seu:'数字孪生 · 东南大学',hangzhou:'城市特辑 · 杭州',netherlands:'城市特辑 · 荷兰'}))if(scenes[key])scenes[key].label=label;
 for(const r of catalog)items.set(r[0],r);
 for(const [key,sc]of Object.entries(scenes)){
  for(const k of sc.numbers){const r=items.get(k);if(r)r.tags=(r.tags||'')+' '+sc.label+(key==='seu'?' 东大':key==='tuisi'?' 苏园':'')}
 }
 for(const r of catalog)r.search=SimReady.keywords(r)+' '+(r.slice(0,8).join(' ')+' '+categories[r[2]]+' '+labels[r[2]]+' '+(r.tags||'')).toUpperCase();
 const records=catalog.map(r=>({number:r[0],name:r[1],preview:imagePath(r),label:Object.hasOwn(paint,r[0])?'车漆试色':'查看素材'}));
 mountExhibit(records,labels,a=>{anchor='featured';openItem(a.number)});
 // 首屏不等待额外的标签请求。标签到达后按当前条件补查，保留筛选和页码。
 const attachTags=tags.then(build=>build?.(catalog,aliases))
  .catch(error=>{console.warn('暂用原图鉴检索',error);return null});
 if(new URLSearchParams(location.search).get('q')){
  findTags=await Promise.race([attachTags,new Promise(resolve=>setTimeout(resolve,1200))]);
 }
 if(!findTags)attachTags.then(find=>{
  if(!find)return;
  findTags=find;
  if(ready&&state.q.trim())update(false,false);
 });
 actions();enableCases();readURL();ready=true;update(false,false);
 const input=new URLSearchParams(location.search),id=input.get('asset')||input.get('id')||input.get('number'),c=cases.find(v=>v.id===input.get('case'));
 if(anchor&&$(anchor))jump(anchor);
 if(c)playCase(c,'cases');else if(id)await openItem(id.toUpperCase());
}
startAtlas().catch(err=>{console.error(err);$('count').textContent='图鉴加载失败，请刷新重试。'});

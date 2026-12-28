// Copyright © 2026 Nankong. 保留所有权利
import {spin} from '../turn.js';
const $=s=>document.querySelector(s),items={"JZ0191":{"name":"新文科大楼 · C17","topic":"九龙湖校区","preview":"previews/JZ0191.webp","author":"Nankong","note":"九龙湖校区新文科大楼，构建 261 更新南立面及左墙。保留东北角窗框和横梁的对齐修订。","license":"南空原创部分保留所有权利，使用须联系作者授权"},"JZ0192":{"name":"李文正图书馆","topic":"九龙湖校区","preview":"previews/JZ0192.webp","author":"Nankong","note":"九龙湖校区李文正图书馆。整楼展示双庭院、屋顶与南广场台阶，可切换至南入口 R2a 查看门廊。","license":"南空原创部分保留所有权利，使用须联系作者授权","partView":{"name":"李文正图书馆 · 南入口","topic":"九龙湖校区","preview":"previews/JZ0192-south.webp","author":"Nankong","note":"南入口 R2a 局部模型，展示台阶、花池、雨棚与幕墙。与整楼共用 JZ0192，仅供局部对照。","license":"南空原创部分保留所有权利，使用须联系作者授权"}},"SM0059":{"name":"法国梧桐","topic":"四牌楼校区","preview":"previews/SM0059.webp","author":"Nankong","note":"四牌楼校区巡检 003 号梧桐，树高约 27.7 米。保留枝杈、根颈涂白与夏叶，R5 树皮烘焙为静态材质。","license":"南空原创部分保留所有权利，使用须联系作者授权"},"PJ0229":{"name":"曲柄升降画架","topic":"建筑美术教室","preview":"previews/PJ0229.webp","author":"Virtual Museums of Małopolska","note":"木质立柱、升降机构与托板，适合素描教室或教学展陈。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/b68c2c8c85dd41dda8fa020e954322e1","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0230":{"name":"单目生物显微镜","topic":"实验教学","preview":"previews/PJ0230.webp","author":"Eugen Vahrushin","note":"配备物镜转盘、载物台和调焦轮，适合实验台近景。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/9562226299a045bab13c3d66f8593208","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0231":{"name":"橙色双臂夹灯","topic":"建筑设计教室","preview":"previews/PJ0231.webp","author":"Kuutti Siitonen","note":"夹装于制图桌侧边，双臂弹簧与灯罩可作桌面细节。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/f27b6bc0cac8456c937a5b27b343ede5","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0232":{"name":"绿玻璃阅览灯","topic":"图书阅览","preview":"previews/PJ0232.webp","author":"HASSAN","note":"黄铜色灯座配弧面灯罩，适合老馆阅读区陈设比选。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/b9458e04d30e4b6284d46d35880a9b95","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0233":{"name":"布面升降转椅","topic":"教师办公室","preview":"previews/PJ0233.webp","author":"AK STUDIO","note":"蓝色软包、弧形扶手与五星脚轮，用于工位排布。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/af2f07d06f6349158c1d24d87f5ceb95","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0234":{"name":"桶装饮水机与备桶","topic":"公共茶水间","preview":"previews/PJ0234.webp","author":"RavenLoh","note":"立式饮水机配周转水桶，适合教学楼茶水区。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/7f731275e50143b49dca4a1f224f98ec","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0235":{"name":"壁挂枪式摄像机","topic":"楼宇入口","preview":"previews/PJ0235.webp","author":"ASHISH","note":"带支架和遮阳罩，适合入口立面及门厅设备示意。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/4d33a847fcb04bc5a4f1cbacc5c09a03","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0236":{"name":"木架龟背竹盆栽","topic":"共享门厅","preview":"previews/PJ0236.webp","author":"Giora","note":"镂空叶片与高脚木架，可作门厅转角尺度参照。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/1ab9bf841df04c07b1819be596327629","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0237":{"name":"垂叶绿萝盆栽","topic":"室内绿化","preview":"previews/PJ0237.webp","author":"AllQuad","note":"枝叶下垂，适合窗台、阅览区与住宅客厅。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/e9832f38484f4f85b3f9081b51fa3799","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0238":{"name":"蓝紫绣球花序","topic":"庭院花境","preview":"previews/PJ0238.webp","author":"Akiko_NAKAMURA","note":"单枝花序扫描件，可用于近景花境局部，不含整株灌木。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/69fd19ab6fe545999fa1e71bea910288","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0239":{"name":"折叠式手动轮椅","topic":"无障碍通行","preview":"previews/PJ0239.webp","author":"Maxence Rouillet","note":"用于入口及电梯厅通行示意，净距须按实际轮椅复核。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/54911b7d81a44991804c87c6fc58c4df","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0240":{"name":"倾斜支架光伏板","topic":"屋顶设备","preview":"previews/PJ0240.webp","author":"rivetech","note":"单组斜撑组件，可作屋面设备排布与阴影示意。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/83483a66f8974d7e8f2e7bbde518d606","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0241":{"name":"三脚架双头工作灯","topic":"现场照明","preview":"previews/PJ0241.webp","author":"denis_cliofas","note":"双灯头与落地线缆，适合维修和施工照明场景。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/ff0abe17dc64498191bb41c905d00ab0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0242":{"name":"防护仪器箱","topic":"测绘与检修","preview":"previews/PJ0242.webp","author":"Timothy Hsu","note":"带提手和锁扣，可作仪器搬运或设备巡检配景。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/68dff75bd52345a296800686ffa95eb4","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0180":{"name":"石雕龙首","topic":"传统建筑装饰","preview":"previews/PJ0180.webp","author":"apis-ll","note":"传统建筑细部比选。按安装位置缩放，无东大原物测绘依据。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/828d0a491d09460db168365006894647","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0181":{"name":"双灯制图桌与画架","topic":"建筑设计教室","preview":"previews/PJ0181.webp","author":"Raphael Escamilla","note":"适合建筑系工作室布置。原文件单位偏大，可先按 0.01 倍试排。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/e57096564d9c411dabb3184bb3fef325","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0182":{"name":"单柱悬臂篮球架","topic":"室外球场","preview":"previews/PJ0182.webp","author":"paethon","note":"适合操场边缘和球场组景，落位前复核篮圈高度。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/d3fc2490cbe54e37b6d5b159704c787f","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0183":{"name":"多槽自行车停放架","topic":"非机动车停车区","preview":"previews/PJ0183.webp","author":"plaggy","note":"可在教学楼入口或小区车棚内成排布置。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/597656d383f94bca8fa098905a126ee1","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0184":{"name":"木条靠背长椅","topic":"林荫步道","preview":"previews/PJ0184.webp","author":"Berk Gedik","note":"适合林下停留点与住宅庭院，原模型长约 2 米。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/01a5b64427984632bb44242da3813bb1","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},"PJ0185":{"name":"可移动金属护栏","topic":"临时通行组织","preview":"previews/PJ0185.webp","author":"Rocz3D","note":"用于校门活动分流或施工期人行绕行示意。","license":"CC BY 4.0","source":"https://sketchfab.com/3d-models/2a09091d4e7b4539abe03f6a50762409","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"}},canvas=$('canvas');
let id,part=false,detail=false,control;
function show(isPart=false,spinNow=false){
 const key=location.hash.slice(1);id=Object.hasOwn(items,key)?key:'JZ0191';
 part=isPart&&!!items[id].partView;detail=false;
 control?.dispose();control=null;
 const a=part?items[id].partView:items[id];
 canvas.hidden=true;$('#poster').hidden=false;$('#poster').src=a.preview;$('#poster').alt=a.name;
 $('#hint').textContent='模型实渲';$('#tag').textContent=id+'　/　'+a.topic;$('h1').textContent=a.name;$('#note').textContent=a.note;
 $('#play').disabled=false;$('#play').textContent='打开环视预览';
 $('#spec').replaceChildren();
 for(const [label,val] of [['模型预览','12 个角度 · 在线环视'],['作者',a.author],['许可',a.license],['用途',id.startsWith('JZ')?'外观估绘，不含室内与设备数据':'场景参考，尺寸与位置需现场复核']]){
  const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=val;$('#spec').append(dt,dd)
 }
 $('#request').href='mailto:archseuyang@163.com?subject='+encodeURIComponent('东大模型授权申请 · '+id+' '+a.name);
 $('#detail').hidden=true;
 $('#part').hidden=!items[id].partView;
 $('#part').textContent=part?'返回整楼':'查看南入口';
 $('#part').onclick=()=>show(!part,!!control);
 $('#play').onclick=()=>control?show(part):play();
 const src=$('#source');src.hidden=!a.source;
 if(a.source)src.href=a.source;else src.removeAttribute('href');
 $('#credit').href=a.licenseUrl||'../#rights';
 for(const b of document.querySelectorAll('.cards button'))b.setAttribute('aria-pressed',b.dataset.id===id);
 if(spinNow)play()
}
for(const [k,a] of Object.entries(items)){
 if(k==='JZ0191')continue;
 const btn=document.createElement('button'),img=new Image(),name=document.createElement('strong'),num=document.createElement('small');
 img.loading='lazy';img.src=a.preview;img.alt='';name.textContent=a.name;num.textContent=k+' · '+a.topic;btn.dataset.id=k;btn.append(img,name,num);btn.onclick=()=>{location.hash=k;scrollTo(0,0)};$('.cards').append(btn)
}
$('#back').onclick=()=>{location.hash='JZ0191';scrollTo(0,0)};
window.onhashchange=()=>show();show();
$('#detail').onclick=()=>{detail=!detail;play()};
function play(){
 control?.dispose();$('#hint').textContent='正在载入…';$('#play').textContent='返回实渲图';
 const base='frames/'+id+(part?'-part':'')+'-';
 control=spin(canvas,{count:detail?1:12,initial:0,image:i=>base+(detail?'detail':i)+'.webp',
  onready:()=>{
   $('#poster').hidden=true;canvas.hidden=false;$('#detail').hidden=id!=='JZ0191';
   $('#detail').textContent=detail?'返回全景':'南立面近景';
   $('#hint').textContent=(detail?'拖动平移':'拖动旋转')+' · 滚轮或双指缩放';
  },
  onerror:()=>{show(part);$('#hint').textContent='预览未载入，请重试'}
 });
}

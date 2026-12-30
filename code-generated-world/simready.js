// Copyright © 2026 Nankong. 保留所有权利
// Shared by the full-screen and classic catalogues.
window.SimReady = (() => {
 const byId = id => document.getElementById(id);
 const source = 'https://huggingface.co/datasets/nvidia/simready-assets';
 const revision = 'c87614185fef57102b9c9dc1d44b5fa7a2a5d844';
 const conversion = 'https://huggingface.co/datasets/codepawl/simready-glb';
 const license = 'https://creativecommons.org/licenses/by/4.0/';
 const is = r => r?.[3] === 'nvidia';
 const kind = r => r[10] === 'textured' ? '材质预览' : '几何白模';
 const photo = r => '/world-simready/c8761418-v1/simready/thumbs/'+r[9]+'.webp';
 const model = r => '/world-simready/c8761418-v1/simready/'+r[10]+'/'+r[9]+'.glb';
 const synonyms={可颂:'羊角面包 牛角包',番茄:'西红柿',青椒:'辣椒',土豆:'马铃薯',猕猴桃:'奇异果',西兰花:'花椰菜',牛油果:'鳄梨',叉车:'铲车',托盘:'栈板',输送带:'传送带 流水线',螺丝刀:'起子 改锥',葡萄酒瓶架:'酒架 红酒',水槽:'洗菜池',冰箱:'电冰箱',水龙头:'龙头',打印机:'打印设备',摄影:'X光 X射线',盆栽:'盆景 盆栽植物'};
 const fields = ['family','subtype','display'];
 const aliases = {食品饮料:'食物 生鲜 超市',厨房餐具:'餐饮 厨具',车辆与零部件:'汽车 汽配 汽车零件',仓储物流:'仓库 物流',工具五金:'五金工具',医疗实验:'医院 医疗器械',居家陈设:'家居 室内',工业设备:'工厂 车间',建筑机电:'建筑构件',汽修保养:'汽车维修',办公商用:'办公用品',安全防护:'安全',清洁环卫:'保洁'};
 const keywords = r => is(r) ? ['英伟达 NVIDIA SIMREADY OPENUSD USD BLENDER CC BY 4.0',r[9],r[11],r[9].replace(/([a-z])([A-Z])/g,'$1 $2').replaceAll('_',' '),kind(r),aliases[r[5]],...Object.entries(synonyms).filter(([k])=>r[1].includes(k)).map(([,v])=>v)].join(' ').toUpperCase() : '';
 function options(id,keys,all,s){
  const el=byId(id);
  if(!keys.has(s[id]))s[id]='';
  const entries=[...keys].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'zh-CN'));
  const text=JSON.stringify(entries);
  if(el.dataset.entries!==text){
   el.replaceChildren(new Option(all,''),...entries.map(([k,n])=>new Option(k+' · '+n,k)));
   el.dataset.entries=text;
  }
  el.value=s[id];
 }
 function count(rows,pick){
  const counts=new Map();
  for(const r of rows){const k=pick(r);counts.set(k,(counts.get(k)||0)+1)}
  return counts;
 }
 function filter(rows,s,update){
  const el=byId('sim-filter'), enabled=s.source==='nvidia';
  el.hidden=!enabled;
  const order=byId('order');
  if(!order.dataset.original){order.dataset.original=order.options[0].text;order.dataset.tooltip=order.title}
  order.options[0].text=enabled?'分类推荐':order.dataset.original;
  order.title=enabled?'优先展示不同用途的代表模型':order.dataset.tooltip;
  if(!enabled){for(const key of fields)s[key]='';return rows}
  const base=rows;
  options('family',count(base,r=>r[5]),'全部大类',s);
  if(s.family)rows=rows.filter(r=>r[5]===s.family);
  options('subtype',count(rows,r=>r[6]),'全部子类',s);
  if(s.subtype)rows=rows.filter(r=>r[6]===s.subtype);
  options('display',count(rows,kind),'全部预览',s);
  if(s.display)rows=rows.filter(r=>kind(r)===s.display);
  for(const field of fields)byId(field).onchange=e=>{
   s[field]=e.target.value;
   if(field==='family')s.subtype='';
   if(field!=='display')s.display='';
   update();
  };
  if(!s.sort)rows.sort((a,b)=>a[13]-b[13]);
  return rows;
 }
 function select(s){
  if(s.source==='nvidia')Object.assign(s,{collection:'',set:'',category:'',place:'',family:'',subtype:'',display:''});
 }
 function details(r,{open,setView,fact,addNotes,external}){
  const [number,name,category,,,family,subtype,,,id,format,root,faces]=r;
  open({number,name,category,views:1,description:family+'　/　'+subtype},'still');
  setView(0);
  byId('ask').hidden=true;
  const folder=source+'/tree/'+revision+'/'+id;
  const original=external('原始模型包',folder);
  original.className='primary nv-original';byId('actions').append(original);
  fact('来源','NVIDIA SimReady');fact('预览',kind(r));if(faces)fact('预览网格',faces.toLocaleString('zh-CN')+' 三角面，实例去重');
  fact('原始目录',id);fact('主文件',root);fact('许可','CC BY 4.0');
  const credit=byId('credit');
  credit.append(external('NVIDIA 原库',source),external('许可说明',license));
  if(format==='textured')credit.append(external('CodePawl 转换版',conversion));
  addNotes('© NVIDIA · CC BY 4.0。'+(format==='textured'?'CodePawl 转换为 GLB，南空优化网格和贴图。':'南空从 OpenUSD 提取几何并简化，白模仅展示形体。')+'彩图取自官方预览，已缩放转码。');
  addNotes('原件请保留整个目录及依赖文件。网页预览不含仿真数据。');
 }
 return {is,kind,model,photo,filter,details,select,keywords};
})();

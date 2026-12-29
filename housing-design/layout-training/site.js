const plans={"balanced": ["三栋等距", "128,304", "2,916", "177.4", "同容量解中拉开最小纵向净距。楼位与读图中心的平均偏差为 2.88 米，三栋均按 44 层计算，高度组合与建成方案有差异。"], "ilp": ["容量优先", "128,304", "2,916", "176.3", "整数规划返回的一组最优解。中楼纵坐标为 83 米，换成 75 米后容量相同。容量目标不能唯一决定楼位。"], "compact": ["占地优先", "110,448", "2,808", "200.3", "达到 11 万平方米模拟门槛后最小化占地。六栋窄楼比三栋宽板少占 108 平方米，但这组解在东侧剖线的平均遮挡更长。"], "6": ["6 栋等量", "110,808", "5,832", "185.8", "固定总层数 114。均布净距 7.60 米，相对试验间距下限的最小余量为 -14.03 米。本组未通过此项筛选，保留作反例。"], "4": ["4 栋等量", "110,808", "3,888", "189.8", "固定总层数 114。均布净距 24.67 米，相对试验间距下限的最小余量为 -3.08 米。本组未通过此项筛选，保留作反例。"], "3": ["3 栋等量", "110,808", "2,916", "176.4", "固定总层数 114。均布净距 46.00 米，相对试验间距下限的最小余量为 +9.07 米。本组通过此项筛选。"]};
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
let filter='all'
const plan=one('#plan'),empty=one('#fallback')
function failed(){plan.hidden=true;empty.hidden=false}
plan.onerror=failed;plan.onload=()=>{plan.hidden=false;empty.hidden=true}
if(plan.complete&&!plan.naturalWidth)failed()
function choose(key){
 if(!Object.hasOwn(plans,key))key='balanced'
 let v=plans[key]
 all('#switch button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.plan===key))
 plan.src='./map-'+key+'.svg';plan.alt=v[0]+'试验排布图'
 one('#out h3').textContent=v[0];all('#out strong').forEach((el,i)=>el.textContent=v[i+1]);one('#out p').textContent=v[4]
}
all('#switch button').forEach(b=>b.onclick=()=>{choose(b.dataset.plan);history.pushState(null,'','?plan='+b.dataset.plan+'#case')})
function onloadPlan(){choose(new URL(location.href).searchParams.get('plan'))}
window.addEventListener('popstate',onloadPlan);onloadPlan()
function apply(){
 let q=one('#find').value.trim().toLowerCase(),n=0
 all('.card').forEach(el=>{el.hidden=!(filter==='all'||el.id[0]===filter)||!(el.id+' '+el.innerText+' '+el.textContent).toLowerCase().includes(q);if(!el.hidden)n++})
 all('#filter button').forEach(b=>b.setAttribute('aria-pressed',filter===b.dataset.type))
 one('#count').textContent='显示 '+n+' 项';one('#reset').hidden=!!n
}
all('#filter button').forEach(b=>b.onclick=()=>{filter=b.dataset.type;apply()})
one('#find').oninput=apply;one('#reset').onclick=()=>{one('#find').value='';filter='all';apply();one('#find').focus()}
function restore(){if(/^#[PRT][0-9]{2}$/.test(location.hash)&&one(location.hash)){filter='all';one('#find').value='';apply();one(location.hash).scrollIntoView()}}
addEventListener('hashchange',restore);restore()

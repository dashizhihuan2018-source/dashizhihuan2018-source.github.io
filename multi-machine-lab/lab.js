'use strict';
const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const header = document.querySelector('header');
const nav = all('nav a');
function position() {
  header.classList.toggle('solid', scrollY > 12 || $('menu').ariaExpanded === 'true');
  const current = nav.filter(a => $(a.hash.slice(1)).getBoundingClientRect().top <= header.offsetHeight + 30).pop();
  nav.forEach(a => {
    if (a === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
function menu(open) {
  $('menu').setAttribute('aria-expanded', String(open));
  position();
}
$('menu').onclick = () => menu($('menu').getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!e.target.closest('#menu')) menu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('menu').getAttribute('aria-expanded') === 'true') {
    menu(false);
    $('menu').focus();
  }
});
document.addEventListener('focusin', e => { if (!header.contains(e.target)) menu(false); });
window.addEventListener('scroll', position, {passive:true});
window.addEventListener('resize', () => menu(false));
window.addEventListener('pageshow', position);
let toastTimer;
function notify(text) {
  clearTimeout(toastTimer);
  $('toast').textContent = text;
  toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 3600);
}
async function copyCode() {
  const code = $('snippet').textContent;
  try {
    await navigator.clipboard.writeText(code);
    notify('已复制完整示例，可保存为 lab.py');
  } catch {
    location.hash = 'code';
    const block = $('snippet').parentElement;
    block.focus({preventScroll:true});
    block.scrollIntoView({block:'center'});
    const range = document.createRange();
    range.selectNodeContents($('snippet'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notify('自动复制受限，已选中代码，请手动复制');
  }
}
all('.copy').forEach(button => { button.onclick = copyCode; });

const toy = [
  [['010010010',-1],['111001010',1]],
  [['110010010',-1],['111001001',1],['111010100',1]],
  [['010010011',-1],['111001100',1]]
];
const titles = ['Mac · 本地分片','5090 · 远端分片','Mac · 留出测试'];
toy.forEach((part,i)=>{
  const line = document.createElement('div');
  const title = document.createElement('b');
  title.textContent=titles[i];
  line.append(title);
  part.forEach(([pixels,label])=>{
    const glyph=document.createElement('span');
    glyph.setAttribute('role','img');
    glyph.setAttribute('aria-label','合成点阵数字'+(label===1 ? '7' : '1'));
    for (const bit of pixels){
      const dot=document.createElement('i');
      if (bit==='1') dot.className='on';
      glyph.append(dot);
    }
    line.append(glyph);
  });
  $('samples').append(line);
});
const value = n => (n>=0 ? '+' : '')+n.toFixed(4);
function score(w,x) {
  return w.reduce((s,v,i)=>s+v*Number(x[i]),0);
}
function update(start,part) {
  return part.reduce((w,[x,y])=>{
    const err=y-score(w,x);
    return w.map((v,i)=>v+0.1*err*Number(x[i]));
  },start);
}
const rounds=[];
let w=Array(9).fill(0);
for(let i=1;i<=3;i++){
  const mac=update(w,toy[0]), gpu=update(w,toy[1]);
  const merged=mac.map((v,j)=>(v*toy[0].length+gpu[j]*toy[1].length)/(toy[0].length+toy[1].length));
  const loss=toy[2].reduce((s,[x,y])=>s+(score(merged,x)-y)**2,0)/toy[2].length;
  rounds.push({start:w[0],mac:mac[0],gpu:gpu[0],merged:merged[0],loss});
  w=merged;
}
let mode='normal', tick=0, events=[];
function story(n) {
  const r=rounds[n-1];
  const seq=[
    ['Mac 下发同版参数，起点 '+value(r.start),0],
    ['Mac 本地片完成，左上角 '+value(r.mac),1]
  ];
  if(n===2){
    if(mode==='stale')return [...seq,['5090 返回第 1 轮的旧结果，拒绝合并',1,'stop']];
    if(mode==='missing')return [...seq,['未收到 5090 的更新，按原任务 ID 查收',1,'stop']];
    if(mode==='retry')seq.push(['Mac 本地片重复到达，只保留一份',1],['确认远端旧尝试失效，只重试远端片',1],['5090 旧尝试迟到，忽略',1]);
  }
  seq.push(['5090 '+(n===2 && mode==='retry'?'重试':'更新')+'通过，左上角 '+value(r.gpu),2],['Mac 加权合并全部参数，独立测试',2,'done']);
  return seq;
}
function show(i) {
  tick=i;
  const n=Number($('turn').value),r=rounds[n-1];
  const [,count,state]=events[i];
  const done=state==='done', stopped=state==='stop';
  $('accepted').textContent='已收 '+count+'/2';
  $('mean').textContent=done ? value(r.merged) : stopped ? '暂停合并' : '待合并';
  $('mobile-status').textContent=done ? '合并值 '+value(r.merged) : $('mean').textContent;
  $('formula').textContent=done
    ? '('+r.mac.toFixed(4)+' × 2 + '+r.gpu.toFixed(4)+' × 3) ÷ 5'
    : stopped ? '保留第 1 轮的 '+value(r.start)+'，不启动第 3 轮。'
    : count===2 ? '两片都已通过，下一步按各片样本数逐项合并。' : '从 '+value(r.start)+' 起步，等待本轮两份有效更新。';
  $('loss').textContent=done?'合成测试误差 '+r.loss.toFixed(4)+' · 显示值已四舍五入':stopped?'切换至正常联训或重试，比较结果。':'';
  [...$('track').children].forEach((b,j)=>{
    b.classList.toggle('pending',j>i);
    if(j===i)b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  });
  $('step').textContent=(i+1)+' / '+events.length;
  $('prev').disabled=i===0;
  $('next').disabled=i===events.length-1;
}
function calculate(){
  const n=Number($('turn').value);
  $('round').textContent=n;
  $('turn').setAttribute('aria-valuetext','第 '+n+' 轮');
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  events=story(n);
  $('track').replaceChildren(...events.map(([text],i)=>{
    const b=document.createElement('button'),num=document.createElement('b');
    num.textContent=String(i+1).padStart(2,'0');
    b.type='button';
    b.append(num,text);
    b.onclick=()=>show(i);
    return b;
  }));
  show(events.length-1);
}
function choose(name) {
  mode=name;
  const stopped=mode==='stale'||mode==='missing';
  $('turn').max=stopped?2:3;
  $('turn').value=2;
  document.querySelector('.split-labels span:last-child').hidden=stopped;
  $('tip').textContent=stopped?'第 2 轮缺少有效更新，无法进入第 3 轮。可以拖回第 1 轮看上次通过的模型。':'每行是一组独立点阵。测试点阵始终留在 Mac，不参加训练。异常场景从第 2 轮开始。';
  calculate();
}
all('[data-mode]').forEach(b=>{ b.onclick=()=>choose(b.dataset.mode); });
$('prev').onclick=()=>show(tick-1);
$('next').onclick=()=>show(tick+1);
$('turn').oninput=calculate;
$('reset').onclick=()=>choose('normal');
choose('normal');
$('static-lab').hidden=true;
document.querySelector('.interactive').hidden=false;
const items=[['杉',0,['内含']],['竹',2,['明显']],['榆',13,['内含','明显']]];
let revised=false;
function review(){
  const problems=[];
  $('review-rows').replaceChildren(...items.map(([key,pct,tags])=>{
    const expected=pct===0?'内含':pct<5?'轻微':'明显';
    const answers=revised && key!=='杉' ? [key==='竹'?'轻微':'明显'] : tags;
    const verdict=answers.length!==1?'重复':answers[0]!==expected?'错分':'通过';
    if(verdict!=='通过')problems.push(key);
    const row=document.createElement('tr');
    [key,pct+'%',answers.join('、'),verdict].forEach((text,j)=>{
      const cell=document.createElement(j?'td':'th');
      cell.textContent=text;
      if(j===3 && verdict!=='通过') cell.className='issue';
      row.append(cell);
    });
    return row;
  }));
  $('verdict').textContent=problems.length?'保留「杉」，只复核「'+problems.join('」和「')+'」。':'复核通过。「杉」未重算，「竹」改为轻微，「榆」只保留明显。';
  $('patch').textContent=revised?'回看首轮建议':'只复核异常项';
}
$('patch').onclick=()=>{revised=!revised;review();};
$('patch').hidden=false;
review();
position();
// Keep a freshly opened chapter clear of the fixed header after the examples render.
window.addEventListener('pageshow',e=>{
  if(e.persisted || !location.hash) return;
  const section=$(location.hash.slice(1));
  if (!section) return;
  requestAnimationFrame(()=>{
    const y=section.getBoundingClientRect().top;
    if (y>=-8 && y<header.offsetHeight-1) section.scrollIntoView({block:'start'});
  });
});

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

const values = Array.from({length:12}, (_,i) => i+1);
const sum = xs => xs.reduce((s,x) => s+x,0);
const cases = all('[data-mode]');
let mode = 'ok', tick = 0, events = [], parts;
function packet(key, attempt = 1, error = 0) {
  return {key, attempt, count:parts[key].length, total:sum(parts[key])+error};
}
function scenario() {
  const a = packet('A'), b = packet('B');
  const flows = {
    ok: [a, b],
    retry: [a, a, {retry:true}, b, packet('B',2)],
    lost: [a, {timeout:true}],
    bad: [a, packet('B',1,1)]
  };
  const active = {A:1,B:1}, accepted = new Map();
  return flows[mode].map(p => {
    let message, problem;
    if (p.retry) {
      active.B++;
      message = '查明 B 的尝试 1 已失效，重试一次';
    } else if (p.timeout) {
      message = '等不到 B，停止本轮汇总';
      problem = '缺少 B 的结果。只查原任务，保留上次通过验收的版本。';
    } else if (p.attempt !== active[p.key]) {
      message = 'B 的尝试 1 迟到，已过期';
    } else if (accepted.has(p.key)) {
      message = 'A 重复返回，不再计数';
    } else if (p.total !== sum(parts[p.key]) || p.count !== parts[p.key].length) {
      message = 'B 交回 ' + p.total + '，复算应为 ' + sum(parts.B);
      problem = 'B 的小计与基准不符。隔离这份结果，保留上次通过验收的版本。';
    } else {
      accepted.set(p.key,p);
      message = p.key + ' 的尝试 ' + p.attempt + ' 通过，采纳小计 ' + p.total;
    }
    return {message,problem,snapshot:[...accepted.values()]};
  });
}
function show(i) {
  tick = i;
  const {snapshot,problem} = events[i];
  const ok = snapshot.length === 2;
  $('accepted').textContent = '已采纳 ' + snapshot.length + ' / 2 片';
  $('mean').textContent = ok ? sum(snapshot.map(p=>p.total))/sum(snapshot.map(p=>p.count)) : problem ? '停止汇总' : '等待 B';
  $('mobile-status').textContent = ok ? '加权均值 6.5' : $('mean').textContent;
  $('formula').textContent = ok
    ? '(' + snapshot.map(p=>p.total).join(' + ') + ') ÷ (' + snapshot.map(p=>p.count).join(' + ') + ') = 6.5，与单机基准一致。'
    : problem || '目前只有 A 通过。收齐两片后才能计算总体均值。';
  [...$('track').children].forEach((b,j) => {
    b.classList.toggle('pending',j>i);
    if (j === i) b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  });
  $('step').textContent = (i+1) + ' / ' + events.length;
  $('prev').disabled = !i;
  $('next').disabled = i === events.length-1;
}
function calculate() {
  const cut = Number($('cut').value);
  parts = {A:values.slice(0,cut),B:values.slice(cut)};
  $('cells').replaceChildren(...values.map(n => {
    const cell = document.createElement('span');
    cell.textContent = n;
    if (n > cut) cell.className = 'b';
    return cell;
  }));
  $('left').textContent = 'A · ' + cut + ' 个数';
  $('right').textContent = 'B · ' + (12-cut) + ' 个数';
  $('cut').setAttribute('aria-valuetext','A 分到 '+cut+' 个，B 分到 '+(12-cut)+' 个');
  $('parts').replaceChildren(...Object.entries(parts).map(([key,xs])=>{
    const row = document.createElement('tr');
    [key,xs.length,sum(xs),sum(xs)/xs.length].forEach((v,k) => {
      const cell = document.createElement(k ? 'td' : 'th');
      if (!k) cell.scope='row';
      cell.textContent = v;
      row.append(cell);
    });
    return row;
  }));
  const a = sum(parts.A)/cut, b = sum(parts.B)/(12-cut);
  $('tip').textContent = '直接平均两片均值，(' + a + ' + ' + b + ') ÷ 2 = ' + (a+b)/2 +
    (cut === 6 ? '。两片一样大，恰好与加权结果相同。' : '。两片大小不同，应按各片数量加权。');
  cases.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.mode === mode)));
  events = scenario();
  $('track').replaceChildren(...events.map(({message},i) => {
    const b = document.createElement('button'), n = document.createElement('b');
    n.textContent = String(i+1).padStart(2,'0');
    b.type = 'button';
    b.append(n,message);
    b.onclick = () => show(i);
    return b;
  }));
  show(events.length-1);
}
cases.forEach(b=> { b.onclick=()=>{mode=b.dataset.mode;calculate();}; });
$('prev').onclick=()=>show(tick-1);
$('next').onclick=()=>show(tick+1);
$('cut').oninput=calculate;
$('reset').onclick=()=>{mode='ok';$('cut').value=4;calculate();};
calculate();
$('static-lab').hidden = true;
document.querySelector('.interactive').hidden = false;
position();

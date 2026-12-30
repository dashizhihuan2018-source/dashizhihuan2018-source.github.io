'use strict';
const byId = id => document.getElementById(id);
const notes = {
  auto: byId('mode-note').textContent,
  gpu: '两边都要有可用的 PyTorch 加速环境。Mac 需要 MPS，Windows 需要 CUDA。缺少任一端就停止，不切换到 CPU。',
  cpu: '两台机器都用 CPU 做前向计算和反向传播。只用 Python 标准库，无需 PyTorch 或显卡。'
};
const programs = ['mac', 'win'].map(id => {
  const card = byId(id);
  const code = card.querySelector('code');
  const original = code.textContent;
  const platform = id === 'mac' ? 'Mac' : 'Windows';
  const copy = card.querySelector('.copy');
  const save = card.querySelector('.save');
  return {id, platform, card, code, original, copy, save, label: copy.textContent};
});
let timer;
function notify(message) {
  byId('status').textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => { byId('status').textContent = ''; }, 4400);
}
const modes = document.querySelectorAll('[data-mode]');
modes.forEach(button => button.addEventListener('click', () => {
  const mode = button.dataset.mode;
  if (button.getAttribute('aria-pressed') === 'true') return;
  for (const b of modes) b.setAttribute('aria-pressed', String(b === button));
  byId('mode-note').textContent = notes[mode];
  for (const p of programs) {
    p.code.textContent = p.original.replace('MODE = "auto"', 'MODE = "' + mode + '"');
    p.copy.textContent = p.label;
  }
  notify('已切换到' + button.textContent + '，请两端重新复制。');
}));
for (const p of programs) {
  p.copy.addEventListener('click', async () => {
    const command = p.code.textContent;
    try {
      await navigator.clipboard.writeText(command);
      if (command !== p.code.textContent) return;
      p.copy.textContent = '已复制 ' + p.platform + ' 命令 ✓';
      notify(p.platform + ' 命令已复制，请粘贴到' + (p.id === 'mac' ? ' Mac 终端。' : ' PowerShell。'));
      setTimeout(() => { p.copy.textContent = p.label; }, 2600);
    } catch {
      p.card.querySelector('details').open = true;
      p.card.querySelector('pre').focus();
      const range = document.createRange();
      range.selectNodeContents(p.code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notify('已选中命令，请按 ' + (p.id === 'mac' ? '⌘C' : 'Ctrl+C') + '，或下载 .py 文件。');
    }
  });
  p.save.addEventListener('click', () => {
    const text = p.code.textContent;
    const start = text.indexOf('\nMAC = ') + 1;
    const end = text.lastIndexOf(p.id === 'mac' ? '\nPAIR_TRAIN' : "\n'@");
    if (!start || end < start) return notify('文件提取失败，请检查完整命令。');
    const file = new Blob([text.slice(start, end + 1)], {type: 'text/plain;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'train-' + p.id + '.py';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 20000);
    notify('已请求下载 ' + link.download + '，启动方法见下方路径说明。');
  });
}

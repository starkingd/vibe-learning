// 公开样例只播放预先写好的讲解，所有状态都留在本页。
const $ = id => document.getElementById(id);
const scenes = {
  straight: {
    title: '先让引力消失',
    text: '月球已经在向前运动。如果此刻撤去地球引力，它就会沿着蓝色箭头的方向直线飞走。虚线标出了原来的轨道。',
    label: '直线运动', x: 486, y: 108,
  },
  curve: {
    title: '引力把路径拉弯了',
    text: '把引力加回来。它始终指向地心，让月球的速度不断改变方向。对比直线的终点，月球已经往地球这边落了一段。',
    label: '实际位置', x: 465, y: 191,
  },
  orbit: {
    title: '绕行，就是持续下落',
    text: '在这个圆轨道模型里，月球向前的速度恰好合适。它每时每刻都在向地球下落，和地心的距离却始终不变。',
    label: '圆轨道', x: 464, y: 237,
  },
  slow: {
    title: '慢两成，圆就变成了椭圆',
    text: '从月球现在的距离出发，把切向速度降到圆轨道速度的 80%。最近时，月球到地心的距离还有原来的约 47%，依然远离地表。',
    label: '椭圆轨道', x: 444, y: 181,
  },
  stop: {
    title: '停下来，才会径直落下',
    text: '假设月球相对地球的速度瞬间变为零，只受地球引力。它不再向前错开，便沿着指向地心的直线加速下落。',
    label: '直线下落', x: 305, y: 130,
  },
};
const original = ['straight', 'curve', 'orbit'];
let path = [...original], index = 0, preview = null, frame;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const R = 165, cx = 277, cy = 228;
const xy = (x, y) => [cx + R * x, cy + R * y];

// 取初始半径为单位长度。慢速分支从远地点出发，e = 1 − (v / v圆)²。
function point(name, t) {
  if (name === 'straight') return xy(1.25 * t, -1);
  if (name === 'stop') {
    // 径向自由落体的参数解。两球外缘相接时结束。
    const a = Math.acos(Math.sqrt((51 + 16) / R));
    const time = t * (a + Math.sin(2 * a) / 2);
    let u = a * t;
    for (let n = 0; n < 6; n++) u -= (u + Math.sin(2 * u) / 2 - time) / (1 + Math.cos(2 * u));
    return xy(0, -(Math.cos(u) ** 2));
  }
  const e = name === 'slow' ? 1 - .8 ** 2 : 0;
  const mean = (name === 'curve' ? 1.25 : 2 * Math.PI) * t;
  let u = mean;
  for (let n = 0; n < 6; n++) u -= (u + e * Math.sin(u) - mean) / (1 + e * Math.cos(u));
  return xy(Math.sqrt(1 - e * e) * Math.sin(u) / (1 + e), -(e + Math.cos(u)) / (1 + e));
}
function draw(name, replay = false) {
  cancelAnimationFrame(frame);
  const scene = scenes[name];
  $('sceneTitle').textContent = scene.title;
  $('sceneDesc').textContent = scene.text;
  $('traceLabel').textContent = scene.label;
  $('earthLabel').setAttribute('y', name === 'slow' ? 345 : 312);
  $('track').setAttribute('stroke', name === 'straight' ? '#83e7fc' : '#ffdc70');
  $('track').setAttribute('stroke-width', name === 'straight' ? 1.4 : 3.8);
  $('traceLabel').setAttribute('x', scene.x);
  $('traceLabel').setAttribute('y', scene.y);
  $('speedLabel').textContent = name === 'slow' ? '80% 初速度' : '初速度';
  $('velocity').setAttribute('transform', name === 'slow' ? 'translate(55.4 0) scale(.8 1)' : 'translate(0 0)');
  $('speedLabel').setAttribute('x', name === 'slow' ? 360 : 375);
  for (const id of ['velocity', 'speedLabel']) $(id).setAttribute('visibility', name === 'stop' ? 'hidden' : 'visible');
  for (const id of ['pull', 'gravityLabel']) $(id).setAttribute('visibility', name === 'straight' ? 'hidden' : 'visible');
  $('gap').setAttribute('visibility', name === 'curve' ? 'visible' : 'hidden');
  const at = t => {
    const [x,y] = point(name, t);
    $('moon').setAttribute('x', x);
    $('moon').setAttribute('y', y);
    const segments = Math.max(1, Math.ceil(t * 170));
    const points = Array.from({ length: segments + 1 }, (_, i) => point(name, t * i / segments).map(n => n.toFixed(2)).join(','));
    $('track').setAttribute('d', 'M' + points.join('L'));
  };
  if (reduced.matches && !replay) return at(1);
  const duration = { straight: 1650, stop: 1750, curve: 1650, orbit: 4600, slow: 2900 }[name];
  const start = performance.now();
  function tick(now) {
    const t = Math.max(0, Math.min(1, (now - start) / duration));
    at(t);
    if (t < 1) frame = requestAnimationFrame(tick);
  }
  tick(start);
}
function render(message = '') {
  const name = preview || path[index];
  $('caption').textContent = scenes[name].title;
  $('body').textContent = scenes[name].text;
  $('eyebrow').textContent = preview ? '分支追问　/　预览' : (original.includes(name) ? '步骤 ' : '已加入的追问 ') + (index + 1) + ' / ' + path.length;
  $('reset').hidden = path.length === original.length && !preview;
  $('merge').hidden = !preview;
  $('extras').hidden = !!preview;
  $('prev').disabled = index === 0 || !!preview;
  $('next').textContent = preview ? '回到主线' : index === path.length - 1 ? '从头看 ↻' : '下一步 →';
  $('note').textContent = message;
  for (const btn of document.querySelectorAll('[data-branch]')) {
    const id = btn.dataset.branch;
    btn.hidden = id === name;
    btn.querySelector('span').textContent = path.includes(id) ? '第 ' + (path.indexOf(id) + 1) + ' 步' : '↗';
  }
  $('steps').replaceChildren(...path.map((id, i) => {
    const button = document.createElement('button');
    button.textContent = i + 1;
    button.title = scenes[id].title;
    button.setAttribute('aria-label', '第 ' + (i + 1) + ' 步，' + button.title);
    if (i === index) button.setAttribute('aria-current', 'step');
    if (!original.includes(id)) button.className = 'extra';
    button.onclick = () => { go(i); $('steps').children[i].focus({preventScroll: true}); };
    return button;
  }));
  draw(name);
}
function go(i) {
  preview = null;
  index = Math.max(0, i % path.length);
  render();
}
$('replay').onclick = () => draw(preview || path[index], true);
$('next').onclick = () => go(preview ? index : index + 1);
$('prev').onclick = () => go(preview ? index : index - 1);

$('reset').onclick = () => {
  path = [...original];
  go(0);
  $('next').focus({preventScroll: true});
};
for (const btn of document.querySelectorAll('[data-branch]')) {
  btn.onclick = () => {
    const id = btn.dataset.branch;
    if (path.includes(id)) go(path.indexOf(id));
    else {
      preview = id;
      render();
    }
    (preview ? $('insert') : $('next')).focus({preventScroll: true});
    if ($('space').getBoundingClientRect().top < 0) $('space').scrollIntoView({block: 'start'});
  };
}
$('insert').onclick = () => {
  if (!preview || path.includes(preview)) return;
  path.splice(++index, 0, preview);
  preview = null;
  render('已将这段追问插在第 ' + index + ' 步后。点「恢复原版」可回到最初的三步。');
  $('next').focus({preventScroll: true});
};
document.addEventListener('keydown', ev => {
  if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  if (ev.key === 'ArrowRight') $('next').click();
  else if (ev.key === 'ArrowLeft') $('prev').click();
  else if (ev.key === 'Escape' && preview) $('next').click();
  else return;
  ev.preventDefault();
});
reduced.addEventListener('change', () => draw(preview || path[index]));
render();

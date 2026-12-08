(() => {
const options = {
  galaktyka: ['Galaktyka spiralna', null],
  krysztaly: ['Kryształy', null],
  krajobraz: ['Cyfrowe góry', null],
  helisa: ['Helisa impulsów', null],
  wstegi: ['Wstęgi', 'tla/wstegi.jpg'],
  atelier: ['Atelier', 'tla/atelier.jpg'],
  fala: ['Interferencja', null],
  dna: ['DNA', 'assets/dna-instalacja.jpg']
};
const params = new URLSearchParams(location.search);
const previewMode = params.has('tlo');
let current = Object.hasOwn(options, params.get('tlo')) ? params.get('tlo') : 'galaktyka';
if (previewMode) {
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = 'tla/podglad.css';
  document.head.append(style);
  const panel = document.createElement('aside');
  panel.className = 'preview-tools';
  panel.setAttribute('aria-label', 'Porównanie teł');
  panel.innerHTML = '<label>Tło <select></select></label><button type="button" aria-pressed="false">Samo tło</button>';
  document.body.prepend(panel);
  const select = panel.querySelector('select');
  for (const [key, [label]] of Object.entries(options)) select.add(new Option(label, key));
  select.value = current;
  select.onchange = () => apply(select.value);
  const toggle = panel.querySelector('button');
  toggle.onclick = () => {
    const active = document.body.classList.toggle('background-only');
    toggle.setAttribute('aria-pressed', String(active));
  };
  if (params.get('widok') === 'tlo') toggle.click();
}
const scene = document.querySelector('.dna-scene');
const image = scene.querySelector('img');
const canvas = scene.querySelector('canvas');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let frame = 0;
let last = 0;
let phase = 0;
let w, h;
function resize() {
  w = scene.clientWidth;
  h = scene.clientHeight;
  const scale = Math.min(devicePixelRatio, 1.5);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  draw();
}
function draw() {
  if (canvas.hidden) return;
  ctx.clearRect(0, 0, w, h);
  const render = creansoAnimations[current];
  if (render) {
    let progress = 0;
    if (current === 'galaktyka' && !reduced.matches) {
      const travel = document.documentElement.scrollHeight - window.innerHeight;
      if (travel > 0) progress = Math.max(0, Math.min(1, window.scrollY / travel));
    }
    render(ctx, w, h, phase / .12, progress);
    return;
  }
  for (let strand = 0; strand < 84; strand++) {
    const u = strand / 83;
    const hue = u < .22 ? 18 + 7 * u : 198 + 85 * u;
    ctx.strokeStyle = 'hsla(' + hue + ',96%,' + (52 + 16 * Math.sin(u * Math.PI)) + '%,.85)';
    ctx.lineWidth = Math.max(1, w / 1050);
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const bend = Math.sin(t * 5.2 + phase) * .14;
      const twist = (u - .5) * .67 * Math.cos(t * 6.7 - phase * .7);
      const y = h * (.52 - t * .24 + bend + twist + .08 * Math.sin(t * 8 + u * 4 + phase));
      if (i === 0) ctx.moveTo(0, y);
      else ctx.lineTo(t * w, y);
    }
    ctx.stroke();
  }
}
function tick(time) {
  if (time - last >= 32) {
    phase += Math.min(time - last, 65) * .00012;
    last = time;
    draw();
  }
  frame = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  if (canvas.hidden) return;
  resize();
  if (!reduced.matches && !document.hidden) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}
function apply(key) {
  current = key;
  const src = options[key][1];
  phase = 0;
  scene.dataset.variant = key;
  image.hidden = !src;
  canvas.hidden = Boolean(src);
  if (src) image.src = src;
  sync();
  if (!previewMode) return;
  const url = new URL(location.href);
  url.searchParams.set('tlo', key);
  history.replaceState(null, '', url);
}
window.addEventListener('resize', sync);
document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', sync);
apply(current);
})();

const menu = document.querySelector('.menu-switch');
const nav = document.querySelector('#intro-links');
const command = document.querySelector('.command');
if (location.hash === '#articles') location.replace(command.href + location.search + location.hash);
const mode = document.querySelector('.intro-mode');
const search = document.querySelector('.haru-search-trigger');
const typed = document.querySelector('.typed');
const title = Array.from(typed.textContent);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const isDay = () => document.body.classList.contains('day');
const expanded = () => menu.getAttribute('aria-expanded') === 'true';
const setMenu = open => menu.setAttribute('aria-expanded', String(open));
for (const button of [menu, mode, search]) button.hidden = false;
menu.addEventListener('click', () => setMenu(!expanded()));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !nav.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !nav.contains(event.target)) setMenu(false);
});
function syncMode() {
  mode.setAttribute('aria-pressed', String(isDay()));
  document.querySelector('meta[name=theme-color]').content = isDay() ? '#f5f7fc' : '#0a0a0b';
}
syncMode();
mode.addEventListener('click', () => {
  document.body.classList.toggle('day');
  syncMode();
  try { localStorage.setItem('haru:intro', isDay() ? 'day' : 'night'); } catch {}
  render();
});
// The blog link also works without JavaScript.
search.addEventListener('click', async () => {
  try { (await import('./haru-search.js')).openSearch(); }
  catch { location.assign(command.href); }
});
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.altKey ||
      event.metaKey || document.querySelector('dialog[open]')) return;
  if (event.key === 'Escape' && expanded()) {
    setMenu(false);
    menu.focus();
  } else if (event.key === '/' && !event.target.closest('input,textarea,[contenteditable]')) {
    event.preventDefault();
    search.click();
  } else if (event.key === 'Enter' && event.target === document.body && !expanded()) {
    command.click();
  }
});

// Three moving ridges of light. Calculate the glow profile once, then sample
// each vertical cross-section at a resolution suited to the soft edges.
const canvas = document.querySelector('.tide');
const ctx = canvas.getContext('2d', {alpha: false});
const glow = Float32Array.from({length: 4096}, (_, i) => {
  const d = i / 128;
  return .33 * Math.exp(-d * 5) + .48 * Math.exp(-d * 1.07) + .31 * Math.exp(-d * .37) + .13 * Math.exp(-d * .16);
});
const sample = value => glow[Math.min(glow.length - 1, Math.abs(value) | 0)];
// Roll off overlapping highlights instead of clipping all three channels to white.
const tone = Uint8ClampedArray.from({length: 1024}, (_, v) =>
  v < 198 ? v : 255 - 57 * Math.exp((198 - v) / 57));
let pixels, portrait, raf, last, elapsed = 0;
let targetX = 0, targetY = 0, mouseX = 0, mouseY = 0;
function resize() {
  if (!ctx) return;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  portrait = height >= width;
  const scale = Math.min(.8, 900 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  pixels = ctx.createImageData(canvas.width, canvas.height);
  render();
  canvas.classList.add('ready');
}
function render() {
  if (!pixels) return;
  const {width: w, height: h, data} = pixels;
  const day = isDay();
  const t = elapsed * .00057;
  const left = portrait ? .055 : .398;
  const origin = portrait ? .851 + mouseY * .014 : .76 + mouseY * .04;
  const spread = Math.min(h * (portrait ? .138 : .242), w * .22);
  const drift = .55 * Math.sin(t * .95) + mouseX * .32;
  const mix = .5 + .5 * Math.tanh(2.1 * Math.cos(t * 1.3));
  const base = day ? [245,247,252] : [10,10,11];
  const start = Math.floor(w * left);
  ctx.fillStyle = day ? '#f5f7fc' : '#0a0a0b';
  ctx.fillRect(0, 0, start, h);
  for (let x = start; x < w; x++) {
    const u = Math.max(0, (x/w - left) / (1.04 - left));
    const fan = Math.sin(Math.PI * u);
    const power = (1 - (1 - u) ** 4) * (1 - .22 * u * u);
    const phase = u * 3.9 - 1.75 + drift;
    const center = h * origin + spread * fan * (.15 * Math.sin(t * 1.2 + u * 4.5 - 2.1) + mouseY * .25);
    const y1 = center - spread * fan * (.56 + .52 * Math.cos(t + phase));
    const y2 = center + spread * fan * (-.025 + .42 * Math.sin(t * 1.22 - phase));
    const y3 = center + spread * fan * (.48 + .19 * Math.cos(t * 1.28 + phase + .43));
    const step = 128 / (1 + spread * (.32 * fan + .18 * u));
    let a = -y1 * step, b = -y2 * step, c = -y3 * step;
    for (let i = x * 4; i < data.length; i += w * 4) {
      const top = sample(a) * power, middle = sample(b) * power, bottom = sample(c) * power;
      const pink = top * mix + bottom * (1 - mix);
      const blue = bottom * mix + top * (1 - mix);
      if (day) {
        data[i] = base[0] + 13*pink - 137*blue - 28*middle;
        data[i+1] = base[1] - 121*pink - 53*blue - 81*middle;
        data[i+2] = base[2] - 37*pink + 15*blue + 14*middle;
      } else {
        data[i] = tone[Math.round(base[0] + 237*pink + 95*blue + 217*middle)];
        data[i+1] = tone[Math.round(base[1] + 181*pink + 194*blue + 91*middle)];
        data[i+2] = tone[Math.round(base[2] + 193*pink + 249*blue + 188*middle)];
      }
      data[i+3] = 255;
      a += step; b += step; c += step;
    }
  }
  ctx.putImageData(pixels, 0, 0, start, 0, w-start, h);
}
function frame(time) {
  raf = requestAnimationFrame(frame);
  if (time - last < 32) return;
  elapsed += Math.min(time - last, 80);
  last = time;
  mouseX += (targetX - mouseX) * .075;
  mouseY += (targetY - mouseY) * .075;
  const phase = (elapsed + 4900 + title.length * 65) % (4900 + title.length * 180);
  const count = phase < 4500 ? title.length : phase < 4500 + title.length * 65
    ? title.length - Math.floor((phase - 4500) / 65)
    : Math.max(0, Math.ceil((phase - 4900 - title.length * 65) / 115));
  const text = title.slice(0, count).join('');
  if (typed.textContent !== text) typed.textContent = text;
  render();
}
function animate() {
  cancelAnimationFrame(raf);
  if (reduce.matches || document.hidden) {
    typed.textContent = title.join('');
    return;
  }
  if (!elapsed) typed.textContent = '';
  last = performance.now();
  raf = requestAnimationFrame(frame);
}
window.addEventListener('pointermove', event => {
  targetX = event.clientX / innerWidth * 2 - 1;
  targetY = event.clientY / innerHeight * 2 - 1;
}, {passive:true});
document.documentElement.addEventListener('pointerleave', () => { targetX = targetY = 0; });
window.addEventListener('resize', resize);
reduce.addEventListener('change', animate);
document.addEventListener('visibilitychange', animate);
resize();
animate();

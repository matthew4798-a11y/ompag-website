/* Opening scene: the logo's compass over a sea of legal text.
   Scrolling moves through four moments: the headline, rising water, the rule that matters, the finished Brief.
   Everything is drawn from the time and from "at", the position in the story (0 to 3). */
{
const canvas = document.querySelector('#sea'), ctx = canvas.getContext('2d'), scenes = [...document.querySelectorAll('.scene')];
const launch = document.querySelector('.pitch'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k);
const blend = (a, b, k) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k)))})`;
// A value for each of the four scenes, blended as the story moves
const over = list => { const i = Math.min(2, Math.floor(at)), k = ease(at - i); return Array.isArray(list[0]) ? list[i].map((v, n) => mix(v, list[i + 1][n], k)) : mix(list[i], list[i + 1], k); };
const LAYERS = 9, serif = '"Source Serif 4",Georgia,serif';
const law = 'Not later than 180 days after the date of enactment of this Act, each covered entity shall submit to the Secretary a report containing the information described in subsection (e). The term “covered entity” means any person engaged in commerce, including any affiliate thereof. A covered entity that fails to comply with subsection (a) shall be liable for a civil penalty for each day during which such failure continues. The Secretary may, by rule, exempt any class of covered entities upon a determination that compliance would impose an undue burden. Notwithstanding any other provision of law, interested persons may submit written comments on the proposed rule.'.split(' ');
let W = 0, H = 0, phone = false, at = 0, now = 6, last = 0, raf = 0, seen = true, texts = [], left = 0;
let right = 0, turn = -.12, wish = -.12, wake = 0, touchX = 0, stir = 0;

function measure() { // where each word sits along its line of text
  texts = Array.from({ length: LAYERS }, (_, i) => {
    const d = i / (LAYERS - 1), size = (phone ? 9 : 11) + d * (phone ? 7 : 11), shift = i * 23 % law.length;
    ctx.font = `400 ${size}px ${serif}`;
    const gap = ctx.measureText(' ').width * 1.25; let x = 0;
    const words = [...law.slice(shift), ...law.slice(0, shift)].map(w => { const wide = ctx.measureText(w).width, spot = { w, x: x + wide / 2 }; x += wide + gap; return spot; });
    return { size, words, long: x };
  });
}
// The top of the sea: low under the text, high on the right
const edge = x => mix(left, right, ease(clamp((x / W - (phone ? 0 : .3)) / (phone ? .9 : .55))));
const surface = (i, x) => {
  const d = i / (LAYERS - 1), top = edge(x), amp = over([.5, 1.45, .5, .3]) * (phone ? 9 : 15) * (.45 + d), s = phone ? .62 : 1;
  const a = x / (190 * s) + now * (.42 + d * .3) + i * 1.9, b = x / (83 * s) - now * .5 + i * 2.7;
  const swell = stir * (phone ? 14 : 26) * (.4 + d) * Math.exp(-(((x - wake) / (130 * s)) ** 2));
  return top + (H * 1.04 - top) * d * .82 + amp * (Math.sin(a + .45 * Math.sin(a)) + .4 * Math.sin(b)) - swell;
};
const slope = (i, x) => Math.atan2(surface(i, x + 14) - surface(i, x - 14), 28);

const line = (x1, y1, x2, y2) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); };
function compass(x, y, r, star, glass) { // the logo's compass. "star" fades it, "glass" turns it into a reading lens
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
  if (glass) { ctx.globalAlpha = glass; ctx.beginPath(); ctx.arc(0, 0, r * .86, 0, 7); ctx.fillStyle = '#0e2a47'; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.strokeStyle = '#b88a2e'; ctx.lineWidth = Math.max(1.4, r / 110);
  for (const k of [1, .86]) { ctx.beginPath(); ctx.arc(0, 0, r * k, 0, 7); ctx.stroke(); }
  ctx.beginPath(); for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, q = r * (i % 6 ? .945 : .9); line(Math.cos(a) * q, Math.sin(a) * q, Math.cos(a) * r * .985, Math.sin(a) * r * .985); } ctx.lineWidth = Math.max(1, r / 190); ctx.stroke();
  if (star > 0) {
    ctx.globalAlpha = star; ctx.rotate(turn);
    ctx.beginPath(); ctx.arc(0, 0, r * .4, 0, 7); ctx.strokeStyle = '#5b7a93'; ctx.lineWidth = 1; ctx.stroke();
    for (const [n, tip, wide, off] of [[4, .56, .1, Math.PI / 4], [4, .82, .135, 0]]) for (let i = 0; i < n; i++) {
      ctx.save(); ctx.rotate(off + i * Math.PI / 2); const w = r * wide;
      ctx.beginPath(); ctx.moveTo(0, -r * tip); ctx.lineTo(-w, -w); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#0e2a47'; ctx.lineWidth = Math.max(.8, r / 240); ctx.lineJoin = 'miter'; ctx.miterLimit = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -r * tip); ctx.lineTo(w, -w); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = '#0e2a47'; ctx.fill(); ctx.restore();
    }
    // The north point is gold, so the turn can be read
    ctx.beginPath(); ctx.moveTo(0, -r * .82); ctx.lineTo(r * .135, -r * .135); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = '#b88a2e'; ctx.fill();
  }
  ctx.restore();
}
function words(list, x, y, r, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 ${r * .165}px ${serif}`;
  list.forEach((w, i) => ctx.fillText(w, x, y + (i - (list.length - 1) / 2) * r * .24)); ctx.restore();
}
function brief(x, y, w) { // the finished Brief, x and y at its top left
  const u = w / 100, sans = '"Source Sans 3",Calibri,sans-serif', rule = (px, py, l) => { ctx.fillStyle = '#c3d0d9'; ctx.fillRect(px * u, py * u, l * u, 1.5 * u); };
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.shadowColor = 'rgba(14,42,71,.28)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, w * 1.36); ctx.restore();
  ctx.fillStyle = '#0e2a47'; ctx.fillRect(0, 0, w, 15 * u); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fff'; ctx.font = `600 ${6.6 * u}px ${serif}`; ctx.fillText('Meridian Brief', 9 * u, 9.8 * u);
  ctx.fillStyle = '#0e2a47'; ctx.font = `700 ${7.6 * u}px ${serif}`; ctx.fillText('A proposed rule and', 9 * u, 28 * u); ctx.fillText('what it means for you', 9 * u, 37 * u);
  const head = (t, py) => { ctx.fillStyle = '#7a5712'; ctx.font = `650 ${5 * u}px ${sans}`; ctx.fillText(t, 9 * u, py * u); };
  head('Bottom line', 50); rule(9, 54, 82); rule(9, 59, 76); rule(9, 64, 50);
  head('Impact on you', 76); for (let i = 0; i < 5; i++) { ctx.fillStyle = i < 4 ? '#b88a2e' : '#dfe6eb'; ctx.fillRect((9 + i * 11) * u, 80 * u, 9.5 * u, 3.4 * u); }
  head('What to do next', 95); rule(9, 99, 80); rule(9, 104, 70); rule(9, 109, 78); ctx.restore();
}

function draw() {
  if (!W || H < 40) return;
  const box = canvas.getBoundingClientRect(), pitchEnd = launch.getBoundingClientRect().bottom - box.top;
  const under = i => scenes[i].lastElementChild.getBoundingClientRect().bottom - box.top;
  const low = clamp((Math.min(under(2), H * .42) + 2 * Math.min(W * .37, H * .24) + 24) / H, .72, .84); // phones: keep the water below the lens
  left = mix(Math.max(H * (phone ? .8 : .85), pitchEnd + (phone ? 26 : 34)), over(phone ? [.8, .58, low, .74] : [.85, .74, .82, .82]) * H, ease(clamp(at * 1.4)));
  right = over(phone ? [Math.max(.86, (pitchEnd + 78) / H), .52, low, .74] : [.66, .5, .74, .76]) * H;
  const storm = ease(clamp(1 - Math.abs(at - 1))), find = ease(clamp((at - 1.25) / .75)) * (1 - ease(clamp((at - 2.05) / .55))), dawn = ease(clamp((at - 2.1) / .9));
  const sky = ctx.createLinearGradient(0, 0, 0, H * .85);
  sky.addColorStop(0, blend([214, 230, 233], [176, 197, 206], storm)); sky.addColorStop(1, blend([243, 248, 248], [253, 236, 200], dawn));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  const r = phone ? Math.min(W * over([.21, .3, .37, .3]), H * .24) : Math.min(H * over([.33, .27, .29, .24]), W * .2);
  const x = W * over(phone ? [.76, .6, .5, .5] : [.765, .75, .74, .75]);
  let y = H * over(phone ? [1, .52, .5, .5] : [.5, .5, .4, .44]);
  if (phone) y = mix(Math.max(right + r * .1, pitchEnd + r + 12), Math.max(y, Math.min(under(2), H * .42) + r + 14), clamp(at));
  // Soft light behind the compass, warmer as the day comes
  const glow = ctx.createRadialGradient(x, y, r * .3, x, y, r * 2.3), warm = blend([255, 255, 255], [255, 214, 138], dawn).slice(4, -1);
  glow.addColorStop(0, `rgba(${warm},.85)`); glow.addColorStop(1, `rgba(${warm},0)`); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  const held = 1 - ease(clamp((at - 2.05) / .45));
  if (held > 0) { ctx.globalAlpha = 1; ctx.save(); compass(x, y + (1 - held) * r * 3, r, 1 - find, find); ctx.restore(); if (find) words(['A new rule', 'affects you.', '30 days left', 'to comment.'], x, y + (1 - held) * r * 3, r, clamp(find * 2 - 1)); }
  if (dawn) { const w = phone ? Math.min(W * .56, H * .33) : Math.min(H * .42, W * .27), top = phone ? Math.max(under(3) + 26, H * .3) : H * .24; brief(x - w / 2, mix(H, top, dawn), w); }

  const step = Math.max(8, W / 130);
  for (let i = 0; i < LAYERS; i++) {
    const d = i / (LAYERS - 1);
    ctx.beginPath(); ctx.moveTo(-5, H + 5);
    for (let px = -5; px <= W + step; px += step) ctx.lineTo(px, surface(i, px));
    ctx.lineTo(W + step, H + 5); ctx.closePath(); ctx.fillStyle = blend([186, 211, 218], [14, 42, 71], Math.pow(d, .9)); ctx.fill();
    // The legal text rides on each wave. When a rule matters, its line turns gold
    const { size, words: list, long } = texts[i], rows = i > 4 ? 2 : 1, plain = d < .4 ? [20, 62, 88, .62] : [235, 243, 249, mix(.72, .46, d)], gold = i === 3 ? find : 0;
    ctx.font = `400 ${size}px ${serif}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    for (let k = 0; k < rows; k++) {
      const drift = (now * (6 + d * 13) + k * 310 + i * 90) % long;
      for (const word of list) {
        let px = word.x - drift; if (px < -120) px += long; if (px > W + 80) continue;
        const py = surface(i, px) + size * (1.45 + k * 1.35); if (py > H + 10) continue;
        const lit = gold * clamp(2 - Math.abs(px - x) / (r * .9)), mixed = plain.map((v, n) => mix(v, [255, 210, 122, 1][n], lit));
        ctx.fillStyle = `rgba(${mixed.slice(0, 3).map(Math.round)},${mixed[3]})`;
        const a = slope(i, px), c = Math.cos(a), n = Math.sin(a), q = ctx.getTransform();
        ctx.transform(c, n, -n, c, px, py); ctx.fillText(word.w, 0, 0); ctx.setTransform(q);
      }
    }
  }
}

function frame(t) {
  raf = 0; const dt = Math.min(50, t - last) / 1000; last = t;
  now += dt; const sway = Math.sin(now * .5) * .05 + Math.sin(now * 1.1) * .22 * clamp(1 - Math.abs(at - 1)); turn += (wish + sway - turn) * Math.min(1, dt * 1.8); stir *= Math.pow(.35, dt);
  draw(); if (seen && !calm.matches) raf = requestAnimationFrame(frame);
}
const start = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(frame); } };
function scroll() {
  const mid = innerHeight / 2 + 38, mids = scenes.map((s, i) => { const r = s.getBoundingClientRect(); return i ? r.top + r.height / 2 : Math.min(r.top + r.height / 2, r.bottom - innerHeight / 2 + 38); });
  let i = mids.findIndex(m => m > mid); if (i < 0) i = mids.length;
  const raw = i === 0 ? 0 : i === mids.length ? mids.length - 1 : i - 1 + (mid - mids[i - 1]) / (mids[i] - mids[i - 1]);
  // Hold each scene for a moment before moving on
  const n = Math.floor(raw); at = clamp(calm.matches ? Math.round(raw) : n + clamp((raw - n - .15) / .7), 0, 3) || 0;
  scenes.forEach((x, k) => x.classList.toggle('on', k === Math.round(at)));
  start();
}
addEventListener('scroll', scroll, { passive: true });
new ResizeObserver(() => {
  const dpr = Math.min(1.75, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; phone = W <= 760;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); measure(); scroll(); draw();
}).observe(canvas);
document.fonts?.ready.then(() => { if (W) { measure(); draw(); } });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; start(); }).observe(canvas);
// The compass turns a little toward the mouse or a finger, and the water swells under it
const move = e => {
  const x = e.clientX - canvas.getBoundingClientRect().left; stir = Math.min(1, stir + Math.abs(x - touchX) / 260); touchX = wake = x;
  wish = clamp((x / W - (phone ? .5 : .72)) * 1.1, -.6, .45); if (calm.matches) { turn = wish; stir = 0; draw(); }
};
document.querySelector('.stage').addEventListener('pointermove', move);
}

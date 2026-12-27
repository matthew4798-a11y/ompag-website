{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
$('#year').textContent = new Date().getFullYear();

/* Everything from content/site-content.js */
const site = window.SITE || {};
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const web = u => /^https?:\/\//i.test(u || '') ? u : '';
const email = site.email || 'matthewosit@ompag.com';
$('#email').textContent = email; $('#email').href = `mailto:${email}`;
if (web(site.bookingLink)) { $('#booking').href = site.bookingLink; $('#booking').hidden = false; }
const launch = site.launchDate ? new Date(site.launchDate + 'T00:00') : 0;
if (launch > new Date()) {
  $('#launch').textContent = `Launching ${launch.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. Calls are open now.`;
  $('#launch').hidden = false;
}
const team = site.team || [], clients = site.clients || [];
$('#team').hidden = !team.length;
$('#people').style.setProperty('--cols', team.length % 3 ? Math.min(2, team.length) : 3);
$('#people').innerHTML = team.map(p => `<article>${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">` : ''}<h3>${esc(p.name)}</h3><p class="role">${esc(p.role)}</p><p>${esc(p.bio)}</p>${web(p.linkedin) ? `<a class="more" href="${esc(p.linkedin)}" target="_blank" rel="noopener" aria-label="${esc(p.name)} on LinkedIn">LinkedIn</a>` : ''}</article>`).join('');
$('#clients').hidden = !clients.length;
$('#new-firm').hidden = clients.length > 0;
$('#client-list').innerHTML = clients.map(c => `<li>${c.logo ? `<img src="${esc(c.logo)}" alt="" loading="lazy">` : ''}<h3>${web(c.link) ? `<a href="${esc(c.link)}">${esc(c.name)}</a>` : esc(c.name)}</h3>${c.quote ? `<blockquote>${esc(c.quote)}</blockquote>` : ''}${c.person ? `<p class="who">${esc(c.person)}</p>` : ''}</li>`).join('');

/* Pricing, and the matching choices in the call form */
const plans = site.pricing || [];
$('#pricing').hidden = $('#plan-field').hidden = !plans.length;
$('nav a[href="#pricing"]').hidden = !plans.length;
$('#plans').innerHTML = plans.map((p, i) => `<li${p.best ? ' class="best"' : ''}><h3>${esc(p.name)}</h3><p class="price"><b>${esc(p.price)}</b> ${esc(p.per)}</p><p>${esc(p.about)}</p><ul>${(p.includes || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><a class="btn" href="#contact" data-plan="${i}">Ask about this plan</a></li>`).join('');
$('#plan-chips').innerHTML = [{ name: 'Not sure yet' }, ...plans].map((p, i) => `<label><input type="radio" name="plan" id="plan${i}" value="${i ? esc(`${p.name}, ${p.price} ${p.per}`) : ''}"${i ? '' : ' checked'}><span>${esc(p.name)}</span></label>`).join('');

/* World clocks: gold means it is 9 to 5 on a weekday in that city */
const clocks = (site.clocks || []).flatMap(c => {
  try { return [{ city: c.city, now: new Intl.DateTimeFormat('en-US', { timeZone: c.zone, weekday: 'long', hour: 'numeric', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }) }]; }
  catch { return []; } // skip a city whose zone name is misspelled
});
$('#clocks').hidden = !clocks.length;
$('#clock-list').innerHTML = clocks.map(c => `<li><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="47"/>${Array.from({ length: 12 }, (_, i) => `<line class="tick" y1="${i % 3 ? -41 : -38}" y2="-44" transform="rotate(${i * 30})"/>`).join('')}<line class="h" y1="5" y2="-22"/><line class="m" y1="5" y2="-34"/><line class="s" y1="9" y2="-37"/><circle class="pin" r="3"/></svg><div><h3>${esc(c.city)}</h3><p class="time"></p><p class="day"></p></div></li>`).join('');
const faces = $$('#clock-list li'), still = matchMedia('(prefers-reduced-motion:reduce)');
const tick = () => {
  const date = new Date();
  clocks.forEach((c, i) => {
    const t = Object.fromEntries(c.now.formatToParts(date).map(p => [p.type, p.value])), h = +t.hour, m = +t.minute, s = +t.second, li = faces[i];
    const open = !/^S/.test(t.weekday) && h >= 9 && h < 17;
    const set = (q, deg) => li.querySelector(q).setAttribute('transform', `rotate(${deg})`);
    set('.h', h * 30 + m / 2); set('.m', m * 6 + (still.matches ? 0 : s / 10)); set('.s', s * 6);
    li.classList.toggle('open', open);
    const put = (q, v) => { const e = li.querySelector(q); if (e.textContent !== v) e.textContent = v; };
    put('.time', `${h % 12 || 12}:${t.minute} ${h < 12 ? 'am' : 'pm'}`);
    put('.day', open ? 'In office hours' : t.weekday);
  });
};
if (clocks.length) { tick(); setTimeout(() => { tick(); setInterval(tick, 1000); }, 1000 - Date.now() % 1000); }

/* Mobile menu */
const nav = $('#nav'), menu = $('#menu');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

/* Tabs, used by the service dial and the deliverables */
function tabs(list, onPick) {
  const all = [...list.querySelectorAll('[role=tab]')];
  const pick = (tab, focus) => {
    all.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    onPick?.(all.indexOf(tab));
  };
  all.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      pick(all[(n + all.length) % all.length], true);
    });
  });
  pick(all[0]);
}

/* Service dial: each service sits on a bearing and the needle turns to it */
const bearings = [-56, -28, 0, 28, 56], needle = $('#needle');
$('#ticks').innerHTML = Array.from({ length: 72 }, (_, i) => `<line x1="${i % 6 ? 224 : 212}" x2="236" transform="rotate(${i * 5})"/>`).join('');
$$('.tabs button').forEach((b, i) => {
  const r = bearings[i] * Math.PI / 180;
  b.style.setProperty('--x', Math.cos(r)); b.style.setProperty('--y', Math.sin(r));
});
tabs($('.tabs'), i => { needle.style.transform = `rotate(${bearings[i]}deg)`; });
tabs($('.tiers'));
tabs($('.picks'));
// The claude.ai preview cannot serve downloads, so the PDF links show only on the real site
if (/claude/.test(location.hostname)) $$('.pdf').forEach(a => { a.hidden = true; });

/* A day, a night, a week, a month: the sun moves along the arc to the stop you choose */
const arcs = $$('.arc').map(box => {
  const sun = box.querySelector('.sun'), stops = [...box.querySelectorAll('li')], [sky, past] = box.querySelectorAll('path');
  const buttons = stops.map(li => li.querySelector('button'));
  let at = 0, now = 0, W = 0, H = 0, anim = 0;
  const angle = t => Math.PI * (.93 - .86 * t);
  const point = t => [W / 2 + W * .455 * Math.cos(angle(t)), H + 6 - (H - 70) * Math.sin(angle(t))];
  const line = to => Array.from({ length: 61 }, (_, i) => (i ? 'L' : 'M') + point(to * i / 60).map(n => n.toFixed(1))).join('');
  const place = () => { const [x, y] = point(now); sun.style.transform = `translate(${x}px,${y}px)`; past.setAttribute('d', line(now)); };
  const mark = i => { at = i; stops.forEach((li, n) => { li.classList.toggle('on', n === i); buttons[n].setAttribute('aria-pressed', n === i); }); };
  const go = i => {
    mark(i); cancelAnimationFrame(anim);
    const from = now, to = i / (stops.length - 1), t0 = performance.now();
    if (calm.matches) { now = to; return place(); }
    const step = t => { const k = Math.min(1, (t - t0) / 600); now = from + (to - from) * (1 - (1 - k) ** 3); place(); if (k < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => go(i)));
  sun.addEventListener('pointerdown', e => { sun.setPointerCapture(e.pointerId); cancelAnimationFrame(anim); });
  sun.addEventListener('pointermove', e => {
    if (!sun.hasPointerCapture(e.pointerId)) return;
    const r = box.getBoundingClientRect(), a = Math.atan2((H + 6 - (e.clientY - r.top)) / (H - 70), (e.clientX - r.left - W / 2) / (W * .455));
    now = Math.max(0, Math.min(1, (.93 - (a < -Math.PI / 2 ? Math.PI : a) / Math.PI) / .86)); place();
    const near = Math.round(now * (stops.length - 1)); if (near !== at) mark(near);
  });
  for (const type of ['pointerup', 'pointercancel']) sun.addEventListener(type, () => go(at));
  const layout = () => {
    W = box.clientWidth; H = box.clientHeight; if (!W) return;
    sky.setAttribute('d', line(1)); place();
    stops.forEach((li, i) => { const [x, y] = point(i / (stops.length - 1)); buttons[i].style.setProperty('--x', x + 'px'); buttons[i].style.setProperty('--y', y + 'px'); });
  };
  const watch = new ResizeObserver(layout); watch.observe(box); mark(0);
  return { layout, watch };
});
tabs($('#period'), i => arcs[i].layout());

/* Phone call button: hidden on the first screen and at the form */
const bar = $('#callbar'), inView = new Set();
const barWatch = new IntersectionObserver(list => {
  list.forEach(e => e.isIntersecting ? inView.add(e.target) : inView.delete(e.target));
  bar.classList.toggle('show', !inView.size);
}); [$('.pitch'), $('#contact'), $('footer')].forEach(e => barWatch.observe(e));

/* Horizon sample. Illustrative items only. */
const events = [
  [12, 'Oversight committee hearing on the draft rule', 'High'],
  [30, 'Comment period closes', 'High'],
  [45, 'Trade consultation window opens', 'Medium'],
  [60, 'Agency finishes its review of comments', 'Medium'],
  [75, 'Updated sustainability reporting guidance expected', 'Watch'],
  [90, 'Earliest date for a final rule', 'Watch']
];
$('#ahead').innerHTML = events.map(([d, t, r]) => `<li data-day="${d}"><time>Day ${d}</time><span>${t}</span><em>${r}</em><i style="--w:${d / 90 * 100}%"></i></li>`).join('');
$$('[data-days]').forEach(b => b.addEventListener('click', () => {
  const days = +b.dataset.days;
  $$('[data-days]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('#span').textContent = days;
  $$('#ahead li').forEach(li => li.classList.toggle('off', +li.dataset.day > days));
}));

/* Call request: builds an email. Nothing is sent from this page. */
const form = $('#scope'), key = 'om-call-request';
const clock = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
const hours = Array.from({ length: 24 }, (_, h) => `<option value="${h}">${clock(h)}</option>`).join('');
$('#start').innerHTML = hours; $('#end').innerHTML = hours;
$('#start').value = 9; $('#end').value = 17;
const boxes = $$('#scope input, #scope select, #scope textarea');
try {
  const saved = JSON.parse(sessionStorage.getItem(key)) || {};
  boxes.forEach(e => { if (e.id in saved) e.type === 'radio' || e.type === 'checkbox' ? e.checked = saved[e.id] : e.value = saved[e.id]; });
} catch {}
$('#extra').open = ['name', 'org', 'note', 'zone'].some(id => $('#' + id).value);
function message() {
  const f = new FormData(form), val = k => (f.get(k) || '').trim(), need = f.getAll('need');
  const intro = [val('who') && `We are ${val('who')}.`, need.length && `We need help with: ${need.join(', ')}.`].filter(Boolean).join('\n');
  return [
    'Hello Orient Meridian,',
    'I would like to book a 30-minute call.',
    intro,
    val('plan') && `Plan we have in mind: ${val('plan')}.`,
    val('zone') && `Our working hours are ${clock(+val('start'))} to ${clock(+val('end'))} ${val('zone')} time.`,
    val('note') && `Issues we are watching: ${val('note')}`,
    [val('name'), val('org')].filter(Boolean).join('\n')
  ].filter(Boolean).join('\n\n');
}
function refresh() {
  $('#preview').textContent = message();
  $('#status').textContent = '';
  try { sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(boxes.map(e => [e.id, e.type === 'radio' || e.type === 'checkbox' ? e.checked : e.value])))); } catch {}
}
form.addEventListener('input', refresh); refresh();
$('#plans').addEventListener('click', e => {
  const link = e.target.closest('[data-plan]'); if (!link) return;
  $('#plan' + (+link.dataset.plan + 1)).checked = true; $('#extra').open = true; refresh();
});
form.addEventListener('submit', e => {
  e.preventDefault();
  $('#status').textContent = `If your email app doesn’t open, copy the message and send it to ${email}.`;
  location.href = `mailto:${email}?subject=${encodeURIComponent('Book a 30-minute call')}&body=${encodeURIComponent(message().replace(/\n/g, '\r\n'))}`;
});
$('#copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(message()); $('#status').textContent = `Message copied. Paste it into an email to ${email}.`; }
  catch { getSelection().selectAllChildren($('#preview')); $('#status').textContent = 'Message selected. Press Ctrl+C or Command+C to copy it.'; }
});

/* The lens: drag it over the bill, or point at a line, to read it in plain English */
const bill = $('#bill'), lens = $('#lens'), plain = $('#plain');
const aim = e => {
  const r = bill.getBoundingClientRect(), pc = (v, max) => Math.max(0, Math.min(100, v / max * 100)) + '%';
  bill.style.setProperty('--x', pc(e.clientX - r.left, r.width)); bill.style.setProperty('--y', pc(e.clientY - r.top, r.height));
};
bill.addEventListener('pointermove', e => {
  if (bill.classList.contains('all') || (e.pointerType !== 'mouse' && !lens.hasPointerCapture(e.pointerId))) return;
  bill.classList.remove('glide'); aim(e);
});
lens.addEventListener('pointerdown', e => { lens.setPointerCapture(e.pointerId); });
plain.addEventListener('click', () => {
  bill.classList.add('glide');
  const on = bill.classList.toggle('all');
  plain.textContent = on ? 'Show the bill again' : 'Show it all in plain English';
});

/* Opening scene: the logo's compass around a globe lit by the real position of the sun.
   Scene 0 is now. Scrolling moves to launch day: 5 pm in Washington is 6 am in Manila, then on to 9 am. */
const canvas = $('#globe'), ctx = canvas.getContext('2d'), { geoOrthographic, geoPath, graticule, land } = GlobeLib;
const projection = geoOrthographic().clipAngle(90).precision(.4), path = geoPath(projection, ctx);
const scenes = $$('.scene'), rad = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
const near = (from, to) => from + ((to - from) % 360 + 540) % 360 - 180; // shortest way round
const places = { Manila: [121, 14.6], Singapore: [103.8, 1.35], London: [-.1, 51.5], 'Washington, DC': [-77, 38.9], 'New York': [-74, 40.7], 'Los Angeles': [-118.2, 34] };
const dusk = Date.UTC(2027, 0, 14, 22), hour = 36e5;
const views = [null, { lon: 92, lat: -26 }, { lon: -132, lat: -16 }, { lon: 74, lat: -24 }];
let lon = 175, lat = -14, speed = 0, held = null, seen = true, last = 0, W = 0, H = 0, raf = 0, at = 0;

const sunAt = ms => { // where the sun is overhead
  const day = (ms - Date.UTC(2027, 0, 1)) / 864e5, g = 2 * Math.PI * (day + 10) / 365.24;
  const eq = 9.87 * Math.sin(4 * Math.PI * (day - 80) / 365) - 7.53 * Math.cos(2 * Math.PI * (day - 80) / 365) - 1.5 * Math.sin(2 * Math.PI * (day - 80) / 365);
  return [180 - ((ms / 6e4 + eq) / 4) % 360, -23.44 * Math.cos(g)];
};
const xyz = ([l, p]) => [Math.cos(p * rad) * Math.cos(l * rad), Math.cos(p * rad) * Math.sin(l * rad), Math.sin(p * rad)];
const geo = v => [Math.atan2(v[1], v[0]) / rad, Math.asin(Math.max(-1, Math.min(1, v[2]))) / rad];
const cap = ([l, p], r) => { // circle of r degrees around a point
  const c = xyz([l, p]), e = [-Math.sin(l * rad), Math.cos(l * rad), 0], n = [-Math.sin(p * rad) * Math.cos(l * rad), -Math.sin(p * rad) * Math.sin(l * rad), Math.cos(p * rad)];
  const ring = Array.from({ length: 73 }, (_, i) => { const a = -i * 5 * rad; return geo(c.map((v, k) => v * Math.cos(r * rad) + (e[k] * Math.cos(a) + n[k] * Math.sin(a)) * Math.sin(r * rad))); });
  return { type: 'Polygon', coordinates: [ring] };
};
const route = (from, to, a, b) => { // part of the great circle between two cities
  const p = xyz(from), q = xyz(to), w = Math.acos(p[0] * q[0] + p[1] * q[1] + p[2] * q[2]);
  return { type: 'LineString', coordinates: Array.from({ length: 41 }, (_, i) => { const k = mix(a, b, i / 40); return geo(p.map((v, n) => (v * Math.sin((1 - k) * w) + q[n] * Math.sin(k * w)) / Math.sin(w))); }) };
};
const clockOf = Object.fromEntries((site.clocks || []).flatMap(c => {
  try { return [[c.city, new Intl.DateTimeFormat('en-US', { timeZone: c.zone, hour: 'numeric', minute: '2-digit' })]]; } catch { return []; }
}));

function draw() {
  if (!W) return;
  const phone = W <= 760, step = Math.min(2, Math.floor(at)), k = ease(at - step), first = Math.max(0, 1 - at * 2.2);
  const R = phone ? Math.min(W * .43, H * .27) : Math.min(H * .375, W * .225) * mix(1, 1.06, Math.min(1, at));
  const cx = phone ? W / 2 : W * .755, cy = phone ? mix(H + R * .42, H * .74, Math.min(1, at)) : H * .5;
  // Which way the globe faces, and what time it is
  const from = views[step] || { lon, lat }, to = views[step + 1];
  const turn = [mix(from.lon, near(from.lon, to.lon), k) + (step ? lon - rest : 0), mix(from.lat, to.lat, k)];
  const ms = step === 0 ? Date.now() : step === 1 ? dusk : dusk + 16 * hour * k;
  let sun = sunAt(ms);
  if (step === 0) { const s = sunAt(dusk); sun = [mix(sun[0], near(sun[0], s[0]), k), mix(sun[1], s[1], k)]; }
  const dark = [sun[0] + 180, -sun[1]];

  ctx.clearRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.9);
  glow.addColorStop(0, 'rgba(70,122,170,.42)'); glow.addColorStop(1, 'rgba(70,122,170,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  // Compass: ring, ticks and star points. It turns with the globe
  ctx.save(); ctx.translate(cx, cy);
  ctx.strokeStyle = '#6f8ba8'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0, 0, R * 1.42, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, R * 1.09, 0, 7); ctx.stroke();
  ctx.save(); ctx.rotate(turn[0] * rad); ctx.beginPath();
  for (let i = 0; i < 72; i++) { const a = i * 5 * rad, r = R * (i % 6 ? 1.38 : 1.34); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * R * 1.42, Math.sin(a) * R * 1.42); }
  ctx.stroke(); ctx.restore();
  for (let i = 0; i < 8; i++) {
    const main = i % 2 === 0, tip = R * (main ? 1.33 : 1.2), w = R * (main ? .2 : .1);
    ctx.save(); ctx.rotate(i * Math.PI / 4);
    ctx.beginPath(); ctx.moveTo(0, -tip); ctx.lineTo(-w, -R * .8); ctx.lineTo(0, -R * .8); ctx.fillStyle = '#f8f4ea'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -tip); ctx.lineTo(w, -R * .8); ctx.lineTo(0, -R * .8); ctx.closePath(); ctx.fillStyle = '#1d4568'; ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // Globe in daylight, then the night laid over it in soft steps
  projection.scale(R).translate([cx, cy]).rotate(turn);
  const fill = (shape, style) => { ctx.beginPath(); path(shape); ctx.fillStyle = style; ctx.fill(); };
  fill({ type: 'Sphere' }, '#3f7ba8');
  ctx.beginPath(); path(graticule); ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; ctx.stroke();
  fill(land, '#f3ead2');
  for (let r = 92; r > 75; r -= 1.2) fill(cap(dark, r), 'rgba(7,22,40,.155)');
  // The line between day and night
  ctx.beginPath(); path({ type: 'LineString', coordinates: cap(dark, 90).coordinates[0] }); ctx.strokeStyle = 'rgba(217,178,95,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  // The handover: Washington to Manila, then the note coming back
  const gold = (line, width) => { ctx.beginPath(); path(line); ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke(); };
  if (step === 1) gold(route(places['Washington, DC'], places.Manila, 0, Math.max(.001, k)), 3.5);
  if (step === 2) gold(route(places.Manila, places['Washington, DC'], 0, 1), 3.5);
  // Gold crescent from the logo. It slips away as the story starts
  if (first) {
    ctx.save(); ctx.globalAlpha = first; ctx.translate(cx, cy); ctx.scale(R, R); ctx.rotate((1 - first) * .5);
    ctx.beginPath(); ctx.moveTo(.68, -1.13); ctx.bezierCurveTo(1.02, -.25, .5, 1.02, -1.12, .64); ctx.bezierCurveTo(.36, .82, .86, -.2, .68, -1.13);
    ctx.fillStyle = '#d9b25f'; ctx.fill(); ctx.restore();
  }
  // Cities, with the time there
  const centre = xyz([-turn[0], -turn[1]]);
  ctx.font = `600 ${phone ? 14 : 16}px "Source Sans 3",sans-serif`; ctx.textBaseline = 'middle';
  for (const [city, spot] of Object.entries(places)) {
    const v = xyz(spot), face = v[0] * centre[0] + v[1] * centre[1] + v[2] * centre[2], star = city === 'Manila' || city === 'Washington, DC';
    if (face < .12 || !clockOf[city] || (!star && at > .5)) continue;
    const [x, y] = projection(spot), name = step === 0 && k < .5 ? `${city} ${clockOf[city].format(ms).toLowerCase()}` : city;
    ctx.globalAlpha = Math.min(1, (face - .12) * 5);
    ctx.beginPath(); ctx.arc(x, y, star ? 6 : 4.5, 0, 7); ctx.fillStyle = '#ffd27a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#0a1f36'; ctx.stroke();
    if (!phone || star) {
      ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(7,22,40,.85)'; const lx = x + 12 + ctx.measureText(name).width > W - 8 ? x - 12 - ctx.measureText(name).width : x + 12;
      ctx.strokeText(name, lx, y); ctx.fillStyle = '#fff'; ctx.fillText(name, lx, y);
    }
    ctx.globalAlpha = 1;
  }
}
let rest = 0; // where the globe was when the story began, so a drag there springs back
function frame(t) {
  raf = 0;
  const dt = Math.min(50, t - last); last = t;
  if (!held) {
    speed *= .95; lon += speed;
    if (at < 1) { lon += calm.matches ? 0 : dt * .004; lat += (-14 - lat) * .02; rest = lon; } else lon += (rest - lon) * .08;
  }
  draw();
  if (seen && (!calm.matches || held || Math.abs(speed) > .02 || Math.abs(rest - lon) > .1)) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
function scroll() {
  const mid = innerHeight / 2 + 38, mids = scenes.map(s => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
  let i = mids.findIndex(m => m > mid); if (i < 0) i = mids.length;
  at = i === 0 ? 0 : i === mids.length ? mids.length - 1 : i - 1 + (mid - mids[i - 1]) / (mids[i] - mids[i - 1]);
  // Hold each scene for a moment before moving on
  const s = Math.floor(at), f = Math.max(0, Math.min(1, (at - s - .15) / .7)); at = calm.matches ? Math.round(at) : s + f;
  const show = Math.round(at); scenes.forEach((x, n) => x.classList.toggle('on', n === show));
  $('.hint').classList.toggle('off', at > .1);
  if (seen) wake();
}
addEventListener('scroll', scroll, { passive: true });
const sizer = new ResizeObserver(() => {
  const dpr = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); scroll(); draw();
}); sizer.observe(canvas);
const watcher = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); watcher.observe(canvas);
canvas.addEventListener('pointerdown', e => { held = [e.clientX, e.clientY]; speed = 0; canvas.setPointerCapture(e.pointerId); wake(); });
canvas.addEventListener('pointermove', e => {
  if (!held) return;
  const k = 75 / Math.max(120, Math.min(H * .375, W * .4)); speed = (e.clientX - held[0]) * k;
  lon += speed; lat = Math.max(-60, Math.min(60, lat - (e.clientY - held[1]) * k)); held = [e.clientX, e.clientY];
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { held = null; });
canvas.addEventListener('keydown', e => {
  const d = { ArrowLeft: -3, ArrowRight: 3 }[e.key]; if (d) { e.preventDefault(); speed = d; wake(); }
});
}

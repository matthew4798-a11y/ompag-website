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
$('#plans').innerHTML = plans.map((p, i) => `<li${p.best ? ' class="best"' : ''}><h3>${esc(p.name)}</h3><p class="price">${p.price ? `<b>${esc(p.price)}</b> ${esc(p.per)}` : '<span>Priced to fit your team</span>'}</p><p>${esc(p.about)}</p><ul>${(p.includes || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><a class="btn" href="#contact" data-plan="${i}">${p.price ? 'Ask about this plan' : 'Get a quote'}</a></li>`).join('');
$('#plan-chips').innerHTML = [{ name: 'Not sure yet' }, ...plans].map((p, i) => `<label><input type="radio" name="plan" id="plan${i}" value="${i ? esc(p.price ? `${p.name}, ${p.price} ${p.per}` : p.name) : ''}"${i ? '' : ' checked'}><span>${esc(p.name)}</span></label>`).join('');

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
    'Hello Orient Mondial,',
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

/* The bill and the lens. It goes through the clauses once by itself, then follows the mouse, or a finger on the lens */
const reader = $('#reader'), bill = $('#bill'), lens = $('#lens'), plain = $('#plain');
const now = { x: .5, y: .42 }, goal = { ...now }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let auto = !calm.matches, busy = 0, before = 0;
const pose = () => { reader.style.setProperty('--x', now.x * bill.clientWidth + 'px'); reader.style.setProperty('--y', now.y * bill.clientHeight + 'px'); };
function follow(t) {
  const k = 1 - Math.pow(auto ? .955 : .72, clamp((t - before) / 16.7, 0, 4)); before = t;
  now.x += (goal.x - now.x) * k; now.y += (goal.y - now.y) * k; pose();
  busy = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > .001 ? requestAnimationFrame(follow) : 0;
}
const go = (x, y) => {
  const edge = Math.min(.5, lens.clientWidth / 2.34 * .92 / bill.clientWidth); goal.x = clamp(x, edge, 1 - edge); goal.y = clamp(y, .2, .92);
  if (calm.matches) { Object.assign(now, goal); pose(); } else if (!busy) { before = performance.now(); busy = requestAnimationFrame(follow); }
};
const aim = e => { const r = bill.getBoundingClientRect(); auto = false; go((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
bill.addEventListener('pointermove', e => {
  if (!reader.classList.contains('all') && (e.pointerType === 'mouse' || lens.hasPointerCapture(e.pointerId))) aim(e);
});
lens.addEventListener('pointerdown', e => { auto = false; lens.setPointerCapture(e.pointerId); });
plain.addEventListener('click', () => {
  auto = false;
  plain.textContent = reader.classList.toggle('all') ? 'Show the bill again' : 'Show it all in plain English';
});
new ResizeObserver(pose).observe(bill);
// One read through, clause by clause, starting when the bill comes into view
const row = i => { const p = $$('.law p')[i]; return (p.offsetTop + p.offsetHeight / 2) / bill.clientHeight; };
new IntersectionObserver(([e], me) => {
  if (!e.isIntersecting) return;
  me.disconnect();
  [[.36, 1], [.66, 2], [.4, 3], [.6, 4], [.55, 3]].forEach(([x, i], n) => setTimeout(() => { if (auto) go(x, row(i)); }, 900 + n * 2600));
}, { threshold: .35 }).observe(bill);
}

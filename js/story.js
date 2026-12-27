/* The three short films in "What lands on your desk". The wording of every step is just below.
   Everything on screen is worked out from one number, the time in seconds, so a film can play, pause and jump. */
{
const film = document.querySelector('#film'), svg = film.querySelector('svg'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const play = film.querySelector('#film-play'), title = film.querySelector('#film-title'), text = film.querySelector('#film-text');
// Each step: seconds, title, text, and how far through it to stop for a still picture
const films = [
 { name: 'An urgent alert', steps: [
  [4.4, 'The flood comes in', 'Bills, draft rules, hearing notices, agency statements. Your PIO reads through them, so you don’t have to.', .85],
  [3.2, 'One of them matters', 'They know your priorities, so they see which one touches you and set the rest aside.', .8],
  [3.4, 'They check it at the source', 'Before anything reaches you, your PIO opens the official record and confirms it.', .8],
  [3.2, 'A Flash reaches your desk', 'What happened, how much it matters and what to do next, sent the same shift.', .8],
  [6, 'You call. They answer.', 'A person who already knows the issue, on the phone, in your working day.', .72],
  [4, 'The full Brief follows', 'The analysis behind it, reviewed by a senior researcher and ready to use with your clients.', .8]
 ] },
 { name: 'Stakeholder profiles', steps: [
  [3.6, 'You ask who decides', 'Behind every policy are the people who shape it. You want to know who they are before you meet them.', .8],
  [4, 'Your PIO finds the players', 'Lawmakers, officials, associations and advocates, and how each connects to your issue.', .8],
  [5, 'They research each person', 'Role, public positions, past votes and allies, all drawn from public sources and checked.', .85],
  [4.2, 'The map takes shape', 'Who is for it, who is against it and who could still be persuaded.', .8],
  [5, 'You walk in prepared', 'A stakeholder map and a set of profiles, with a clear view of where to start.', .8]
 ] },
 { name: 'Meetings and hearings', steps: [
  [4.2, 'They join your meeting', 'Your PIO is on your video calls like the rest of your staff, so they hear your priorities first hand.', .8],
  [4, 'The city council goes live', 'When a council streams its meeting, your PIO watches it, so your team doesn’t have to.', .8],
  [4, 'A federal hearing follows', 'They follow committee hearings online too, from opening remarks to the last question.', .8],
  [4.6, 'They catch your moment', 'When your issue comes up, you hear about it while it is still being discussed.', .8],
  [4.6, 'You get the notes', 'Who said what, what was decided and what comes next, without sitting through the recording.', .8]
 ] }
];
for (const f of films) { f.starts = f.steps.reduce((a, [d]) => [...a, a.at(-1) + d], [0]); f.total = f.starts.at(-1); }
let which = 0, { steps, starts, total } = films[0];
// Two arrangements of the same scene: side by side, or one above the other on phones
const wide = { box: [0, 50, 1200, 490], pio: [430, 452], you: [945, 452], board: [148, 262, 1], font: 21 };
const tall = { box: [0, 0, 600, 830], pio: [330, 370], you: [300, 740], board: [112, 212, .84], font: 27 };

const person = (hair, coat, shirt) => `<path d="M-74 0C-74-62-52-92-18-98H18C52-92 74-62 74 0Z" fill="${coat}"/><path d="M-20-99 0-62 20-99Z" fill="${shirt}"/><path d="M-13-124h26v24L0-84-13-100Z" fill="#c98f68"/><g class="head"><ellipse cy="-146" rx="29" ry="34" fill="#dca780"/>${hair}</g>`;
const desk = `<rect x="-165" width="330" height="13" rx="3" fill="#f3ead2"/><path d="M-140 13h12v60h-12zM128 13h12v60h-12z" fill="#b9a678"/>`;
const phone = '<g class="phone"><path d="M66-22 72-78 38-126" fill="none" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/><rect x="27" y="-168" width="13" height="46" rx="5" fill="#0a1f36" transform="rotate(8 33 -145)"/><circle cx="37" cy="-131" r="11" fill="#dca780"/></g>';
const pane = (sky, orb) => `<rect x="-52" y="-66" width="104" height="132" rx="4" fill="${sky}" stroke="#4d6c8c" stroke-width="4"/>${orb}<path d="M0-66V66M-52 0H52" stroke="#4d6c8c" stroke-width="3"/>`;
const lines = (n, w, y, gap) => Array.from({ length: n }, (_, i) => `<path d="M${-w / 2} ${y + i * gap}h${i === n - 1 ? w * .6 : w}"/>`).join('');
const slip = `<rect x="-23" y="-30" width="46" height="60" rx="2" fill="#dfe7f0"/><g stroke="#8fa3b8" stroke-width="3">${lines(5, 30, -17, 9)}</g>`;
const N = 30, KEY = 17, wrap = (x, y, w, tail) => `<rect x="${-w / 2}" y="${y}" width="${w}" height="76" rx="6" fill="#fff"/><path d="M${tail} ${y + 75}h26l-22 22Z" fill="#fff"/>`;
const say = (id, words, w, tail) => `<g id="${id}">${wrap(0, -76, w, tail)}<text text-anchor="middle" fill="#0e2a47" font-weight="600">${words.map((s, i) => `<tspan x="0" y="${i * 29 - 45}">${s}</tspan>`).join('')}</text></g>`;

// Extra drawings for the second and third films. The board on the wall is where the work appears
const bust = (id, bg, skin, hair, r = 26) => `<g id="${id}"><circle r="${r}" fill="${bg}" stroke="#fff" stroke-width="3"/><g transform="scale(${r / 26})"><path d="M-17 19C-15 5-8 2 0 2S15 5 17 19A26 26 0 0 1-17 19Z" fill="#0e2a47"/><circle cy="-5" r="9.5" fill="${skin}"/><path d="M-10-4C-13-19 13-19 10-4 7-11-5-12-10-4Z" fill="${hair}"/></g></g>`;
const who = [['#dca780', '#1b1512'], ['#8d5a3b', '#0a0a0a'], ['#e8bd98', '#a9a9a9'], ['#c98f68', '#4a2a17'], ['#f0cba8', '#b07a35']];
const doc = (id, name, color, n) => `<g id="${id}"><rect x="-50" y="-60" width="100" height="120" rx="3" fill="#c9d6e2" transform="rotate(5)"/><rect x="-50" y="-60" width="100" height="120" rx="3" fill="#fff"/><path d="M-50-60h100v36h-100z" fill="${color}"/><text y="-34" text-anchor="middle" fill="#fff" class="name small">${name}</text>${n}</g>`;
const grey = '#8fa3b8', rows = `<g stroke="${grey}" stroke-width="4">${lines(5, 66, -8, 13)}</g>`;
const laptop = '<rect x="-52" y="-66" width="104" height="66" rx="5" fill="#dfe7f0"/><circle cy="-33" r="7" fill="#8fa3b8"/>';
const tile = (x, y, bg, coat, skin, hair, name) => `<g transform="translate(${x} ${y})"><rect x="-56" y="-52" width="112" height="104" rx="4" fill="${bg}"/><path d="M-36 52C-34 20-18 12 0 12S34 20 36 52Z" fill="${coat}"/><ellipse cy="-8" rx="17" ry="20" fill="${skin}"/><path d="M-19-6C-24-38 24-38 19-6 14-20-8-22-19-6Z" fill="${hair}"/>${name ? `<text y="46" text-anchor="middle" class="cap">${name}</text>` : ''}</g>`;
const seat = (x, y, i) => `<g transform="translate(${x} ${y})"><path d="M-14 16C-13 2-7-1 0-1S13 2 14 16Z" fill="#26323f"/><circle cy="-9" r="8" fill="${who[i][0]}"/><path d="M-9-8C-11-21 11-21 9-8 6-14-4-15-9-8Z" fill="${who[i][1]}"/></g>`;
const cast = (id, name, back) => `<g id="${id}"><rect x="-122" y="-72" width="244" height="144" rx="5" fill="#c9d6e2"/>${back}<path d="M-122 38h244v29a5 5 0 0 1-5 5h-234a5 5 0 0 1-5-5Z" fill="#0a1f36"/><circle class="live" cx="-106" cy="55" r="6" fill="#ff7a66"/><text x="-92" y="62" class="cap">${name}</text></g>`;
const second = `<g class="film-part">
  <g id="s-board"><rect x="-125" y="-150" width="250" height="300" rx="5" fill="#163a5e" stroke="#4d6c8c" stroke-width="4"/>
    <g id="s-links" stroke="#8fa3b8" stroke-width="2.5">${who.map(() => '<line/>').join('')}</g>
    <g id="s-hub"><circle r="24" fill="#ffd27a"/><g stroke="#8a6518" stroke-width="3.5">${lines(3, 22, -8, 8)}</g></g>
    <g id="s-axis">${[['Against', -80, '#e39a86'], ['Open', 0, '#ffd27a'], ['For', 80, '#8fce9f']].map(([w, x, c]) => `<path d="M${x - 34} 108h68" stroke="${c}" stroke-width="5"/><text x="${x}" y="136" text-anchor="middle" class="cap">${w}</text>`).join('')}</g>
    <circle id="s-ring1" r="35" fill="none" stroke="#ffd27a" stroke-width="4"/><circle id="s-ring2" r="35" fill="none" stroke="#ffd27a" stroke-width="4"/>
    ${who.map(([s, h], i) => bust('s-p' + i, '#8fbbd9', s, h)).join('')}
    <g id="s-card"><rect x="-108" y="-134" width="216" height="268" rx="4" fill="#fff"/><g transform="translate(0 -84)">${bust('s-face', '#8fbbd9', ...who[2], 38)}</g>
      ${['Role', 'Position', 'Past votes', 'Allies'].map((w, i) => `<g class="fact" transform="translate(0 ${-14 + i * 38})"><text x="-90" y="7" class="cap dark">${w}</text><path d="M18 0h44" stroke="${grey}" stroke-width="5"/><path d="M76 0 82 7 94-8" fill="none" stroke="#2f6a49" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}</g>
  </g>
  ${doc('s-map', 'Map', '#2f6a49', `<g stroke="${grey}" stroke-width="3"><path d="M0 14-26-4M0 14 26-6M0 14-22 42M0 14 24 40"/></g><circle cy="14" r="9" fill="#d9b25f"/>${[[-26, -4], [26, -6], [-22, 42], [24, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#1d4568"/>`).join('')}`)}
  ${doc('s-profiles', 'Profiles', '#0e2a47', `<circle cx="-24" cy="2" r="12" fill="#8fbbd9"/><g stroke="${grey}" stroke-width="4"><path d="M-2-3h36M-2 8h26M-34 28h68M-34 42h48"/></g>`)}
  ${say('s-ask', ['Who decides', 'on this?'], 210, -10)}
  ${say('s-reply', ['Start with the two', 'who are still open.'], 280, -30)}
</g>`;
const third = `<g class="film-part">
  <g id="m-board"><rect x="-134" y="-158" width="268" height="316" rx="6" fill="#0a1f36" stroke="#4d6c8c" stroke-width="4"/>
    <g id="m-call">${tile(-60, -58, '#8fbbd9', '#2f6a49', '#dca780', '#6b3f22', 'You')}${tile(60, -58, '#34526f', '#b88a2e', '#dca780', '#1b1512', 'Your PIO')}${tile(-60, 58, '#dfe7f0', '#1d4568', ...who[1])}${tile(60, 58, '#c9bd9d', '#7a5712', ...who[2])}<rect id="m-speak" x="4" y="-110" width="112" height="104" rx="4" fill="none" stroke="#ffd27a" stroke-width="5"/></g>
    ${cast('m-council', 'City council', `<path d="M-122-40h244" stroke="#8fa3b8" stroke-width="2"/><circle cy="-46" r="15" fill="#d9b25f"/><path d="M0-57 3-49 11-46 3-43 0-35-3-43-11-46-3-49Z" fill="#0e2a47"/>${[-88, -44, 0, 44, 88].map((x, i) => seat(x, 2 + Math.abs(x) / 11, i)).join('')}<path d="M-122 26Q0 4 122 26V38H-122Z" fill="#8a6a3a"/>`)}
    ${cast('m-federal', 'Federal hearing', `<path d="M-122-72h244v110h-244z" fill="#e6dcc3"/>${[-104, -70, 70, 104].map(x => `<path d="M${x - 7}-60h14v98h-14z" fill="#fff"/>`).join('')}<path d="M-26-30C-26-62 26-62 26-30Z" fill="#8fa3b8"/><path d="M-3-68h6v14h-6zM-34-30h68v8h-68z" fill="#8fa3b8"/>${[-36, 0, 36].map((x, i) => seat(x, 10, i + 1)).join('')}<path d="M-58 24H58V38H-58Z" fill="#6b3f22"/>`)}
    <rect id="m-gold" x="-126" y="-76" width="252" height="152" rx="6" fill="none" stroke="#ffd27a" stroke-width="7"/>
  </g>
  <g id="m-laptop">${laptop}</g>
  ${doc('m-notes', 'Notes', '#7a5712', rows)}
  ${say('m-hello', ['I’ll follow up on', 'that today.'], 240, -30)}
  ${say('m-now', ['Your issue is', 'up right now.'], 220, -30)}
  ${say('m-thanks', ['No need to', 'watch it back.'], 220, -10)}
</g>`;

svg.innerHTML = `
  <g id="f-moon">${pane('#0a1f36', '<circle cx="20" cy="-30" r="15" fill="#f3ead2"/><circle cx="27" cy="-34" r="13" fill="#0a1f36"/>')}</g>
  <g id="f-sun">${pane('#8fbbd9', '<circle cx="-20" cy="-26" r="16" fill="#ffd27a"/>')}</g>
  <path id="f-line" fill="none" stroke="#ffd27a" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 13"/>
  <g id="f-pio">${person('<path d="M-32-138C-40-200 40-200 32-138 27-160 12-166-4-166-20-164-28-156-32-138Z" fill="#1b1512"/>', '#b88a2e', '#fff')}<g stroke="#b88a2e">${phone}</g><g class="set">${desk}<rect x="-52" y="-66" width="104" height="66" rx="5" fill="#dfe7f0"/><path d="M0-52 5-38 19-33 5-28 0-14-5-28-19-33-5-38Z" fill="#0e2a47"/></g><text class="who" y="62" text-anchor="middle">Your PIO</text></g>
  <g id="f-you">${person('<path d="M-31-132C-46-186 30-204 34-150 36-120 40-108 44-98 28-104 28-128 26-150 8-150-16-160-22-162-26-154-30-146-31-132Z" fill="#6b3f22"/>', '#2f6a49', '#f8f4ea')}<g stroke="#2f6a49">${phone}</g><g class="set">${desk}</g><text class="who" y="62" text-anchor="middle">You</text></g>
  <g class="film-part">${Array.from({ length: N }, () => `<g class="slip">${slip}</g>`).join('')}
  <g id="f-record"><rect x="-44" y="-56" width="88" height="112" rx="3" fill="#fff"/><circle cy="-30" r="13" fill="none" stroke="#0e2a47" stroke-width="3"/><path d="M0-39 3-33 9-30 3-27 0-21-3-27-9-30-3-33Z" fill="#0e2a47"/><g stroke="#8fa3b8" stroke-width="4">${lines(4, 60, -2, 13)}</g><text y="-68" text-anchor="middle" class="tag">Official record</text></g>
  <g id="f-gold"><rect x="-44" y="-56" width="88" height="112" rx="3" fill="#ffd27a"/><g stroke="#8a6518" stroke-width="4">${lines(6, 60, -36, 14)}</g></g>
  <g id="f-tick"><circle r="25" fill="#2f6a49" stroke="#fff" stroke-width="4"/><path d="M-11 1-3 9 12-8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/></g>
  <g id="f-brief"><rect x="-46" y="-60" width="92" height="120" rx="3" fill="#c9d6e2" transform="rotate(5)"/><rect x="-46" y="-60" width="92" height="120" rx="3" fill="#fff"/><path d="M-46-60h92v36h-92z" fill="#0e2a47"/><text y="-34" text-anchor="middle" fill="#fff" class="name">Brief</text><g stroke="#8fa3b8" stroke-width="4">${lines(5, 64, -8, 13)}</g></g>
  <g id="f-flash"><rect x="-54" y="-38" width="108" height="76" rx="4" fill="#fff"/><path d="M-54-38h108v34h-108z" fill="#d9b25f"/><text y="-13" text-anchor="middle" fill="#0a1f36" class="name">Flash</text><g stroke="#8fa3b8" stroke-width="4">${lines(2, 78, 12, 13)}</g></g>
  ${say('f-ask', ['What does this', 'mean for us?'], 236, -10)}
  ${say('f-reply', ['You have 30 days to comment.', 'I have a draft ready for you.'], 380, -30)}</g>${second}${third}`;
const get = id => svg.querySelector('#' + id), el = id => get('f-' + id), slips = [...svg.querySelectorAll('.slip')];
const tick = el('tick').querySelector('path'), heads = [...svg.querySelectorAll('.head')], phones = [...svg.querySelectorAll('.phone')];

const clamp = v => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); }; // eased 0 to 1
const pop = (t, a) => { const k = clamp((t - a) / .45); return k === 0 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; };
const rand = i => { const s = Math.sin(i * 127.1 + 3) * 43758.5; return s - Math.floor(s); };
const put = (e, x, y, s = 1, r = 0, o = 1) => { e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${Math.max(.001, s).toFixed(3)})`); e.setAttribute('opacity', o.toFixed(2)); };
const curve = (a, c, b, k) => [0, 1].map(i => (1 - k) ** 2 * a[i] + 2 * k * (1 - k) * c[i] + k * k * b[i]);

let L = wide, now = 0, playing = false, touched = false, inView = false, raf = 0, last = 0, shown = -1;
const head = (n, deg) => heads[n].setAttribute('transform', `rotate(${deg.toFixed(2)} 0 -115)`);
// A dotted line for a call or a message, and things that fly from the PIO to the client's desk
function wire(on, shift) {
  const [px, py] = L.pio, [yx, yy] = L.you;
  el('line').setAttribute('d', L === wide ? `M${px + 62} ${py - 158}Q${(px + yx) / 2} ${py - 300} ${yx - 44} ${yy - 158}` : `M${px + 62} ${py - 158}Q${px + 250} ${(py + yy) / 2 - 120} ${yx + 60} ${yy - 158}`);
  el('line').setAttribute('opacity', on); el('line').setAttribute('stroke-dashoffset', shift);
}
function fly(e, a, spot, h, from = [L.pio[0], L.pio[1] - 256]) {
  const t = now, [px, py] = L.pio, [yx, yy] = L.you, up = py - 330;
  const k = seg(t, a + .4, a + 1.9), to = [yx + spot, yy - h], mid = L === wide ? [(from[0] + to[0]) / 2, up - 90] : [px + 330, (from[1] + to[1]) / 2 - 60];
  const [x, y] = curve(from, mid, to, k), land = clamp((t - a - 1.9) / .35);
  put(e, x, y - Math.sin(land * Math.PI) * 7, pop(t, a), Math.sin(k * Math.PI) * 14, t < a ? 0 : 1);
}
const bubble = (id, at, from, to) => { const [x, y] = at; put(get(id), x, y - 208, pop(now, from), 0, 1 - seg(now, to - .4, to)); };

const net = [[-78, -84], [74, -96], [84, 22], [-8, 98], [-86, 38]], stance = [[-80, -78], [80, -92], [0, -40], [0, 52], [80, 30]];
function profiles() {
  const t = now, [, s1, s2, s3, s4] = starts, [bx, by, bs] = L.board, [px, py] = L.pio, reply = [px + (L === wide ? 0 : 42), py];
  put(get('s-board'), bx, by, bs * (.94 + .06 * seg(t, s1 - .3, s1 + .3)), 0, seg(t, s1 - .3, s1 + .3));
  bubble('s-ask', [L.you[0] - 10, L.you[1]], .5, s1);
  const sort = seg(t, s3 + .2, s3 + 1.6);
  const at = net.map(([x, y], i) => { const k = pop(t, s1 + .7 + i * .4); return [mix(x * k, stance[i][0], sort), mix(y * k, stance[i][1], sort), k]; });
  put(get('s-hub'), 0, 0, pop(t, s1 + .2), 0, 1 - sort);
  const links = [...get('s-links').children]; get('s-links').setAttribute('opacity', 1 - sort);
  at.forEach(([x, y, k], i) => {
    links[i].setAttribute('x2', x); links[i].setAttribute('y2', y);
    put(get('s-p' + i), x, y, k * (1 + .1 * Math.sin(clamp((t - s1 - 2.8 - i * .1) / .5) * Math.PI)), 0, k ? 1 - seg(t, s2 + .3, s2 + .7) * (1 - seg(t, s3 - .3, s3 + .1)) : 0);
  });
  get('s-axis').setAttribute('opacity', sort);
  const beat = 1 + .07 * Math.sin(t * 5), ring = seg(t, s3 + 2, s3 + 2.4);
  put(get('s-ring1'), ...stance[2], beat, 0, ring); put(get('s-ring2'), ...stance[3], beat, 0, ring);
  // One portrait opens into a full profile, fact by fact, then closes again
  const card = seg(t, s2 + .1, s2 + .8) * (1 - seg(t, s3 - .4, s3 + .1));
  put(get('s-card'), mix(at[2][0], 0, card), mix(at[2][1], 0, card), mix(.2, 1, card), 0, clamp(card * 4));
  svg.querySelectorAll('.fact').forEach((f, i) => f.setAttribute('opacity', seg(t, s2 + 1 + i * .65, s2 + 1.35 + i * .65)));
  fly(get('s-map'), s4, 106, 60, [bx + 60, by - 40]); fly(get('s-profiles'), s4 + .7, -106, 60, [bx + 60, by - 40]);
  bubble('s-reply', reply, s4 + 2.7, total + 9);
  head(0, mix(3, -7 + Math.sin(t * 1.6) * 2.5, seg(t, s1, s1 + .5) * (1 - seg(t, s4, s4 + .5)))); head(1, -5 * seg(t, s4 + 1.5, s4 + 2.2));
}
function meetings() {
  const t = now, [, s1, s2, s3, s4] = starts, [bx, by, bs] = L.board, [px, py] = L.pio, reply = [px + (L === wide ? 0 : 42), py];
  const go = seg(t, s1 - .2, s1 + .3), two = seg(t, s2, s2 + .7), end = seg(t, s4 + .2, s4 + .8);
  put(get('m-board'), bx, by, bs);
  put(get('m-call'), 0, 0, mix(.9, 1, seg(t, .1, .7)), 0, seg(t, .1, .7) * (1 - go));
  get('m-speak').setAttribute('opacity', seg(t, 1.2, 1.5) * (1 - go));
  put(get('m-laptop'), ...L.you);
  bubble('m-hello', reply, 1.4, s1);
  put(get('m-council'), 0, mix(0, -77, two), 1, 0, go * (1 - .55 * seg(t, s3, s3 + .5)));
  put(get('m-federal'), 0, 77, mix(.9, 1, two), 0, two * (1 - .5 * end));
  put(get('m-gold'), 0, 77, 1 + .012 * Math.sin(t * 6), 0, seg(t, s3 + .2, s3 + .5) * (1 - end));
  svg.querySelectorAll('.live').forEach(c => c.setAttribute('opacity', (.65 + .35 * Math.sin(t * 4)).toFixed(2)));
  const on = seg(t, s3 + .5, s3 + .9) * (1 - seg(t, s4 - .4, s4)); wire(on, -t * 30);
  bubble('m-now', reply, s3 + .8, s4);
  fly(get('m-notes'), s4, L === wide ? 108 : 108, 60); bubble('m-thanks', [L.you[0] - 10, L.you[1]], s4 + 2.4, total + 9);
  head(0, mix(Math.sin(t * 7) * 2.5 * (t > 1.4 && t < 3.6 ? 1 : 0), -8 + Math.sin(t * 1.4) * 2, go) * (1 - end)); head(1, -5 * seg(t, s3 + 1.2, s3 + 1.8) + 3 * Math.sin(t * 8) * (seg(t, s4 + 2.4, s4 + 2.7) - seg(t, s4 + 3.2, s4 + 3.5)));
}
function render() {
  const [px, py] = L.pio, [yx, yy] = L.you;
  put(el('moon'), px + 180, py - 185); put(el('sun'), yx + (L === wide ? 175 : 190), yy - 185);
  put(el('pio'), px, py); put(el('you'), yx, yy);
  phones.forEach(p => p.setAttribute('opacity', 0)); wire(0, 0);
  [alert, profiles, meetings][which]();
  const at = Math.min(steps.length - 1, starts.findLastIndex(s => now >= s - .001));
  if (at !== shown) { shown = at; title.textContent = steps[at][1]; text.textContent = steps[at][2]; marks.forEach((b, i) => b.setAttribute('aria-current', i === at ? 'step' : 'false')); }
  marks.forEach((b, i) => b.style.setProperty('--k', clamp((now - starts[i]) / steps[i][0])));
}
function alert() {
  const t = now, [px, py] = L.pio, [yx, yy] = L.you, [, s1, s2, s3, s4, s5] = starts, up = py - 330;
  // The flood
  slips.forEach((e, i) => {
    const a = .05 + i * .1, k = seg(t, a, a + 1.5), sway = Math.sin(t * 1.7 + i * 2) * 5;
    let x = mix(-60, px - 330 + rand(i) * 190, k), y = mix(40 + rand(i + 50) * (py - 40), py - 330 + rand(i + 99) * 300, k) + sway, r = (rand(i + 7) - .5) * 34, o = k && 1;
    if (i === KEY) o *= t < s1 + .2 ? 1 : 0;
    else { const f = clamp((t - s1 - .3 - rand(i + 20) * .5) / .9); y += f * f * 210; r += f * 40; o *= 1 - f; }
    put(e, x, y, 1, r, o);
  });
  const kx = px - 330 + rand(KEY) * 190, ky = py - 330 + rand(KEY + 99) * 300;
  // The one that matters rises, is checked against the record, then becomes the Flash
  const lift = seg(t, s1 + .5, s1 + 1.9), out = seg(t, s3, s3 + .45), side = seg(t, s2, s2 + .7), hop = Math.sin(lift * Math.PI) * 26;
  const gx = mix(kx, mix(px, px - 62, side), lift), gy = mix(ky, up + 74, lift) - hop;
  put(el('gold'), mix(gx, px, out), gy, mix(.52, 1, lift) * (1 - out * .4), mix((rand(KEY + 7) - .5) * 34, 0, lift), t < s1 + .2 ? 0 : 1 - out);
  put(el('record'), mix(px + 150, px + 62, side), up + 74, 1, 0, side * (1 - out));
  put(el('tick'), px, up + 118, pop(t, s2 + 1.2) * (1 - out)); tick.setAttribute('stroke-dashoffset', 1 - seg(t, s2 + 1.4, s2 + 1.9));
  // Flash and Brief fly to the client
  fly(el('flash'), s3, 104, 38); fly(el('brief'), s5, -104, 60);
  // The call
  const on = seg(t, s4 + .1, s4 + .5) * (1 - seg(t, s5 - .5, s5 - .1)), on2 = seg(t, s4 + .8, s4 + 1.1) * (1 - seg(t, s5 - .5, s5 - .1));
  phones[1].setAttribute('opacity', on); phones[0].setAttribute('opacity', on2);
  wire(on, (t < s4 + 2.6 ? 1 : -1) * t * 30);
  put(el('ask'), yx - 10, yy - 208, pop(t, s4 + 1.3), 0, on); put(el('reply'), px + (L === wide ? 0 : -20), py - 208, pop(t, s4 + 2.8), 0, on2);
  // Small human movements: reading, looking up, nodding
  const reading = 1 - seg(t, s1 + .4, s1 + 1), nod = Math.sin(t * 9) * (seg(t, s4 + 3, s4 + 3.3) - seg(t, s4 + 4, s4 + 4.3));
  head(0, (-7 + Math.sin(t * 2.2) * 4) * reading + 5 * out);
  head(1, -6 * seg(t, s3 + 1, s3 + 1.6) * (1 - on) + nod * 3);
}
const list = film.querySelector('ol'), parts = [...svg.querySelectorAll('.film-part')], picks = film.querySelector('.films');
let marks = [];
picks.innerHTML = films.map(f => `<button type="button">${f.name}</button>`).join('');
const pickers = [...picks.children];
function choose(n) {
  which = n; ({ steps, starts, total } = films[n]); now = 0; shown = -1;
  list.innerHTML = steps.map(([, name], i) => `<li><button type="button" aria-label="Step ${i + 1}: ${name}"><i></i><span>${name}</span></button></li>`).join('');
  list.style.setProperty('--n', steps.length);
  marks = [...list.querySelectorAll('button')];
  parts.forEach((p, i) => p.setAttribute('display', i === n ? 'inline' : 'none'));
  pickers.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
}
choose(0);

const label = () => { play.textContent = playing ? 'Pause' : now < total ? 'Play' : which < films.length - 1 ? 'Play the next one' : 'Start again'; };
function frame(t) {
  raf = 0; now = Math.min(total, now + Math.max(0, Math.min(60, t - last)) / 1000); last = t; render();
  if (now >= total) playing = false;
  if (playing && inView) raf = requestAnimationFrame(frame);
  label();
}
const run = () => { label(); if (playing && inView && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
const still = i => starts[i] + steps[i][0] * steps[i][3];
play.addEventListener('click', () => { touched = true; if (now >= total) choose((which + 1) % films.length); playing = !playing; render(); run(); });
const jump = i => {
  touched = true;
  if (calm.matches) { now = still(i); playing = false; } else { now = starts[i]; playing = true; }
  render(); run();
};
list.addEventListener('click', e => { const i = marks.indexOf(e.target.closest('button')); if (i >= 0) jump(i); });
picks.addEventListener('click', e => { const i = pickers.indexOf(e.target.closest('button')); if (i >= 0) { choose(i); jump(0); } });
const fit = new ResizeObserver(() => {
  L = film.clientWidth < 700 ? tall : wide;
  svg.setAttribute('viewBox', L.box.join(' ')); svg.style.setProperty('--f', L.font + 'px'); render();
}); fit.observe(film);
// Starts by itself the first time it is properly in view, and waits whenever it is not
const eye = new IntersectionObserver(([e]) => {
  inView = e.isIntersecting;
  if (inView && !touched && !calm.matches) { touched = true; playing = true; }
  run();
}, { threshold: .55 }); eye.observe(film.querySelector('.screen'));
if (calm.matches) now = still(0);
render(); label();
film.seek = (i, n = which) => { if (n !== which) choose(n); touched = true; playing = false; now = still(i); render(); label(); };
}

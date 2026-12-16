{
/* ===== Things you may want to edit ===== */
/* When the concert date is confirmed, replace null with it, for example new Date('2027-11-20T19:30:00+08:00').
   The date and calendar button then appear by themselves, and the countdown runs to that moment. */
const CONCERT = null;
const CONCERT_MONTH = new Date('2027-11-01T00:00:00+08:00');   // until then, the countdown runs to the start of this month
const PHOTO_BASE = '';   // the photos sit next to index.html
const PHOTOS = {
  group: 'image02.jpg',
  orchestra: 'container01.jpg',
  winds: 'container05.jpg',
  choir: 'container06.jpg'
};
/* The stage plays one real performance, with a separate recording for each section (violins.mp3 and so on).
   All of them start together; loop is where they jump back to the start, in seconds. The choir sings its own piece, from CLIPS.q_choir. */
const STAGE = { dir: '', bpm: 150, loop: 37.7, gain: 1 };
const FORM = 'https://forms.gle/EoscgWiuP4ih9wCx5';

/* Social media links shown under each ensemble. Paste a full address between the quotes and its button appears; empty ones stay hidden. */
const SOCIALS = {
  orchestra: {
    Instagram: 'https://www.instagram.com/jpomedia/',
    Facebook: 'https://www.facebook.com/jesseltonphil/',
    YouTube: 'https://www.youtube.com/@JesseltonPhilharmonicOrchestra',
    Threads: 'https://www.threads.com/@jpomedia',
    TikTok: 'https://www.tiktok.com/@.jpomedia'
  },
  winds: {
    Instagram: 'https://www.instagram.com/jesseltonwindsorchestra/',
    Facebook: 'https://www.facebook.com/p/Jesselton-Winds-Orchestra-61567614061436/',
    TikTok: 'https://www.tiktok.com/@jesseltonwindsorchestra',
    Threads: 'https://www.threads.com/@jesseltonwindsorchestra',
    YouTube: ''
  },
  /* The choir has no accounts of its own yet, so these are JPO's. When it does, change the links and delete the label line. */
  choir: {
    label: 'Choir news is on JPO’s pages',
    Instagram: 'https://www.instagram.com/jpomedia/',
    Facebook: 'https://www.facebook.com/jesseltonphil/',
    YouTube: '', TikTok: '', Threads: ''
  }
};

/* The "Hear" buttons play real performances. To use JPO's own recordings, swap these links
   for your files (for example 'jpo.mp3') and update the credit under each button in index.html. */
const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons/';
const twice = (dir, f) => `${COMMONS}transcoded/${dir}/${f}/${f}.mp3`;
const CLIPS = {
  orchestra: twice('1/17', 'Antonin_Dvorak_-_symphony_no._9_in_e_minor_%27from_the_new_world%27%2C_op._95_-_iv._allegro_con_fuoco.ogg'),
  winds: COMMONS + '8/83/Hands_Across_the_Sea_%282017%29_-_Concert_Band_-_United_States_Air_Force_Band.mp3',
  choir: twice('0/00', 'The_National_Chorus_of_Korea_-_Handel%27s_Messiah%2C_HWV_56_-_XLIV._Hallelujah.ogg'),
  /* Quiz results */
  q_strings: twice('2/28', 'Mozart_-_String_Quartet_No._19_in_C_major%2C_K465_%27Dissonance%27_-_IV._Allegro_molto_%28Musopen_String_Quartet%29.flac'),
  q_woods: COMMONS + '9/97/Tournament_Galop_-_Rampart_Winds_-_United_States_Air_Force_Academy_Band.mp3',
  q_brass: COMMONS + 'f/f1/Wing_of_the_Winds_-_Brass_Choir_-_United_States_Air_Force_Band_of_the_Rockies.mp3',
  q_perc: twice('9/97', '02_Taiko2_%28short%29.oga'),
  q_choir: COMMONS + 'e/e6/Shenandoah_%282017%29_-_Singing_Sergeants_-_United_States_Air_Force_Band.mp3'
};
const CREDITS = {
  strings: 'Mozart, “Dissonance” Quartet, finale. Sample recording by the Musopen String Quartet, public domain.',
  woods: 'Gottschalk, “Tournament Galop”. Sample recording by Rampart Winds, US Air Force Academy Band, public domain.',
  brass: 'Ken Miller, “Wing of the Winds”. Sample recording by the brass choir of the US Air Force Band of the Rockies, public domain.',
  perc: 'Scott Harding, “Taiko”. Sample recording by the Singapore Wind Symphony Percussion Ensemble, CC0.',
  choir: '“Shenandoah”, traditional. Sample recording by the Singing Sergeants, US Air Force Band, public domain.'
};
/* Evens out how loud the different recordings are */
const GAIN = { orchestra: .8, winds: .5, choir: .9, q_strings: .8, q_woods: .85, q_brass: 1, q_perc: .9, q_choir: .42 };
/* Seconds to skip at the start of a recording */
const SKIP = { q_woods: 1.8, choir: 4.5 };

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

$$('[data-photo]').forEach(i => i.src = PHOTO_BASE + PHOTOS[i.dataset.photo]);
$$('[data-bg]').forEach(p => p.querySelector('.photo').style.backgroundImage = `url("${PHOTO_BASE + PHOTOS[p.dataset.bg]}")`);

$$('.panel').forEach(p => {
  const { label, ...all } = SOCIALS[p.dataset.bg], links = Object.entries(all).filter(([, url]) => url), who = label ? 'Jesselton Philharmonic Orchestra' : p.querySelector('h3').textContent;
  if (links.length) p.querySelector('.more').insertAdjacentHTML('beforeend', `<div class="social"><span>${label || 'Follow us'}</span>${links.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener" aria-label="${name}, ${who}">${name}</a>`).join('')}</div>`);
});

/* ===== Menu ===== */
const menu = $('#menu'), links = $('#links');
const setMenu = on => { links.classList.toggle('show', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
menu.onclick = () => setMenu(!links.classList.contains('show'));
links.onclick = e => e.target.closest('a') && setMenu(false);

/* ===== Sections of the orchestra: rings (inner, outer radius), angles from stage left ===== */
const PINK = '#ff2f8e', YEL = '#ffd600', SKY = '#8fd3ff', WHITE = '#ffffff', CORAL = '#ff8a5c';
const SECTIONS = window.SEATING || [
  { id: 'choir',   name: 'Choir',            color: WHITE, r: [464, 566], a: [1, 179],   rows: [[508, 21]] },
  { id: 'perc',    name: 'Percussion',       color: CORAL, r: [360, 456], a: [1, 57],    rows: [[400, 4]] },
  { id: 'brass',   name: 'Brass',            color: YEL,   r: [360, 456], a: [59, 121],  rows: [[400, 6]] },
  { id: 'basses',  name: 'Double basses',    color: PINK,  r: [360, 456], a: [123, 179], rows: [[400, 5]] },
  { id: 'violins', name: 'Violins',          color: PINK,  r: [140, 352], a: [1, 61],    rows: [[298, 5], [202, 3]] },
  { id: 'woods',   name: 'Woodwinds',        color: SKY,   r: [140, 352], a: [63, 117],  rows: [[298, 4], [202, 3]] },
  { id: 'cellos',  name: 'Cellos',           color: YEL,   r: [254, 352], a: [119, 179], rows: [[298, 5]] },
  { id: 'violas',  name: 'Violas',           color: CORAL, r: [140, 246], a: [119, 179], rows: [[200, 3]] }
];
const BAND = SECTIONS.filter(s => s.id != 'choir').map(s => s.id);
const active = Object.fromEntries(BAND.map(id => [id, true]));

/* ===== Draw the stage ===== */
const stage = $('#stage'), CX = 600, CY = 604;
const pt = (r, deg) => { const t = Math.PI - deg * Math.PI / 180; return [CX + r * Math.cos(t), CY - r * Math.sin(t)]; };
const wedge = ([r0, r1], [a0, a1]) => {
  const p = [pt(r1, a0), pt(r1, a1), pt(r0, a1), pt(r0, a0)].map(q => q.map(n => n.toFixed(1)).join(' '));
  return `M${p[0]}A${r1} ${r1} 0 0 1 ${p[1]}L${p[2]}A${r0} ${r0} 0 0 0 ${p[3]}Z`;
};
const WOOD = '#b4471c', WOOD2 = '#7d2a10', BRASS = '#ffb800', INK = '#130a3d';
const fiddle = (s, bow) => `<g transform="scale(${s})"><path d="M0-13c7 0 8 6 5 10 5 4 5 13-5 13s-10-9-5-13c-3-4-2-10 5-10Z" fill="${WOOD}"/><path d="M0-13c7 0 8 6 5 10 5 4 5 13-5 13Z" fill="${WOOD2}"/><path d="M0-30V4" stroke="${INK}" stroke-width="2.6"/></g>${bow}`;
const GEAR = {
  violins: () => `<g transform="translate(9 -3) rotate(62)">${fiddle(.85, '')}</g><path class="bow" d="M-6 8L26-18" stroke="#fff" stroke-width="2.5"/>`,
  violas: () => `<g transform="translate(10 -2) rotate(62)">${fiddle(1.1, '')}</g><path class="bow" d="M-8 10L28-18" stroke="#fff" stroke-width="2.5"/>`,
  cellos: () => `<g transform="translate(1 14)">${fiddle(1.5, '')}</g><path class="bow" d="M-22 20L24 12" stroke="#fff" stroke-width="2.5"/>`,
  basses: () => `<g transform="translate(9 6)">${fiddle(1.95, '')}</g><path class="bow" d="M-16 16L34 8" stroke="#fff" stroke-width="2.5"/>`,
  woods: i => i % 3 == 0 ? `<path d="M-4-13L30-7" stroke="#e9eefc" stroke-width="5" stroke-linecap="round"/>`
    : i % 3 == 1 ? `<path d="M0-12L7 22" stroke="${INK}" stroke-width="7"/><path d="M0-12L7 22" stroke="#fff" stroke-width="2" stroke-dasharray="3 5"/>`
    : `<path d="M14-40L-10 24" stroke="#a3141f" stroke-width="7" stroke-linecap="round"/>`,
  brass: i => i % 3 == 0 ? `<path d="M0-12H26" stroke="${BRASS}" stroke-width="5"/><path d="M22-12L38-22V-2Z" fill="${BRASS}"/><rect x="8" y="-14" width="10" height="12" rx="3" fill="#d98a00"/>`
    : i % 3 == 1 ? `<circle cx="4" cy="8" r="11" fill="none" stroke="${BRASS}" stroke-width="5"/><path d="M12 12L30 26 14 32Z" fill="${BRASS}"/>`
    : `<path d="M-6-34H24L14 0V16a10 10 0 0 1-20 0Z" fill="${BRASS}"/><path d="M-6-34H24L21-26H-3Z" fill="#b86f00"/>`,
  perc: i => i == 3 ? `<rect x="-24" y="6" width="48" height="20" rx="4" fill="#fff"/><path d="M-24 11H24M-24 21H24" stroke="${PINK}" stroke-width="3"/><path class="bow" d="M-14-2L2 6M16-4L6 6" stroke="${INK}" stroke-width="3"/>`
    : `<path d="M-30 6H30C28 26 16 34 0 34S-28 26-30 6Z" fill="#c96a1e"/><path d="M4 34C16 34 28 26 30 6H8Z" fill="#8f3f0e"/><ellipse cy="6" rx="30" ry="7" fill="#fff"/><path class="bow" d="M-14-14L-6 4M16-16L8 4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  choir: () => `<path d="M-13 4L0 8 13 4V20L0 24-13 20Z" fill="${PINK}"/><path d="M0 8L13 4V20L0 24Z" fill="#b80d5c"/>`
};
const SKIN = ['#f2c39b', '#d99a6c', '#b87446', '#f5cfad', '#8d5230'], HAIR = ['#1b1020', '#2c1712', '#130a3d'];
let n = 0;
const person = (id, i, x, y) => {
  const k = n++, long = k % 5 < 2, hair = HAIR[k % 3];
  return `<g class="fig" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" data-k="${k}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
    ${long ? `<path d="M-13-24C-13-40 13-40 13-24V-6H-13Z" fill="${hair}"/>` : ''}
    <path d="M-20 30C-20 0-12-8 0-8S20 0 20 30Z" fill="${INK}"/><path d="M-4-8H4L0 4Z" fill="#fff"/>
    <circle cy="-21" r="11" fill="${SKIN[(k * 3 + i) % 5]}"/>
    <path d="M-11.500-20C-13-37 13-37 11.500-20 6-27-4-28-11.500-20Z" fill="${hair}"/>
    ${id == 'choir' ? '<ellipse class="mouth" cy="-16" rx="3" ry="3.500" fill="#7a0c2c"/>' : ''}${GEAR[id](i)}</g>`;
};
stage.innerHTML = SECTIONS.map(s => {
  const figs = s.rows.map(([r, c], ri) => Array.from({ length: c }, (_, i) => {
    const [x, y] = pt(r, s.a[0] + (s.a[1] - s.a[0]) * (i + .5) / c);
    return person(s.id, i + ri, x, Math.min(y, CY - 32));
  }).join('')).join('');
  return `<g class="sec" data-id="${s.id}"><path class="wedge" d="${wedge(s.r, s.a)}" fill="${s.color}"/><g class="figs">${figs}</g></g>`;
}).join('') + `<g transform="translate(${CX} ${CY})" pointer-events="none">
  <path d="M-92 8A92 60 0 0 1 92 8Z" fill="${PINK}"/>
  <g id="armL"><path d="M0 0L-46-26" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><circle cx="-52" cy="-30" r="8" fill="#d99a6c"/></g>
  <g id="armR"><path d="M0 0H50" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><circle cx="56" r="8" fill="#d99a6c"/><path d="M56 0H122" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
  <path d="M-34 8C-40-50-30-78 0-78S40-50 34 8Z" fill="${INK}"/>
  <path d="M0-30V8" stroke="${'#2b22e8'}" stroke-width="3"/>
  <circle cy="-94" r="20" fill="#1b1020"/></g>`;
const armL = $('#armL'), armR = $('#armR');
const secEls = Object.fromEntries($$('.sec').map(e => [e.dataset.id, e]));
const figs = $$('.fig').map(el => ({ el, x: +el.dataset.x, y: +el.dataset.y, k: +el.dataset.k, id: el.closest('.sec').dataset.id, bow: el.querySelector('.bow'), mouth: el.querySelector('.mouth') }));

$('#chips').innerHTML = SECTIONS.map(s => `<button data-id="${s.id}" style="--c:${s.color}">${s.name}</button>`).join('');
/* A section is lit when it can be heard. Before the music starts, everyone is lit. */
const paint = () => {
  const idle = !playing && !wait && !singing;
  SECTIONS.forEach(({ id }) => secEls[id].classList.toggle('off', id == 'choir' ? !singing && !idle : !active[id] || singing));
  $$('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id == 'choir' ? singing : active[b.dataset.id] && !singing));
};

/* ===== Sound ===== */
/* Harp: recorded notes from tonejs-instruments (CC BY 3.0), credited in the footer */
const HARP = n => `https://nbrosowsky.github.io/tonejs-instruments/samples/harp/${n}.mp3`;
const midiOf = s => { const [, n, a, o] = s.match(/([A-G])([sb]?)(\d)/); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n] + (a == 's' ? 1 : a == 'b' ? -1 : 0) + 12 * (+o + 1); };
/* Decoding at 32 kHz keeps seven recordings light enough for phones */
const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
let decoder; try { decoder = new Off(1, 1, 32000); } catch { decoder = new Off(1, 1, 44100); }
const decode = b => new Promise((ok, no) => decoder.decodeAudioData(b, ok, no));
let harpNotes = [];
/* Trim the silence before each note and even out loudness */
function prepare(buf) {
  const d = buf.getChannelData(0); let peak = 0, on = 0;
  for (const v of d) if (Math.abs(v) > peak) peak = Math.abs(v);
  while (on < d.length && Math.abs(d[on]) < peak * .05) on++;
  return { buf, from: Math.max(0, on / buf.sampleRate - .008), level: .5 / (peak || 1) };
}
async function loadHarp() {
  harpNotes = (await Promise.all(['C3', 'G3', 'D4', 'A4', 'E5', 'B5', 'F6'].map(async n => {
    try { const r = await fetch(HARP(n)); if (!r.ok) throw r.status; return { midi: midiOf(n), ...prepare(await decode(await r.arrayBuffer())) }; } catch { return null; }
  }))).filter(Boolean);
}

let ctx, master, wet, fx, band, bus = {}, ears = {}, noiseBuf;
/* The choir's own recording */
const choir = new Audio(); choir.preload = 'none'; choir.src = CLIPS.q_choir; choir.volume = GAIN.q_choir;
function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = level(); master.connect(comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    noiseBuf.getChannelData(0).forEach((_, i, d) => d[i] = Math.random() * 2 - 1);
    /* Concert hall: a short gap, then a tail that gets darker as it fades */
    const rate = ctx.sampleRate, len = Math.round(rate * 2.6), ir = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let y = 0;
      for (let i = Math.round(rate * .02); i < len; i++) { const p = i / len; y += ((Math.random() * 2 - 1) - y) * (.55 - .45 * p); d[i] = y * Math.exp(-5.5 * p); }
    }
    const hall = ctx.createConvolver(); hall.buffer = ir;
    wet = ctx.createGain(); wet.gain.value = .5; wet.connect(hall); hall.connect(master);
    fx = ctx.createGain(); fx.gain.value = .6; fx.connect(master); fx.connect(wet);
    /* One fader and one meter per section, plus a little hall */
    band = ctx.createGain(); band.gain.value = STAGE.gain; band.connect(master);
    const hallSend = ctx.createGain(); hallSend.gain.value = .25; band.connect(hallSend); hallSend.connect(wet);
    BAND.forEach(id => {
      const g = ctx.createGain(), ear = ctx.createAnalyser();
      g.gain.value = active[id] ? 1 : 0; ear.fftSize = 1024; g.connect(band); bus[id] = g; ears[id] = ear;
    });
  }
  if (ctx.state != 'running') ctx.resume();
  return ctx;
}
const hz = m => 440 * 2 ** ((m - 69) / 12);

function pluck(midi, t = ctx.currentTime) {
  const g = ctx.createGain(); g.connect(fx);
  if (!harpNotes.length) {   // only used if the harp recordings cannot be reached
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(midi);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .02); g.gain.setTargetAtTime(0, t + .05, .15); o.connect(g); o.start(t); o.stop(t + 1.2); return;
  }
  const s = harpNotes.reduce((a, b) => Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a), src = ctx.createBufferSource();
  src.buffer = s.buf; src.playbackRate.value = 2 ** ((midi - s.midi) / 12);
  g.gain.setValueAtTime(.8 * s.level, t); g.gain.setTargetAtTime(0, t + 1.6, .2); src.connect(g); src.start(t, s.from); src.stop(t + 3.2);
}
function noise(t, dur, vol, freq, type = 'highpass') {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  s.connect(f).connect(g).connect(fx); s.start(t, Math.random() * .5); s.stop(t + dur);
}

let playing = false, wait = 0, singing = false, lead = null;   // wait: recordings still loading
const tempoEl = $('#tempo'), volEl = $('#vol'), playBtn = $('#play'), stopBtn = $('#stop');
function level() { return (volEl.value / 100) ** 1.6 * 1.7; }

const stems = {}; let loadingStems, got = 0;
const tuning = () => { if (wait) playBtn.textContent = stopBtn.textContent = `Tuning up ${Math.round(got / BAND.length * 100)}%`; };
function loadStems() {
  return loadingStems ??= Promise.all(BAND.map(async id => {
    if (stems[id]) return;
    const r = await fetch(STAGE.dir + id + '.mp3'); if (!r.ok) throw r.status;
    stems[id] = await decode(await r.arrayBuffer()); got++; tuning();
  })).then(blend).catch(e => { loadingStems = null; throw e; });
}

/* ----- Tempo without changing the pitch -----
   The music is played as a chain of short slices that overlap a little. To go faster or slower, each slice starts a bit
   later or earlier in the recording, at the nearby spot where the sound wave lines up best with the slice before it.
   Every section is cut at the same places, so the orchestra always stays together. */
const SLICE = .1, LAP = .03, REACH = .025;
const speed = () => Math.abs(tempoEl.value - 100) < 4 ? 1 : tempoEl.value / 100;   // close to normal counts as normal, which sounds purest
let mixdown, rate32, timer, nextT = 0, from = 0, ideal = 0, marks = [], grains = new Set();
function blend() {
  const bufs = BAND.map(id => stems[id]); rate32 = bufs[0].sampleRate;
  mixdown = new Float32Array(Math.max(...bufs.map(b => b.length)));
  bufs.forEach(b => { const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) mixdown[i] += d[i]; });
}
function match(target, natural) {
  const n = Math.round(LAP * rate32), a = Math.round(natural * rate32), mid = Math.round(target * rate32), reach = Math.round(REACH * rate32);
  const score = at => { if (at < 0) return -2; let xy = 0, xx = 1e-9, yy = 1e-9; for (let i = 0; i < n; i += 3) { const x = mixdown[a + i] || 0, y = mixdown[at + i] || 0; xy += x * y; xx += x * x; yy += y * y; } return xy / Math.sqrt(xx * yy); };
  let best = mid, top = -2;
  const attempt = at => { const s = score(at); if (s > top) { top = s; best = at; } };
  if (Math.abs(a - mid) <= reach) attempt(a);   // carrying straight on is perfect, so try it first
  for (let d = -reach; d <= reach; d += 4) attempt(mid + d);
  const c = best; for (let d = -3; d <= 3; d++) attempt(c + d);
  return best / rate32;
}
function slice() {
  if (nextT < ctx.currentTime) nextT = ctx.currentTime + .02;
  while (nextT < ctx.currentTime + .25) {
    for (const id of BAND) {
      const s = ctx.createBufferSource(), env = ctx.createGain(); s.buffer = stems[id];
      env.gain.setValueAtTime(0, nextT); env.gain.linearRampToValueAtTime(1, nextT + LAP);
      env.gain.setValueAtTime(1, nextT + SLICE); env.gain.linearRampToValueAtTime(0, nextT + SLICE + LAP);
      s.connect(env); env.connect(bus[id]); env.connect(ears[id]); s.start(nextT, from, SLICE + LAP + .01);
      grains.add(s); s.onended = () => { grains.delete(s); env.disconnect(); };
    }
    marks.push([nextT, from]); nextT += SLICE; ideal += SLICE * speed();
    if (ideal > STAGE.loop - .2) ideal = from = 0; else from = match(ideal, from + SLICE);
  }
}

async function start() {
  stopTape(); audio(); if (playing || wait) return;
  const turn = wait = Date.now() + Math.random(); tuning(); showStop(); paint();
  try { await loadStems(); } catch { if (wait == turn) { stop(); playBtn.textContent = 'Couldn’t load. Try again'; } return; }
  if (wait != turn) return;
  wait = 0; playing = true; from = ideal = 0; marks = []; nextT = ctx.currentTime + .08; slice(); timer = setInterval(slice, 40);
  mix(); paint(); playBtn.textContent = 'Stop the orchestra'; stopBtn.textContent = 'Stop the music'; showStop();
}
function stop() {
  if (!playing && !wait && !singing) return;
  wait = 0; playing = singing = false; choir.pause(); clearInterval(timer); grains.forEach(s => s.stop()); grains.clear(); lead = null;
  playBtn.textContent = 'Start the orchestra'; showStop(); paint(); rest();
}
/* Set every fader: who is in, who the baton points at, and silence while the choir sings */
function mix() {
  if (!ctx) return;
  BAND.forEach(id => bus[id].gain.setTargetAtTime(active[id] ? (lead == id ? 1.5 : lead ? .75 : 1) : 0, ctx.currentTime, .09));
  band.gain.setTargetAtTime(singing ? 0 : STAGE.gain, ctx.currentTime, singing ? .25 : .5);
}
function sing() {
  stopTape(); audio(); if (wait) stop();
  singing = true; lead = null; mix(); paint(); playBtn.textContent = stopBtn.textContent = 'Stop the choir'; showStop();
  choir.currentTime = 0; choir.volume = GAIN.q_choir * Math.min(1, volEl.value / 70);
  choir.play().catch(e => { if (singing && e.name != 'AbortError') { hush(); if (!playing) playBtn.textContent = 'Couldn’t load. Try again'; } });
}
/* The choir finishes, and the orchestra comes back if it was playing */
function hush() {
  singing = false; choir.pause(); if (!playing) { singing = true; return stop(); }
  mix(); paint(); playBtn.textContent = 'Stop the orchestra'; stopBtn.textContent = 'Stop the music'; showStop();
}
choir.onended = () => singing && hush();
function toggle(id) {
  if (id == 'choir') return singing ? hush() : sing();
  if (singing) { BAND.forEach(b => active[b] = playing ? active[b] || b == id : b == id); if (playing) hush(); else { stop(); start(); } return; }
  if (playing || wait) active[id] = !active[id]; else { BAND.forEach(b => active[b] = b == id); start(); }
  mix(); paint();
}

playBtn.onclick = () => {
  if (playing || wait || singing) return stop();
  if (!BAND.some(id => active[id])) BAND.forEach(id => active[id] = true);
  start();
};
stopBtn.onclick = () => { stop(); stopTape(); };
$('#chips').onclick = e => { const b = e.target.closest('button'); if (b) toggle(b.dataset.id); };
stage.onclick = e => { const s = e.target.closest('.sec'); if (s) toggle(s.dataset.id); };
volEl.oninput = () => { choir.volume = GAIN.q_choir * Math.min(1, volEl.value / 70); if (ctx) master.gain.setTargetAtTime(level(), ctx.currentTime, .03); };
/* Real recordings for the ensembles and the quiz */
const tape = new Audio(); tape.preload = 'none';
let tapeBtn = null;
$$('[data-clip]').forEach(wireClip);
function wireClip(b) {
  const label = b.textContent;
  b.reset = () => b.textContent = label;
  b.onclick = () => {
    if (tapeBtn == b) return stopTape();
    stopTape(); stop(); tapeBtn = b; b.textContent = 'Loading…'; showStop();
    tape.src = CLIPS[b.dataset.clip] + (SKIP[b.dataset.clip] ? '#t=' + SKIP[b.dataset.clip] : ''); tape.volume = GAIN[b.dataset.clip] ?? .8;
    tape.play().catch(e => { if (tapeBtn == b && e.name != 'AbortError') { stopTape(); b.textContent = 'Couldn’t load. Try again'; } });
  };
}
tape.onplaying = () => { if (tapeBtn) tapeBtn.textContent = 'Stop'; };
tape.onwaiting = () => { if (tapeBtn) tapeBtn.textContent = 'Loading…'; };
tape.onended = () => stopTape();
function stopTape() { if (!tapeBtn) return; tapeBtn.reset(); tapeBtn = null; tape.pause(); showStop(); }
document.addEventListener('visibilitychange', () => document.hidden && (stop(), stopTape()));

let heroSeen = true;
function showStop() { if (tapeBtn) stopBtn.textContent = 'Stop the music'; stopBtn.hidden = !(tapeBtn || ((playing || wait || singing) && !heroSeen)); }
const heroWatch = new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; showStop(); }, { threshold: .15 });
heroWatch.observe($('.hero'));

/* Start fetching as soon as a mouse reaches the stage area, so play feels quicker */
$('.hero').addEventListener('pointermove', e => { if (e.pointerType == 'mouse' && !navigator.connection?.saveData) loadStems().catch(() => {}); }, { once: true });

/* ===== Conducting: right is faster, up is louder, and the section under the baton comes forward ===== */
let aim = -38;
stage.addEventListener('pointermove', e => {
  const r = stage.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
  aim = Math.atan2(y * 612 - (CY - 60), x * 1200 - (CX + 26)) * 180 / Math.PI;
  if (playing && !singing && e.pointerType == 'mouse') {
    if (!window.WAVE_TEMPO) tempoEl.value = 75 + x * 55; volEl.value = 45 + (1 - y) * 50; volEl.oninput();
    const id = e.target.closest('.sec')?.dataset.id, next = active[id] ? id : null;
    if (next != lead) { lead = next; mix(); }
  }
});
stage.addEventListener('pointerleave', () => { if (lead) { lead = null; mix(); } });
const pose = (r, l) => { armR.setAttribute('transform', `translate(26 -60) rotate(${r.toFixed(1)})`); armL.setAttribute('transform', `translate(-26 -60) rotate(${l.toFixed(1)})`); };
function rest() { figs.forEach(f => { f.el.setAttribute('transform', `translate(${f.x} ${f.y})`); f.bow?.removeAttribute('transform'); f.mouth?.setAttribute('ry', 3.5); }); pose(aim, 0); }
const heard = new Float32Array(1024), loud = Object.fromEntries(SECTIONS.map(s => [s.id, 0]));
function frame() {
  requestAnimationFrame(frame);
  if (calm || heroSeen === false) return;
  if (!playing && !singing) { pose(aim, 0); return; }
  while (marks.length > 1 && marks[1][0] <= ctx.currentTime) marks.shift();
  const ph = (singing ? choir.currentTime * .9 : marks.length ? Math.max(0, marks[0][1] + (ctx.currentTime - marks[0][0]) * speed()) * STAGE.bpm / 60 : 0) % 1, hop = Math.sin(ph * Math.PI);
  /* Players move as much as they are really sounding, so a section waits still for its entry */
  for (const id of BAND) { ears[id].getFloatTimeDomainData(heard); let e = 0; for (const v of heard) e += v * v; loud[id] += (Math.min(1, Math.sqrt(e / heard.length) * 14) - loud[id]) * .15; }
  loud.choir = singing && !choir.paused ? .7 : 0;
  figs.forEach(f => {
    const a = f.id == 'choir' ? loud.choir : active[f.id] && !singing ? loud[f.id] * (lead == f.id ? 1.4 : 1) : 0, h = f.k % 2 ? hop : 1 - hop;
    f.el.setAttribute('transform', `translate(${f.x} ${(f.y - h * a * (5 + volEl.value / 8)).toFixed(1)}) rotate(${((h - .5) * 10 * a).toFixed(1)})`);
    f.bow?.setAttribute('transform', `translate(${((h - .5) * 18 * a).toFixed(1)} ${((.5 - h) * 6 * a).toFixed(1)})`);
    f.mouth?.setAttribute('ry', (1.5 + h * 5 * a).toFixed(1));
  });
  pose(aim - hop * 16, hop * 22);
}
pose(aim, 0); frame(); paint();

/* ===== Harp ===== */
const harp = $('#strings'), SCALE = [0, 2, 4, 7, 9];
let strings = [], px = null, harpOn = false;
function buildHarp() {
  const w = harp.clientWidth, h = harp.clientHeight, c = clamp(Math.round(w / 46), 9, 30);
  harp.setAttribute('viewBox', `0 0 ${w} ${h}`);
  harp.innerHTML = Array.from({ length: c }, (_, i) => `<path class="${i % 5 ? '' : 'c'}" stroke-width="${(7 - i / c * 4.5).toFixed(1)}"/>`).join('');
  strings = [...harp.children].map((el, i) => ({ el, x: w * (i + .5) / c, h, amp: 0, t: 0, midi: 48 + 12 * Math.floor(i / 5) + SCALE[i % 5] }));
  strings.forEach(s => drawString(s, 0));
}
const drawString = (s, o, y = s.h * .5) => s.el.setAttribute('d', `M${s.x} -6Q${(s.x + o).toFixed(1)} ${y.toFixed(0)} ${s.x} ${s.h + 6}`);
function hit(s, dir, y, t) {
  if (ctx && ctx.state == 'running') pluck(s.midi, t);
  if (calm) return;
  s.amp = 46 * dir; s.y = y; s.t = performance.now(); if (!harpOn) { harpOn = true; requestAnimationFrame(wobble); }
}
function wobble(t) {
  harpOn = false;
  strings.forEach(s => {
    if (!s.amp) return;
    const age = Math.max(0, t - s.t) / 1000, a = s.amp * Math.exp(-age * 3.2);
    if (Math.abs(a) < .4) { s.amp = 0; drawString(s, 0); } else { harpOn = true; drawString(s, a * Math.cos(age * 55), s.y); }
  });
  if (harpOn) requestAnimationFrame(wobble);
}
harp.addEventListener('pointerdown', e => {
  audio(); const r = harp.getBoundingClientRect(), x = e.clientX - r.left;
  const s = strings.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
  ctx.resume().then(() => hit(s, 1, e.clientY - r.top)); px = x;
});
harp.addEventListener('pointermove', e => {
  const r = harp.getBoundingClientRect(), x = e.clientX - r.left;
  if (px !== null) strings.forEach(s => { if ((s.x - px) * (s.x - x) < 0) hit(s, Math.sign(x - px), e.clientY - r.top); });
  px = x;
});
harp.addEventListener('pointerleave', () => px = null);
$('#strum').onclick = () => { audio().resume().then(() => strings.forEach((s, i) => setTimeout(() => hit(s, 1, s.h * .5), i * 45))); };
const harpSize = new ResizeObserver(buildHarp); harpSize.observe(harp);
const harpNear = new IntersectionObserver(([e]) => { if (e.isIntersecting) { loadHarp(); harpNear.disconnect(); } }, { rootMargin: '300px' }); harpNear.observe(harp);

/* ===== Ensemble panels ===== */
$$('.panel h3 button').forEach(b => b.onclick = () => $$('.panel').forEach(p => {
  const on = p.contains(b); p.classList.toggle('open', on); p.querySelector('h3 button').setAttribute('aria-expanded', on);
}));

/* ===== Countdown, calendar, applause ===== */
const count = $('#count');
if (CONCERT) {
  $('#when').textContent = CONCERT.toLocaleString('en-GB', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
  $('#ics').hidden = false; $('#news').hidden = true;
}
count.innerHTML = ['days', 'hours', 'minutes', 'seconds'].map(u => `<div><b></b>${u}</div>`).join('');
const nums = [...count.querySelectorAll('b')];
function countdown() {
  const s = Math.max(0, Math.floor(((CONCERT || CONCERT_MONTH) - Date.now()) / 1000));
  [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => nums[i].textContent = v);
}
countdown(); setInterval(countdown, 1000);

$('#ics').onclick = () => {
  const z = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//JPO//Website//EN', 'BEGIN:VEVENT', 'UID:jpo-20th-anniversary', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(CONCERT), 'SUMMARY:JPO 20th Anniversary Concert', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'jpo-20th-anniversary.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

let claps = 0;
$('#clap').onclick = e => {
  audio(); claps++;
  const t = ctx.currentTime + .01, crowd = Math.min(claps, 20);
  for (let i = 0; i < crowd; i++) noise(t + (i ? Math.random() * .25 : 0), .06, i ? .12 : .4, 900 + Math.random() * 900, 'bandpass');
  $('#claps').textContent = claps < 5 ? 'A polite start.' : claps < 12 ? 'Now the back row is joining in.' : claps < 20 ? 'Somebody shouted “bravo”.' : claps == 20 ? 'Standing ovation! See you on the night.' : `${claps} claps. Encore!`;
  if (calm) return;
  $('.twenty').style.transform = `rotate(${claps % 2 ? -4 : 4}deg) scale(1.04)`; setTimeout(() => $('.twenty').style.transform = '', 130);
  const r = e.currentTarget.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top;
  for (let i = 0; i < (claps == 20 ? 90 : 14); i++) {
    const b = document.createElement('i'); b.className = 'bit';
    b.style.cssText = `left:${ox}px;top:${oy}px;background:${[PINK, '#2b22e8', WHITE, INK][i % 4]}`; document.body.append(b);
    const dx = (Math.random() - .5) * (claps == 20 ? 1100 : 440), up = 140 + Math.random() * 320;
    b.animate([{ transform: 'none' }, { transform: `translate(${dx * .6}px,${-up}px) rotate(${dx}deg)`, easing: 'ease-in', offset: .4 }, { transform: `translate(${dx}px,${innerHeight * .6}px) rotate(${dx * 3}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 700, easing: 'ease-out' }).onfinish = () => b.remove();
  }
};

/* ===== Quiz ===== */
const QUIZ = [
  ['Your friends are late. You’re passing the time by…', [['Humming, possibly out loud', 'choir'], ['Drumming on the table', 'perc'], ['Telling a story with your hands', 'strings'], ['People-watching, quietly amused', 'woods'], ['Calling them. On speaker.', 'brass']]],
  ['Pick a Sabah sound.', [['Rain hammering a zinc roof', 'perc'], ['Birds at dawn near Kinabalu', 'woods'], ['A ferry horn leaving the jetty', 'brass'], ['Waves at Tanjung Aru, over and over', 'strings'], ['A whole karaoke room on the chorus', 'choir']]],
  ['In a group project, you’re the one who…', [['Keeps everyone on schedule', 'perc'], ['Does the detailed work, beautifully', 'strings'], ['Makes the big entrance at the end', 'brass'], ['Adds the clever touch nobody expected', 'woods'], ['Gets everybody talking', 'choir']]]
];
const SEATS = {
  strings: ['The strings', 'You’re patient, expressive and happiest in good company. Violin, viola, cello or bass: there’s a bow with your name on it.'],
  woods: ['The woodwinds', 'You notice the small things and say them with colour. Flute, oboe, clarinet or bassoon would suit you nicely.'],
  brass: ['The brass', 'When you arrive, people know. Trumpet, horn, trombone or tuba: big breath, bigger sound.'],
  perc: ['The percussion', 'You’re the heartbeat of the room. Timpani, snare and cymbals are waiting, and so is everyone else, for your cue.'],
  choir: ['The choir', 'You already carry your instrument everywhere. Come and sing with people who do the same.']
};
const quiz = $('#quiz'); let answers = [];
function renderQuiz(focus) {
  if (answers.length < QUIZ.length) {
    const [q, opts] = QUIZ[answers.length];
    quiz.innerHTML = `<p class="small" style="margin:0">Question ${answers.length + 1} of ${QUIZ.length}</p><h3 tabindex="-1">${q}</h3>` + opts.map(([t, v]) => `<button class="opt" data-v="${v}">${t}</button>`).join('');
  } else {
    const tally = v => answers.filter(a => a == v).length;
    const best = [...answers].sort((a, b) => tally(b) - tally(a))[0], [name, why] = SEATS[best];
    quiz.innerHTML = `<p class="small" style="margin:0">Your seat is with</p><h3 tabindex="-1" style="font-size:clamp(48px,6vw,84px);color:#2b22e8">${name}</h3><p class="large">${why}</p>
      <div class="row"><a class="btn ink" href="${FORM}" target="_blank" rel="noopener">Audition for 2027</a><button class="btn line" id="hear" data-clip="q_${best}">Hear your section</button></div><p class="small" style="margin:0">${CREDITS[best]}</p><button class="again" id="again">Start again</button>`;
    wireClip($('#hear'));
    $('#again').onclick = () => { stopTape(); answers = []; renderQuiz(true); };
  }
  if (focus) quiz.querySelector('h3').focus({ preventScroll: true });
}
quiz.addEventListener('click', e => { const b = e.target.closest('.opt'); if (b) { answers.push(b.dataset.v); renderQuiz(true); } });
renderQuiz();
}

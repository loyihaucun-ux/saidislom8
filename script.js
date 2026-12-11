/* ===== Snake Lite — o'yin mantiqi =====
 * Arxitektura:
 *  1) Ma'lumot/Saqlash (localStorage)   2) Tillar (i18n)   3) Ovoz (Web Audio)
 *  4) O'yin holati va qoidalari         5) Render (Canvas) 6) UI, menyular, boshqaruv
 */
(() => {
'use strict';

/* ---------- Yordamchilar ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = n => Math.floor(Math.random() * n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

const GRID = 20;
const STORE = 'snakeLite.save.v1';
const UP = { x: 0, y: -1 }, DOWN = { x: 0, y: 1 }, LEFT = { x: -1, y: 0 }, RIGHT = { x: 1, y: 0 };
const DIRS = { up: UP, down: DOWN, left: LEFT, right: RIGHT };

/* ---------- 1) Saqlash ---------- */
const DEFAULTS = { sound: true, music: true, vibration: true, difficulty: 'normal', speed: 'medium', walls: true, theme: 'dark', lang: 'uz', skin: 'classic', board: 'midnight' };
const DEF_STATS = { games: 0, foods: 0, time: 0, longest: 3, maxLevel: 1 };

function loadData() {
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { raw = {}; }
  return {
    settings: Object.assign({}, DEFAULTS, raw.settings || {}),
    best: +raw.best || 0,
    scores: Array.isArray(raw.scores) ? raw.scores : [],
    stats: Object.assign({}, DEF_STATS, raw.stats || {})
  };
}
const D = loadData();
const S = D.settings;
function save() { try { localStorage.setItem(STORE, JSON.stringify(D)); } catch (e) { /* private mode */ } }

/* ---------- 2) Tillar ---------- */
const T = {
  uz: {
    play: 'O‘YNASH', settings: 'SOZLAMALAR', highScore: 'REKORDLAR', howToPlay: 'QANDAY O‘YNALADI', themes: 'MAVZULAR', sound: 'OVOZ',
    score: 'BALL', best: 'REKORD', level: 'DARAJA', speed: 'TEZLIK', paused: 'PAUZA', resume: 'DAVOM ETISH', restart: 'QAYTA BOSHLASH',
    home: 'BOSH MENYU', gameOver: 'O‘YIN TUGADI', finalScore: 'Yakuniy ball', bestScore: 'Eng yaxshi ball', playAgain: 'YANA O‘YNASH',
    mainMenu: 'BOSH MENYU', newRecord: 'YANGI REKORD!', soundfx: 'Ovoz effektlari', music: 'Musiqa', vibration: 'Vibratsiya',
    difficulty: 'Qiyinlik', speedS: 'Tezlik', walls: 'Devorga urilish', theme: 'Rejim', language: 'Til', easy: 'Oson', normal: 'O‘rta',
    hard: 'Qiyin', slow: 'Sekin', medium: 'O‘rta', fast: 'Tez', on: 'YOQIQ', off: 'O‘CHIQ', dark: 'Tungi', light: 'Kunduzgi',
    close: 'YOPISH', reset: 'Ma’lumotlarni tozalash', resetAsk: 'Barcha rekord va statistika o‘chiriladi. Davom etasizmi?',
    skins: 'ILON DIZAYNI', boards: 'O‘YIN MAYDONI', stats: 'STATISTIKA', games: 'O‘yinlar', foods: 'Yeyilgan ovqat', time: 'O‘yin vaqti',
    longest: 'Eng uzun ilon', maxLevel: 'Eng yuqori daraja', top: 'ENG YAXSHI NATIJALAR', none: 'Hozircha natija yo‘q. O‘ynang!',
    combo: 'KOMBO', boost: 'TEZLIK x2 BALL', levelUp: 'Daraja', go: 'BOSHLADIK!',
    h1: 'Ilonni strelka tugmalari yoki W A S D bilan boshqaring.',
    h2: 'Telefonda ekrandagi tugmalar yoki barmoq bilan surish (swipe) orqali boshqaring.',
    h3: 'Qizil olmani yeng — ilon uzayadi va ball qo‘shiladi.',
    h4: 'Oltin yulduz katta ball beradi, ko‘k shar esa vaqtincha tezlik va 2x ball beradi. Ular tez yo‘qoladi!',
    h5: 'Ovqatni ketma-ket tez yesangiz KOMBO oshadi (maksimum x5).',
    h6: 'O‘z tanangizga urilmang. Devorga urilish rejimini sozlamalardan tanlang.',
    h7: 'Space — pauza / davom etish, Enter — qayta boshlash.'
  },
  en: {
    play: 'PLAY', settings: 'SETTINGS', highScore: 'HIGH SCORE', howToPlay: 'HOW TO PLAY', themes: 'THEMES', sound: 'SOUND',
    score: 'SCORE', best: 'BEST', level: 'LEVEL', speed: 'SPEED', paused: 'PAUSED', resume: 'RESUME', restart: 'RESTART',
    home: 'HOME', gameOver: 'GAME OVER', finalScore: 'Final score', bestScore: 'Best score', playAgain: 'PLAY AGAIN',
    mainMenu: 'MAIN MENU', newRecord: 'NEW RECORD!', soundfx: 'Sound effects', music: 'Music', vibration: 'Vibration',
    difficulty: 'Difficulty', speedS: 'Speed', walls: 'Wall collision', theme: 'Mode', language: 'Language', easy: 'Easy', normal: 'Normal',
    hard: 'Hard', slow: 'Slow', medium: 'Medium', fast: 'Fast', on: 'ON', off: 'OFF', dark: 'Dark', light: 'Light',
    close: 'CLOSE', reset: 'Reset data', resetAsk: 'All records and statistics will be erased. Continue?',
    skins: 'SNAKE SKIN', boards: 'BOARD', stats: 'STATISTICS', games: 'Games played', foods: 'Food eaten', time: 'Time played',
    longest: 'Longest snake', maxLevel: 'Highest level', top: 'TOP RESULTS', none: 'No results yet. Go play!',
    combo: 'COMBO', boost: 'SPEED x2 POINTS', levelUp: 'Level', go: 'GO!',
    h1: 'Steer the snake with the arrow keys or W A S D.',
    h2: 'On a phone, use the on-screen buttons or swipe on the board.',
    h3: 'Eat the red apple — the snake grows and you score points.',
    h4: 'The golden star gives big points; the blue orb gives a temporary speed boost and 2x points. They vanish fast!',
    h5: 'Eat quickly in a row to raise your COMBO (up to x5).',
    h6: 'Don’t hit your own body. Choose wall behaviour in Settings.',
    h7: 'Space — pause / resume, Enter — restart.'
  },
  ru: {
    play: 'ИГРАТЬ', settings: 'НАСТРОЙКИ', highScore: 'РЕКОРДЫ', howToPlay: 'КАК ИГРАТЬ', themes: 'ТЕМЫ', sound: 'ЗВУК',
    score: 'СЧЁТ', best: 'РЕКОРД', level: 'УРОВЕНЬ', speed: 'СКОРОСТЬ', paused: 'ПАУЗА', resume: 'ПРОДОЛЖИТЬ', restart: 'ЗАНОВО',
    home: 'ДОМОЙ', gameOver: 'ИГРА ОКОНЧЕНА', finalScore: 'Итоговый счёт', bestScore: 'Лучший счёт', playAgain: 'ЕЩЁ РАЗ',
    mainMenu: 'ГЛАВНОЕ МЕНЮ', newRecord: 'НОВЫЙ РЕКОРД!', soundfx: 'Звуковые эффекты', music: 'Музыка', vibration: 'Вибрация',
    difficulty: 'Сложность', speedS: 'Скорость', walls: 'Столкновение со стеной', theme: 'Режим', language: 'Язык', easy: 'Лёгкая', normal: 'Нормальная',
    hard: 'Сложная', slow: 'Медленно', medium: 'Средне', fast: 'Быстро', on: 'ВКЛ', off: 'ВЫКЛ', dark: 'Тёмная', light: 'Светлая',
    close: 'ЗАКРЫТЬ', reset: 'Сбросить данные', resetAsk: 'Все рекорды и статистика будут удалены. Продолжить?',
    skins: 'СКИН ЗМЕИ', boards: 'ПОЛЕ', stats: 'СТАТИСТИКА', games: 'Игр сыграно', foods: 'Съедено еды', time: 'Время в игре',
    longest: 'Самая длинная змея', maxLevel: 'Макс. уровень', top: 'ЛУЧШИЕ РЕЗУЛЬТАТЫ', none: 'Пока нет результатов. Играйте!',
    combo: 'КОМБО', boost: 'СКОРОСТЬ x2 ОЧКИ', levelUp: 'Уровень', go: 'СТАРТ!',
    h1: 'Управляйте змеёй стрелками или W A S D.',
    h2: 'На телефоне используйте кнопки на экране или свайп по полю.',
    h3: 'Ешьте красное яблоко — змея растёт, а вы получаете очки.',
    h4: 'Золотая звезда даёт много очков, синий шар — временное ускорение и 2x очки. Они быстро исчезают!',
    h5: 'Ешьте быстро подряд, чтобы повысить КОМБО (до x5).',
    h6: 'Не врезайтесь в своё тело. Режим стен выбирается в настройках.',
    h7: 'Space — пауза / продолжить, Enter — заново.'
  }
};
const t = k => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;

/* ---------- 3) Ovoz (Web Audio API) ---------- */
let actx = null;
function ac() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
  if (actx && actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(f, d = .12, type = 'sine', v = .15, slide = 0, delay = 0) {
  const a = ac(); if (!a) return;
  const st = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, st);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), st + d);
  g.gain.setValueAtTime(v, st); g.gain.exponentialRampToValueAtTime(0.0001, st + d);
  o.connect(g); g.connect(a.destination); o.start(st); o.stop(st + d + .03);
}
const SFX = {
  click: () => tone(520, .06, 'square', .05),
  eat: () => tone(520, .09, 'square', .08, 380),
  bonus: () => [660, 880, 1175].forEach((f, i) => tone(f, .13, 'triangle', .13, 0, i * .07)),
  boost: () => { tone(300, .3, 'sawtooth', .08, 700); tone(900, .15, 'triangle', .1, 0, .2); },
  level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .14, 'square', .08, 0, i * .08)),
  over: () => { tone(320, .55, 'sawtooth', .14, -260); tone(160, .65, 'square', .08, -110, .15); },
  count: () => tone(660, .12, 'sine', .13),
  go: () => tone(990, .28, 'sine', .15),
  record: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .18, 'triangle', .13, 0, i * .1))
};
function sfx(n) { if (S.sound && SFX[n]) SFX[n](); }
function vibe(p) { if (S.vibration && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* yo'q */ } } }

const MELODY = [262, 330, 392, 330, 294, 370, 440, 370, 262, 330, 392, 523, 440, 392, 330, 294];
let musicTimer = 0, musicIdx = 0;
function musicStart() {
  if (musicTimer || !S.music) return;
  musicTimer = setInterval(() => {
    if (!S.music) return;
    const f = MELODY[musicIdx++ % MELODY.length];
    tone(f / 2, .26, 'triangle', .03);
    if (musicIdx % 4 === 1) tone(f / 4, .4, 'sine', .035);
  }, 260);
}
function musicStop() { clearInterval(musicTimer); musicTimer = 0; }

/* ---------- Skin va maydon dizaynlari ---------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const SKINS = {
  classic: { name: 'Classic Green', c: ['#6dfa9a', '#1e9e55'] },
  neon:    { name: 'Neon Blue', c: ['#6ee7ff', '#2b62ff'], glow: '#37d6ff' },
  fire:    { name: 'Fire Red', c: ['#ffd24a', '#ff2e2e'], glow: '#ff5a2a' },
  gold:    { name: 'Golden Snake', c: ['#fff2b0', '#d79a10'], glow: '#ffcc33' },
  rainbow: { name: 'Rainbow Snake', rainbow: true },
  purple:  { name: 'Purple Snake', c: ['#e0a8ff', '#7632d6'], glow: '#b266ff' }
};
Object.values(SKINS).forEach(s => { if (s.c) s.rgb = s.c.map(hex); });
const BOARDS = {
  midnight: { name: 'Midnight', a: '#141b34', b: '#19223f', glow: '#4f6bff' },
  forest:   { name: 'Forest', a: '#1c3a29', b: '#214532', glow: '#3ddc84' },
  ocean:    { name: 'Ocean', a: '#0d3250', b: '#113b5d', glow: '#38bdf8' },
  sunset:   { name: 'Sunset', a: '#3a1f3e', b: '#46254a', glow: '#ff7a59' },
  desert:   { name: 'Desert', a: '#e9dba9', b: '#e1d09b', glow: '#d9a31a' },
  mono:     { name: 'Mono', a: '#1a1a1a', b: '#222222', glow: '#b0b0b0' }
};
function segColor(sk, i, n, now) {
  if (sk.rainbow) return 'hsl(' + ((i * 16 + now * .12) % 360).toFixed(0) + ',85%,58%)';
  const k = n > 1 ? i / (n - 1) : 0, a = sk.rgb[0], b = sk.rgb[1];
  return 'rgb(' + a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(',') + ')';
}

/* ---------- 4) O'yin holati ---------- */
const BASE = { slow: 190, medium: 150, fast: 115 };
const DIFF = { easy: 1.2, normal: 1, hard: .85 };
let G = null;            // joriy o'yin
let screen = 'menu';
let raf = 0, lastT = 0, cdTimer = 0, goTimer = 0;

function newRun() {
  G = {
    snake: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], prev: null,
    cur: RIGHT, queue: [], food: null, bonus: null, orb: null,
    score: 0, eaten: 0, level: 1, combo: 0, lastEat: -99999, gameTime: 0, acc: 0, t: 1,
    boostUntil: 0, state: 'ready', parts: [], dieAt: 0, started: false, committed: false,
    prevBest: D.best, newRecord: false, recordShown: false
  };
  G.prev = G.snake;
  G.food = freeCell();
}
const boosting = () => G.gameTime < G.boostUntil;
function interval() {
  const base = Math.max(60, BASE[S.speed] * DIFF[S.difficulty] - (G.level - 1) * 7);
  return base * (boosting() ? .62 : 1);
}
function freeCell() {
  const occ = new Set(G.snake.map(p => p.y * GRID + p.x));
  [G.food, G.bonus, G.orb].forEach(f => { if (f) occ.add(f.y * GRID + f.x); });
  const free = [];
  for (let i = 0; i < GRID * GRID; i++) if (!occ.has(i)) free.push(i);
  if (!free.length) return null;
  const i = free[rand(free.length)];
  return { x: i % GRID, y: (i / GRID) | 0, born: G.gameTime };
}
function spawnTimed(ttl) { const c = freeCell(); if (c) c.ttl = ttl; return c; }

function setDir(d) {
  if (!G || (G.state !== 'playing' && G.state !== 'countdown')) return;
  const last = G.queue.length ? G.queue[G.queue.length - 1] : G.cur;
  if ((last.x === d.x && last.y === d.y) || (last.x + d.x === 0 && last.y + d.y === 0)) return;
  if (G.queue.length < 2) G.queue.push(d);
}

function step() {
  if (G.queue.length) G.cur = G.queue.shift();
  const h = G.snake[0];
  let x = h.x + G.cur.x, y = h.y + G.cur.y;
  if (x < 0 || y < 0 || x >= GRID || y >= GRID) {
    if (S.walls) return die();
    x = (x + GRID) % GRID; y = (y + GRID) % GRID;
  }
  const eatF = G.food && G.food.x === x && G.food.y === y;
  const eatB = G.bonus && G.bonus.x === x && G.bonus.y === y;
  const eatO = G.orb && G.orb.x === x && G.orb.y === y;
  const grow = eatF || eatB || eatO;
  const body = grow ? G.snake : G.snake.slice(0, -1);
  if (body.some(p => p.x === x && p.y === y)) return die();

  G.prev = G.snake;
  G.snake = [{ x, y }].concat(G.snake);
  if (!grow) G.snake.pop();

  if (eatF) { G.food = null; eat('food', x, y); }
  else if (eatB) { G.bonus = null; eat('bonus', x, y); }
  else if (eatO) { G.orb = null; eat('orb', x, y); }
}

function eat(kind, x, y) {
  G.combo = (G.gameTime - G.lastEat < 3000) ? G.combo + 1 : 1;
  G.lastEat = G.gameTime;
  const mult = Math.min(G.combo, 5) * (boosting() ? 2 : 1);
  const pts = { food: 10, bonus: 50, orb: 20 }[kind] * mult;
  G.score += pts; G.eaten++;
  const col = { food: '#ff5468', bonus: '#ffd24a', orb: '#37d6ff' }[kind];
  burst(x + .5, y + .5, col, kind === 'food' ? 10 : 18);
  G.parts.push({ x: x + .5, y: y + .5, vx: 0, vy: -2.2, l: 1.4, c: '#fff', txt: '+' + pts });
  vibe(kind === 'food' ? 12 : [20, 30, 20]);

  if (kind === 'food') {
    sfx('eat');
    G.food = freeCell();
    if (!G.food) return die();
    if (!G.bonus && Math.random() < .22) G.bonus = spawnTimed(8000);
    if (!G.orb && Math.random() < .14) G.orb = spawnTimed(7000);
  } else if (kind === 'bonus') {
    sfx('bonus');
  } else {
    sfx('boost'); G.boostUntil = G.gameTime + 5000; toast(t('boost'));
  }
  const lv = 1 + Math.floor(G.eaten / 5);
  if (lv > G.level) { G.level = lv; sfx('level'); toast(t('levelUp') + ' ' + lv); }
  if (G.score > G.prevBest && G.score > 0) {
    G.newRecord = true;
    if (!G.recordShown && G.prevBest > 0) { G.recordShown = true; toast(t('newRecord')); sfx('record'); }
  }
  updateHud(true);
}

function burst(x, y, c, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, s = 1.5 + Math.random() * 3;
    G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, c });
  }
}

function die() {
  if (G.state !== 'playing') return;
  G.state = 'dying'; G.dieAt = performance.now();
  musicStop(); sfx('over'); vibe([90, 40, 160]);
  const w = $('#boardWrap'); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake');
  commit();
}

/* Natijani saqlash (bir o'yin uchun bir marta) */
function commit() {
  if (!G || G.committed || !G.started) return;
  G.committed = true;
  const st = D.stats;
  st.games++; st.foods += G.eaten; st.time += G.gameTime / 1000;
  st.longest = Math.max(st.longest, G.snake.length); st.maxLevel = Math.max(st.maxLevel, G.level);
  if (G.score > 0) {
    D.scores.push({ score: G.score, level: G.level, len: G.snake.length, date: Date.now() });
    D.scores.sort((a, b) => b.score - a.score);
    D.scores = D.scores.slice(0, 8);
  }
  if (G.score > D.best) D.best = G.score;
  save();
}

/* ---------- O'yin sikli (requestAnimationFrame) ---------- */
function startLoop() { if (raf) return; lastT = performance.now(); raf = requestAnimationFrame(frame); }
function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(now - lastT, 100); lastT = now;
  if (G.state === 'playing') {
    G.gameTime += dt; G.acc += dt;
    let iv = interval();
    while (G.acc >= iv && G.state === 'playing') { G.acc -= iv; step(); iv = interval(); }
    if (G.state === 'playing') {
      G.t = clamp(G.acc / iv, 0, 1);
      if (G.bonus && G.gameTime - G.bonus.born > G.bonus.ttl) G.bonus = null;
      if (G.orb && G.gameTime - G.orb.born > G.orb.ttl) G.orb = null;
      if (G.boostUntil && G.gameTime >= G.boostUntil) { G.boostUntil = 0; updateHud(); }
    }
  } else if (G.state === 'dying' && now - G.dieAt > 850) {
    G.state = 'over'; stopLoop(); render(now); showOver(); return;
  }
  updateParticles(dt);
  render(now);
}

/* ---------- 5) Render ---------- */
const canvas = $('#board'), ctx = canvas.getContext('2d');
const bg = document.createElement('canvas'), bctx = bg.getContext('2d');
let size = 0, dpr = 1;

function resize() {
  const wrap = $('#boardWrap'), w = Math.floor(wrap.getBoundingClientRect().width);
  if (!w) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2.5); size = w;
  canvas.width = canvas.height = Math.round(w * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  buildBg();
  if (!raf && G) render(performance.now());
}
function buildBg() {
  if (!size) return;
  const b = BOARDS[S.board], cs = size / GRID;
  bg.width = bg.height = canvas.width;
  bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    bctx.fillStyle = (x + y) & 1 ? b.b : b.a;
    bctx.fillRect(x * cs, y * cs, cs + .5, cs + .5);
  }
  $('#boardWrap').style.setProperty('--glow', b.glow);
  document.documentElement.style.setProperty('--glow', b.glow);
}

function updateParticles(dt) {
  const k = dt / 1000;
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const p = G.parts[i];
    p.x += p.vx * k; p.y += p.vy * k; p.l -= k * 1.6;
    if (p.l <= 0) G.parts.splice(i, 1);
  }
}

function drawApple(f, cs, now) {
  const cx = (f.x + .5) * cs, cy = (f.y + .5) * cs, r = cs * .36 * (1 + .07 * Math.sin(now / 180));
  const g = ctx.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r);
  g.addColorStop(0, '#ff8a96'); g.addColorStop(1, '#e0233a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(cx - r * .38, cy - r * .38, r * .2, 0, 7); ctx.fill();
  ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.ellipse(cx + r * .35, cy - r * 1.0, r * .4, r * .2, -.6, 0, 7); ctx.fill();
}
function ringTtl(f, cs, color) {
  const rem = clamp(1 - (G.gameTime - f.born) / f.ttl, 0, 1);
  ctx.strokeStyle = color; ctx.lineWidth = cs * .09; ctx.globalAlpha = rem < .3 && ((performance.now() / 120) | 0) % 2 ? .3 : .9;
  ctx.beginPath(); ctx.arc((f.x + .5) * cs, (f.y + .5) * cs, cs * .47, -Math.PI / 2, -Math.PI / 2 + rem * 6.283); ctx.stroke();
  ctx.globalAlpha = 1;
}
function drawStar(f, cs, now) {
  const cx = (f.x + .5) * cs, cy = (f.y + .5) * cs, R = cs * .36 * (1 + .08 * Math.sin(now / 150)), r = R * .48, rot = now / 700;
  ctx.save(); ctx.shadowColor = '#ffcc33'; ctx.shadowBlur = cs * .5; ctx.fillStyle = '#ffd24a';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i & 1 ? r : R;
    ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
  ringTtl(f, cs, '#ffd24a');
}
function drawOrb(f, cs, now) {
  const cx = (f.x + .5) * cs, cy = (f.y + .5) * cs, r = cs * .34 * (1 + .1 * Math.sin(now / 130));
  ctx.save(); ctx.shadowColor = '#37d6ff'; ctx.shadowBlur = cs * .7;
  const g = ctx.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r);
  g.addColorStop(0, '#d8f8ff'); g.addColorStop(1, '#1fa7e8');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.beginPath();
  ctx.moveTo(cx + r * .1, cy - r * .6); ctx.lineTo(cx - r * .4, cy + r * .1); ctx.lineTo(cx, cy + r * .1);
  ctx.lineTo(cx - r * .1, cy + r * .6); ctx.lineTo(cx + r * .4, cy - r * .1); ctx.lineTo(cx, cy - r * .1); ctx.closePath(); ctx.fill();
  ringTtl(f, cs, '#37d6ff');
}

function drawSnake(now, cs) {
  const sk = SKINS[S.skin], n = G.snake.length, k = G.t;
  const pts = G.snake.map((p, i) => {
    const q = G.prev[i] || G.prev[G.prev.length - 1] || p, dx = p.x - q.x, dy = p.y - q.y;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) return { x: (p.x + .5) * cs, y: (p.y + .5) * cs };
    return { x: (q.x + dx * k + .5) * cs, y: (q.y + dy * k + .5) * cs };
  });
  ctx.save();
  if (G.state === 'dying' && (((now - G.dieAt) / 90) | 0) % 2) ctx.globalAlpha = .35;
  if (sk.glow) { ctx.shadowColor = sk.glow; ctx.shadowBlur = cs * .45; }
  ctx.lineCap = 'round';
  for (let i = n - 1; i >= 0; i--) {
    const col = segColor(sk, i, n, now), w = cs * (.86 - .26 * (i / Math.max(1, n - 1)));
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = w;
    if (i < n - 1 && Math.hypot(pts[i].x - pts[i + 1].x, pts[i].y - pts[i + 1].y) < cs * 1.6) {
      ctx.beginPath(); ctx.moveTo(pts[i + 1].x, pts[i + 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, w / 2, 0, 7); ctx.fill();
  }
  ctx.shadowBlur = 0;
  // Ko'zlar
  const h = pts[0], f = G.cur, px = -f.y, py = f.x;
  for (const s of [-1, 1]) {
    const ex = h.x + f.x * cs * .14 + px * s * cs * .18, ey = h.y + f.y * cs * .14 + py * s * cs * .18;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, cs * .13, 0, 7); ctx.fill();
    ctx.fillStyle = '#10152e'; ctx.beginPath(); ctx.arc(ex + f.x * cs * .04, ey + f.y * cs * .04, cs * .065, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function render(now) {
  if (!size || !G) return;
  const cs = size / GRID;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(bg, 0, 0, size, size);
  if (G.food) drawApple(G.food, cs, now);
  if (G.bonus) drawStar(G.bonus, cs, now);
  if (G.orb) drawOrb(G.orb, cs, now);
  drawSnake(now, cs);
  for (const p of G.parts) {
    ctx.globalAlpha = clamp(p.l, 0, 1);
    if (p.txt) {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3; ctx.textAlign = 'center';
      ctx.font = '900 ' + (cs * .6) + 'px sans-serif'; ctx.strokeText(p.txt, p.x * cs, p.y * cs); ctx.fillText(p.txt, p.x * cs, p.y * cs);
    } else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x * cs, p.y * cs, cs * .1 * p.l + 1, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}

/* ---------- 6) UI ---------- */
function showScreen(name) {
  screen = name;
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === name));
  if (name === 'game') resize(); else menuAnimStart();
}
function openModal(id) { const m = $('#' + id); m.classList.add('open'); const b = $('.btn.primary', m) || $('button', m); if (b) b.focus({ preventScroll: true }); }
function closeModals() { $$('.modal.open').forEach(m => m.classList.remove('open')); if (document.activeElement) document.activeElement.blur(); }

let toastTimer = 0;
function toast(msg) {
  const e = $('#toast'); e.textContent = msg; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('show'), 1700);
}

function updateHud(bump) {
  $('#hudScore').textContent = G.score;
  $('#hudBest').textContent = Math.max(D.best, G.score);
  $('#hudLevel').textContent = G.level;
  $('#hudSpeed').textContent = (1000 / interval()).toFixed(1);
  if (bump) { const b = $('#hudScore'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  const cc = $('#comboChip'); cc.hidden = !(G.combo >= 2 && G.gameTime - G.lastEat < 3000);
  if (!cc.hidden) cc.textContent = t('combo') + ' x' + Math.min(G.combo, 5);
  const bc = $('#boostChip'); bc.hidden = !boosting(); if (!bc.hidden) bc.textContent = '⚡ x2';
  $('#boardWrap').classList.toggle('boost', boosting());
}
// Kombo chipi vaqt o'tishi bilan yo'qolishi uchun
setInterval(() => { if (G && G.state === 'playing') updateHud(); }, 400);

/* Countdown 3-2-1 */
function clearCountdown() { clearInterval(cdTimer); clearTimeout(goTimer); cdTimer = 0; const e = $('#countdown'); e.hidden = true; e.classList.remove('show'); }
function runCountdown(cb) {
  clearCountdown();
  G.state = 'countdown';
  const e = $('#countdown'); let n = 3;
  const show = txt => { e.hidden = false; e.textContent = txt; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show'); };
  const tick = () => {
    if (n > 0) { show(n); sfx('count'); n--; return; }
    clearInterval(cdTimer); cdTimer = 0; show(t('go')); sfx('go');
    goTimer = setTimeout(() => { e.hidden = true; }, 450);
    cb();
  };
  tick(); cdTimer = setInterval(tick, 750);
}
function begin() {
  if (!G.started) G.acc = 0;
  G.state = 'playing'; G.started = true;
  startLoop(); musicStart(); updateHud();
}

/* Amallar */
function startGame() {
  clearCountdown(); stopLoop(); musicStop(); closeModals();
  newRun(); showScreen('game'); updateHud(); render(performance.now());
  runCountdown(begin);
}
function pauseGame() {
  if (!G || (G.state !== 'playing' && G.state !== 'countdown')) return;
  const wasCount = G.state === 'countdown';
  clearCountdown(); stopLoop(); musicStop();
  G.state = 'paused'; G.wasCount = wasCount;
  render(performance.now()); openModal('pauseModal');
}
function resumeGame() {
  if (!G || G.state !== 'paused') return;
  closeModals(); runCountdown(begin);
}
function togglePause() { if (G.state === 'paused') resumeGame(); else pauseGame(); }
function goHome() {
  clearCountdown(); stopLoop(); musicStop(); commit(); closeModals();
  G.state = 'menu'; $('#menuBest').textContent = D.best; showScreen('menu');
}

function countUp(node, target) {
  let v = 0; const stepV = Math.max(1, Math.ceil(target / 40));
  node.textContent = 0;
  const id = setInterval(() => { v = Math.min(target, v + stepV); node.textContent = v; if (v >= target) clearInterval(id); }, 25);
}
function confetti() {
  const box = $('#confetti'); box.innerHTML = '';
  for (let i = 0; i < 40; i++) {
    const c = el('i'); const a = Math.random() * 6.283, d = 120 + Math.random() * 180;
    c.style.cssText = 'background:hsl(' + rand(360) + ',90%,60%);--dx:' + Math.cos(a) * d + 'px;--dy:' + (Math.sin(a) * d - 40) + 'px;--r:' + rand(720) + 'deg;animation-delay:' + (Math.random() * .3) + 's';
    box.appendChild(c);
  }
}
function showOver() {
  const rec = G.newRecord && G.score > 0;
  $('#recordBadge').hidden = !rec;
  $('#goBest').textContent = D.best;
  countUp($('#goScore'), G.score);
  $('#confetti').innerHTML = '';
  if (rec) { confetti(); sfx('record'); }
  openModal('overModal');
}

/* ---- Sozlamalar ---- */
const OO = [[true, 'on'], [false, 'off']];
const ROWS = [
  ['sound', 'soundfx', OO], ['music', 'music', OO], ['vibration', 'vibration', OO],
  ['difficulty', 'difficulty', [['easy', 'easy'], ['normal', 'normal'], ['hard', 'hard']]],
  ['speed', 'speedS', [['slow', 'slow'], ['medium', 'medium'], ['fast', 'fast']]],
  ['walls', 'walls', OO],
  ['theme', 'theme', [['dark', 'dark'], ['light', 'light']]],
  ['lang', 'language', [['uz', 'O‘zbek'], ['en', 'English'], ['ru', 'Русский']]]
];
function renderSettings() {
  const box = $('#settingsList'); box.innerHTML = '';
  ROWS.forEach(([key, label, opts]) => {
    const row = el('div', 'row'), seg = el('div', 'seg');
    row.appendChild(el('label', null, t(label)));
    opts.forEach(([v, l]) => {
      const b = el('button', S[key] === v ? 'on' : '', T.en[l] || T.uz[l] ? t(l) : l);
      b.type = 'button';
      b.addEventListener('click', () => setSetting(key, v));
      seg.appendChild(b);
    });
    row.appendChild(seg); box.appendChild(row);
  });
}
function setSetting(k, v) {
  S[k] = v; save();
  if (k === 'theme') applyTheme();
  if (k === 'lang') applyLang();
  if (k === 'sound') syncSound();
  renderSettings();
  sfx('click');
}
function syncSound() {
  const p = $('#soundState'); p.textContent = t(S.sound ? 'on' : 'off'); p.classList.toggle('off', !S.sound);
}
function applyTheme() {
  document.documentElement.dataset.theme = S.theme;
  $('#metaTheme').setAttribute('content', S.theme === 'dark' ? '#0b1020' : '#eaf4ff');
}
function applyLang() {
  document.documentElement.lang = S.lang;
  $$('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
  syncSound(); renderSettings(); renderThemes(); renderScores();
}

/* ---- Themes ---- */
function renderThemes() {
  const sg = $('#skinGrid'), bgd = $('#boardGrid'); sg.innerHTML = ''; bgd.innerHTML = '';
  Object.entries(SKINS).forEach(([id, s]) => {
    const b = el('button', 'swatch' + (S.skin === id ? ' on' : '')), pv = el('span', 'pv');
    pv.style.background = s.rainbow ? 'linear-gradient(90deg,#ff4d4d,#ffb84d,#ffee4d,#4dff88,#4dc3ff,#b04dff)' : 'linear-gradient(90deg,' + s.c[0] + ',' + s.c[1] + ')';
    b.append(pv, el('span', null, s.name)); b.type = 'button';
    b.addEventListener('click', () => { S.skin = id; save(); renderThemes(); sfx('click'); menuDraw(performance.now()); });
    sg.appendChild(b);
  });
  Object.entries(BOARDS).forEach(([id, bd]) => {
    const b = el('button', 'swatch' + (S.board === id ? ' on' : '')), pv = el('span', 'pv');
    pv.style.background = 'repeating-conic-gradient(' + bd.a + ' 0 25%,' + bd.b + ' 0 50%) 0 0/18px 18px';
    pv.style.boxShadow = 'inset 0 0 0 2px ' + bd.glow;
    b.append(pv, el('span', null, bd.name)); b.type = 'button';
    b.addEventListener('click', () => { S.board = id; save(); buildBg(); renderThemes(); sfx('click'); });
    bgd.appendChild(b);
  });
}

/* ---- Rekordlar ---- */
function fmtTime(s) {
  s = Math.floor(s);
  if (s < 60) return s + 's';
  if (s < 3600) return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
  return Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm';
}
function renderScores() {
  $('#scBest').textContent = D.best;
  const ol = $('#scoreList'); ol.innerHTML = '';
  if (!D.scores.length) { const li = el('li', 'empty', t('none')); li.style.justifyContent = 'center'; ol.appendChild(li); }
  D.scores.slice(0, 5).forEach((r, i) => {
    const li = el('li');
    li.append(el('span', 'rank', i + 1), el('small', null, new Date(r.date).toLocaleDateString(S.lang === 'uz' ? 'uz-UZ' : S.lang)), el('span', 'pts', r.score));
    ol.appendChild(li);
  });
  const sg = $('#statGrid'); sg.innerHTML = ''; const st = D.stats;
  [['games', st.games], ['foods', st.foods], ['time', fmtTime(st.time)], ['longest', st.longest], ['maxLevel', st.maxLevel]].forEach(([k, v]) => {
    const d = el('div'); d.append(el('small', null, t(k)), el('b', null, v)); sg.appendChild(d);
  });
}

/* ---- Menyu animatsiyasi (ilon) ---- */
const mc = $('#menuSnake'), mctx = mc.getContext('2d');
let menuRaf = 0;
function menuDraw(now) {
  const W = mc.width, H = mc.height, sk = SKINS[S.skin], n = 26;
  mctx.clearRect(0, 0, W, H);
  mctx.lineCap = 'round';
  if (sk.glow) { mctx.shadowColor = sk.glow; mctx.shadowBlur = 14; }
  const pts = [];
  for (let i = 0; i < n; i++) pts.push({ x: W - 50 - i * 17, y: H / 2 + Math.sin(now / 260 - i * .45) * 26 });
  for (let i = n - 1; i >= 0; i--) {
    const c = segColor(sk, i, n, now), w = 34 - i * .7;
    mctx.strokeStyle = c; mctx.fillStyle = c; mctx.lineWidth = w;
    if (i < n - 1) { mctx.beginPath(); mctx.moveTo(pts[i + 1].x, pts[i + 1].y); mctx.lineTo(pts[i].x, pts[i].y); mctx.stroke(); }
    mctx.beginPath(); mctx.arc(pts[i].x, pts[i].y, w / 2, 0, 7); mctx.fill();
  }
  mctx.shadowBlur = 0;
  for (const s of [-1, 1]) {
    mctx.fillStyle = '#fff'; mctx.beginPath(); mctx.arc(pts[0].x + 6, pts[0].y + s * 8, 6, 0, 7); mctx.fill();
    mctx.fillStyle = '#10152e'; mctx.beginPath(); mctx.arc(pts[0].x + 8, pts[0].y + s * 8, 3, 0, 7); mctx.fill();
  }
  mctx.strokeStyle = '#ff5468'; mctx.lineWidth = 3; mctx.beginPath();
  mctx.moveTo(pts[0].x + 17, pts[0].y); mctx.lineTo(pts[0].x + 30, pts[0].y); mctx.lineTo(pts[0].x + 36, pts[0].y - 5);
  mctx.moveTo(pts[0].x + 30, pts[0].y); mctx.lineTo(pts[0].x + 36, pts[0].y + 5); mctx.stroke();
}
function menuLoop(now) { if (screen !== 'menu') { menuRaf = 0; return; } menuDraw(now); menuRaf = requestAnimationFrame(menuLoop); }
function menuAnimStart() { if (!menuRaf) menuRaf = requestAnimationFrame(menuLoop); }

/* ---- Tugmalar (event delegation) ---- */
const ACT = {
  play: startGame,
  settings: () => { renderSettings(); openModal('settingsModal'); },
  scores: () => { renderScores(); openModal('scoresModal'); },
  how: () => openModal('howModal'),
  themes: () => { renderThemes(); openModal('themesModal'); },
  sound: () => { S.sound = !S.sound; save(); syncSound(); renderSettings(); },
  pause: pauseGame,
  resume: resumeGame,
  restart: () => { commit(); startGame(); },
  home: goHome,
  close: () => closeModals(),
  reset: () => {
    if (!confirm(t('resetAsk'))) return;
    D.best = 0; D.scores = []; D.stats = Object.assign({}, DEF_STATS); save();
    $('#menuBest').textContent = 0; renderScores();
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || !ACT[b.dataset.act]) return;
  ACT[b.dataset.act]();
  sfx('click');
});
// Fon bosilganda oddiy modallarni yopish
$$('.modal.closable').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModals(); }));

/* ---- Klaviatura ---- */
const KEYS = { arrowup: UP, w: UP, arrowdown: DOWN, s: DOWN, arrowleft: LEFT, a: LEFT, arrowright: RIGHT, d: RIGHT };
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase(), modal = $('.modal.open');
  if (k === 'escape') {
    if (modal && modal.classList.contains('closable')) closeModals();
    else if (screen === 'game' && !modal) pauseGame();
    else if (modal && modal.id === 'pauseModal') resumeGame();
    return;
  }
  if (modal && modal.classList.contains('closable')) return;
  if (screen === 'menu') {
    const ae = document.activeElement;
    if (k === 'enter' && !modal && (!ae || ae === document.body)) { e.preventDefault(); startGame(); }
    return;
  }
  if (KEYS[k]) { e.preventDefault(); setDir(KEYS[k]); return; }
  if (k === ' ' || k === 'spacebar') { e.preventDefault(); if (!e.repeat && G.state !== 'over' && G.state !== 'dying') togglePause(); }
  else if (k === 'enter') { e.preventDefault(); if (!e.repeat) { commit(); startGame(); } }
});

/* ---- Telefon: D-pad va swipe ---- */
$$('.dp').forEach(b => {
  const d = DIRS[b.dataset.dir];
  b.addEventListener('pointerdown', e => { e.preventDefault(); setDir(d); vibe(8); b.classList.add('press'); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => b.classList.remove('press')));
});
const area = $('#boardArea');
let sx = 0, sy = 0;
area.addEventListener('touchstart', e => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; }, { passive: true });
area.addEventListener('touchmove', e => {
  e.preventDefault();
  const p = e.touches[0], dx = p.clientX - sx, dy = p.clientY - sy;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) {
    setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? RIGHT : LEFT) : (dy > 0 ? DOWN : UP));
    sx = p.clientX; sy = p.clientY;
  }
}, { passive: false });

/* ---- Hodisalar: o'lcham, ko'rinish ---- */
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 250));
if (window.ResizeObserver) new ResizeObserver(() => resize()).observe($('#boardWrap'));
document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.state === 'playing') pauseGame(); });
window.addEventListener('pagehide', () => { commit(); });
document.addEventListener('contextmenu', e => { if (screen === 'game') e.preventDefault(); });

/* ---- Boshlash ---- */
if (!SKINS[S.skin]) S.skin = 'classic';
if (!BOARDS[S.board]) S.board = 'midnight';
if (!T[S.lang]) S.lang = 'uz';
newRun(); G.state = 'menu';
applyTheme(); applyLang();
$('#menuBest').textContent = D.best;
showScreen('menu');
})();

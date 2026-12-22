'use strict';
/* =========================================================================
   La Prairie Magique — moteur commun
   (utilitaires, sauvegarde, sons, voix, déroulé des exercices)
   ========================================================================= */

/* ---------- Utilitaires ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [p, val] of Object.entries(v)) { if (p.startsWith('--')) el.style.setProperty(p, val); else el.style[p] = val; }
    }
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const sample = (a, n) => shuffle(a).slice(0, n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const baseLetter = ch => ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();

/** Choisit un élément en évitant les derniers tirés (mémo propre à la partie). */
function pickFresh(arr, memo, key, keep = 3) {
  const recent = memo[key] || (memo[key] = []);
  const k = x => JSON.stringify(x);
  let pool = arr.filter(x => !recent.includes(k(x)));
  if (!pool.length) pool = arr;
  const x = pick(pool);
  recent.push(k(x));
  while (recent.length > Math.min(keep, arr.length - 1)) recent.shift();
  return x;
}

/** Appui « instantané » (pointerdown) : plus réactif pour les petits doigts. */
function tap(el, fn) {
  el.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); fn(e); });
  return el;
}

function restartAnim(el, cls) {
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}

const NUM = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
  'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];
const numWord = (n, fem) => n === 1 ? (fem ? 'une' : 'un') : NUM[n];
/** « trois licornes », « une licorne » */
const qty = (n, it) => `${numWord(n, it.f)} ${n === 1 ? it.s : it.p}`;

/* ---------- Sauvegarde ---------- */
const STARS_PER_STICKER = 5;
const Store = {
  key: 'prairie-magique-v1',
  d: null,
  defaults() {
    return {
      stars: 0,
      levels: {},
      plays: {},
      settings: { name: '', voice: true, rate: 0.95, volume: 0.8, adaptive: true, timer: 0, fullscreen: true },
    };
  },
  load() {
    const def = this.defaults();
    try {
      const raw = JSON.parse(localStorage.getItem(this.key) || '{}');
      this.d = { ...def, ...raw, settings: { ...def.settings, ...(raw.settings || {}) } };
    } catch (e) { this.d = def; }
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { /* stockage plein ou privé */ } },
  get s() { return this.d.settings; },
  level(id) { return this.d.levels[id] || 1; },
  setLevel(id, l) { this.d.levels[id] = l; this.save(); },
  stickerCount() { return Math.min(STICKERS.length, Math.floor(this.d.stars / STARS_PER_STICKER)); },
  /** Ajoute une étoile ; renvoie l'autocollant débloqué s'il y en a un. */
  addStar() {
    const before = this.stickerCount();
    this.d.stars++;
    this.save();
    const after = this.stickerCount();
    return after > before ? STICKERS[after - 1] : null;
  },
};

/* Les amis de la prairie : un nouveau toutes les 5 étoiles */
const STICKERS = [
  { e: '🦄', n: 'la licorne' }, { e: '🐴', n: 'le cheval' }, { e: '🦋', n: 'le papillon' }, { e: '⛄', n: 'le bonhomme de neige' },
  { e: '🐰', n: 'le lapin' }, { e: '🌸', n: 'la fleur' }, { e: '🐱', n: 'le chat' }, { e: '🦊', n: 'le renard' },
  { e: '🐶', n: 'le chien' }, { e: '❄️', n: 'le flocon' }, { e: '🐻', n: "l'ours" }, { e: '🐼', n: 'le panda' },
  { e: '🌈', n: "l'arc-en-ciel" }, { e: '🐸', n: 'la grenouille' }, { e: '🐢', n: 'la tortue' }, { e: '🦉', n: 'le hibou' },
  { e: '🐧', n: 'le pingouin' }, { e: '👑', n: 'la couronne' }, { e: '🦔', n: 'le hérisson' }, { e: '🐿️', n: "l'écureuil" },
  { e: '🐞', n: 'la coccinelle' }, { e: '🐬', n: 'le dauphin' }, { e: '🏰', n: 'le château' }, { e: '🦩', n: 'le flamant rose' },
  { e: '🐨', n: 'le koala' }, { e: '🦁', n: 'le lion' }, { e: '🐯', n: 'le tigre' }, { e: '🦒', n: 'la girafe' },
  { e: '🐘', n: "l'éléphant" }, { e: '🦓', n: 'le zèbre' }, { e: '🐳', n: 'la baleine' }, { e: '🐙', n: 'la pieuvre' },
  { e: '🧚', n: 'la fée' }, { e: '🐉', n: 'le dragon' }, { e: '🌻', n: 'le tournesol' }, { e: '🍄', n: 'le champignon' },
  { e: '🦚', n: 'le paon' }, { e: '💎', n: 'le diamant' }, { e: '🎠', n: 'le manège' }, { e: '🌟', n: "l'étoile magique" },
];

/* ---------- Sons (Web Audio, tout est synthétisé) ---------- */
const Sound = {
  ctx: null, master: null, noiseBuf: null,
  init() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        // iPhone (iOS 17+) : jouer les sons même avec l'interrupteur silencieux
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* */ }
        this.ctx = new AC();
        const c = this.ctx;
        c.onstatechange = () => {
          if (c.state !== 'running' && c.state !== 'closed' && !document.hidden) setTimeout(() => c.resume().catch(() => {}), 50);
        };
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        const len = this.ctx.sampleRate;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      this.setVolume(Store.s.volume);
      this.wake();
    } catch (e) { console.warn(e); }
  },
  /** Android peut suspendre/interrompre l'audio (voix, veille, arrière-plan) : on relance. */
  wake() {
    const c = this.ctx;
    if (!c || c.state === 'running') return;
    if (c.state === 'closed') { this.ctx = null; this.init(); return; }
    // NB : surtout ne pas recréer le contexte ici — sur iPhone un contexte créé hors geste reste muet
    return c.resume().catch(() => {});
  },
  setVolume(v) { if (this.master) this.master.gain.value = v; },
  _env(g, t0, vol, attack, dur) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  },
  _out(node, o) {
    if (!o.filter) { node.connect(this.master); return; }
    const f = this.ctx.createBiquadFilter();
    f.type = o.filter[0]; f.frequency.value = o.filter[1]; if (o.filter[2]) f.Q.value = o.filter[2];
    node.connect(f); f.connect(this.master);
  },
  /** Son simple. o: type, vol, when, attack, slide, slideDur, vibrato:[vitesse, profondeur], filter:[type,freq,Q], curve:[[t,f],..] */
  tone(freq, dur = 0.2, o = {}) {
    if (!this.ctx) return;
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    const c = this.ctx, t0 = c.currentTime + (o.when || 0);
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t0 + (o.slideDur || dur));
    if (o.curve) o.curve.forEach(([t, f]) => osc.frequency.linearRampToValueAtTime(f, t0 + t));
    if (o.vibrato) {
      const l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = o.vibrato[0]; lg.gain.value = o.vibrato[1];
      l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.1);
    }
    this._env(g, t0, o.vol ?? 0.25, o.attack || 0.01, dur);
    osc.connect(g); this._out(g, o);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  },
  noise(dur = 0.2, o = {}) {
    if (!this.ctx) return;
    const c = this.ctx, t0 = c.currentTime + (o.when || 0);
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = o.ftype || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1000, t0);
    if (o.sweep) f.frequency.exponentialRampToValueAtTime(o.sweep, t0 + dur);
    f.Q.value = o.q ?? 1;
    const g = c.createGain();
    this._env(g, t0, o.vol ?? 0.2, o.attack || 0.005, dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t0); src.stop(t0 + dur + 0.05);
  },
  /** Notes jouées par les instruments */
  note(freq, dur = 0.6, inst = 'piano', when = 0) {
    switch (inst) {
      case 'xylo':
        this.tone(freq * 2, 0.7, { vol: 0.4, when });
        this.tone(freq * 8, 0.06, { vol: 0.06, when });
        break;
      case 'flute':
        this.tone(freq * 2, dur, { vol: 0.3, attack: 0.06, vibrato: [5, freq * 0.02], when });
        break;
      case 'robot':
        this.tone(freq, dur * 0.7, { type: 'square', vol: 0.12, when, filter: ['lowpass', 2200] });
        break;
      case 'chat':
        this.tone(freq * 2, 0.45, { type: 'sawtooth', vol: 0.18, attack: 0.04, when, filter: ['bandpass', 1400, 1.5],
          curve: [[0.12, freq * 2.6], [0.45, freq * 1.7]] });
        break;
      case 'grave':
        this.tone(freq, dur, { type: 'sawtooth', vol: 0.22, attack: 0.02, when, filter: ['lowpass', 1400] });
        break;
      default: // piano
        this.tone(freq, dur * 1.3, { type: 'triangle', vol: 0.4, when });
        this.tone(freq * 2, dur * 0.6, { vol: 0.1, when });
    }
  },
  sfx: {
    pop() { Sound.tone(400, 0.12, { slide: 1400, vol: 0.3 }); Sound.noise(0.05, { freq: 3000, vol: 0.12 }); },
    good() { [523, 659, 784, 1047].forEach((f, i) => Sound.tone(f, 0.3, { type: 'triangle', vol: 0.25, when: i * 0.08 })); },
    wrong() { Sound.tone(300, 0.4, { type: 'triangle', slide: 150, vol: 0.25, vibrato: [10, 12] }); },
    star() { [1568, 2093, 2637].forEach((f, i) => Sound.tone(f, 0.35, { vol: 0.1, when: i * 0.07 })); },
    whoosh() { Sound.noise(0.45, { freq: 500, sweep: 4000, vol: 0.25, q: 1.2 }); },
    fanfare() {
      [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.4]].forEach(([f, w]) => Sound.tone(f, 0.25, { type: 'square', vol: 0.08, when: w, filter: ['lowpass', 3000] }));
      [523, 659, 784, 1047].forEach(f => Sound.tone(f, 0.9, { type: 'triangle', vol: 0.15, when: 0.55 }));
    },
    click() { Sound.tone(700, 0.05, { type: 'triangle', vol: 0.15 }); },
    flip() { Sound.tone(900, 0.06, { type: 'square', vol: 0.05, filter: ['lowpass', 2500] }); Sound.noise(0.05, { freq: 2500, vol: 0.08 }); },
    pouet() {
      Sound.tone(330, 0.15, { type: 'sawtooth', vol: 0.18, filter: ['lowpass', 1500] });
      Sound.tone(247, 0.3, { type: 'sawtooth', vol: 0.18, when: 0.16, filter: ['lowpass', 1500] });
    },
    squeak() { Sound.tone(1200, 0.15, { slide: 2600, vol: 0.15 }); },
    laser() { Sound.tone(1800, 0.3, { type: 'square', slide: 150, vol: 0.07 }); },
    boing() { Sound.tone(120, 0.55, { slide: 500, slideDur: 0.12, vibrato: [16, 40], vol: 0.3 }); },
    munch() { [0, 0.13, 0.26].forEach(w => Sound.noise(0.07, { freq: 800, vol: 0.35, when: w, q: 0.8 })); },
    drum() { Sound.tone(170, 0.4, { slide: 45, vol: 0.7 }); Sound.noise(0.08, { freq: 1200, vol: 0.15 }); },
    clap() { Sound.noise(0.1, { freq: 1500, q: 1.5, vol: 0.5 }); Sound.noise(0.06, { freq: 2500, q: 2, vol: 0.3, when: 0.01 }); },
    magic() { for (let i = 0; i < 9; i++) Sound.tone(700 * Math.pow(2, i / 6), 0.3, { vol: 0.08, when: i * 0.04 }); },
    melt() { Sound.tone(1000, 0.4, { slide: 250, vol: 0.2 }); },
    neigh() {
      Sound.tone(700, 0.9, { type: 'sawtooth', vol: 0.16, attack: 0.03, vibrato: [24, 60], filter: ['bandpass', 1500, 1],
        curve: [[0.15, 1150], [0.9, 480]] });
    },
    tick() { Sound.tone(1800, 0.03, { vol: 0.05 }); },
  },
};
const FUNNY = ['pop', 'pouet', 'squeak', 'laser', 'boing', 'magic'];

/* ---------- Voix (synthèse vocale du téléphone) ---------- */
const Voice = {
  v: null, vEn: null, unlocked: false, _keep: [],
  init() {
    if (!('speechSynthesis' in window)) return;
    this.choose();
    // Safari charge la liste des voix en retard
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => this.choose());
    else speechSynthesis.onvoiceschanged = () => this.choose();
  },
  choose() {
    const vs = speechSynthesis.getVoices();
    const fr = vs.filter(v => /^fr/i.test(v.lang));
    const frFR = fr.filter(v => /fr[-_]FR/i.test(v.lang));
    this.v = frFR.find(v => /google/i.test(v.name))
      || frFR.find(v => /amélie|amelie|audrey|aurélie|aurelie|marie|thomas/i.test(v.name) && v.localService)
      || frFR.find(v => v.localService) || frFR[0] || fr[0] || null;
    // voix anglaise : britannique de préférence, sinon américaine
    const en = vs.filter(v => /^en/i.test(v.lang));
    const pref = l => en.filter(v => new RegExp('en[-_]' + l, 'i').test(v.lang));
    const gb = pref('GB'), us = pref('US');
    this.vEn = gb.find(v => /google/i.test(v.name)) || gb.find(v => v.localService) || gb[0]
      || us.find(v => /google/i.test(v.name)) || us.find(v => v.localService) || us[0] || en[0] || null;
  },
  /** iPhone : la voix ne marche qu'après une phrase lancée PENDANT un geste (touchend / click). */
  unlock() {
    if (this.unlocked || !('speechSynthesis' in window)) return;
    this.unlocked = true;
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.lang = 'fr-FR'; u.volume = 0;
      this._keep = [u];
      speechSynthesis.speak(u);
    } catch (e) { /* */ }
  },
  /**
   * Parle ; la promesse se résout à la fin (ou après un délai de secours).
   * Le texte peut contenir des morceaux en anglais : « Où est {en:cat} ? »
   */
  say(text, o = {}) {
    return new Promise(res => {
      if (!text || !text.trim() || !Store.s.voice || !('speechSynthesis' in window)) return res();
      const ss = speechSynthesis;
      if (!this.v) this.choose();
      const parts = [];
      text.split(/\{en:([^}]*)\}/).forEach((t, i) => { if (/[a-z0-9\u00C0-\u017F]/i.test(t)) parts.push({ t, en: i % 2 === 1 }); });
      if (!parts.length) return res();
      let done = false;
      const fin = () => { if (!done) { done = true; res(); } };
      const us = parts.map((p, i) => {
        const u = new SpeechSynthesisUtterance(p.t);
        if (p.en) { u.lang = this.vEn ? this.vEn.lang : 'en-GB'; if (this.vEn) u.voice = this.vEn; u.rate = 0.85 * Store.s.rate; u.pitch = 1.05; }
        else { u.lang = 'fr-FR'; if (this.v) u.voice = this.v; u.rate = (o.rate || 1) * Store.s.rate; u.pitch = o.pitch || 1.1; }
        u.volume = 1;
        u.onerror = fin;
        if (i === parts.length - 1) u.onend = fin;
        return u;
      });
      // garder une référence : sinon Safari peut arrêter la phrase en route (ramasse-miettes)
      this._keep = us;
      setTimeout(fin, 1500 + text.length * 100 / Store.s.rate + parts.length * 400);
      const go = () => us.forEach(u => ss.speak(u));
      if (ss.paused) ss.resume();
      if (ss.speaking || ss.pending) { ss.cancel(); setTimeout(go, 80); }
      else go();
    });
  },
  stop() { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
};

const PRAISES = ['Bravo !', 'Super !', 'Génial !', 'Bien joué !', 'Excellent !', 'Trop fort !', 'Magnifique !', 'Oui !', 'Très bien !', 'Waouh !'];
function praise() {
  const n = Store.s.name;
  return n && Math.random() < 0.3 ? `Bravo ${n} !` : pick(PRAISES);
}

/* ---------- Effets visuels ---------- */
function burst(x, y, items = ['⭐', '✨', '💖'], n = 10, spread = 140) {
  const fx = $('#fx');
  for (let i = 0; i < n; i++) {
    const p = h('div', { class: 'particle' }, pick(items));
    p.style.left = x + 'px'; p.style.top = y + 'px';
    fx.append(p);
    const a = Math.random() * Math.PI * 2, d = spread * (0.5 + Math.random() * 0.7);
    p.animate([
      { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.1) rotate(${rand(-90, 90)}deg)`, opacity: 0 },
    ], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => p.remove();
  }
}
function burstOn(el, items, n) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, items, n);
}
function confetti(items = ['🎉', '⭐', '🦄', '❄️', '💖', '🌈', '✨', '🎈'], n = 40) {
  const fx = $('#fx'), W = innerWidth, H = innerHeight;
  for (let i = 0; i < n; i++) {
    const p = h('div', { class: 'particle' }, pick(items));
    p.style.left = rand(0, W) + 'px'; p.style.top = '-40px';
    p.style.fontSize = rand(22, 42) + 'px';
    fx.append(p);
    p.animate([
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${rand(-80, 80)}px, ${H + 80}px) rotate(${rand(-360, 360)}deg)`, opacity: 1 },
    ], { duration: rand(1800, 3200), delay: rand(0, 600), easing: 'ease-in' }).onfinish = () => p.remove();
  }
}
function toast(html, ms = 1800) {
  const t = h('div', { class: 'toast', html });
  $('#fx').append(t);
  setTimeout(() => t.classList.add('out'), ms);
  setTimeout(() => t.remove(), ms + 500);
}
/** Anime le déplacement d'éléments pendant une modification du DOM (technique FLIP). */
function flipMove(els, mutate, ms = 500) {
  const before = els.map(e => e.getBoundingClientRect());
  mutate();
  els.forEach((e, i) => {
    const r = e.getBoundingClientRect();
    const dx = before[i].left - r.left, dy = before[i].top - r.top;
    e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' });
  });
}

/* ---------- Glisser-déposer ---------- */
function makeDraggable(el, { onDrop, onStart } = {}) {
  let id = null, sx = 0, sy = 0;
  el.classList.add('draggable');
  el.addEventListener('pointerdown', e => {
    if (id !== null || el.dataset.locked) return;
    e.preventDefault();
    id = e.pointerId;
    try { el.setPointerCapture(id); } catch (err) { /* ignore */ }
    sx = e.clientX; sy = e.clientY;
    el.classList.add('dragging'); el.style.transition = 'none';
    onStart && onStart(el);
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    el.style.transform = `translate(${e.clientX - sx}px,${e.clientY - sy}px) scale(1.2)`;
  });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null;
    el.classList.remove('dragging');
    const ok = onDrop && onDrop(el, e.clientX, e.clientY);
    if (!ok) { el.style.transition = 'transform .3s'; el.style.transform = ''; }
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}
function hitTest(target, x, y, pad = 25) {
  const r = target.getBoundingClientRect();
  return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
}

/* ---------- Petits outils pour les jeux ---------- */

/** Un groupe d'objets en rangées de 5 (comme les constellations de maternelle). */
function itemsGroup(n, emoji, size = 12, cols = 5) {
  const g = h('div', { class: 'group', style: { gridTemplateColumns: `repeat(${Math.min(n, cols)}, auto)`, fontSize: `min(${size}vmin, ${size * 0.62}vh)` } });
  for (let i = 0; i < n; i++) g.append(h('span', { class: 'item' }, emoji));
  return g;
}

/** Touche les objets pour les compter : 1, 2, 3… (voix + petite note). */
const COUNT_PITCH = [0, 262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047];
function makeCounting(els, enabled = () => true) {
  let n = 0;
  const api = {
    get n() { return n; },
    add(el) {
      tap(el, () => {
        if (!enabled() || el.classList.contains('gone')) return;
        if (el.dataset.c) { el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 250 }); return; }
        n++;
        el.dataset.c = n; el.classList.add('counted');
        el.append(h('b', { class: 'badge' }, n));
        Sound.note(COUNT_PITCH[Math.min(n, 15)], 0.3, 'xylo');
        Voice.say(NUM[n] || String(n));
        el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 300 });
      });
    },
  };
  els.forEach(el => api.add(el));
  return api;
}

/** Propose des nombres proches de la bonne réponse. */
function numChoices(ans, min, max, k = 3) {
  const set = new Set([ans]);
  let tries = 0;
  while (set.size < k && tries++ < 200) {
    const v = ans + rand(1, 3) * (Math.random() < 0.5 ? -1 : 1);
    if (v >= min && v <= max) set.add(v);
  }
  for (let v = min; set.size < k; v++) set.add(v);
  return [...set].sort((a, b) => a - b);
}

/** Memory générique : pairs = [{key, a, b}] (a et b = contenus des 2 cartes). */
function memoryBoard(ctx, pairs, { cls = '', onFlip } = {}) {
  const cards = shuffle(pairs.flatMap(p => [{ key: p.key, face: p.a, p }, { key: p.key, face: p.b, p }]));
  const cols = cards.length <= 6 ? 3 : cards.length <= 8 ? 4 : 4;
  const grid = h('div', { class: 'memory ' + cls, style: { gridTemplateColumns: `repeat(${cols}, 1fr)` } });
  let open = [], lock = false, found = 0, misses = 0;
  cards.forEach(c => {
    const el = h('div', { class: 'mcard' },
      h('div', { class: 'mcard-in' }, h('div', { class: 'mface mback' }, '❄️'), h('div', { class: 'mface mfront' }, c.face)));
    c.el = el;
    tap(el, () => {
      if (lock || c.open || c.found || ctx.done) return;
      c.open = true; el.classList.add('open');
      Sound.sfx.flip();
      onFlip && onFlip(c);
      open.push(c);
      if (open.length < 2) return;
      lock = true;
      const [x, y] = open;
      if (x.key === y.key) {
        ctx.later(() => {
          x.found = y.found = true; x.el.classList.add('found'); y.el.classList.add('found');
          Sound.sfx.star(); burstOn(y.el, ['✨', '⭐'], 6);
          open = []; lock = false; found++;
          if (found === pairs.length) {
            ctx.mistakes = misses > pairs.length + 2 ? 2 : misses > pairs.length ? 1 : 0;
            ctx.win();
          } else Voice.say(pick(['Oui !', 'Une paire !', 'Bravo !', 'Trouvé !']));
        }, 450);
      } else {
        misses++;
        ctx.later(() => {
          x.open = y.open = false; x.el.classList.remove('open'); y.el.classList.remove('open');
          open = []; lock = false;
        }, 1100);
      }
    });
    grid.append(el);
  });
  return grid;
}

/* ---------- Catalogue des jeux ---------- */
const CATS = {
  maths: { name: 'Les nombres', icon: '🔢', color: '#ff9f43' },
  lettres: { name: 'Les lettres', icon: '🔤', color: '#4dabf7' },
  musique: { name: 'La musique', icon: '🎵', color: '#b57bff' },
  jeux: { name: 'Les jeux', icon: '🎈', color: '#2fbf71' },
  anglais: { name: "L'anglais", icon: '🇬🇧', color: '#ef5b7b' },
};
const GAMES = {};
const GAME_LIST = [];
/**
 * def: { id, cat, icon, title, levels:[noms], rounds, free, exercise(ctx) | play(ctx) }
 *  - jeux à exercices : exercise(ctx) est appelé pour chaque exercice
 *  - jeux libres (free:true) : play(ctx) une seule fois
 */
function registerGame(def) {
  def.rounds = def.rounds || 5;
  def.levels = def.levels || ['normal'];
  def.maxLevel = def.levels.length;
  GAMES[def.id] = def;
  GAME_LIST.push(def);
}

/* ---------- Une partie ---------- */
class Session {
  constructor(game, hooks) {
    this.game = game;
    this.hooks = hooks; // { exit(), again() }
    this.level = clamp(Store.level(game.id), 1, game.maxLevel);
    this.i = 0; this.results = []; this.token = 0; this.memo = {};
    this.cur = null; this.closed = false; this.newStickers = [];
    this.build();
  }
  build() {
    const g = this.game;
    this.area = h('div', { class: 'area' });
    this.progress = h('div', { class: 'progress' });
    if (!g.free) for (let i = 0; i < g.rounds; i++) this.progress.append(h('span', { class: 'pdot' }));
    const home = tap(h('button', { class: 'round-btn', 'aria-label': 'Retour' }, '🏠'), () => this.hooks.exit());
    const rep = tap(h('button', { class: 'round-btn', 'aria-label': 'Répéter' }, '🔊'), () => this.repeat());
    const skip = g.free ? null : tap(h('button', { class: 'round-btn skip', 'aria-label': 'Passer' }, '⏭️'), () => this.skip());
    const mid = g.free ? h('div', { class: 'game-title' }, g.icon + ' ' + g.title) : this.progress;
    this.el = h('div', { class: `screen game cat-${g.cat}` }, h('div', { class: 'topbar' }, home, mid, rep, skip), this.area);
  }
  start() {
    Store.d.plays[this.game.id] = (Store.d.plays[this.game.id] || 0) + 1; Store.save();
    if (this.game.free) { this.cur = this.makeCtx(); this.game.play(this.cur); }
    else this.next();
  }
  dispose() { this.closed = true; if (this.cur) this.cur._dispose(); Voice.stop(); }
  repeat() {
    const c = this.cur; if (!c) return;
    if (c.onRepeat) c.onRepeat(); else Voice.say(c.instruction);
  }
  skip() {
    const c = this.cur;
    if (!c || c.done) return;
    c.done = true;
    this.results.push('skip');
    this.progress.children[this.i]?.classList.add('skipped');
    this.i++;
    Sound.sfx.whoosh();
    const tok = this.token;
    Voice.say(pick(['On essaie un autre !', 'Allez, un autre !', "D'accord, on passe !"]))
      .then(() => { if (tok === this.token && !this.closed) this.next(); });
  }
  next() {
    if (this.closed) return;
    if (this.cur) this.cur._dispose();
    if (this.i >= this.game.rounds) { this.finish(); return; }
    this.area.innerHTML = '';
    this.area.className = 'area';
    [...this.progress.children].forEach((d, k) => d.classList.toggle('current', k === this.i));
    const ctx = this.cur = this.makeCtx();
    try { this.game.exercise(ctx); } catch (e) { console.error(e); }
  }
  makeCtx() {
    const s = this, token = ++s.token, timers = [], listeners = [];
    const ctx = {
      game: s.game, level: s.level, area: s.area, memo: s.memo, session: s,
      first: s.i === 0, mistakes: 0, done: false, hint: null, onRepeat: null, instruction: '', onDispose: null,
      alive: () => token === s.token && !s.closed,
      later(fn, ms) { const id = setTimeout(() => { if (ctx.alive()) fn(); }, ms); timers.push(id); return id; },
      every(fn, ms) { const id = setInterval(() => { if (ctx.alive()) fn(); }, ms); timers.push(id); return id; },
      listen(target, ev, fn, opt) { target.addEventListener(ev, fn, opt); listeners.push([target, ev, fn, opt]); },
      say: (t, o) => Voice.say(t, o),
      instruct(t) { ctx.instruction = t; return Voice.say(t); },
      /** Exercice réussi */
      win(text) {
        if (ctx.done || !ctx.alive()) return;
        ctx.done = true;
        s.results.push(ctx.mistakes === 0 ? 'perfect' : ctx.mistakes === 1 ? 'ok' : 'hard');
        const st = Store.addStar(); if (st) s.newStickers.push(st);
        const dot = s.progress.children[s.i];
        if (dot) { dot.classList.add('won'); dot.textContent = '⭐'; }
        s.i++;
        Sound.sfx.good();
        const r = s.area.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, ['⭐', '✨', '💖', '🌟'], 14, 180);
        // on attend la fin de la phrase (au moins 1,4 s) avant l'exercice suivant
        const spoken = Voice.say(text ? `${praise()} ${text}` : praise());
        Promise.all([spoken, sleep(1400)]).then(() => ctx.later(() => s.next(), 350));
      },
      /** Mauvaise réponse (jamais bloquant : indice après 2 erreurs) */
      wrong(el, text) {
        if (ctx.done) return Promise.resolve();
        ctx.mistakes++;
        Sound.sfx.wrong();
        if (el) restartAnim(el, 'shake');
        let t = text || pick(['Essaie encore !', 'Presque ! Essaie encore !', 'Hmm, essaie encore !']);
        if (ctx.mistakes >= 2 && ctx.hint) { ctx.hint(); t += " Je t'aide un peu, regarde !"; }
        return Voice.say(t);
      },
      /** Pour les jeux libres : gagner une étoile */
      reward(text) {
        const st = Store.addStar();
        Sound.sfx.star();
        toast(`⭐ +1 <small>(${Store.d.stars})</small>`);
        if (st) {
          setTimeout(() => { toast(`<span class="big">${st.e}</span> Nouvel ami !`, 2600); confetti(); Sound.sfx.fanfare(); }, 700);
          Voice.say(`Une étoile ! Et un nouvel ami dans ta prairie : ${st.n} !`);
        } else if (text) Voice.say(text);
      },
      /** Boutons de réponse */
      choices(parent, values, correct, o = {}) {
        const isOk = typeof correct === 'function' ? correct : v => v === correct;
        const btns = values.map(v => {
          const b = h('button', { class: 'choice ' + (o.cls || '') }, o.label ? o.label(v) : String(v));
          tap(b, () => {
            if (ctx.done || b.classList.contains('bad')) return;
            if (isOk(v)) {
              b.classList.add('good');
              o.onWin && o.onWin(v, b);
              ctx.win(o.winText ? o.winText(v) : o.speak ? o.speak(v) + ' !' : '');
            } else {
              b.classList.add('bad');
              ctx.wrong(b, o.wrongText ? o.wrongText(v) : o.speak ? `${o.speak(v)} ? Essaie encore !` : null);
            }
          });
          parent.append(b);
          return b;
        });
        if (!o.noHint) ctx.hint = () => btns.forEach((b, i) => { if (isOk(values[i])) b.classList.add('hint'); });
        return btns;
      },
      _dispose() {
        timers.forEach(id => { clearTimeout(id); clearInterval(id); });
        listeners.forEach(([t, e, f, o]) => t.removeEventListener(e, f, o));
        if (ctx.onDispose) try { ctx.onDispose(); } catch (e) { console.error(e); }
      },
    };
    return ctx;
  }
  finish() {
    const g = this.game, r = this.results;
    const perfect = r.filter(x => x === 'perfect').length;
    const bad = r.filter(x => x === 'skip' || x === 'hard').length;
    let lvl = null;
    if (Store.s.adaptive) {
      if (perfect >= Math.ceil(g.rounds * 0.8) && this.level < g.maxLevel) { Store.setLevel(g.id, this.level + 1); lvl = 'up'; }
      else if (bad >= Math.ceil(g.rounds * 0.6) && this.level > 1) { Store.setLevel(g.id, this.level - 1); lvl = 'down'; }
    }
    const won = r.filter(x => x !== 'skip').length;
    this.hooks.finished({ won, lvl, level: Store.level(g.id), stickers: this.newStickers });
  }
}

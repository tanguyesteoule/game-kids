'use strict';
/* =========================================================================
   Écrans : accueil, catégories, partie, fête de fin, prairie, espace parents
   ========================================================================= */

const App = { cleanup: null, where: 'intro', cat: null, startTime: Date.now(), greeted: false, wake: null };

function setScreen(el, where, cleanup) {
  if (App.cleanup) { try { App.cleanup(); } catch (e) { console.error(e); } }
  App.cleanup = cleanup || null;
  App.where = where;
  const app = $('#app');
  app.innerHTML = '';
  app.append(el);
}

function starPill() {
  return h('div', { class: 'star-pill' }, '⭐ ', h('b', {}, Store.d.stars));
}

/** Appui long (pour l'espace parents et la pause) */
function longPress(el, ms, fn) {
  let t = null;
  const start = e => { e.preventDefault(); el.classList.add('pressing'); el.style.setProperty('--lp', ms + 'ms'); t = setTimeout(() => { el.classList.remove('pressing'); fn(); }, ms); };
  const stop = () => { clearTimeout(t); el.classList.remove('pressing'); };
  el.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, stop));
  return el;
}

/* ---------- Écran d'accueil (premier toucher = active le son) ---------- */
function showIntro() {
  const go = h('button', { class: 'play-btn' }, '▶');
  const el = h('div', { class: 'screen intro' },
    h('div', { class: 'intro-sky' }, '❄️ ✨ 🌈 ✨ ❄️'),
    h('div', { class: 'mascot bounce' }, '🦄'),
    h('h1', {}, 'La Prairie Magique'),
    go,
    h('p', { class: 'muted' }, 'Touche pour jouer'));
  setScreen(el, 'intro');
  // « click » (et pas pointerdown) : c'est le seul geste qui débloque son et voix sur iPhone
  let started = false;
  el.addEventListener('click', () => {
    if (started) return;
    started = true;
    Sound.init();
    Voice.unlocked = true; // le « Bonjour » de l'accueil, dit tout de suite, sert de déblocage
    if (Store.s.fullscreen && !matchMedia('(display-mode: standalone)').matches && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    }
    App.startTime = Date.now();
    Sound.sfx.magic();
    showHome();
  });
}

/* ---------- Maison ---------- */
function showHome() {
  const name = Store.s.name;
  const gear = h('button', { class: 'round-btn gear', 'aria-label': 'Parents' }, '⚙️');
  longPress(gear, 1500, showParent);
  tap(gear, () => { if (!gear._told) { gear._told = 1; toast('Parents : appui long ⚙️'); } });
  const mascot = h('div', { class: 'mascot small' }, '🦄');
  tap(mascot, () => {
    restartAnim(mascot, 'bump');
    Sound.sfx[pick(['neigh', 'magic', 'boing'])]();
    Voice.say(pick(['Coucou !', 'Hi hi hi !', 'On joue ?', 'Tu es super !', 'Je suis une licorne magique !']));
  });
  const tiles = Object.entries(CATS).map(([id, c]) => {
    const t = h('button', { class: 'cat-tile', style: { '--cc': c.color } }, h('span', { class: 'ic' }, c.icon), h('span', { class: 'lbl' }, c.name));
    tap(t, () => { Sound.sfx.click(); Voice.say(c.name); showCategory(id); });
    return t;
  });
  const n = Store.stickerCount();
  const prairie = h('button', { class: 'prairie-btn' }, '🌈 Ma prairie ', h('small', {}, `${n} ami${n > 1 ? 's' : ''}`));
  tap(prairie, () => { Sound.sfx.click(); showPrairie(); });
  const el = h('div', { class: 'screen home' },
    h('div', { class: 'topbar' }, starPill(), h('div', { class: 'title' }, name ? `Les jeux de ${name}` : 'La Prairie Magique'), gear),
    h('div', { class: 'hello' }, mascot, h('div', { class: 'bubble-talk' }, 'À quoi on joue ?')),
    h('div', { class: 'cat-grid' }, tiles),
    prairie);
  setScreen(el, 'home');
  if (!App.greeted) { App.greeted = true; Voice.say(name ? `Bonjour ${name} ! À quoi on joue ?` : 'Bonjour ! À quoi on joue ?'); }
}

/* ---------- Une catégorie ---------- */
function showCategory(cat) {
  App.cat = cat;
  const c = CATS[cat];
  const back = tap(h('button', { class: 'round-btn' }, '🏠'), () => showHome());
  const games = GAME_LIST.filter(g => g.cat === cat);
  const tiles = games.map(g => {
    const lv = Store.level(g.id);
    const t = h('button', { class: 'game-tile' },
      h('span', { class: 'ic' }, g.icon), h('span', { class: 'lbl' }, g.title),
      g.free ? h('span', { class: 'lv' }, '🎨') : h('span', { class: 'lv' }, '★'.repeat(lv) + '☆'.repeat(g.maxLevel - lv)));
    tap(t, () => { Sound.sfx.click(); startGame(g.id); });
    return t;
  });
  const el = h('div', { class: `screen category cat-${cat}`, style: { '--cc': c.color } },
    h('div', { class: 'topbar' }, back, h('div', { class: 'title' }, `${c.icon} ${c.name}`), starPill()),
    h('div', { class: 'game-grid' }, tiles));
  setScreen(el, 'category');
}

/* ---------- Partie ---------- */
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !App.wake) App.wake = await navigator.wakeLock.request('screen');
    if (!on && App.wake) { App.wake.release(); App.wake = null; }
  } catch (e) { App.wake = null; }
}

function startGame(id) {
  const g = GAMES[id];
  const session = new Session(g, {
    exit: () => showCategory(g.cat),
    finished: res => showFinish(session, res),
  });
  setScreen(session.el, 'game', () => { session.dispose(); keepAwake(false); });
  keepAwake(true);
  session.start();
}

function timeIsUp() {
  const m = Store.s.timer;
  return m > 0 && Date.now() - App.startTime > m * 60000;
}

function showFinish(session, res) {
  const g = session.game;
  if (timeIsUp()) { showPause(); return; }
  Sound.sfx.fanfare();
  confetti();
  const stars = h('div', { class: 'fin-stars' }, range(1, g.rounds).map(i => h('span', { class: i <= res.won ? 'on' : '' }, i <= res.won ? '⭐' : '☆')));
  const again = tap(h('button', { class: 'btn big' }, '🔁 Encore'), () => startGame(g.id));
  const home = tap(h('button', { class: 'btn big' }, '🏠'), () => showCategory(g.cat));
  const extra = [];
  if (res.lvl === 'up') extra.push(h('div', { class: 'fin-level' }, '🚀 Niveau ' + res.level + ' !'));
  res.stickers.forEach(s => extra.push(h('div', { class: 'fin-sticker' }, h('span', { class: 'big' }, s.e), ' Nouvel ami !')));
  const ov = h('div', { class: 'overlay' }, h('div', { class: 'fin-card' },
    h('div', { class: 'mascot bounce' }, pick(['🦄', '🐴', '⛄', '🧚'])),
    h('h2', {}, praise().replace(' !', '') + ' !'), stars, extra, h('div', { class: 'row' }, again, home)));
  session.el.append(ov);
  let txt = res.won > 0 ? `Tu as gagné ${numWord(res.won, true)} étoile${res.won > 1 ? 's' : ''} !` : 'On réessaie ?';
  if (res.lvl === 'up') txt += ` Tu passes au niveau ${NUM[res.level]} !`;
  res.stickers.forEach(s => { txt += ` Un nouvel ami arrive dans ta prairie : ${s.n} !`; });
  Voice.say(txt);
}

function showPause() {
  const cont = h('button', { class: 'btn big' }, '🔓 Parents : appui long');
  longPress(cont, 1500, () => { App.startTime = Date.now(); showHome(); });
  const el = h('div', { class: 'screen pause' },
    h('div', { class: 'mascot sleepy' }, '🦄'), h('div', { class: 'zzz' }, '💤'),
    h('h2', {}, "C'est l'heure de faire une pause !"),
    h('p', {}, 'La licorne fait une petite sieste.'), cont);
  setScreen(el, 'pause');
  Voice.say("C'est l'heure de faire une pause ! La licorne va faire une petite sieste. À tout à l'heure !");
}

/* ---------- Ma prairie (collection d'amis) ---------- */
function showPrairie() {
  const n = Store.stickerCount();
  const back = tap(h('button', { class: 'round-btn' }, '🏠'), () => showHome());
  const field = h('div', { class: 'meadow' });
  // positions pseudo-aléatoires stables
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const s = STICKERS[i];
    const el = h('div', { class: 'friend', style: { left: (5 + rnd() * 78) + '%', top: (8 + rnd() * 78) + '%', animationDelay: (rnd() * 3) + 's' } }, s.e);
    tap(el, () => { restartAnim(el, 'bump'); Sound.sfx[pick(FUNNY)](); Voice.say(s.n); burstOn(el, ['✨', '💖'], 5); });
    field.append(el);
  }
  const left = STARS_PER_STICKER - (Store.d.stars % STARS_PER_STICKER);
  const info = n >= STICKERS.length ? 'Tu as tous les amis ! 🎉'
    : `Encore ${left} ⭐ pour un nouvel ami`;
  const el = h('div', { class: 'screen prairie' },
    h('div', { class: 'topbar' }, back, h('div', { class: 'title' }, '🌈 Ma prairie'), starPill()),
    field,
    h('div', { class: 'prairie-info' }, info, h('div', { class: 'next-friend' }, n < STICKERS.length ? '❓' : '')));
  setScreen(el, 'prairie');
  Voice.say(n ? `Voici ta prairie ! Tu as ${numWord(n)} ami${n > 1 ? 's' : ''}. Encore ${numWord(left, true)} étoile${left > 1 ? 's' : ''} pour le prochain !`
    : `Ta prairie est vide pour l'instant. Gagne ${NUM[left]} étoiles pour avoir ton premier ami !`);
}

/* ---------- Espace parents ---------- */
function showParent() {
  Voice.stop();
  const s = Store.s;
  const back = tap(h('button', { class: 'round-btn' }, '🏠'), () => showHome());
  const field = (label, input) => h('label', { class: 'field' }, h('span', {}, label), input);
  const name = h('input', { type: 'text', value: s.name, placeholder: 'Prénom', maxlength: 20 });
  name.addEventListener('input', () => { s.name = name.value.trim(); Store.save(); });
  const chk = (key) => { const c = h('input', { type: 'checkbox' }); c.checked = !!s[key]; c.addEventListener('change', () => { s[key] = c.checked; Store.save(); }); return c; };
  const rate = h('input', { type: 'range', min: 0.6, max: 1.3, step: 0.05, value: s.rate });
  rate.addEventListener('change', () => { s.rate = +rate.value; Store.save(); Voice.say('Voici ma nouvelle vitesse.'); });
  const vol = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: s.volume });
  vol.addEventListener('input', () => { s.volume = +vol.value; Sound.setVolume(s.volume); Store.save(); });
  vol.addEventListener('change', () => Sound.sfx.pop());
  const timer = h('select', {}, [[0, 'Jamais'], [10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min'], [45, '45 min']]
    .map(([v, l]) => h('option', { value: v, selected: +s.timer === v ? 'selected' : null }, l)));
  timer.addEventListener('change', () => { s.timer = +timer.value; App.startTime = Date.now(); Store.save(); });
  const test = tap(h('button', { class: 'btn small' }, '🔊 Tester la voix'), () => Voice.say(`Bonjour ${s.name || ''} ! Un, deux, trois. En anglais : {en:Hello! One, two, three.}`));
  const sndState = h('span', { class: 'muted' }, 'Son : ' + (Sound.ctx ? Sound.ctx.state : 'non démarré'));
  const testSnd = tap(h('button', { class: 'btn small' }, '🎵 Tester le son'), () => {
    Sound.init();
    [0, 2, 4, 7].forEach((i, k) => Sound.note([262, 330, 392, 523][k], 0.4, 'xylo', k * 0.18));
    setTimeout(() => { sndState.textContent = 'Son : ' + (Sound.ctx ? Sound.ctx.state : 'indisponible'); }, 500);
  });
  const vname = (Voice.v ? `${Voice.v.name} (${Voice.v.lang})` : 'voix par défaut (fr-FR)') + ' · anglais : ' + (Voice.vEn ? `${Voice.vEn.name} (${Voice.vEn.lang})` : 'aucune voix trouvée');

  const levelRows = GAME_LIST.filter(g => !g.free).map(g => {
    const sel = h('select', {}, g.levels.map((l, i) => h('option', { value: i + 1, selected: Store.level(g.id) === i + 1 ? 'selected' : null }, `${i + 1} – ${l}`)));
    sel.addEventListener('change', () => Store.setLevel(g.id, +sel.value));
    return h('div', { class: 'lvl-row' }, h('span', {}, `${CATS[g.cat].icon} ${g.icon} ${g.title}`), sel, h('small', {}, `${Store.d.plays[g.id] || 0} parties`));
  });
  const reset = tap(h('button', { class: 'btn small danger' }, '♻️ Tout remettre à zéro'), () => {
    if (confirm('Effacer les étoiles, les amis de la prairie et les niveaux ?')) {
      const keep = { ...Store.s };
      Store.d = Store.defaults(); Store.d.settings = keep; Store.save(); showParent();
    }
  });
  const el = h('div', { class: 'screen parent' },
    h('div', { class: 'topbar' }, back, h('div', { class: 'title' }, '⚙️ Espace parents'), h('span')),
    h('div', { class: 'parent-body' },
      h('section', {},
        h('h3', {}, 'Réglages'),
        field("Prénom de l'enfant", name),
        field('Voix', chk('voice')),
        field('Vitesse de la voix', rate),
        h('div', { class: 'field' }, h('span', { class: 'muted' }, vname), test),
        field('Volume des sons', vol),
        h('div', { class: 'field' }, sndState, testSnd),
        field('Difficulté automatique', chk('adaptive')),
        field('Plein écran au démarrage', chk('fullscreen')),
        field('Pause après', timer)),
      h('section', {},
        h('h3', {}, `Progrès : ⭐ ${Store.d.stars} étoiles · ${Store.stickerCount()} / ${STICKERS.length} amis`),
        h('p', { class: 'muted' }, 'Le niveau monte quand 4 exercices sur 5 sont réussis du premier coup, et redescend si elle passe ou bloque souvent. Vous pouvez aussi le fixer ici.'),
        levelRows),
      h('section', {},
        h('h3', {}, 'Conseils'),
        h('ul', {},
          h('li', {}, '⏭️ en haut à droite : passer un exercice trop dur (sans pénalité).'),
          h('li', {}, '🔊 : répéter la consigne.'),
          h('li', {}, 'Après 2 erreurs, la bonne réponse se met à briller.'),
          h('li', {}, "Pour une utilisation hors ligne et en plein écran : menu du navigateur → « Ajouter à l'écran d'accueil »."),
          h('li', {}, "Si la voix ne parle pas : Paramètres Android → Synthèse vocale → choisir le français (Google)."),
          h('li', {}, "Anglais : il faut aussi une voix anglaise sur le téléphone (Android : données vocales Google, anglais ; iPhone : Réglages → Accessibilité → Contenu énoncé → Voix → Anglais)."))),
      h('section', {}, reset)));
  setScreen(el, 'parent');
}

/* ---------- Bouton « retour » d'Android ---------- */
function setupBack() {
  history.replaceState({ root: 1 }, '');
  history.pushState({ app: 1 }, '');
  addEventListener('popstate', () => {
    const w = App.where;
    if (w === 'home' || w === 'intro') { history.back(); return; } // on laisse sortir
    history.pushState({ app: 1 }, '');
    if (w === 'game') showCategory(App.cat || 'maths');
    else showHome();
  });
}

/* ---------- Démarrage ---------- */
Store.load();
Voice.init();
setupBack();
showIntro();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) Voice.stop();
  else { Sound.wake(); if (App.where === 'game') { App.wake = null; keepAwake(true); } }
});
// chaque toucher relance l'audio s'il a été suspendu (indispensable sur Android)
const wakeAll = () => { if (App.where === 'intro') return; if (Sound.ctx) Sound.wake(); else Sound.init(); Voice.unlock(); };
document.addEventListener('pointerdown', () => { if (Sound.ctx) Sound.wake(); }, true);
// sur iPhone, seuls touchend / click comptent comme un geste pour l'audio et la voix
document.addEventListener('touchend', wakeAll, true);
document.addEventListener('click', wakeAll, true);
document.addEventListener('contextmenu', e => e.preventDefault());
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

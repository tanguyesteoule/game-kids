'use strict';
/* =========================================================================
   LES LETTRES : majuscules/minuscules, chasse aux lettres, première lettre,
   tracer, memory des lettres, syllabes
   ========================================================================= */

const LETTER_NAMES = {
  A: 'a', B: 'bé', C: 'cé', D: 'dé', E: 'euh', F: 'effe', G: 'gé', H: 'hache', I: 'i', J: 'ji', K: 'ka', L: 'elle', M: 'emme',
  N: 'enne', O: 'o', P: 'pé', Q: 'cu', R: 'erre', S: 'esse', T: 'té', U: 'u', V: 'vé', W: 'double vé', X: 'ixe', Y: 'i grec', Z: 'zède',
};
const lname = ch => LETTER_NAMES[baseLetter(ch)] || ch;
/* Niveau 1 : voyelles + lettres dont la minuscule ressemble à la majuscule */
const LETTER_SETS = ['AEIOUCSVXZ', 'AEIOUCSVXZMNPTRLKWYJ', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const CONFUSE = { B: 'DPQ', D: 'BPQ', P: 'QBD', Q: 'PDB', M: 'NW', N: 'MU', U: 'NV', I: 'LJ', L: 'IT', H: 'NB', F: 'TE', T: 'FL', A: 'OE', E: 'CA', G: 'QY', Y: 'VG', V: 'YU', W: 'VM' };

/* ---------- Grandes et petites lettres ---------- */
registerGame({
  id: 'minuscules', cat: 'lettres', icon: '🔠', title: 'Grandes et petites',
  levels: ['voyelles et lettres faciles', '20 lettres', 'toutes les lettres'],
  exercise(ctx) {
    const L = ctx.level, set = LETTER_SETS[L - 1];
    const X = pickFresh([...set], ctx.memo, 'l', 5);
    const reverse = L >= 2 && Math.random() < 0.35;
    let pool = [...set].filter(c => c !== X);
    if (L === 3 && CONFUSE[X] && Math.random() < 0.7) pool = [...CONFUSE[X]];
    const opts = shuffle([X, ...sample(pool, 2)]);
    const shown = reverse ? X.toLowerCase() : X;
    const card = h('div', { class: 'bigletter' }, shown);
    tap(card, () => Voice.say(`le ${reverse ? 'petit' : 'grand'} ${lname(X)}`));
    const row = h('div', { class: 'choices' });
    ctx.area.append(h('div', { class: 'stage' }, card), row);
    const n = lname(X);
    ctx.choices(row, opts, X, {
      cls: 'letter',
      label: c => reverse ? c : c.toLowerCase(),
      winText: () => `${reverse ? 'Le grand' : 'Le petit'} ${n} !`,
      wrongText: c => `Ça, c'est le ${reverse ? 'grand' : 'petit'} ${lname(c)}. Essaie encore !`,
    });
    ctx.instruct(reverse ? `Voici le petit ${n}. Où est le grand ${n} ?` : `Voici le grand ${n}. Où est le petit ${n} ?`);
  },
});

/* ---------- Chasse aux lettres dans un mot ---------- */
const WORDS = [
  ['CHEVAL', '🐴'], ['LICORNE', '🦄'], ['NEIGE', '❄️'], ['CHAT', '🐱'], ['LAPIN', '🐰'], ['POMME', '🍎'], ['SOLEIL', '☀️'],
  ['FLEUR', '🌸'], ['LUNE', '🌙'], ['POISSON', '🐟'], ['VACHE', '🐮'], ['COCHON', '🐷'], ['SOURIS', '🐭'], ['TORTUE', '🐢'],
  ['BANANE', '🍌'], ['FRAISE', '🍓'], ['BALLON', '🎈'], ['ROBE', '👗'], ['COURONNE', '👑'], ['ARBRE', '🌳'], ['MAISON', '🏠'],
  ['TRAIN', '🚂'], ['AVION', '✈️'], ['LIVRE', '📖'], ['CHIEN', '🐶'], ['OURS', '🐻'], ['LION', '🦁'], ['PINGOUIN', '🐧'],
  ['RENARD', '🦊'], ['HIBOU', '🦉'], ['CADEAU', '🎁'], ['BONBON', '🍬'], ['TOMATE', '🍅'], ['CAROTTE', '🥕'], ['CITRON', '🍋'],
  ['NUAGE', '☁️'], ['PAPILLON', '🦋'], ['ESCARGOT', '🐌'], ['GIRAFE', '🦒'], ['KOALA', '🐨'], ['BATEAU', '⛵'], ['PIZZA', '🍕'],
  ['SAPIN', '🎄'], ['PRINCESSE', '👸'], ['DRAGON', '🐉'], ['ABEILLE', '🐝'], ['LOUP', '🐺'], ['MOUTON', '🐑'], ['CANARD', '🦆'],
  ['POULE', '🐔'], ['SINGE', '🐵'], ['PANDA', '🐼'], ['TIGRE', '🐯'], ['BALEINE', '🐳'], ['DAUPHIN', '🐬'], ['CRABE', '🦀'],
  ['FROMAGE', '🧀'], ['GLACE', '🍨'], ['ORANGE', '🍊'], ['CERISE', '🍒'], ['RAISIN', '🍇'], ['MAMAN', '👩'], ['PAPA', '👨'],
];
registerGame({
  id: 'chasse', cat: 'lettres', icon: '🔍', title: 'Chasse aux lettres',
  levels: ['en majuscules', 'en minuscules (avec modèle)', 'en minuscules'],
  exercise(ctx) {
    const L = ctx.level;
    let words = WORDS;
    const name = (Store.s.name || '').trim();
    if (name.length >= 2 && Math.random() < 0.2) words = [[name.toUpperCase(), '⭐']];
    const [w, e] = pickFresh(words, ctx.memo, 'w', 8);
    const letters = [...w];
    const uniq = [...new Set(letters.map(baseLetter))].filter(c => /[A-Z]/.test(c));
    // on préfère une lettre présente plusieurs fois, ou une lettre du niveau
    const multi = uniq.filter(c => letters.filter(x => baseLetter(x) === c).length > 1);
    const target = multi.length && Math.random() < 0.5 ? pick(multi) : pick(uniq);
    const count = letters.filter(x => baseLetter(x) === target).length;
    const lower = L >= 2;
    const size = Math.min(15, 86 / letters.length);
    let found = 0;
    const tiles = letters.map(ch => {
      const t = h('button', { class: 'ltile', style: { width: size + 'vw', height: size * 1.25 + 'vw', fontSize: size * 0.75 + 'vw' } }, lower ? ch.toLowerCase() : ch);
      tap(t, () => {
        if (ctx.done || t.classList.contains('ok')) return;
        if (baseLetter(ch) === target) {
          t.classList.add('ok'); found++;
          Sound.sfx.pop(); burstOn(t, ['✨', '⭐'], 5);
          if (found === count) ctx.win(`${w.toLowerCase()} !`);
          else Voice.say(lname(target));
        } else ctx.wrong(t, `Ça, c'est ${lname(ch)}. Essaie encore !`);
      });
      return t;
    });
    ctx.hint = () => tiles.forEach((t, i) => { if (baseLetter(letters[i]) === target && !t.classList.contains('ok')) t.classList.add('hint'); });
    const model = L === 1 ? target : L === 2 ? `${target} ${target.toLowerCase()}` : target;
    const loupe = h('div', { class: 'loupe' }, h('span', {}, '🔍'), h('b', {}, model));
    tap(loupe, () => Voice.say(`la lettre ${lname(target)}`));
    const pic = h('div', { class: 'pic' }, e);
    tap(pic, () => Voice.say(w.toLowerCase()));
    ctx.area.append(loupe, pic, h('div', { class: 'word' }, tiles));
    const ws = w.toLowerCase();
    ctx.instruct(count > 1
      ? `Voici le mot ${ws}. Trouve toutes les lettres ${lname(target)} ! Il y en a ${NUM[count]}.`
      : `Voici le mot ${ws}. Trouve la lettre ${lname(target)} !`);
  },
});

/* ---------- Par quelle lettre ça commence ? ---------- */
const FIRST_WORDS = [
  ['lapin', '🐰'], ['lune', '🌙'], ['lion', '🦁'], ['loup', '🐺'], ['maison', '🏠'], ['mouton', '🐑'], ['moto', '🏍️'],
  ['nuage', '☁️'], ['nez', '👃'], ['papillon', '🦋'], ['pomme', '🍎'], ['poisson', '🐟'], ['panda', '🐼'], ['robe', '👗'],
  ['renard', '🦊'], ['raisin', '🍇'], ['soleil', '☀️'], ['singe', '🐵'], ['sapin', '🎄'], ['souris', '🐭'], ['tortue', '🐢'],
  ['tomate', '🍅'], ['train', '🚂'], ['tigre', '🐯'], ['vache', '🐮'], ['valise', '🧳'], ['fraise', '🍓'], ['fleur', '🌸'],
  ['fromage', '🧀'], ['banane', '🍌'], ['ballon', '🎈'], ['bateau', '⛵'], ['bonbon', '🍬'], ['dragon', '🐉'], ['dauphin', '🐬'],
  ['ours', '🐻'], ['orange', '🍊'], ['ananas', '🍍'], ['abeille', '🐝'], ['arbre', '🌳'], ['avion', '✈️'], ['koala', '🐨'],
  ['kiwi', '🥝'], ['jus', '🧃'], ['canard', '🦆'], ['cadeau', '🎁'], ['carotte', '🥕'], ['gant', '🧤'], ['glace', '🍨'],
];
const SOUND_ALIKE = { B: 'P', P: 'B', D: 'T', T: 'D', M: 'N', N: 'M', F: 'V', V: 'F', S: 'Z', Z: 'S', C: 'K', K: 'C', G: 'J', J: 'G' };
registerGame({
  id: 'debut', cat: 'lettres', icon: '🅰️', title: 'Ça commence par…',
  levels: ['en majuscules', 'en minuscules', "seulement à l'oreille"],
  exercise(ctx) {
    const L = ctx.level;
    const [w, e] = pickFresh(FIRST_WORDS, ctx.memo, 'w', 8);
    const F = w[0].toUpperCase();
    const avoid = new Set([F, 'C', 'K', SOUND_ALIKE[F]].filter(Boolean));
    if (F === 'C' || F === 'K') avoid.add('Q');
    const pool = [...new Set(FIRST_WORDS.map(x => x[0][0].toUpperCase()))].filter(c => !avoid.has(c));
    const opts = shuffle([F, ...sample(pool, 2)]);
    const disp = s => L === 1 ? s.toUpperCase() : s;
    const blank = h('span', { class: 'blank' }, '?');
    const wordEl = L === 3 ? null : h('div', { class: 'word-hint' }, blank, disp(w.slice(1)));
    const pic = h('div', { class: 'pic big' }, e);
    tap(pic, () => Voice.say(w));
    const row = h('div', { class: 'choices' });
    ctx.area.append(h('div', { class: 'stage col' }, pic, wordEl), row);
    ctx.choices(row, opts, F, {
      cls: 'letter',
      label: c => L === 1 ? c : c.toLowerCase(),
      onWin: c => { blank.textContent = L === 1 ? c : c.toLowerCase(); blank.classList.add('ok'); },
      winText: () => `${cap(w)} commence par ${lname(F)} !`,
      wrongText: c => `Ça, c'est ${lname(c)}. Écoute bien : ${w}.`,
    });
    ctx.instruct(`${cap(w)} ! Par quelle lettre commence le mot ${w} ?`);
  },
});

/* ---------- Tracer les lettres ---------- */
registerGame({
  id: 'tracer', cat: 'lettres', icon: '✏️', title: 'Tracer les lettres',
  levels: ['majuscules', 'minuscules faciles', 'toutes les minuscules'],
  rounds: 4,
  exercise(ctx) {
    const L = ctx.level;
    const pools = ['ABCDEFHILMNOPRSTUVZ', 'acehilmnorsuvxz', 'abcdefghijklmnopqrstuvwxyz'];
    const ch = pickFresh([...pools[L - 1]], ctx.memo, 'c', 6);
    const wrap = h('div', { class: 'trace-wrap' });
    const bg = h('canvas', { class: 'trace-bg' }), ink = h('canvas', { class: 'trace-ink' });
    const box = h('div', { class: 'trace-box' }, bg, ink);
    wrap.append(box);
    const erase = h('button', { class: 'btn' }, '🧽 Effacer');
    const model = h('div', { class: 'trace-model' }, ch);
    tap(model, () => Voice.say(`le ${L === 1 ? 'grand' : 'petit'} ${lname(ch)}`));
    ctx.area.append(h('div', { class: 'trace-head' }, model), wrap, h('div', { class: 'tools' }, erase));
    const FONT = 'Andika, "Comic Sans MS", sans-serif';
    const R = 120; // résolution de vérification
    let side, dpr, fsz, gx, gy, k;
    let mask, dil, thin, fat, mctx, dctx, tctx, fctx, ictx;
    let hue = rand(0, 360), strokes = 0, won = false;

    const setup = () => {
      side = Math.floor(Math.min(wrap.clientWidth, wrap.clientHeight));
      if (side < 50) { ctx.later(setup, 100); return; }
      dpr = window.devicePixelRatio || 1;
      box.style.width = box.style.height = side + 'px';
      [bg, ink].forEach(c => { c.width = c.height = side * dpr; c.style.width = c.style.height = side + 'px'; });
      // taille de la lettre : sa boîte occupe ~72 % du carré
      const meas = document.createElement('canvas').getContext('2d');
      meas.font = `700 100px ${FONT}`;
      const m = meas.measureText(ch);
      const gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      fsz = 100 * 0.72 * side / Math.max(gw, gh);
      const f = fsz / 100;
      gx = (side - gw * f) / 2 + m.actualBoundingBoxLeft * f;
      gy = (side - gh * f) / 2 + m.actualBoundingBoxAscent * f;
      // fond : lettre grise + pointillés
      const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.clearRect(0, 0, side, side);
      b.font = `700 ${fsz}px ${FONT}`;
      b.fillStyle = '#ece4ff'; b.fillText(ch, gx, gy);
      b.setLineDash([8, 8]); b.lineWidth = 3; b.strokeStyle = '#b49cf5'; b.strokeText(ch, gx, gy);
      // masques de vérification (basse résolution)
      k = R / side;
      const mk = () => { const c = document.createElement('canvas'); c.width = c.height = R; const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(k, 0, 0, k, 0, 0); return [c, x]; };
      [mask, mctx] = mk(); [dil, dctx] = mk(); [thin, tctx] = mk(); [fat, fctx] = mk();
      mctx.font = dctx.font = `700 ${fsz}px ${FONT}`;
      mctx.fillText(ch, gx, gy);
      dctx.fillText(ch, gx, gy); dctx.lineWidth = fsz * 0.14; dctx.lineJoin = 'round'; dctx.strokeText(ch, gx, gy);
      [tctx, fctx].forEach(x => { x.lineCap = x.lineJoin = 'round'; });
      tctx.lineWidth = fsz * 0.07; fctx.lineWidth = fsz * 0.2;
      ictx = ink.getContext('2d'); ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ictx.lineCap = ictx.lineJoin = 'round'; ictx.lineWidth = fsz * 0.075;
    };
    const clear = () => {
      if (!ictx) return;
      ictx.clearRect(0, 0, side, side);
      tctx.clearRect(0, 0, side, side); fctx.clearRect(0, 0, side, side);
      strokes = 0;
    };
    const check = () => {
      const a = mctx.getImageData(0, 0, R, R).data, d = dctx.getImageData(0, 0, R, R).data;
      const t = tctx.getImageData(0, 0, R, R).data, f = fctx.getImageData(0, 0, R, R).data;
      let mc = 0, cov = 0, ic = 0, out = 0;
      for (let i = 3; i < a.length; i += 4) {
        if (a[i] > 128) { mc++; if (f[i] > 60) cov++; }
        if (t[i] > 60) { ic++; if (d[i] < 60) out++; }
      }
      const coverage = mc ? cov / mc : 0, outside = ic ? out / ic : 1;
      return { coverage, outside };
    };
    const success = () => {
      won = true;
      const b = bg.getContext('2d');
      b.setLineDash([]); b.fillStyle = '#ffd43b'; b.fillText(ch, gx, gy);
      ink.animate([{ opacity: 1 }, { opacity: 0.25 }], { duration: 600, fill: 'forwards' });
      Sound.sfx.magic();
      ctx.win(`Le ${L === 1 ? 'grand' : 'petit'} ${lname(ch)} !`);
    };
    // dessin
    const pts = new Map();
    const pos = e => { const r = ink.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const seg = (x0, y0, x1, y1) => {
      hue = (hue + 2) % 360;
      ictx.strokeStyle = `hsl(${hue} 85% 58%)`;
      [ictx, tctx, fctx].forEach(c => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); });
    };
    ink.addEventListener('pointerdown', e => {
      if (won || !ictx) return;
      e.preventDefault();
      try { ink.setPointerCapture(e.pointerId); } catch (err) { /* */ }
      const p = pos(e); pts.set(e.pointerId, p); seg(p[0], p[1], p[0] + 0.1, p[1] + 0.1);
    });
    ink.addEventListener('pointermove', e => {
      const last = pts.get(e.pointerId); if (!last || won) return;
      const p = pos(e); seg(last[0], last[1], p[0], p[1]); pts.set(e.pointerId, p);
      if (Math.random() < 0.08) Sound.sfx.tick();
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (won) return;
      strokes++;
      const r = check();
      if (r.coverage >= 0.72 && r.outside <= 0.38) success();
      else if (r.outside > 0.5 && strokes >= 3) { Voice.say('Oups, ça déborde beaucoup ! On efface et on recommence ?'); restartAnim(erase, 'hint-once'); }
      else if (strokes === 6) Voice.say('Continue ! Repasse sur toute la lettre grise.');
    };
    ink.addEventListener('pointerup', up);
    ink.addEventListener('pointercancel', up);
    tap(erase, () => { Sound.sfx.whoosh(); clear(); });
    const go = () => requestAnimationFrame(() => { if (ctx.alive()) setup(); });
    if (document.fonts && document.fonts.load) Promise.race([document.fonts.load(`700 100px Andika`), sleep(1500)]).then(go, go);
    else go();
    ctx.instruct(`Trace ${L === 1 ? 'le grand' : 'le petit'} ${lname(ch)} avec ton doigt. Repasse sur la lettre grise !`);
  },
});

/* ---------- Memory des lettres ---------- */
registerGame({
  id: 'memo-lettres', cat: 'lettres', icon: '🃏', title: 'Memory des lettres',
  levels: ['3 paires', '4 paires', '5 paires'],
  rounds: 3,
  exercise(ctx) {
    const n = ctx.level + 2;
    const letters = sample([...LETTER_SETS[ctx.level - 1]], n);
    const pairs = letters.map(c => ({ key: c, a: h('span', { class: 'mletter' }, c), b: h('span', { class: 'mletter' }, c.toLowerCase()) }));
    ctx.area.append(memoryBoard(ctx, pairs, { onFlip: c => Voice.say(lname(c.key)) }));
    ctx.instruct(ctx.first ? 'Retrouve les paires : la grande lettre avec sa petite lettre !' : 'Retrouve les paires !');
  },
});

/* ---------- Les syllabes (taper dans les mains) ---------- */
const SYL_WORDS = [
  ['chat', '🐱', ['chat']], ['ours', '🐻', ['ours']], ['fleur', '🌸', ['fleur']], ['train', '🚂', ['train']], ['pomme', '🍎', ['pomme']],
  ['lune', '🌙', ['lune']], ['vache', '🐮', ['vache']], ['loup', '🐺', ['loup']], ['chien', '🐶', ['chien']], ['neige', '❄️', ['neige']],
  ['cheval', '🐴', ['che', 'val']], ['licorne', '🦄', ['li', 'corne']], ['lapin', '🐰', ['la', 'pin']], ['bateau', '⛵', ['ba', 'to']],
  ['soleil', '☀️', ['so', 'leil']], ['maison', '🏠', ['mè', 'zon']], ['poisson', '🐟', ['poi', 'sson']], ['cadeau', '🎁', ['ca', 'do']],
  ['bonbon', '🍬', ['bon', 'bon']], ['tortue', '🐢', ['tor', 'tue']], ['banane', '🍌', ['ba', 'nane']], ['girafe', '🦒', ['ji', 'rafe']],
  ['robot', '🤖', ['ro', 'bo']], ['panda', '🐼', ['pan', 'da']], ['tomate', '🍅', ['to', 'mate']], ['avion', '✈️', ['a', 'vion']],
  ['princesse', '👸', ['prin', 'cesse']], ['sapin', '🎄', ['sa', 'pin']],
  ['papillon', '🦋', ['pa', 'pi', 'yon']], ['crocodile', '🐊', ['cro', 'co', 'dile']], ['chocolat', '🍫', ['cho', 'co', 'la']],
  ['ananas', '🍍', ['a', 'na', 'nas']], ['éléphant', '🐘', ['é', 'lé', 'fan']], ['kangourou', '🦘', ['kan', 'gou', 'rou']],
  ['koala', '🐨', ['ko', 'a', 'la']], ['dinosaure', '🦕', ['di', 'no', 'saure']], ['parapluie', '☂️', ['pa', 'ra', 'pluie']],
  ['escargot', '🐌', ['es', 'car', 'go']], ['coccinelle', '🐞', ['co', 'ci', 'nelle']], ['tracteur', '🚜', ['trac', 'teur']],
  ['ordinateur', '💻', ['or', 'di', 'na', 'teur']], ['hélicoptère', '🚁', ['é', 'li', 'cop', 'tère']],
  ['télévision', '📺', ['té', 'lé', 'vi', 'zion']], ['hippopotame', '🦛', ['i', 'po', 'po', 'tame']],
];
registerGame({
  id: 'syllabes', cat: 'lettres', icon: '👏', title: 'Les syllabes',
  levels: ['1 ou 2 syllabes, avec aide', "jusqu'à 3 syllabes", "jusqu'à 4 syllabes"],
  exercise(ctx) {
    const L = ctx.level, maxS = L + 1;
    const [w, e, syl] = pickFresh(SYL_WORDS.filter(x => x[2].length <= maxS), ctx.memo, 'w', 8);
    const n = syl.length;
    const pic = h('div', { class: 'pic big' }, e);
    const bubbles = h('div', { class: 'syl-row' });
    let busy = false;
    const slow = async () => {
      if (busy) return; busy = true;
      bubbles.innerHTML = '';
      for (const s of syl) {
        if (!ctx.alive()) return;
        Sound.sfx.clap();
        const b = h('span', { class: 'syl' }, '👏');
        bubbles.append(b);
        await Voice.say(s, { rate: 0.85 });
        await sleep(250);
      }
      busy = false;
    };
    tap(pic, () => Voice.say(w));
    const slowBtn = h('button', { class: 'btn' }, '🐢 Lentement');
    tap(slowBtn, slow);
    let claps = 0;
    const pad = h('button', { class: 'btn clap-pad' }, '👏');
    const clapCount = h('span', { class: 'clap-count' });
    tap(pad, () => { claps++; Sound.sfx.clap(); clapCount.textContent = '•'.repeat(Math.min(claps, 8)); restartAnim(pad, 'bump'); clearTimeout(pad._t); pad._t = setTimeout(() => { claps = 0; clapCount.textContent = ''; }, 2500); });
    const tools = h('div', { class: 'tools' }, L < 3 ? slowBtn : null, pad, clapCount);
    const row = h('div', { class: 'choices' });
    ctx.area.append(h('div', { class: 'stage col' }, pic, bubbles), tools, row);
    const opts = range(1, Math.max(3, maxS));
    ctx.choices(row, opts, n, {
      cls: 'claps',
      label: v => h('span', {}, h('small', {}, '👏'.repeat(v)), h('b', {}, v)),
      winText: () => `${cap(syl.join(' - '))}. ${cap(NUM[n])} syllabe${n > 1 ? 's' : ''} !`,
      wrongText: () => `Écoute bien : ${w}.`,
    });
    const hint0 = ctx.hint;
    ctx.hint = () => { hint0(); slow(); };
    ctx.onRepeat = () => Voice.say(w);
    (async () => {
      if (L === 1) {
        await ctx.instruct(`${cap(w)} ! Écoute les syllabes.`);
        if (!ctx.alive()) return;
        await slow();
        if (ctx.alive()) Voice.say('Combien de fois on a tapé dans les mains ?');
      } else {
        ctx.instruct(ctx.first
          ? `${cap(w)} ! Tape dans tes mains pour chaque syllabe. Combien de syllabes dans ${w} ?`
          : `${cap(w)} ! Combien de syllabes ?`);
      }
    })();
  },
});

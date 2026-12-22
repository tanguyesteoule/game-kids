'use strict';
/* =========================================================================
   LES JEUX : bulles, ranger les couleurs, memory, repas des animaux,
   ombres, dessin magique
   ========================================================================= */

const BUBBLE_COLORS = [
  { c: '#ff6b6b', n: 'rouge' }, { c: '#ffa94d', n: 'orange' }, { c: '#ffd43b', n: 'jaune' }, { c: '#69db7c', n: 'vert' },
  { c: '#4dabf7', n: 'bleu' }, { c: '#b197fc', n: 'violet' }, { c: '#f783ac', n: 'rose' },
];
const BUBBLE_FRIENDS = [['🦄', 'licorne', 'magic'], ['🐴', 'cheval', 'neigh'], ['❄️', 'flocon', 'melt'], ['⭐', 'étoile', 'star'],
  ['🐟', 'poisson', 'pouet'], ['🦋', 'papillon', 'squeak'], ['👑', 'couronne', 'magic'], ['🐸', 'grenouille', 'boing']];

/* ---------- Les bulles ---------- */
registerGame({
  id: 'bulles', cat: 'jeux', icon: '🫧', title: 'Les bulles', free: true,
  play(ctx) {
    ctx.area.classList.add('bubbles-area');
    let popped = 0;
    const counter = h('div', { class: 'pop-count' }, '0');
    ctx.area.append(counter);
    const spawn = () => {
      if (ctx.area.querySelectorAll('.bubble').length >= 8) return;
      const col = pick(BUBBLE_COLORS);
      const friend = Math.random() < 0.3 ? pick(BUBBLE_FRIENDS) : null;
      const W = ctx.area.clientWidth, H = ctx.area.clientHeight;
      const size = rand(Math.round(Math.min(W, H) * 0.18), Math.round(Math.min(W, H) * 0.3));
      const b = h('div', { class: 'bubble', style: { width: size + 'px', height: size + 'px', left: rand(0, Math.max(0, W - size)) + 'px', '--bc': col.c } },
        friend ? h('span', { style: { fontSize: size * 0.5 + 'px' } }, friend[0]) : null);
      ctx.area.append(b);
      const dur = rand(5500, 9500), sway = rand(20, 60);
      const anim = b.animate([
        { transform: `translate(0, ${H + 10}px)` },
        { transform: `translate(${sway}px, ${H * 0.66}px)` },
        { transform: `translate(${-sway}px, ${H * 0.33}px)` },
        { transform: `translate(${sway / 2}px, ${-size - 20}px)` },
      ], { duration: dur, easing: 'linear' });
      anim.onfinish = () => b.remove();
      tap(b, () => {
        if (b.dataset.p) return; b.dataset.p = 1;
        anim.pause();
        const r = b.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, friend ? [friend[0], '✨', '💧'] : ['💧', '✨', '•'], 8, size);
        b.classList.add('popped');
        setTimeout(() => b.remove(), 250);
        if (friend) { Sound.sfx[friend[2]](); Voice.say(friend[1] + ' !'); }
        else { Sound.sfx[pick(FUNNY)](); Voice.say(col.n + ' !'); }
        popped++; counter.textContent = popped; restartAnim(counter, 'bump');
        if (popped % 20 === 0) ctx.reward('Bravo ! Tu as éclaté ' + popped + ' bulles !');
      });
    };
    ctx.every(spawn, 800);
    spawn();
    ctx.instruct('Éclate les bulles !');
  },
});

/* ---------- Ranger les couleurs ---------- */
const COLOR_SORT = [
  { k: 'rouge', c: '#ff6b6b', easy: ['❤️', '🔴'], items: ['🍎', '🍓', '🍒', '🍅', '🌹'] },
  { k: 'jaune', c: '#ffd43b', easy: ['💛', '🟡'], items: ['🍌', '🌻', '⭐', '🐥', '🍋'] },
  { k: 'vert', c: '#51cf66', easy: ['💚', '🟢'], items: ['🍀', '🐸', '🥦', '🍏', '🥒'] },
  { k: 'bleu', c: '#4dabf7', easy: ['💙', '🔵'], items: ['🐳', '🫐', '💎', '🦋', '🧊'] },
  { k: 'orange', c: '#ffa94d', easy: ['🧡', '🟠'], items: ['🍊', '🥕', '🦊', '🎃', '🏀'] },
  { k: 'violet', c: '#b197fc', easy: ['💜', '🟣'], items: ['🍇', '🍆', '🔮', '☂️', '🦄'] },
];
registerGame({
  id: 'couleurs', cat: 'jeux', icon: '🧺', title: 'Range les couleurs',
  levels: ['2 couleurs', '3 couleurs', '4 couleurs'],
  exercise(ctx) {
    const L = ctx.level, nc = L + 1;
    const cols = sample(COLOR_SORT, nc);
    const per = L === 3 ? 2 : 2;
    const things = shuffle(cols.flatMap(col => sample(L === 1 ? col.easy : [...col.easy, ...col.items], per).map(e => ({ e, col }))));
    let left = things.length;
    const bins = cols.map(col => {
      const inner = h('div', { class: 'bin-in' });
      const bin = h('div', { class: 'bin', style: { '--bc': col.c } }, inner);
      bin._col = col; bin._in = inner;
      return bin;
    });
    const pile = h('div', { class: 'pile' });
    things.forEach(t => {
      const el = h('div', { class: 'thing' }, t.e);
      pile.append(el);
      makeDraggable(el, {
        onStart: () => Voice.say(t.col.k),
        onDrop: (_, x, y) => {
          const bin = bins.find(b => hitTest(b, x, y, 10));
          if (!bin) return false;
          if (bin._col === t.col) {
            el.dataset.locked = 1; el.style.transform = ''; el.style.transition = '';
            el.classList.add('placed');
            bin._in.append(el);
            Sound.sfx.pop(); burstOn(bin, ['✨'], 4);
            restartAnim(bin, 'bump');
            left--;
            if (left === 0) ctx.win('Tout est bien rangé !');
            else Voice.say(t.col.k + ' !');
            return true;
          }
          ctx.wrong(el, `Ça, c'est ${t.col.k}, pas ${bin._col.k} !`);
          return false;
        },
      });
    });
    ctx.hint = () => { /* les bacs restent visibles */ };
    ctx.area.append(h('div', { class: 'stage' }, pile), h('div', { class: 'bins' }, bins));
    ctx.instruct(ctx.first ? 'Range chaque chose dans la boîte de la même couleur ! Fais-les glisser avec ton doigt.' : 'Range les couleurs !');
  },
});

/* ---------- Memory des amis ---------- */
const MEMO_EMOJI = ['🦄', '🐴', '⛄', '👑', '🌈', '🦋', '🌸', '🐰', '🍓', '🎈', '🐱', '🐶', '🦊', '🐸', '🐧', '🍦'];
registerGame({
  id: 'memory', cat: 'jeux', icon: '🃏', title: 'Memory',
  levels: ['3 paires', '4 paires', '6 paires'],
  rounds: 3,
  exercise(ctx) {
    const n = [3, 4, 6][ctx.level - 1];
    const pairs = sample(MEMO_EMOJI, n).map(e => ({ key: e, a: e, b: e }));
    ctx.area.append(memoryBoard(ctx, pairs));
    ctx.instruct(ctx.first ? 'Retourne les cartes et trouve les paires pareilles !' : 'Trouve les paires !');
  },
});

/* ---------- Le repas des animaux (compter en glissant) ---------- */
const ANIMAL_FOOD = [
  { e: '🐴', n: 'le cheval', food: '🥕', s: 'carotte', p: 'carottes', f: 1 },
  { e: '🦄', n: 'la licorne', food: '🍓', s: 'fraise', p: 'fraises', f: 1 },
  { e: '🐰', n: 'le lapin', food: '🥕', s: 'carotte', p: 'carottes', f: 1 },
  { e: '🐵', n: 'le singe', food: '🍌', s: 'banane', p: 'bananes', f: 1 },
  { e: '🐶', n: 'le chien', food: '🦴', s: 'os', p: 'os' },
  { e: '🐱', n: 'le chat', food: '🐟', s: 'poisson', p: 'poissons' },
  { e: '🐻', n: "l'ours", food: '🍯', s: 'pot de miel', p: 'pots de miel' },
  { e: '🐭', n: 'la souris', food: '🧀', s: 'fromage', p: 'fromages' },
  { e: '🐷', n: 'le cochon', food: '🍎', s: 'pomme', p: 'pommes', f: 1 },
  { e: '🐼', n: 'le panda', food: '🎋', s: 'bambou', p: 'bambous' },
  { e: '🐿️', n: "l'écureuil", food: '🌰', s: 'noisette', p: 'noisettes', f: 1 },
  { e: '🐧', n: 'le pingouin', food: '🐟', s: 'poisson', p: 'poissons' },
];
registerGame({
  id: 'repas', cat: 'jeux', icon: '🥕', title: 'Le repas des animaux',
  levels: ["jusqu'à 3", "jusqu'à 5", "jusqu'à 8"],
  exercise(ctx) {
    const L = ctx.level;
    const target = pickFresh(range(1, [3, 5, 8][L - 1]), ctx.memo, 'n', 2);
    const an = pickFresh(ANIMAL_FOOD, ctx.memo, 'a', 4);
    const autoWin = L === 1;
    let fed = 0;
    const animal = h('div', { class: 'animal' }, an.e);
    const slots = h('div', { class: 'slots' }, range(1, target).map(() => h('span', { class: 'slot' })));
    const goal = h('div', { class: 'goal' }, h('b', {}, target), ' ', an.food);
    const pile = h('div', { class: 'pile food' });
    const addFood = () => {
      const el = h('div', { class: 'thing' }, an.food);
      pile.append(el);
      makeDraggable(el, {
        onDrop: (_, x, y) => {
          if (ctx.done || !hitTest(animal, x, y, 30)) return false;
          el.remove();
          fed++;
          Sound.sfx.munch(); restartAnim(animal, 'chew');
          const s = slots.children[fed - 1];
          if (s) { s.textContent = an.food; s.classList.add('full'); }
          if (fed > target) {
            ctx.wrong(animal, "Oh là là, c'est trop ! Je n'ai plus faim.");
            ctx.later(() => { fed--; addFood(); }, 700);
            return true;
          }
          if (fed === target && autoWin) ctx.later(() => ctx.win(`Miam ! ${cap(qty(target, an))} !`), 500);
          else Voice.say(NUM[fed]);
          return true;
        },
      });
    };
    for (let i = 0; i < target + (L === 1 ? 1 : 3); i++) addFood();
    const done = h('button', { class: 'btn ok-btn' }, "✅ C'est bon !");
    tap(done, () => {
      if (ctx.done) return;
      if (fed === target) ctx.win(`Miam ! ${cap(qty(target, an))} ! Merci !`);
      else if (fed < target) ctx.wrong(done, "J'ai encore faim ! Encore un peu !");
    });
    ctx.hint = () => restartAnim(goal, 'hint-once');
    ctx.area.append(h('div', { class: 'stage col' }, goal, animal, slots), pile);
    if (!autoWin) ctx.area.append(done);
    let t = `${cap(an.n)} a faim ! Donne-lui ${qty(target, an)}.`;
    if (ctx.first) t += autoWin ? ' Fais-les glisser jusqu\'à sa bouche.' : ' Fais-les glisser, puis appuie sur c\'est bon.';
    ctx.instruct(t);
  },
});

/* ---------- Les ombres ---------- */
const SHADOWS = [
  { e: '🦄', n: 'la licorne', a: 1 }, { e: '🐴', n: 'le cheval', a: 1 }, { e: '⛄', n: 'le bonhomme de neige' }, { e: '🐘', n: "l'éléphant", a: 1 },
  { e: '🦒', n: 'la girafe', a: 1 }, { e: '🐢', n: 'la tortue', a: 1 }, { e: '🦋', n: 'le papillon', a: 1 }, { e: '🐌', n: "l'escargot", a: 1 },
  { e: '🐇', n: 'le lapin', a: 1 }, { e: '🦀', n: 'le crabe', a: 1 }, { e: '🐙', n: 'la pieuvre', a: 1 }, { e: '🦕', n: 'le dinosaure', a: 1 },
  { e: '✈️', n: "l'avion" }, { e: '🚲', n: 'le vélo' }, { e: '🎸', n: 'la guitare' }, { e: '☂️', n: 'le parapluie' },
  { e: '🏰', n: 'le château' }, { e: '🌵', n: 'le cactus' }, { e: '🍄', n: 'le champignon' }, { e: '🐓', n: 'le coq', a: 1 },
  { e: '🦩', n: 'le flamant rose', a: 1 }, { e: '🐿️', n: "l'écureuil", a: 1 }, { e: '🦔', n: 'le hérisson', a: 1 }, { e: '🐳', n: 'la baleine', a: 1 },
  { e: '👑', n: 'la couronne' }, { e: '🔑', n: 'la clé' }, { e: '🍐', n: 'la poire' }, { e: '⛵', n: 'le bateau' },
  { e: '🐈', n: 'le chat', a: 1 }, { e: '🐕', n: 'le chien', a: 1 }, { e: '🦌', n: 'le cerf', a: 1 }, { e: '🐊', n: 'le crocodile', a: 1 },
];
registerGame({
  id: 'ombres', cat: 'jeux', icon: '🌑', title: 'Les ombres',
  levels: ['3 ombres', '4 ombres', '4 ombres d\'animaux'],
  exercise(ctx) {
    const L = ctx.level;
    const pool = L === 3 ? SHADOWS.filter(s => s.a) : SHADOWS;
    const t = pickFresh(pool, ctx.memo, 's', 6);
    const opts = shuffle([t, ...sample(pool.filter(s => s !== t), L === 1 ? 2 : 3)]);
    const model = h('div', { class: 'shadow-model' }, t.e);
    tap(model, () => Voice.say(t.n));
    const row = h('div', { class: 'choices shadows' });
    ctx.area.append(h('div', { class: 'stage' }, model), row);
    ctx.choices(row, opts, t, {
      cls: 'shadow',
      label: s => h('span', { class: 'sil' }, s.e),
      winText: () => `C'est bien l'ombre ${t.n.startsWith('le ') ? 'du ' + t.n.slice(3) : 'de ' + t.n} !`,
      wrongText: () => 'Regarde bien la forme !',
    });
    ctx.instruct(`Voici ${t.n} ! Où est son ombre ?`);
  },
});

/* ---------- Dessin magique ---------- */
registerGame({
  id: 'dessin', cat: 'jeux', icon: '🖍️', title: 'Dessin magique', free: true,
  play(ctx) {
    ctx.area.classList.add('draw-area');
    const cv = h('canvas', { class: 'draw' });
    const PAL = ['#ff5c5c', '#ff9f43', '#ffd43b', '#51cf66', '#4dabf7', '#b197fc', '#f783ac', '#5c3d2e', '#222'];
    const STAMPS = ['⭐', '🦄', '❄️', '🌸', '❤️', '🐴', '🦋', '👑'];
    let tool = { kind: 'rainbow' }, hue = 0, lastReward = 0;
    const palette = h('div', { class: 'palette' });
    const sel = b => { $$('.pal', palette).forEach(x => x.classList.remove('on')); b.classList.add('on'); };
    const add = (content, t, style) => {
      const b = h('button', { class: 'pal', style }, content);
      tap(b, () => { tool = t; sel(b); Sound.sfx.click(); });
      palette.append(b); return b;
    };
    sel(add('🌈', { kind: 'rainbow' }));
    PAL.forEach(c => add('', { kind: 'color', c }, { background: c }));
    STAMPS.forEach(s => add(s, { kind: 'stamp', s }));
    const clearB = h('button', { class: 'pal' }, '🗑️');
    const doneB = h('button', { class: 'pal done' }, '⭐');
    palette.append(clearB, doneB);
    const holder = h('div', { class: 'draw-holder' }, cv);
    ctx.area.append(holder, palette);
    let c2, W, H;
    const setup = () => {
      const dpr = window.devicePixelRatio || 1;
      W = holder.clientWidth; H = holder.clientHeight;
      if (W < 20) { ctx.later(setup, 100); return; }
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      c2 = cv.getContext('2d'); c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      c2.fillStyle = '#fff'; c2.fillRect(0, 0, W, H);
      c2.lineCap = c2.lineJoin = 'round';
    };
    requestAnimationFrame(setup);
    const pts = new Map();
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const line = (a, b) => {
      hue = (hue + 3) % 360;
      c2.strokeStyle = tool.kind === 'rainbow' ? `hsl(${hue} 90% 60%)` : tool.c;
      c2.lineWidth = Math.max(10, Math.min(W, H) * 0.035);
      c2.beginPath(); c2.moveTo(a[0], a[1]); c2.lineTo(b[0], b[1]); c2.stroke();
    };
    cv.addEventListener('pointerdown', e => {
      if (!c2) return;
      e.preventDefault();
      const p = pos(e);
      if (tool.kind === 'stamp') {
        const sz = Math.min(W, H) * 0.16;
        c2.save(); c2.translate(p[0], p[1]); c2.rotate((Math.random() - 0.5) * 0.6);
        c2.font = `${sz}px sans-serif`; c2.textAlign = 'center'; c2.textBaseline = 'middle';
        c2.fillText(tool.s, 0, 0); c2.restore();
        Sound.sfx[pick(['pop', 'magic', 'squeak', 'boing'])]();
        return;
      }
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* */ }
      pts.set(e.pointerId, p); line(p, [p[0] + 0.1, p[1] + 0.1]);
    });
    cv.addEventListener('pointermove', e => { const l = pts.get(e.pointerId); if (!l) return; const p = pos(e); line(l, p); pts.set(e.pointerId, p); });
    const end = e => pts.delete(e.pointerId);
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    let confirmClear = 0;
    tap(clearB, () => {
      const now = Date.now();
      if (now - confirmClear > 2500) { confirmClear = now; restartAnim(clearB, 'shake'); Voice.say('Touche encore la poubelle pour tout effacer.'); return; }
      confirmClear = 0; Sound.sfx.whoosh(); c2.fillStyle = '#fff'; c2.fillRect(0, 0, W, H);
    });
    tap(doneB, () => {
      confetti(['⭐', '🎨', '💖', '🌈']);
      Sound.sfx.fanfare();
      if (Date.now() - lastReward > 45000) { lastReward = Date.now(); ctx.reward('Quel joli dessin !'); }
      else Voice.say('Quel joli dessin !');
    });
    ctx.instruct('Dessine avec ton doigt ! Tu peux aussi choisir des tampons.');
  },
});

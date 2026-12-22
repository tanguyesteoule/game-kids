'use strict';
/* =========================================================================
   LES NOMBRES : compter, additionner, soustraire, suites, comparer
   ========================================================================= */

const COUNT_ITEMS = [
  { e: '🦄', s: 'licorne', p: 'licornes', f: 1 },
  { e: '🐴', s: 'cheval', p: 'chevaux' },
  { e: '❄️', s: 'flocon', p: 'flocons' },
  { e: '⭐', s: 'étoile', p: 'étoiles', f: 1 },
  { e: '🍎', s: 'pomme', p: 'pommes', f: 1 },
  { e: '🍓', s: 'fraise', p: 'fraises', f: 1 },
  { e: '🌸', s: 'fleur', p: 'fleurs', f: 1 },
  { e: '🦋', s: 'papillon', p: 'papillons' },
  { e: '🐞', s: 'coccinelle', p: 'coccinelles', f: 1 },
  { e: '🧁', s: 'gâteau', p: 'gâteaux' },
  { e: '🐟', s: 'poisson', p: 'poissons' },
  { e: '🥕', s: 'carotte', p: 'carottes', f: 1 },
  { e: '⛄', s: 'bonhomme de neige', p: 'bonshommes de neige' },
  { e: '🐰', s: 'lapin', p: 'lapins' },
  { e: '👑', s: 'couronne', p: 'couronnes', f: 1 },
  { e: '🐸', s: 'grenouille', p: 'grenouilles', f: 1 },
];

/* ---------- Combien ? ---------- */
registerGame({
  id: 'compter', cat: 'maths', icon: '🖐️', title: 'Combien ?',
  levels: ["jusqu'à 5", "jusqu'à 7", "jusqu'à 10"],
  exercise(ctx) {
    const max = [5, 7, 10][ctx.level - 1];
    const n = pickFresh(range(1, max), ctx.memo, 'n', 2);
    const it = pickFresh(COUNT_ITEMS, ctx.memo, 'it', 5);
    const grp = itemsGroup(n, it.e, n > 5 ? 12 : 16);
    makeCounting([...grp.children]);
    const row = h('div', { class: 'choices' });
    ctx.area.append(h('div', { class: 'stage' }, grp), row);
    ctx.choices(row, numChoices(n, 1, max), n, { speak: v => NUM[v], cls: 'num' });
    ctx.instruct(ctx.first ? `Combien de ${it.p} ? Touche-les pour les compter !` : `Combien de ${it.p} ?`);
  },
});

/* ---------- Additions ---------- */
registerGame({
  id: 'addition', cat: 'maths', icon: '➕', title: 'Additions',
  levels: ["jusqu'à 5", "jusqu'à 7", "jusqu'à 10"],
  exercise(ctx) {
    const max = [5, 7, 10][ctx.level - 1];
    let a, b, key;
    do { a = rand(1, max - 1); b = rand(1, max - a); key = a + '+' + b; } while (key === ctx.memo.lastAdd);
    ctx.memo.lastAdd = key;
    const it = pickFresh(COUNT_ITEMS, ctx.memo, 'it', 5);
    const size = max > 7 ? 10.5 : 12.5;
    const gA = itemsGroup(a, it.e, size), gB = itemsGroup(b, it.e, size);
    const boxA = h('div', { class: 'box' }, gA, h('div', { class: 'num-label' }, a));
    const boxB = h('div', { class: 'box' }, gB, h('div', { class: 'num-label' }, b));
    const plus = h('button', { class: 'op-btn' }, '+');
    const eq = h('div', { class: 'eq' }, `${a} + ${b} = ?`);
    const all = [...gA.children, ...gB.children];
    makeCounting(all);
    let merged = false;
    tap(plus, () => {
      if (merged) return;
      merged = true;
      Sound.sfx.whoosh();
      flipMove(all, () => {
        all.forEach(c => gA.append(c));
        gA.style.gridTemplateColumns = `repeat(${Math.min(a + b, 5)}, auto)`;
        boxA.querySelector('.num-label').textContent = `${a} + ${b}`;
        boxB.remove(); plus.remove();
      });
      Voice.say('Tout ensemble ! Compte-les.');
    });
    const row = h('div', { class: 'choices' });
    ctx.area.append(h('div', { class: 'stage col' }, boxA, plus, boxB), eq, row);
    ctx.choices(row, numChoices(a + b, 1, max), a + b, {
      speak: v => NUM[v], cls: 'num',
      winText: v => `${NUM[a]} plus ${NUM[b]}, ça fait ${NUM[v]} !`,
    });
    const hint0 = ctx.hint;
    ctx.hint = () => { if (!merged) plus.classList.add('hint'); hint0(); };
    let t = `${cap(qty(a, it))}, et encore ${qty(b, it)}. Ça fait combien en tout ?`;
    if (ctx.first) t += ' Tu peux toucher le plus pour les mettre ensemble.';
    ctx.instruct(t);
  },
});

/* ---------- Soustractions (on fait partir des objets) ---------- */
const SUB_THEMES = [
  { e: '🎈', s: 'ballon', p: 'ballons', act: "Fais s'envoler", anim: 'fly', snd: 'whoosh' },
  { e: '❄️', s: 'flocon', p: 'flocons', act: 'Fais fondre', anim: 'melt', snd: 'melt' },
  { e: '🐴', s: 'cheval', p: 'chevaux', act: 'Fais galoper', anim: 'run', snd: 'neigh' },
  { e: '🦋', s: 'papillon', p: 'papillons', act: "Fais s'envoler", anim: 'fly', snd: 'squeak' },
  { e: '🍪', s: 'biscuit', p: 'biscuits', act: 'Mange', anim: 'eat', snd: 'munch' },
  { e: '🦄', s: 'licorne', p: 'licornes', f: 1, act: 'Fais voler', anim: 'fly', snd: 'magic' },
];
registerGame({
  id: 'soustraction', cat: 'maths', icon: '➖', title: 'Soustractions',
  levels: ["jusqu'à 5", "jusqu'à 7", "jusqu'à 10"],
  exercise(ctx) {
    const [nmin, nmax, kmax] = [[2, 5, 2], [3, 7, 3], [4, 10, 5]][ctx.level - 1];
    let n, k;
    do { n = rand(nmin, nmax); k = rand(1, Math.min(kmax, n - 1)); } while (n + '-' + k === ctx.memo.lastSub);
    ctx.memo.lastSub = n + '-' + k;
    const it = pickFresh(SUB_THEMES, ctx.memo, 'th', 3);
    const grp = itemsGroup(n, it.e, n > 5 ? 12 : 16);
    const els = [...grp.children];
    const slots = h('div', { class: 'slots' }, range(1, k).map(() => h('span', { class: 'slot' })));
    const eq = h('div', { class: 'eq' }, `${n}`);
    const row = h('div', { class: 'choices' });
    let removed = 0, phase = 'remove';
    makeCounting(els, () => phase === 'count');
    els.forEach(el => tap(el, () => {
      if (phase !== 'remove' || el.classList.contains('gone')) return;
      removed++;
      el.classList.add('gone', 'anim-' + it.anim);
      el.addEventListener('animationend', () => el.classList.add('ghost'), { once: true });
      Sound.sfx[it.snd]();
      const slot = slots.children[removed - 1];
      slot.textContent = it.e; slot.classList.add('full');
      eq.textContent = `${n} − ${removed}`;
      if (removed === k) {
        phase = 'wait';
        ctx.later(() => {
          phase = 'count';
          eq.textContent = `${n} − ${k} = ?`;
          ctx.choices(row, numChoices(n - k, 1, n), n - k, {
            speak: v => NUM[v], cls: 'num',
            winText: v => `${NUM[n]} moins ${NUM[k]}, il en reste ${NUM[v]} !`,
          });
          ctx.instruct(`Combien de ${it.p} reste-t-il ?`);
        }, 1100);
      } else Voice.say(NUM[removed]);
    }));
    ctx.area.append(slots, h('div', { class: 'stage' }, grp), eq, row);
    ctx.instruct(`Il y a ${qty(n, it)}. ${it.act} ${qty(k, it)} !`);
  },
});

/* ---------- Le train des nombres (suite) ---------- */
registerGame({
  id: 'suite', cat: 'maths', icon: '🚂', title: 'Le train des nombres',
  levels: ['1 à 4', "jusqu'à 8", "jusqu'à 10"],
  exercise(ctx) {
    const L = ctx.level;
    const len = L === 1 ? 4 : 5;
    const start = L === 1 ? 1 : rand(1, L === 2 ? 4 : 6);
    const seq = range(start, start + len - 1);
    let miss;
    do { miss = L === 1 ? rand(1, len - 1) : rand(0, len - 1); } while (seq[miss] === ctx.memo.lastMiss);
    ctx.memo.lastMiss = seq[miss];
    const ans = seq[miss];
    const wagons = seq.map((v, i) => {
      const w = h('div', { class: 'wagon' + (i === miss ? ' missing' : '') }, h('span', {}, i === miss ? '?' : v));
      if (i !== miss) tap(w, () => { Sound.note(COUNT_PITCH[Math.min(v, 15)], 0.3, 'xylo'); Voice.say(NUM[v]); });
      return w;
    });
    const train = h('div', { class: 'train' }, h('div', { class: 'loco' }, '🚂'), wagons);
    const row = h('div', { class: 'choices' });
    ctx.area.append(h('div', { class: 'stage' }, h('div', { class: 'rails' }, train)), row);
    ctx.choices(row, numChoices(ans, Math.max(1, start - 2), start + len + 1), ans, {
      speak: v => NUM[v], cls: 'num',
      onWin: v => {
        wagons[miss].firstChild.textContent = v; wagons[miss].classList.add('filled');
        setTimeout(() => { Sound.sfx.pouet(); train.classList.add('leave'); }, 700);
      },
    });
    const spoken = seq.map((v, i) => i === miss ? 'hum… ?' : NUM[v]).join(', ');
    ctx.instruct(`Quel nombre manque dans le train ? ${spoken}`);
  },
});

/* ---------- Où il y en a le plus ? ---------- */
registerGame({
  id: 'plus', cat: 'maths', icon: '⚖️', title: 'Le plus, le moins',
  levels: ['très différent', 'un peu différent', 'presque pareil'],
  exercise(ctx) {
    const L = ctx.level;
    const [max, dmin] = [[6, 3], [8, 2], [10, 1]][L - 1];
    let a, b;
    do { a = rand(1, max); b = rand(1, max); } while (Math.abs(a - b) < dmin);
    const less = L === 3 && Math.random() < 0.4;
    const it = pickFresh(COUNT_ITEMS, ctx.memo, 'it', 5);
    const good = less ? (a < b ? 0 : 1) : (a > b ? 0 : 1);
    const big = Math.max(a, b), small = Math.min(a, b);
    const boxes = [a, b].map((n, i) => {
      const box = h('button', { class: 'box pickbox' }, itemsGroup(n, it.e, 11));
      tap(box, () => {
        if (ctx.done || box.classList.contains('bad')) return;
        if (i === good) {
          box.classList.add('good');
          ctx.win(less ? `${cap(NUM[small])}, c'est moins que ${NUM[big]} !` : `${cap(NUM[big])}, c'est plus que ${NUM[small]} !`);
        } else { box.classList.add('bad'); ctx.wrong(box); }
      });
      return box;
    });
    ctx.hint = () => boxes[good].classList.add('hint');
    ctx.area.append(h('div', { class: 'stage col' }, boxes));
    ctx.instruct(less ? `Où est-ce qu'il y a le moins de ${it.p} ?` : `Où est-ce qu'il y a le plus de ${it.p} ?`);
  },
});

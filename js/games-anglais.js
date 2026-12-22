'use strict';
/* =========================================================================
   L'ANGLAIS : imagier, écoute et trouve, les couleurs, les nombres
   Les consignes sont en français, les mots en anglais ({en:...} = voix anglaise).
   ========================================================================= */

/* t = thème, b = mot de base (niveau 1) */
const EN_WORDS = [
  // animaux
  { en: 'cat', fr: 'le chat', e: '🐱', t: 'animaux', b: 1 }, { en: 'dog', fr: 'le chien', e: '🐶', t: 'animaux', b: 1 },
  { en: 'horse', fr: 'le cheval', e: '🐴', t: 'animaux', b: 1 }, { en: 'unicorn', fr: 'la licorne', e: '🦄', t: 'animaux', b: 1 },
  { en: 'fish', fr: 'le poisson', e: '🐟', t: 'animaux', b: 1 }, { en: 'bird', fr: "l'oiseau", e: '🐦', t: 'animaux', b: 1 },
  { en: 'cow', fr: 'la vache', e: '🐮', t: 'animaux' }, { en: 'pig', fr: 'le cochon', e: '🐷', t: 'animaux' },
  { en: 'duck', fr: 'le canard', e: '🦆', t: 'animaux' }, { en: 'rabbit', fr: 'le lapin', e: '🐰', t: 'animaux' },
  { en: 'lion', fr: 'le lion', e: '🦁', t: 'animaux' }, { en: 'bear', fr: "l'ours", e: '🐻', t: 'animaux' },
  { en: 'mouse', fr: 'la souris', e: '🐭', t: 'animaux' }, { en: 'frog', fr: 'la grenouille', e: '🐸', t: 'animaux' },
  { en: 'sheep', fr: 'le mouton', e: '🐑', t: 'animaux' }, { en: 'monkey', fr: 'le singe', e: '🐵', t: 'animaux' },
  { en: 'elephant', fr: "l'éléphant", e: '🐘', t: 'animaux' }, { en: 'penguin', fr: 'le pingouin', e: '🐧', t: 'animaux' },
  // à manger
  { en: 'apple', fr: 'la pomme', e: '🍎', t: 'manger', b: 1 }, { en: 'banana', fr: 'la banane', e: '🍌', t: 'manger', b: 1 },
  { en: 'cake', fr: 'le gâteau', e: '🍰', t: 'manger', b: 1 }, { en: 'milk', fr: 'le lait', e: '🥛', t: 'manger' },
  { en: 'strawberry', fr: 'la fraise', e: '🍓', t: 'manger' }, { en: 'bread', fr: 'le pain', e: '🍞', t: 'manger' },
  { en: 'egg', fr: "l'œuf", e: '🥚', t: 'manger' }, { en: 'cheese', fr: 'le fromage', e: '🧀', t: 'manger' },
  { en: 'carrot', fr: 'la carotte', e: '🥕', t: 'manger' }, { en: 'ice cream', fr: 'la glace', e: '🍦', t: 'manger' },
  { en: 'pizza', fr: 'la pizza', e: '🍕', t: 'manger' }, { en: 'water', fr: "l'eau", e: '💧', t: 'manger' },
  // objets et nature
  { en: 'ball', fr: 'le ballon', e: '⚽', t: 'objets', b: 1 }, { en: 'car', fr: 'la voiture', e: '🚗', t: 'objets', b: 1 },
  { en: 'house', fr: 'la maison', e: '🏠', t: 'objets', b: 1 }, { en: 'sun', fr: 'le soleil', e: '☀️', t: 'objets', b: 1 },
  { en: 'star', fr: "l'étoile", e: '⭐', t: 'objets' }, { en: 'moon', fr: 'la lune', e: '🌙', t: 'objets' },
  { en: 'tree', fr: "l'arbre", e: '🌳', t: 'objets' }, { en: 'flower', fr: 'la fleur', e: '🌸', t: 'objets' },
  { en: 'book', fr: 'le livre', e: '📖', t: 'objets' }, { en: 'boat', fr: 'le bateau', e: '⛵', t: 'objets' },
  { en: 'train', fr: 'le train', e: '🚂', t: 'objets' }, { en: 'snowman', fr: 'le bonhomme de neige', e: '⛄', t: 'objets' },
  { en: 'crown', fr: 'la couronne', e: '👑', t: 'objets' }, { en: 'shoe', fr: 'la chaussure', e: '👟', t: 'objets' },
  { en: 'hat', fr: 'le chapeau', e: '🎩', t: 'objets' }, { en: 'rainbow', fr: "l'arc-en-ciel", e: '🌈', t: 'objets' },
  // le corps
  { en: 'hand', fr: 'la main', e: '✋', t: 'corps' }, { en: 'eye', fr: "l'œil", e: '👁️', t: 'corps' },
  { en: 'nose', fr: 'le nez', e: '👃', t: 'corps' }, { en: 'mouth', fr: 'la bouche', e: '👄', t: 'corps' },
  { en: 'ear', fr: "l'oreille", e: '👂', t: 'corps' }, { en: 'foot', fr: 'le pied', e: '🦶', t: 'corps' },
];
const EN_COLORS = [
  { en: 'red', fr: 'rouge', c: '#ff4d4d', b: 1 }, { en: 'blue', fr: 'bleu', c: '#339af0', b: 1 },
  { en: 'yellow', fr: 'jaune', c: '#ffd43b', b: 1 }, { en: 'green', fr: 'vert', c: '#40c057', b: 1 },
  { en: 'orange', fr: 'orange', c: '#ff922b' }, { en: 'pink', fr: 'rose', c: '#f783ac' },
  { en: 'purple', fr: 'violet', c: '#9c5cf5' }, { en: 'black', fr: 'noir', c: '#222222' },
  { en: 'white', fr: 'blanc', c: '#ffffff' }, { en: 'brown', fr: 'marron', c: '#8b5a2b' },
];
const EN_NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const EN_THEMES = [
  { id: 'animaux', ic: '🐾', fr: 'les animaux' }, { id: 'manger', ic: '🍎', fr: 'à manger' },
  { id: 'objets', ic: '🏠', fr: 'les objets' }, { id: 'corps', ic: '👃', fr: 'le corps' },
  { id: 'couleurs', ic: '🎨', fr: 'les couleurs' }, { id: 'nombres', ic: '🔢', fr: 'les nombres' },
];
const en = w => `{en:${w}}`;
const swatch = c => h('span', { class: 'swatch', style: { background: c.c } });

/* ---------- L'imagier (découverte libre) ---------- */
registerGame({
  id: 'imagier', cat: 'anglais', icon: '📚', title: "L'imagier", free: true,
  play(ctx) {
    let taps = 0;
    const grid = h('div', { class: 'en-grid' });
    const tabs = h('div', { class: 'pills' });
    const show = th => {
      $$('.pill', tabs).forEach(p => p.classList.toggle('on', p._th === th));
      grid.innerHTML = '';
      let cards;
      if (th.id === 'couleurs') cards = EN_COLORS.map(c => ({ face: swatch(c), en: c.en, fr: c.fr }));
      else if (th.id === 'nombres') cards = range(1, 10).map(n => ({ face: h('b', { class: 'en-num' }, n), en: EN_NUMS[n], fr: NUM[n] }));
      else cards = EN_WORDS.filter(w => w.t === th.id).map(w => ({ face: w.e, en: w.en, fr: w.fr }));
      cards.forEach(c => {
        const card = h('button', { class: 'en-card' }, h('span', { class: 'en-face' }, c.face), h('small', {}, c.en));
        tap(card, () => {
          restartAnim(card, 'bump'); Sound.sfx.pop();
          Voice.say(`${en(c.en)} … ${c.fr} … ${en(c.en)} !`);
          taps++;
          if (taps % 25 === 0) ctx.reward('Bravo ! Tu connais plein de mots en anglais !');
        });
        grid.append(card);
      });
      grid.scrollTop = 0;
    };
    EN_THEMES.forEach(th => {
      const p = h('button', { class: 'pill' }, th.ic); p._th = th;
      tap(p, () => { Sound.sfx.click(); show(th); Voice.say(cap(th.fr) + ' !'); });
      tabs.append(p);
    });
    ctx.area.classList.add('en-area');
    ctx.area.append(tabs, grid);
    show(EN_THEMES[0]);
    ctx.instruct(`Touche une image pour entendre le mot en anglais ! Par exemple : ${en('cat')}, le chat.`);
  },
});

/* ---------- Écoute et trouve ---------- */
registerGame({
  id: 'en-ecoute', cat: 'anglais', icon: '👂', title: 'Écoute et trouve',
  levels: ['mots faciles, 3 images', 'plus de mots, 3 images', 'tous les mots, 4 images'],
  exercise(ctx) {
    const L = ctx.level;
    const pool = L === 1 ? EN_WORDS.filter(w => w.b) : EN_WORDS;
    const w = pickFresh(pool, ctx.memo, 'w', 8);
    // distracteurs de préférence du même thème (plus intéressant), jamais le même emoji
    const same = pool.filter(x => x !== w && x.t === w.t);
    const others = pool.filter(x => x !== w && x.t !== w.t);
    const k = L === 3 ? 3 : 2;
    const dis = sample(same.length >= k && L > 1 ? same : [...same, ...others], k);
    const opts = shuffle([w, ...dis]);
    const listen = h('button', { class: 'btn big-listen' }, '👂 ', h('span', { class: 'en-word' }, '?'));
    tap(listen, () => Voice.say(en(w.en)));
    const row = h('div', { class: 'choices en-choices' });
    ctx.area.append(h('div', { class: 'stage' }, listen), row);
    ctx.choices(row, opts, w, {
      cls: 'en-pic',
      label: x => x.e,
      onWin: () => { listen.lastChild.textContent = w.en; },
      winText: () => `${en(w.en)} ! C'est ${w.fr} !`,
      wrongText: x => `Ça, c'est ${en(x.en)}. Écoute : ${en(w.en)}.`,
    });
    ctx.onRepeat = () => Voice.say(`Où est ${en(w.en)} ?`);
    ctx.instruct(ctx.first ? `Écoute bien le mot en anglais, et touche la bonne image. Où est ${en(w.en)} ?` : `Où est ${en(w.en)} ?`);
  },
});

/* ---------- Les couleurs ---------- */
registerGame({
  id: 'en-couleurs', cat: 'anglais', icon: '🎨', title: 'Les couleurs',
  levels: ['4 couleurs', '7 couleurs', '10 couleurs'],
  exercise(ctx) {
    const L = ctx.level;
    const pool = EN_COLORS.slice(0, [4, 7, 10][L - 1]);
    const c = pickFresh(pool, ctx.memo, 'c', 3);
    const opts = shuffle([c, ...sample(pool.filter(x => x !== c), L === 1 ? 2 : 3)]);
    const listen = h('button', { class: 'btn big-listen' }, '👂 ', h('span', { class: 'en-word' }, '?'));
    tap(listen, () => Voice.say(en(c.en)));
    const row = h('div', { class: 'choices en-choices' });
    ctx.area.append(h('div', { class: 'stage' }, listen), row);
    ctx.choices(row, opts, c, {
      cls: 'en-pic',
      label: x => swatch(x),
      onWin: () => { listen.lastChild.textContent = c.en; },
      winText: () => `${en(c.en)} ! C'est ${c.fr} !`,
      wrongText: x => `Ça, c'est ${en(x.en)}, ${x.fr}. Écoute : ${en(c.en)}.`,
    });
    ctx.onRepeat = () => Voice.say(`Où est ${en(c.en)} ?`);
    ctx.instruct(ctx.first ? `Touche la couleur ${en(c.en)} !` : `Où est ${en(c.en)} ?`);
  },
});

/* ---------- Les nombres (one, two, three…) ---------- */
registerGame({
  id: 'en-nombres', cat: 'anglais', icon: '🔢', title: 'Les nombres',
  levels: ['one à five', 'one à ten', 'compter en anglais'],
  exercise(ctx) {
    const L = ctx.level;
    const max = L === 1 ? 5 : 10;
    const n = pickFresh(range(1, max), ctx.memo, 'n', 3);
    const row = h('div', { class: 'choices' });
    if (L < 3) {
      // on entend le nombre en anglais, on touche le chiffre
      const listen = h('button', { class: 'btn big-listen' }, '👂 ', h('span', { class: 'en-word' }, '?'));
      tap(listen, () => Voice.say(en(EN_NUMS[n])));
      ctx.area.append(h('div', { class: 'stage' }, listen), row);
      ctx.choices(row, numChoices(n, 1, max), n, {
        cls: 'num',
        onWin: () => { listen.lastChild.textContent = EN_NUMS[n]; },
        winText: () => `${en(EN_NUMS[n])} ! ${cap(NUM[n])} !`,
        wrongText: v => `Ça, c'est ${en(EN_NUMS[v])}. Écoute : ${en(EN_NUMS[n])}.`,
      });
      ctx.onRepeat = () => Voice.say(en(EN_NUMS[n]));
      ctx.instruct(ctx.first ? `Écoute le nombre en anglais et touche le bon chiffre : ${en(EN_NUMS[n])} !` : en(EN_NUMS[n]));
    } else {
      // on compte les objets en anglais (chaque toucher dit one, two…), puis on choisit
      const it = pickFresh(COUNT_ITEMS, ctx.memo, 'it', 5);
      const grp = itemsGroup(n, it.e, n > 5 ? 12 : 16);
      let c = 0;
      [...grp.children].forEach(el => tap(el, () => {
        if (el.dataset.c) return;
        c++; el.dataset.c = c; el.classList.add('counted');
        el.append(h('b', { class: 'badge' }, c));
        Sound.note(COUNT_PITCH[Math.min(c, 15)], 0.3, 'xylo');
        Voice.say(en(EN_NUMS[c]));
      }));
      ctx.area.append(h('div', { class: 'stage' }, grp), row);
      ctx.choices(row, numChoices(n, 1, max), n, {
        cls: 'num',
        label: v => h('span', { class: 'en-numlbl' }, h('b', {}, v), h('small', {}, EN_NUMS[v])),
        winText: () => `${en(EN_NUMS[n])} !`,
        wrongText: v => `Ça, c'est ${en(EN_NUMS[v])}. Recompte en anglais !`,
      });
      ctx.instruct(ctx.first ? `Compte en anglais ! Touche chaque ${it.s} : ${en('one, two, three')}… ${en('How many?')}` : en('How many?'));
    }
  },
});

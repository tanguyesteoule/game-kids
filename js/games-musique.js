'use strict';
/* =========================================================================
   LA MUSIQUE : xylophone magique (+ chansons guidées), répète la mélodie,
   grave ou aigu, le rythme du tambour
   ========================================================================= */

const NOTES = [
  { n: 'do', f: 261.63, c: '#ff5c5c', e: '🐞' },
  { n: 'ré', f: 293.66, c: '#ff9f43', e: '🦊' },
  { n: 'mi', f: 329.63, c: '#ffd43b', e: '🐥' },
  { n: 'fa', f: 349.23, c: '#51cf66', e: '🐸' },
  { n: 'sol', f: 392.0, c: '#22b8cf', e: '🐬' },
  { n: 'la', f: 440.0, c: '#4c6ef5', e: '🐳' },
  { n: 'si', f: 493.88, c: '#be4bdb', e: '🦄' },
  { n: 'do', f: 523.25, c: '#f06595', e: '🌸' },
];
const SONGS = [
  { t: 'Au clair de la lune', e: '🌙', notes: [0, 0, 0, 1, 2, 1, 0, 2, 1, 1, 0] },
  { t: 'Frère Jacques', e: '🔔', notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4, 4, 5, 4, 3, 2, 0, 4, 5, 4, 3, 2, 0] },
  { t: 'Ah vous dirai-je maman', e: '⭐', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
  { t: 'Le petit escalier', e: '🪜', notes: [0, 1, 2, 3, 4, 5, 6, 7, 7, 6, 5, 4, 3, 2, 1, 0] },
];
const INSTRUMENTS = [['xylo', '🎵'], ['piano', '🎹'], ['flute', '🪈'], ['chat', '🐱'], ['robot', '🤖']];

/* ---------- Le xylophone magique ---------- */
registerGame({
  id: 'xylophone', cat: 'musique', icon: '🎹', title: 'Le xylophone magique', free: true,
  play(ctx) {
    let inst = 'xylo', song = null, si = 0, demo = false, played = 0;
    const bars = NOTES.map((nt, i) => h('div', { class: 'xbar', style: { background: nt.c, height: (100 - i * 5) + '%' }, 'data-i': i }, h('span', {}, nt.n)));
    const xylo = h('div', { class: 'xylo' }, bars);
    const instRow = h('div', { class: 'pills' }, INSTRUMENTS.map(([id, ic]) => {
      const b = h('button', { class: 'pill' + (id === inst ? ' on' : '') }, ic);
      tap(b, () => { inst = id; $$('.pill', instRow).forEach(x => x.classList.remove('on')); b.classList.add('on'); playBar(rand(0, 7), true); });
      return b;
    }));
    const songRow = h('div', { class: 'pills' });
    const songInfo = h('div', { class: 'song-info' });
    const freeBtn = h('button', { class: 'pill on' }, '🎨 Libre');
    songRow.append(freeBtn);
    tap(freeBtn, () => setSong(null));
    SONGS.forEach(sg => {
      const b = h('button', { class: 'pill' }, sg.e);
      b._song = sg;
      tap(b, () => setSong(sg));
      songRow.append(b);
    });
    ctx.area.classList.add('music');
    ctx.area.append(instRow, songRow, songInfo, xylo);

    function glowNext() {
      bars.forEach(b => b.classList.remove('next'));
      if (song && si < song.notes.length) bars[song.notes[si]].classList.add('next');
    }
    function setSong(sg) {
      song = sg; si = 0;
      $$('.pill', songRow).forEach(x => x.classList.toggle('on', sg ? x._song === sg : x === freeBtn));
      songInfo.innerHTML = '';
      if (sg) {
        const listen = h('button', { class: 'btn small' }, '👂 Écouter');
        tap(listen, () => playDemo(sg));
        songInfo.append(h('span', {}, sg.t), listen, h('div', { class: 'song-prog' }, h('i', { style: { width: '0%' } })));
        Voice.say(`${sg.t} ! Touche la barre qui brille.`);
      } else Voice.say('Joue ce que tu veux !');
      glowNext();
    }
    async function playDemo(sg) {
      if (demo) return; demo = true;
      bars.forEach(b => b.classList.remove('next'));
      for (const i of sg.notes.slice(0, 14)) {
        if (!ctx.alive() || song !== sg) break;
        Sound.note(NOTES[i].f, 0.4, inst);
        bars[i].classList.add('hit'); setTimeout(() => bars[i].classList.remove('hit'), 250);
        await sleep(420);
      }
      demo = false;
      glowNext();
    }
    function playBar(i, silent) {
      const nt = NOTES[i], bar = bars[i];
      Sound.note(nt.f, 0.5, inst);
      restartAnim(bar, 'hit');
      if (silent) return;
      const r = bar.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + 20, [nt.e, '♪', '♫'], 2, 90);
      played++;
      if (song && !demo) {
        if (i === song.notes[si]) {
          si++;
          const pr = $('.song-prog i', songInfo); if (pr) pr.style.width = (100 * si / song.notes.length) + '%';
          if (si >= song.notes.length) {
            bars.forEach(b => b.classList.remove('next'));
            setTimeout(() => { Sound.sfx.fanfare(); confetti(['🎵', '🎶', '⭐', song.e]); ctx.reward(`Bravo ! Tu as joué ${song.t} !`); si = 0; glowNext(); }, 500);
            return;
          }
          glowNext();
        }
      } else if (played % 40 === 0) ctx.reward('Quelle belle musique !');
    }
    // glissando : on peut faire glisser le doigt sur les barres
    const last = new Map();
    const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY); const b = el && el.closest('.xbar'); return b ? +b.dataset.i : -1; };
    xylo.addEventListener('pointerdown', e => { e.preventDefault(); const i = at(e); last.set(e.pointerId, i); if (i >= 0) playBar(i); });
    xylo.addEventListener('pointermove', e => {
      if (!last.has(e.pointerId)) return;
      const i = at(e); if (i >= 0 && i !== last.get(e.pointerId)) { last.set(e.pointerId, i); playBar(i); }
    });
    const end = e => last.delete(e.pointerId);
    xylo.addEventListener('pointerup', end); xylo.addEventListener('pointercancel', end);
    ctx.instruct('Le xylophone magique ! Touche les barres de couleur. Tu peux aussi choisir une chanson.');
  },
});

/* ---------- Répète la mélodie ---------- */
const SIMON_PADS = [0, 2, 4, 7];
registerGame({
  id: 'simon', cat: 'musique', icon: '🐦', title: 'Répète la mélodie',
  levels: ['2 notes', '3 notes', '4 notes'],
  exercise(ctx) {
    const len = ctx.level + 1;
    const seq = [];
    while (seq.length < len) {
      const p = rand(0, 3);
      if (seq.length >= 2 && seq[seq.length - 1] === p && seq[seq.length - 2] === p) continue;
      seq.push(p);
    }
    let input = 0, playing = true;
    const pads = SIMON_PADS.map((ni, p) => {
      const nt = NOTES[ni];
      const b = h('button', { class: 'spad', style: { background: nt.c } }, h('span', {}, nt.e));
      tap(b, () => {
        if (playing || ctx.done) return;
        light(p);
        if (p === seq[input]) {
          input++;
          if (input === seq.length) { playing = true; ctx.later(() => ctx.win(), 400); }
        } else {
          playing = true; input = 0;
          // on attend la fin de la voix avant de rejouer (sinon l'iPhone coupe le son)
          ctx.wrong(b, 'Oups ! Écoute encore.').then(() => ctx.later(playSeq, 300));
        }
      });
      return b;
    });
    const dots = h('div', { class: 'slots' }, seq.map(() => h('span', { class: 'slot' })));
    function light(p) {
      Sound.note(NOTES[SIMON_PADS[p]].f, 0.45, 'xylo');
      restartAnim(pads[p], 'lit');
    }
    async function playSeq() {
      playing = true; input = 0;
      $$('.slot', dots).forEach(s => s.classList.remove('full'));
      await sleep(400);
      for (let i = 0; i < seq.length; i++) {
        if (!ctx.alive()) return;
        light(seq[i]);
        dots.children[i].classList.add('full');
        await sleep(650);
      }
      if (!ctx.alive()) return;
      $$('.slot', dots).forEach(s => s.classList.remove('full'));
      playing = false;
    }
    ctx.hint = () => restartAnim(pads[seq[input] ?? seq[0]], 'hint-once');
    ctx.onRepeat = () => { if (!ctx.done) playSeq(); };
    ctx.area.append(dots, h('div', { class: 'spads' }, pads));
    (async () => {
      await ctx.instruct(ctx.first ? 'Écoute bien la musique, puis joue-la pareil !' : 'Écoute bien !');
      if (ctx.alive()) playSeq();
    })();
  },
});

/* ---------- Grave ou aigu ---------- */
registerGame({
  id: 'aigu', cat: 'musique', icon: '🐻', title: "L'ours ou l'oiseau",
  levels: ['très différent', 'différent', 'plus proche'],
  exercise(ctx) {
    const L = ctx.level;
    const ranges = [[[120, 160], [1000, 1300]], [[170, 240], [650, 900]], [[220, 290], [460, 600]]][L - 1];
    const high = Math.random() < 0.5;
    const freq = high ? rand(...ranges[1]) : rand(...ranges[0]);
    const lowRef = ranges[0][0], highRef = ranges[1][1];
    const playF = f => { Sound.note(f, 0.5, f < 400 ? 'grave' : 'flute'); Sound.note(f, 0.5, f < 400 ? 'grave' : 'flute', 0.55); };
    const play = () => playF(freq);
    const bear = h('button', { class: 'animal-btn bear' }, h('span', {}, '🐻'), h('small', {}, 'grave'));
    const bird = h('button', { class: 'animal-btn bird' }, h('span', {}, '🐦'), h('small', {}, 'aigu'));
    const listen = h('button', { class: 'btn big-listen' }, '👂 Écouter');
    tap(listen, play);
    [[bear, false], [bird, true]].forEach(([b, isHigh]) => tap(b, () => {
      if (ctx.done) return;
      if (isHigh === high) {
        restartAnim(b, 'bump');
        ctx.win(high ? "C'est l'oiseau : un son aigu !" : "C'est l'ours : un son grave !");
      } else ctx.wrong(b, 'Écoute encore…');
    }));
    ctx.hint = () => (high ? bird : bear).classList.add('hint');
    ctx.onRepeat = play;
    ctx.area.append(h('div', { class: 'stage' }, h('div', { class: 'duo' }, bear, bird)), listen);
    (async () => {
      if (ctx.first) {
        await Voice.say("L'ours fait des sons graves, comme ça :"); await sleep(300); if (!ctx.alive()) return;
        restartAnim(bear, 'bump'); playF(lowRef); await sleep(1300); if (!ctx.alive()) return;
        await Voice.say("L'oiseau fait des sons aigus, comme ça :"); await sleep(300); if (!ctx.alive()) return;
        restartAnim(bird, 'bump'); playF(highRef); await sleep(1300); if (!ctx.alive()) return;
      }
      await ctx.instruct("Écoute bien… C'est l'ours ou l'oiseau ?");
      await sleep(300);
      if (ctx.alive()) play();
    })();
  },
});

/* ---------- Le rythme du tambour ---------- */
const RHYTHMS = [[1, 1, 2], [2, 1, 1], [1, 2, 1], [1, 1, 1, 2], [2, 2, 1, 1], [1, 1, 2, 2], [2, 1, 1, 2]];
registerGame({
  id: 'rythme', cat: 'musique', icon: '🥁', title: 'Le tambour',
  levels: ['2 ou 3 coups', '3 à 5 coups', 'rythmes longs et courts'],
  exercise(ctx) {
    const L = ctx.level;
    let durs;
    if (L === 1) durs = Array(rand(2, 3)).fill(1);
    else if (L === 2) durs = Array(rand(3, 5)).fill(1);
    else durs = pick(RHYTHMS);
    const n = durs.length, unit = L === 3 ? 380 : 520;
    const dots = h('div', { class: 'beats' }, durs.map(d => h('span', { class: 'beat' + (d === 2 && L === 3 ? ' long' : '') })));
    const drum = h('button', { class: 'drum' }, '🥁');
    let taps = [], listening = false, evalT = null;
    const reset = () => { taps = []; $$('.beat.extra', dots).forEach(b => b.remove()); $$('.beat', dots).forEach(b => b.classList.remove('on', 'mine')); };
    async function playPattern() {
      listening = false; reset();
      drum.classList.add('demo');
      await sleep(400);
      for (let i = 0; i < n; i++) {
        if (!ctx.alive()) return;
        Sound.sfx.drum(); restartAnim(drum, 'bump');
        dots.children[i].classList.add('on');
        await sleep(durs[i] * unit);
      }
      if (!ctx.alive()) return;
      await sleep(250);
      $$('.beat', dots).forEach(b => b.classList.remove('on'));
      drum.classList.remove('demo');
      listening = true;
      // pas de voix ici : elle couperait le tambour sur iPhone ; signal visuel à la place
      restartAnim(drum, 'your-turn');
    }
    function evaluate() {
      if (!ctx.alive() || ctx.done) return;
      listening = false;
      let ok = taps.length === n;
      if (ok && L === 3) {
        const iv = taps.slice(1).map((t, i) => t - taps[i]);
        const exp = durs.slice(0, -1);
        const mi = iv.reduce((a, b) => a + b, 0) / iv.length, me = exp.reduce((a, b) => a + b, 0) / exp.length;
        ok = iv.every((v, i) => Math.abs(v / mi - exp[i] / me) < 0.45 * (exp[i] / me));
      }
      if (ok) ctx.win(`${cap(NUM[n])} coups !`);
      else {
        ctx.wrong(drum, taps.length < n ? 'Encore un peu ! Écoute bien.' : taps.length > n ? "Oh, c'est trop ! Écoute bien." : 'Presque ! Écoute le rythme.').then(() => ctx.later(playPattern, 300));
      }
    }
    tap(drum, () => {
      if (!listening || ctx.done) return;
      Sound.sfx.drum(); restartAnim(drum, 'bump');
      taps.push(performance.now());
      const d = dots.children[taps.length - 1];
      if (d) d.classList.add('mine'); else dots.append(h('span', { class: 'beat extra mine' }));
      clearTimeout(evalT);
      evalT = ctx.later(evaluate, L === 3 ? 1300 : 1200);
    });
    ctx.onRepeat = () => { if (!ctx.done) { clearTimeout(evalT); playPattern(); } };
    ctx.hint = () => { /* la répétition sert d'aide */ };
    ctx.area.append(dots, h('div', { class: 'stage' }, drum));
    (async () => {
      await ctx.instruct(ctx.first ? 'Écoute le tambour, puis tape pareil sur le tambour !' : 'Écoute bien le tambour !');
      if (ctx.alive()) playPattern();
    })();
  },
});

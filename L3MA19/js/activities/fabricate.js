/* Stage 2 – Cut Shop (choose the ratio, find the unknown length).
   For each support the learner picks sin, cos or tan from the side names, works out the length with
   the ratio table and keys it into the saw. The crane fits exactly that length: short beams stop in
   mid air, long beams poke through the deck. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, B = () => App.Bridge;
  const d = () => App.State.data('fabricate');
  let el, ctx, busy;
  const current = () => B().supports().find((s) => !d().built[s.key]);
  const step = () => { const s = current(); return !s ? 'done' : !d().ratio[s.key] ? 'ratio' : 'cut'; };
  const SIDE = { opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse' };
  const tries = (k) => d().tries[k] || (d().tries[k] = { r: 0, c: 0 });

  /* the triangle of the current beam, with the three sides named */
  const triangle = (s) => {
    const val = (side) => (s.known.side === side ? `${s.known.v} m` : s.unknownSide === side ? '?' : '');
    return `<svg class="by-tri" viewBox="0 0 240 150" aria-label="Triangle with angle ${s.ang} degrees">
      <path d="M30 26H190L30 126Z"/><path class="by-right" d="M30 40h14v-14"/>
      <text x="138" y="46" class="by-ang">${s.ang}°</text>
      <text x="108" y="18">adjacent ${val('adj')}</text>
      <text x="16" y="78" transform="rotate(-90 16 78)">opposite ${val('opp')}</text>
      <text x="128" y="96" transform="rotate(-32 128 96)">hypotenuse ${val('hyp')}</text></svg>`;
  };

  const render = () => {
    const x = d(), s = current(), list = B().supports(), angles = {};
    list.forEach((q) => { angles[q.key] = q.ang; });
    const st = step();
    el.innerHTML = `<div class="by">
      <div class="by__scene">${B().svg({ angles, cut: x.cut, focus: s && s.key, labels: false })}
        <table class="by-ratios"><tr><th></th><th>30°</th><th>45°</th><th>60°</th></tr>
          ${['sin', 'cos', 'tan'].map((k) => `<tr><th>${k}</th>${[30, 45, 60].map((a) => `<td>${B().T[k][a]}</td>`).join('')}</tr>`).join('')}</table></div>
      <div class="by__deck">${s ? `
        <div class="by-card by-card--tri"><p class="by-card__name">${s.name}: find the ${s.unknown}</p>${triangle(s)}</div>
        <div class="by-card"><p class="by-card__name">Which ratio?</p>
          <div class="by-angles">${['sin', 'cos', 'tan'].map((k) => `<button type="button" class="by-angle${x.ratio[s.key] === k ? ' is-on' : ''}" data-r="${k}" ${st !== 'ratio' ? 'disabled' : ''}>${k}</button>`).join('')}</div>
          <p class="by-card__msg">${st === 'cut' ? formula(s) : 'Link the known side to the ? side'}</p></div>
        <div class="by-saw${st === 'cut' ? '' : ' is-off'}">
          <output class="by-saw__read">${x.entry || '0'} m</output>
          <div class="by-keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map((k) => `<button type="button" data-k="${k}" ${st !== 'cut' ? 'disabled' : ''}>${k}</button>`).join('')}</div>
          <button type="button" class="btn btn--accent by__go js-cut" ${st !== 'cut' || !x.entry ? 'disabled' : ''}>Cut and fit</button>
        </div>` : '<p class="by__finished">All three beams are fitted. The bridge holds together.</p>'}
      </div></div>`;
    el.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => pickRatio(b.dataset.r)));
    el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
      if (busy) return;
      const k = b.dataset.k;
      if (k === '⌫') { x.entry = x.entry.slice(0, -1); delete x.cut[s.key]; }
      else if (x.entry.length < 5 && !(k === '.' && x.entry.includes('.'))) x.entry += k;
      App.State.save(); App.Sound.play('tap'); render();
    }));
    el.querySelector('.js-cut')?.addEventListener('click', cut);
    ctx.refresh();
  };
  const formula = (s) => {
    const k = `${s.ratio} ${s.ang}°`, num = B().T[s.ratio][s.ang];
    if (s.unknownSide === 'opp') return `? = ${s.known.v} × ${k} (${num})`;
    return `? = ${s.known.v} ÷ ${k} (${num})`;
  };

  const pickRatio = (k) => {
    const x = d(), s = current(), t = tries(s.key);
    if (k === s.ratio) { x.ratio[s.key] = k; App.Sound.play('ok'); ctx.feedback(`${k} links ${SIDE[s.known.side]} and ${SIDE[s.unknownSide]}.`, 'ok'); }
    else {
      t.r++; App.Sound.play('bad');
      if (t.r >= A().REVEAL_AFTER) { x.ratio[s.key] = s.ratio; ctx.feedback(`It is ${s.ratio}: you know the ${SIDE[s.known.side]} and want the ${SIDE[s.unknownSide]}.`, 'info'); }
      else ctx.feedback(`${k} does not join the ${SIDE[s.known.side]} side to the ${SIDE[s.unknownSide]}.`, 'bad');
    }
    App.State.save(); render();
  };

  const cut = () => {
    const x = d(), s = current(), t = tries(s.key), v = parseFloat(x.entry);
    if (busy || !(v > 0)) return;
    busy = true; x.cut[s.key] = v; App.Sound.play('move');
    const fits = Math.abs(v - s.ans) <= .15;
    if (fits) {
      A().award(`fabricate:${s.key}`, A().pointsFor(t.r + t.c, 20));
      x.cut[s.key] = s.ans; x.built[s.key] = true; x.entry = '';
      ctx.feedback(`${s.ans} m fits exactly.`, 'ok'); App.Sound.play('ok');
    } else {
      t.c++; App.Sound.play('bad');
      if (t.c >= A().REVEAL_AFTER) {
        x.entry = String(s.ans); delete x.cut[s.key];
        ctx.feedback(`${formula(s)} = ${s.ans} m. Cut that length.`, 'info');
      } else ctx.feedback(v < s.ans ? 'Too short: the beam stops before the joint.' : 'Too long: the beam overshoots the joint.', 'bad');
    }
    App.State.save(); busy = false; render();
    if (A().fabricateDone(x)) A().complete('fabricate');
  };

  /* the key the learner needs next to reach the right length */
  const nextKey = () => {
    const s = current(), want = String(s.ans), e = d().entry;
    if (e === want) return '.js-cut';
    return want.startsWith(e) ? `[data-k="${want[e.length]}"]` : '[data-k="⌫"]';
  };

  App.Activities.fabricate = {
    mount(root, c) { el = root; ctx = c; busy = false; render(); },
    progress: () => (Object.keys(d().built).length + (current() && d().ratio[current().key] ? .5 : 0)) / 3,
    guide: () => {
      const s = current();
      if (!s) return 'Every beam fits. Press Next to load-test the bridge.';
      return step() === 'ratio' ? `${s.name}: tap the ratio that joins the two named sides.` : `Work out the ${s.unknown}, key it into the saw and cut.`;
    },
    pointer: () => {
      const snap = JSON.stringify(d());
      return {
        find: () => {
          const st = step();
          if (st === 'done') return App.$next();
          return el.querySelector(st === 'ratio' ? `[data-r="${current().ratio}"]` : nextKey());
        },
        done: () => JSON.stringify(d()) !== snap
      };
    },
    hints: () => {
      const s = current();
      if (!s) return ['Press Next to go on.'];
      if (step() === 'ratio') return ['Look at which side has a number and which has the question mark.', `You need the ratio that uses the ${SIDE[s.known.side]} and the ${SIDE[s.unknownSide]}.`];
      return [`Read ${s.ratio} ${s.ang}° from the ratio table.`, s.unknownSide === 'opp' ? 'Multiply the known side by the table number.' : 'Divide the known side by the table number. Round to one decimal place.'];
    }
  };
})();

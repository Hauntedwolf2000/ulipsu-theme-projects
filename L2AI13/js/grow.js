/* grow.js – the gate bench: pick a reading, set its threshold, watch the days re-sort, lock the gate.
   App.Grow(stageId, def, options) is used to train the weather tree and the flood tree. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, T = () => App.Tree;

  App.Grow = (stageId, def, opts) => {
    const d = () => App.State.data(stageId);
    let el, ctx;
    const gate = () => def.gates.find((g) => !d().set[g]);
    const view = () => (gate() && d().draft.f && d().draft.t != null ? { ...d().set, [gate()]: d().draft } : d().set);

    const render = () => {
      const x = d(), g = gate(), f = x.draft.f && def.features[x.draft.f];
      el.innerHTML = `<div class="st">
        <div class="st__sky">${T().svg(def, { set: view(), rows: def.data(), focus: g })}${opts.legend}</div>
        <div class="st__bench">${g ? `
          <p class="st__aim">${def.aim[g]}</p>
          <div class="st__row"><span class="st__lab">Ask about</span>${Object.entries(def.features).map(([k, m]) => `<button type="button" class="st__chip${x.draft.f === k ? ' is-on' : ''}" data-f="${k}">${m.t}</button>`).join('')}</div>
          <div class="st__row"><span class="st__lab">More than</span>${f ? f.steps.map((t) => `<button type="button" class="st__num${x.draft.t === t ? ' is-on' : ''}" data-t="${t}">${t}</button>`).join('') : '<span class="st__wait">pick a reading first</span>'}
            <button type="button" class="btn btn--accent st__go js-lock" ${x.draft.f && x.draft.t != null ? '' : 'disabled'}>Lock gate</button></div>`
        : (opts.after ? opts.after(x) : '<p class="st__aim">Your tree is grown. Every recorded day lands in its own basket.</p>')}
        </div></div>`;
      el.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { x.draft = { f: b.dataset.f, t: null }; App.State.save(); App.Sound.play('tap'); render(); }));
      el.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { x.draft.t = +b.dataset.t; App.State.save(); App.Sound.play('move'); render(); }));
      el.querySelector('.js-lock')?.addEventListener('click', lock);
      opts.bind?.(el, x, render, ctx);
      ctx.refresh();
    };

    const lock = () => {
      const x = d(), g = gate();
      if (T().fits(def, x.set, g, x.draft)) {
        A().award(`${stageId}:${g}`, A().pointsFor(x.tries, 15));
        x.set[g] = { ...x.draft }; x.draft = { f: null, t: null }; x.tries = 0; App.Sound.play('ok');
        ctx.feedback('Gate locked. Those days are sorted.', 'ok');
      } else {
        x.tries++; App.Sound.play('bad');
        if (x.tries >= A().REVEAL_AFTER) { x.draft = T().answer(def, x.set, g); ctx.feedback(`This gate works: ${T().ask(def, x.draft)} Lock it.`, 'info'); }
        else ctx.feedback('The colours are still mixed. Change the reading or the number.', 'bad');
      }
      App.State.save(); render(); opts.finish();
    };

    return {
      mount(root, c) { el = root; ctx = c; render(); },
      progress: () => Object.keys(d().set).length / def.gates.length,
      guide: () => (gate() ? (!d().draft.f ? 'Pick which reading this gate should ask about.' : d().draft.t == null ? 'Choose the number and watch the days re-sort.' : 'Happy with the split? Lock the gate.') : opts.guideDone(d())),
      pointer: () => {
        const snap = JSON.stringify(d());
        return {
          find: () => {
            const g = gate();
            if (!g) return opts.target?.(el) || App.$next();
            const a = T().answer(def, d().set, g), c = d().draft;
            if (c.f !== a.f) return el.querySelector(`[data-f="${a.f}"]`);
            return el.querySelector(c.t == null || !T().fits(def, d().set, g, c) ? `[data-t="${a.t}"]` : '.js-lock');
          },
          done: () => JSON.stringify(d()) !== snap
        };
      },
      hints: () => (gate() ? ['Look at the colours. Which reading is different for the colour you want?', 'Try each reading and move the number until one basket holds a single colour.'] : ['Press the lit button, or Next.'])
    };
  };
})();

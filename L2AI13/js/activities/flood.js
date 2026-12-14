/* Stage 3 – Flood watch (the same method on new data: the lesson project's flood features),
   then the finished tree sets off sirens for four riverside camps it has never seen. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, T = () => App.Tree;
  const d = () => App.State.data('flood');
  const camps = () => {
    const r = App.rng(App.State.get().seed + 41), n = () => 1 + Math.floor(r() * 3);
    return [{ river: 3, height: 3 }, { river: 1, height: 1 }, { river: 2, height: 3 }, { river: 1, height: 2 }].map((c) => ({ ...c, rain: n(), soil: n() }));
  };
  const bench = App.Grow('flood', App.Tree.FLOOD, {
    legend: App.Tree.legend(['flood', 'safe']) + '<p class="st__scale">Readings: 1 low, 2 medium, 3 high</p>',
    after: (x) => `<div class="st__camps">${camps().map((c, i) => {
      const kind = T().labelOf(T().FLOOD, T().walk(T().FLOOD, x.set, c));
      return `<div class="st__camp${x.ran ? ` is-${kind}` : ''}">${App.pic(x.ran && kind === 'flood' ? 'siren' : 'tent')}<p>River ${c.river} · Land ${c.height}<br><b>${x.ran ? (kind === 'flood' ? 'Siren: move out' : 'Stay') : `Camp ${i + 1}`}</b></p></div>`;
    }).join('')}${x.ran ? '' : '<button type="button" class="btn btn--accent st__go js-run">Test the alarm</button>'}</div>`,
    bind: (el, x, render, ctx) => el.querySelector('.js-run')?.addEventListener('click', () => {
      x.ran = true; A().award('flood:run', 10); App.State.save(); App.Sound.play('ok');
      ctx.feedback('Sirens only where the water is coming.', 'ok'); render();
      if (A().floodDone(x)) A().complete('flood');
    }),
    target: (el) => el.querySelector('.js-run'),
    guideDone: (x) => (x.ran ? 'Flood watch is live. Press Next.' : 'Try your alarm on four new camps.'),
    finish: () => {}
  });
  App.Activities.flood = {
    mount(root, ctx) { bench.mount(root, ctx); },
    progress() { return d().ran ? 1 : bench.progress() * .8; },
    guide() { return bench.guide(); },
    hints() { return bench.hints(); },
    pointer() { const p = bench.pointer(); return { find: p.find, done: p.done }; }
  };
})();

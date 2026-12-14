/* Stage 1 – Pentagon (five colours, a 360-repeat loop and a 360 ÷ 5 turn). */
(() => {
  'use strict';
  const App = window.App;
  const bench = App.Bench('pentagon', () => 5, {
    order: () => 'First weave: a <b>pentagon</b> spiral with one thread colour for every side.',
    finish: () => { if (App.Assess.pentagonDone(App.State.data('pentagon'))) App.Assess.complete('pentagon'); }
  });
  App.Activities.pentagon = {
    mount(root, ctx) { bench.mount(root, ctx); },
    unmount() { bench.unmount(); },
    progress() { return bench.progress(); },
    guide() { return bench.guide(); },
    hints() { return bench.hints(); },
    pointer() { const p = bench.pointer(); return { find: p.find, done: p.done }; }
  };
})();

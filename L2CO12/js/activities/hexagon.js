/* Stage 2 – Hexagon (the same program must be re-written for a new number of sides). */
(() => {
  'use strict';
  const App = window.App;
  const bench = App.Bench('hexagon', () => 6, {
    order: () => 'Now a <b>hexagon</b> spiral. What has to change in your code?',
    finish: () => { if (App.Assess.hexagonDone(App.State.data('hexagon'))) App.Assess.complete('hexagon'); }
  });
  App.Activities.hexagon = {
    mount(root, ctx) { bench.mount(root, ctx); },
    unmount() { bench.unmount(); },
    progress() { return bench.progress(); },
    guide() { return bench.guide(); },
    hints() { return bench.hints(); },
    pointer() { const p = bench.pointer(); return { find: p.find, done: p.done }; }
  };
})();

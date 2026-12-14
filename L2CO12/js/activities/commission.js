/* Stage 3 – Commission (apply the rule to a shape the learner has not tried, then put the art on a product). */
(() => {
  'use strict';
  const App = window.App;
  const d = () => App.State.data('commission');
  const product = () => App.Path.choice('product') || 'scarf';
  const bench = App.Bench('commission', () => App.Loom.commissionSides(), {
    order: (n) => `Jo's order: a <b>${n}-sided</b> spiral for a ${(App.Path.option('product') || { title: 'scarf' }).title.toLowerCase()}. No pattern to copy.`,
    extra: (x) => (x.done && x.run
      ? `<div class="lm__product">${App.pic(product(), '', 'lm__goods')}<img class="lm__print" src="${App.Loom.picture(x.run, 260)}" alt="Your spiral on the product"></div>`
      : ''),
    finish: () => { if (App.Assess.commissionDone(App.State.data('commission'))) App.Assess.complete('commission'); }
  });
  App.Activities.commission = {
    mount(root, ctx) { bench.mount(root, ctx); },
    unmount() { bench.unmount(); },
    progress() { return bench.progress(); },
    guide() { return bench.guide(); },
    hints() { return bench.hints(); },
    pointer() { const p = bench.pointer(); return { find: p.find, done: p.done }; }
  };
})();

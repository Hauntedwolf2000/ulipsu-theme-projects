/* Stage 1 – Train (grow a weather decision tree from sixteen recorded days). */
(() => {
  'use strict';
  const App = window.App;
  const bench = App.Grow('train', App.Tree.WEATHER, {
    legend: App.Tree.legend(['windy', 'sunny', 'rainy', 'cloudy']),
    guideDone: () => 'Tree grown. Press Next to forecast the fair.',
    finish: () => { if (App.Assess.trainDone(App.State.data('train'))) App.Assess.complete('train'); }
  });
  App.Activities.train = {
    mount(root, ctx) { bench.mount(root, ctx); },
    progress() { return bench.progress(); },
    guide() { return bench.guide(); },
    hints() { return bench.hints(); },
    pointer() { const p = bench.pointer(); return { find: p.find, done: p.done }; }
  };
})();

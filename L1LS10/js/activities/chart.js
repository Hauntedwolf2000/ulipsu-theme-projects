/* Stage 2 – Sticker map (count the colours and build one tower for each). */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, F = () => App.Food;
  const d = () => App.State.data('chart');
  const meals = () => App.State.data('pack').meals;
  let el, ctx;

  const render = () => {
    const x = d();
    el.innerHTML = `<div class="tf tf--chart">
      <table class="tf-sheet"><tr><th></th>${F().MEALS.map((m) => `<th>${m}</th>`).join('')}</tr>
        ${[0, 1, 2, 3].map((i) => `<tr><th>Day ${i + 1}</th>${F().day(meals(), i).map((id) => `<td>${App.pic(id)}${F().sticker(F().FOOD[id].m)}</td>`).join('')}</tr>`).join('')}</table>
      <div class="tf__towers">${Object.entries(F().MACRO).map(([k, m]) => `<div class="tf__tower">
          <div class="tf__stack">${Array.from({ length: x.n[k] }, () => `<i style="background:${m.col}"></i>`).join('')}</div>
          <p><b>${x.n[k]}</b> ${m.t}</p>
          <div><button type="button" data-n="${k}:-1" ${x.done ? 'disabled' : ''}>−</button><button type="button" data-n="${k}:1" ${x.done ? 'disabled' : ''}>+</button></div></div>`).join('')}
        <button type="button" class="btn btn--accent js-map" ${x.done ? 'disabled' : ''}>${x.done ? 'Map finished' : 'Check my towers'}</button></div></div>`;
    el.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => {
      const [k, v] = b.dataset.n.split(':');
      x.n[k] = Math.min(12, Math.max(0, x.n[k] + +v)); App.State.save(); App.Sound.play('tap'); render();
    }));
    el.querySelector('.js-map').addEventListener('click', check);
    ctx.refresh();
  };
  const check = () => {
    const x = d(), want = F().counts(meals()), wrong = Object.keys(want).find((k) => x.n[k] !== want[k]);
    if (wrong) {
      x.tries++; App.Sound.play('bad');
      if (x.tries >= A().REVEAL_AFTER) { x.n = want; ctx.feedback('Here is the count. Check it again.', 'info'); }
      else ctx.feedback(`Count the ${F().MACRO[wrong].t.toLowerCase()} stickers again.`, 'bad');
      App.State.save(); render(); return;
    }
    A().award('chart:map', A().pointsFor(x.tries, 20));
    x.done = true; App.State.save(); App.Sound.play('ok'); ctx.feedback('Your sticker map is complete.', 'ok'); render();
    if (A().chartDone(x)) A().complete('chart');
  };

  App.Activities.chart = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => (d().done ? 1 : Math.min(.8, (d().n.c + d().n.p + d().n.f) / 15)),
    guide: () => (d().done ? 'Map done. Press Next.' : 'Build each tower as tall as the number of stickers of that colour.'),
    pointer: () => {
      const snap = JSON.stringify(d());
      return {
        find: () => {
          if (d().done) return App.$next();
          const want = F().counts(meals()), k = Object.keys(want).find((q) => d().n[q] !== want[q]);
          return el.querySelector(k ? `[data-n="${k}:${d().n[k] < want[k] ? 1 : -1}"]` : '.js-map');
        },
        done: () => JSON.stringify(d()) !== snap
      };
    },
    hints: () => (d().done ? ['Press Next to go on.'] : ['Count one colour at a time.', 'Point to each sticker in the table as you count.'])
  };
})();

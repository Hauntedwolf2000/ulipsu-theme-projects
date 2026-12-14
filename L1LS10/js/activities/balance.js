/* Stage 3 – Balance (reflect and add variety). The child swaps meals on the tracker until every day
   carries all three colours and no food appears more than twice. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, F = () => App.Food;
  const d = () => App.State.data('balance');
  let el, ctx, sel = null;
  const meals = () => d().meals || App.State.data('pack').meals;

  const render = () => {
    const x = d(), list = meals();
    const heavy = Object.keys(F().FOOD).filter((id) => F().uses(list, id) > 2);
    el.innerHTML = `<div class="tf tf--balance">
      <div class="tf__days">${[0, 1, 2, 3].map((i) => `<div class="tf__col${F().dayFull(list, i) ? ' is-ok' : ''}"><p>Day ${i + 1} ${F().dayFull(list, i) ? '✓' : ''}</p>${F().day(list, i).map((id, k) => `<button type="button" class="tf-cell${sel === i * 3 + k ? ' is-on' : ''}${heavy.includes(id) ? ' is-heavy' : ''}" data-c="${i * 3 + k}" ${x.done ? 'disabled' : ''}>${App.pic(id)}<span>${F().FOOD[id].t}</span>${F().sticker(F().FOOD[id].m)}</button>`).join('')}</div>`).join('')}</div>
      <p class="tf__rule">${x.done ? 'Balanced and colourful!' : heavy.length ? `Too often: ${heavy.map((id) => F().FOOD[id].t).join(', ')} (red).` : 'Every day needs yellow, blue and green.'}</p>
      <div class="tf__shelf">${Object.entries(F().FOOD).map(([id, f]) => `<button type="button" class="tf-food" data-f="${id}" ${sel != null && !x.done ? '' : 'disabled'}>${App.pic(id)}<span>${f.t}</span>${F().sticker(f.m)}</button>`).join('')}</div></div>`;
    el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { sel = +b.dataset.c; App.Sound.play('tap'); render(); }));
    el.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => put(b.dataset.f)));
    ctx.refresh();
  };
  const put = (id) => {
    const x = d();
    if (sel == null) return;
    const list = meals().slice();
    list[sel] = id; x.meals = list; sel = null; x.swaps++; App.Sound.play('move');
    if (F().balanced(list)) {
      x.done = true; A().award('balance:days', 30); App.State.save(); App.Sound.play('ok'); ctx.feedback('All four days are balanced, with lots of variety.', 'ok'); render();
      if (A().balanceDone(x)) A().complete('balance');
      return;
    }
    App.State.save(); render();
  };
  const finishIfBalanced = () => {
    const x = d();
    if (x.done || !F().balanced(meals())) return;
    x.meals = meals().slice(); x.done = true; A().award('balance:days', 30); App.State.save(); render();
    if (A().balanceDone(x)) A().complete('balance');
  };

  App.Activities.balance = {
    mount(root, c) { el = root; ctx = c; sel = null; render(); finishIfBalanced(); },
    progress: () => (d().done ? 1 : [0, 1, 2, 3].filter((i) => F().dayFull(meals(), i)).length / 5),
    guide: () => (d().done ? 'Your tracker is balanced. Press Next.' : sel == null ? 'Tap a meal you want to change.' : 'Now tap the food to put there.'),
    pointer: () => {
      const snap = JSON.stringify([d(), sel]);
      return {
        find: () => {
          if (d().done) return App.$next();
          const s = F().swap(meals());
          return el.querySelector(sel === s.at ? `[data-f="${s.food}"]` : `[data-c="${s.at}"]`);
        },
        done: () => JSON.stringify([d(), sel]) !== snap
      };
    },
    hints: () => (d().done ? ['Press Next to go on.'] : ['Look for a day that is missing a colour.', 'Change a meal whose colour is already on that day.'])
  };
})();

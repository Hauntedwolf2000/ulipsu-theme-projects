/* Stage 1 – Pack and hike (fill the tracker for four days). The child picks each meal, puts the right
   colour sticker on it, then walks that day's trail and sees how the pack felt. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, F = () => App.Food;
  const d = () => App.State.data('pack');
  let el, ctx, timer = 0, walking = false;
  const PLAN = ['idli', 'dal', 'nuts', 'banana', 'rice', 'chapati', 'egg', 'chapati', 'coconut', 'paneer', 'rice', 'avocado'];
  const today = () => Math.floor(d().meals.length / 3);
  const stuck = () => d().stickers === d().meals.length;            // every packed food has its sticker
  const phase = () => (d().walked >= 4 ? 'done' : !stuck() ? 'sticker' : d().meals.length >= (d().walked + 1) * 3 ? 'walk' : 'food');

  const render = () => {
    const x = d(), p = phase(), dayNo = Math.min(x.walked, 3), ids = F().day(x.meals, dayNo);
    const at = p === 'done' ? 88 : 6 + x.walked * 22 + (walking ? 22 : 0);
    el.innerHTML = `<div class="tf">
      <div class="tf__trail">
        <svg class="tf-hill" viewBox="0 0 1200 200" preserveAspectRatio="none"><path class="tf-far" d="M0 200L160 60L300 150L520 30L720 140L900 50L1200 170V200Z"/><path class="tf-near" d="M0 200V170C200 150 260 120 420 140S700 90 860 110S1080 50 1200 60V200Z"/></svg>
        ${[1, 2, 3].map((i) => `<span class="tf__camp" style="left:${6 + i * 22}%">${App.pic('campfire')}</span>`).join('')}
        <span class="tf__flag">${App.pic('flag')}</span>
        <span class="tf__hiker${walking ? ' is-walking' : ''}" style="left:${at}%">${App.pic('hiker')}</span>
        <p class="tf__day">${p === 'done' ? 'Summit reached' : `Day ${x.walked + 1} of 4`}</p>
      </div>
      <div class="tf__pack">${F().MEALS.map((m, i) => `<div class="tf__plate${ids[i] ? ' is-full' : ''}"><small>${m}</small>${ids[i] ? `${App.pic(ids[i])}<b>${F().FOOD[ids[i]].t}</b>${x.meals.indexOf(ids[i]) >= 0 && dayNo * 3 + i < x.stickers ? F().sticker(F().FOOD[ids[i]].m) : ''}` : '<em>empty</em>'}</div>`).join('')}
        <div class="tf__act">${p === 'sticker' ? `<p>Which sticker for <b>${F().FOOD[x.meals[x.stickers]].t}</b>?</p><div>${Object.entries(F().MACRO).map(([k, m]) => `<button type="button" class="tf-stick" data-s="${k}" style="--c:${m.col}">${m.t}</button>`).join('')}</div>`
          : p === 'walk' ? `<button type="button" class="btn btn--accent js-walk" ${walking ? 'disabled' : ''}>Walk day ${x.walked + 1}</button>`
            : p === 'food' ? `<p>Pick ${F().MEALS[x.meals.length % 3].toLowerCase()} from the shelf.</p>` : '<p>Four days tracked!</p>'}</div>
      </div>
      <div class="tf__shelf">${Object.entries(F().FOOD).map(([id, f]) => `<button type="button" class="tf-food" data-f="${id}" ${p === 'food' ? '' : 'disabled'}>${App.pic(id)}<span>${f.t}</span></button>`).join('')}</div></div>`;
    el.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { if (phase() !== 'food') return; x.meals.push(b.dataset.f); App.State.save(); App.Sound.play('tap'); render(); }));
    el.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => stick(b.dataset.s)));
    el.querySelector('.js-walk')?.addEventListener('click', walk);
    ctx.refresh();
  };
  const stick = (m) => {
    const x = d(), food = F().FOOD[x.meals[x.stickers]];
    if (m !== food.m) {
      x.tries++; App.Sound.play('bad');
      if (x.tries < A().REVEAL_AFTER) { ctx.feedback(`${food.t} gets a different colour. Think what it mostly gives you.`, 'bad'); App.State.save(); return; }
      ctx.feedback(`${food.t} is mostly ${F().MACRO[food.m].t.toLowerCase()}.`, 'info');
    } else App.Sound.play('ok');
    x.slips += x.tries ? 1 : 0; x.tries = 0; x.stickers++; App.State.save(); render();
  };
  const walk = () => {
    const x = d();
    if (walking) return;
    const result = F().feel(F().day(x.meals, x.walked));
    walking = true; App.Sound.play('move'); render();
    timer = setTimeout(() => {
      walking = false;
      A().award(`pack:day${x.walked}`, 10); x.walked++; App.State.save();
      ctx.feedback(result.text, result.ok ? 'ok' : 'info'); App.Sound.play('ok'); render();
      if (A().packDone(x)) A().complete('pack');
    }, App.Anim.reduced() ? 1 : 1700);
  };

  App.Activities.pack = {
    mount(root, c) { el = root; ctx = c; walking = false; render(); },
    unmount() { clearTimeout(timer); walking = false; },
    progress: () => (d().stickers + d().walked) / 16,
    guide: () => ({ food: 'Choose a food for this meal.', sticker: 'Give the food its colour sticker.', walk: 'The pack is ready. Walk the trail!', done: 'You tracked four days. Press Next.' })[phase()],
    pointer: () => {
      const snap = JSON.stringify(d());
      return {
        find: () => {
          const p = phase(), x = d();
          if (p === 'done') return App.$next();
          if (p === 'walk') return el.querySelector('.js-walk');
          return el.querySelector(p === 'food' ? `[data-f="${PLAN[x.meals.length]}"]` : `[data-s="${F().FOOD[x.meals[x.stickers]].m}"]`);
        },
        done: () => walking || JSON.stringify(d()) !== snap
      };
    },
    hints: () => ({ food: ['Try different foods on different days.'], sticker: ['Carbs give quick energy. Protein builds muscles. Fats keep you full.', 'Yellow is carbs, blue is protein, green is fats.'], walk: ['Press the walk button.'], done: ['Press Next to go on.'] })[phase()]
  };
})();

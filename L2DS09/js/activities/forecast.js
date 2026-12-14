/* Stage 2 – Forecast (tilt a trend line until it sits through the year, then widen the confidence
   band until it holds almost every month; the line and band run on three months ahead). */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, R = () => App.Ride;
  const d = () => App.State.data('forecast');
  let el, ctx;
  const step = () => (!d().fitted ? 'fit' : !d().banded ? 'band' : 'done');

  const render = () => {
    const x = d(), st = step(), miss = R().miss(x.a, x.b);
    const row = (label, key, delta, value) => `<div class="mc-dial"><span>${label}</span><button type="button" data-d="${key}:${-delta}">−</button><b>${value}</b><button type="button" data-d="${key}:${delta}">+</button></div>`;
    el.innerHTML = `<div class="mc">
      <div class="mc__screen">${R().chart({ points: R().data(), fit: { a: x.a, b: x.b, w: x.fitted ? x.w : 0 }, ahead: x.banded })}</div>
      <div class="mc__desk">
        ${st === 'fit' ? `${row('Start level', 'a', 2, x.a)}${row('Rise each month', 'b', .5, x.b)}
          <div class="mc-meter"><span>Average miss</span><i><u style="width:${Math.min(100, miss * 8)}%"></u></i><b>${miss.toFixed(1)}</b></div>
          <button type="button" class="btn btn--accent mc__go js-fit">Lock the trend</button>`
        : st === 'band' ? `${row('Band half-width', 'w', 2, x.w)}
          <div class="mc-meter"><span>Months inside the band</span><b>${R().inside(x.a, x.b, x.w)} / 12</b></div>
          <p class="mc__ask">Narrowest band that holds at least 11 months.</p>
          <button type="button" class="btn btn--accent mc__go js-band">Run the forecast</button>`
          : `<table class="mc-table"><tr><th></th>${R().ahead(x).map((q) => `<th>${R().MONTHS[q.m]}</th>`).join('')}</tr>
              ${['high', 'mid', 'low'].map((k) => `<tr><th>${{ high: 'High case', mid: 'Forecast', low: 'Low case' }[k]}</th>${R().ahead(x).map((q) => `<td>${q[k]}</td>`).join('')}</tr>`).join('')}</table>`}
      </div></div>`;
    el.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => {
      const [k, v] = b.dataset.d.split(':');
      const lim = { a: [36, 60], b: [0, 3], w: [0, 30] }[k];
      x[k] = Math.min(lim[1], Math.max(lim[0], x[k] + +v)); App.State.save(); App.Sound.play('tap'); render();
    }));
    el.querySelector('.js-fit')?.addEventListener('click', () => lock('fit'));
    el.querySelector('.js-band')?.addEventListener('click', () => lock('band'));
    ctx.refresh();
  };

  const lock = (kind) => {
    const x = d(), ok = kind === 'fit' ? R().good(x.a, x.b) : x.w === R().width(x.a, x.b);
    if (!ok) {
      x.tries++; App.Sound.play('bad');
      if (x.tries < A().REVEAL_AFTER) {
        ctx.feedback(kind === 'fit' ? 'The line can sit closer to the dots.' : R().inside(x.a, x.b, x.w) < 11 ? 'Too many months fall outside.' : 'A narrower band still holds enough months.', 'bad');
        App.State.save(); return;
      }
      if (kind === 'fit') { const b = R().best(); x.a = b.a; x.b = b.b; } else x.w = R().width(x.a, x.b);
      ctx.feedback('Set for you. Check it, then lock it.', 'info'); App.State.save(); render(); return;
    }
    A().award(`forecast:${kind}`, A().pointsFor(x.tries, 20));
    x[kind === 'fit' ? 'fitted' : 'banded'] = true; x.tries = 0; App.State.save(); App.Sound.play('ok');
    ctx.feedback(kind === 'fit' ? 'That line follows the year.' : 'Three months ahead, with a high and a low case.', 'ok'); render();
    if (A().forecastDone(x)) A().complete('forecast');
  };

  /* the dial that moves the line or band towards the answer */
  const next = () => {
    const x = d(), st = step();
    if (st === 'fit') {
      if (R().good(x.a, x.b)) return '.js-fit';
      const t = R().best();
      return x.a !== t.a ? `[data-d="a:${x.a < t.a ? 2 : -2}"]` : `[data-d="b:${x.b < t.b ? .5 : -.5}"]`;
    }
    const w = R().width(x.a, x.b);
    return x.w === w ? '.js-band' : `[data-d="w:${x.w < w ? 2 : -2}"]`;
  };

  App.Activities.forecast = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => (d().fitted ? .5 : 0) + (d().banded ? .5 : 0),
    guide: () => ({ fit: 'Move the line until the average miss is as small as you can make it.', band: 'Widen the band until it holds at least eleven months.', done: 'Forecast ready. Press Next.' })[step()],
    pointer: () => {
      const snap = JSON.stringify(d());
      return { find: () => (step() === 'done' ? App.$next() : el.querySelector(next())), done: () => JSON.stringify(d()) !== snap };
    },
    hints: () => ({ fit: ['Some dots should sit above the line and some below.', 'Change one dial at a time and watch the average miss.'], band: ['Count the months inside as you widen.', 'Stop at the first width that reaches eleven.'], done: ['Press Next to go on.'] })[step()]
  };
})();

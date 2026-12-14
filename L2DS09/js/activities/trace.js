/* Stage 1 – Trace the year (build the line chart month by month, then mark the busiest and quietest). */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, R = () => App.Ride;
  const d = () => App.State.data('trace');
  let el, ctx;
  const step = () => (d().n < 12 ? 'plot' : d().peak == null ? 'peak' : d().low == null ? 'low' : 'done');
  const target = (kind) => { const v = R().data(); return v.indexOf(kind === 'peak' ? Math.max(...v) : Math.min(...v)); };

  const render = () => {
    const x = d(), st = step(), v = R().data();
    const points = v.map((q, m) => (m < x.n ? q : null));
    let pads = '';
    if (st === 'plot') pads = R().LEVELS.map((q) => `<button type="button" class="mc-pad" data-v="${q}" style="left:${(R().X(x.n) - 27) / 9}%;top:${(R().Y(q) - 14) / 3.66}%" aria-label="${q} thousand"></button>`).join('');
    if (st === 'peak' || st === 'low') pads = v.map((q, m) => `<button type="button" class="mc-pad mc-pad--dot" data-m="${m}" style="left:${(R().X(m) - 27) / 9}%;top:${(R().Y(q) - 14) / 3.66}%" aria-label="${R().MONTHS[m]}"></button>`).join('');
    el.innerHTML = `<div class="mc">
      <div class="mc__screen">${R().chart({ points, marks: { peak: x.peak, low: x.low } })}${pads}</div>
      <div class="mc__desk">
        ${st === 'plot' ? `<div class="mc__ticket">${App.pic('busstop')}<p>${R().MONTHS[x.n]} gate count<br><b>${v[x.n]} thousand</b></p></div><p class="mc__ask">Tap the screen in the ${R().MONTHS[x.n]} column, level with the count.</p>`
        : st === 'done' ? `<div class="mc__ticket">${App.pic('tower')}<p>Busiest: <b>${R().MONTHS[x.peak]}</b> · Quietest: <b>${R().MONTHS[x.low]}</b></p></div>`
          : `<p class="mc__ask">Tap the dot of the <b>${st === 'peak' ? 'busiest' : 'quietest'}</b> month.</p>`}
      </div></div>`;
    el.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => plot(+b.dataset.v)));
    el.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => mark(+b.dataset.m)));
    ctx.refresh();
  };

  const plot = (q) => {
    const x = d(), want = R().data()[x.n];
    if (q !== want) {
      x.tries++; App.Sound.play('bad');
      if (x.tries < A().REVEAL_AFTER) { ctx.feedback(q < want ? 'Too low for that count.' : 'Too high for that count.', 'bad'); App.State.save(); return; }
      ctx.feedback(`The dot goes level with ${want}.`, 'info');
    } else App.Sound.play('move');
    x.slips += x.tries ? 1 : 0; x.tries = 0; x.n++;
    if (x.n === 12) { A().award('trace:plot', A().pointsFor(Math.min(x.slips, 2), 20)); ctx.feedback('The whole year is on screen.', 'ok'); }
    App.State.save(); render();
  };
  const mark = (m) => {
    const x = d(), st = step();
    if (m !== target(st)) {
      x.tries++; App.Sound.play('bad');
      if (x.tries < A().REVEAL_AFTER) { ctx.feedback(st === 'peak' ? 'Another dot sits higher.' : 'Another dot sits lower.', 'bad'); App.State.save(); return; }
      m = target(st); ctx.feedback(`It is ${R().MONTHS[m]}.`, 'info');
    } else App.Sound.play('ok');
    A().award(`trace:${st}`, A().pointsFor(x.tries, 10));
    x[st] = m; x.tries = 0; App.State.save(); render();
    if (A().traceDone(x)) A().complete('trace');
  };

  App.Activities.trace = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => (d().n / 12) * .8 + (d().peak != null ? .1 : 0) + (d().low != null ? .1 : 0),
    guide: () => ({ plot: `Plot the gate counts to draw the year (${d().n} of 12).`, peak: 'Find the busiest month on your chart.', low: 'Now find the quietest month.', done: 'Peak and low found. Press Next.' })[step()],
    pointer: () => {
      const snap = JSON.stringify(d());
      return {
        find: () => {
          const st = step();
          if (st === 'done') return App.$next();
          return el.querySelector(st === 'plot' ? `[data-v="${R().data()[d().n]}"]` : `[data-m="${target(st)}"]`);
        },
        done: () => JSON.stringify(d()) !== snap
      };
    },
    hints: () => ({ plot: ['Read the number on the ticket.', 'Match it with the numbers up the left side.'], peak: ['Look for the highest point of the line.'], low: ['Look for the lowest point of the line.'], done: ['Press Next to go on.'] })[step()]
  };
})();

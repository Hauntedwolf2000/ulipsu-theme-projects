/* Stage 3 – Dispatch (turn the forecast into a bus plan). For each coming month the learner puts
   enough buses on the route for the high case, then the month happens and the stop shows the result. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, R = () => App.Ride;
  const d = () => App.State.data('dispatch');
  const fc = () => App.State.data('forecast');
  let el, ctx;
  const month = () => R().ahead(fc())[Math.min(d().i, 2)];
  const need = () => R().buses(month().high);

  const render = () => {
    const x = d(), over = x.i >= 3, q = month();
    el.innerHTML = `<div class="mc">
      <div class="mc__road">
        <div class="mc__board">${over ? 'Quarter planned' : `${R().MONTHS[q.m]} · forecast ${q.mid} · low ${q.low} · high ${q.high} (thousand riders)`}</div>
        <div class="mc__stop">${App.pic('busstop')}${App.pic('crowd', '', x.short ? 'mc__crowd' : 'mc__crowd is-calm')}</div>
        <div class="mc__fleet">${Array.from({ length: x.n }, (_, i) => App.pic(x.spare && i >= need() ? 'emptybus' : 'citybus')).join('') || App.pic('depot')}</div>
      </div>
      <div class="mc__desk">
        ${over ? `<table class="mc-table"><tr><th>Month</th><th>Buses</th><th>Riders who came</th></tr>${x.log.map((r) => `<tr><td>${R().MONTHS[r.m]}</td><td>${r.n}</td><td>${r.came} thousand</td></tr>`).join('')}</table>`
        : `<p class="mc__ask">One bus carries ${R().CAP} thousand riders a month. Cover the <b>high case</b>.</p>
           <div class="mc-dial"><span>Buses</span><button type="button" data-n="-1">−</button><b>${x.n}</b><button type="button" data-n="1">+</button></div>
           <p class="mc__cap">Room for ${x.n * R().CAP} thousand</p>
           <button type="button" class="btn btn--accent mc__go js-send">Send them out</button>`}
      </div></div>`;
    el.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => { x.n = Math.min(14, Math.max(0, x.n + +b.dataset.n)); x.short = x.spare = false; App.State.save(); App.Sound.play('tap'); render(); }));
    el.querySelector('.js-send')?.addEventListener('click', send);
    ctx.refresh();
  };

  const send = () => {
    const x = d(), want = need(), q = month();
    if (x.n !== want) {
      x.tries++; x.short = x.n < want; x.spare = x.n > want; App.Sound.play('bad');
      if (x.tries < A().REVEAL_AFTER) ctx.feedback(x.short ? 'If the high case arrives, people are left at the stop.' : 'Buses would run empty even on the busiest day.', 'bad');
      else { x.n = want; x.short = x.spare = false; ctx.feedback(`${q.high} ÷ ${R().CAP} rounds up to ${want} buses.`, 'info'); }
      App.State.save(); render(); return;
    }
    A().award(`dispatch:${x.i}`, A().pointsFor(x.tries, 10));
    const came = R().actual(fc(), x.i);
    x.log.push({ m: q.m, n: x.n, came }); x.i++; x.n = 0; x.tries = 0; x.short = x.spare = false; App.State.save(); App.Sound.play('ok');
    ctx.feedback(`${came} thousand riders came. Everyone got a seat.`, 'ok'); render();
    if (A().dispatchDone(x)) A().complete('dispatch');
  };

  App.Activities.dispatch = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => d().i / 3,
    guide: () => (d().i >= 3 ? 'All three months are covered. Press Next.' : 'Set the number of buses for this month, then send them out.'),
    pointer: () => {
      const snap = JSON.stringify(d());
      return {
        find: () => (d().i >= 3 ? App.$next() : el.querySelector(d().n === need() ? '.js-send' : `[data-n="${d().n < need() ? 1 : -1}"]`)),
        done: () => JSON.stringify(d()) !== snap
      };
    },
    hints: () => (d().i >= 3 ? ['Press Next to go on.'] : ['Read the high case on the board.', 'Divide it by what one bus carries and round up.'])
  };
})();

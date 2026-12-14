/* Stage 3 – The first year (simulate mixes). The learner chooses who to attract and a partnership,
   runs twelve months, compares at least two plans and keeps one that survives. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, M = () => App.Money;
  const d = () => App.State.data('year');
  const list = () => App.State.data('tiers').list;
  let el, ctx, timer = 0, month = 12, running = false;
  const rupees = (v) => `${v < 0 ? '−' : ''}₹${Math.abs(v).toLocaleString('en-IN')}`;
  const key = (r) => `${r.mix}/${r.link}`;
  const lastRun = () => d().runs[d().runs.length - 1];
  const enough = () => d().runs.length >= 2;

  const render = () => {
    const x = d(), r = lastRun();
    const shown = r ? r.months.slice(0, month) : [], now = shown[shown.length - 1];
    const top = Math.max(M().START, ...(r ? r.months.map((m) => Math.abs(m.cash)) : [M().START]));
    const lit = now ? Math.min(24, Math.ceil(now.n / 5)) : 0;
    el.innerHTML = `<div class="ol ol--year">
      <div class="ol__plan">
        <p class="ol__lab">Who do you attract?</p>${M().MIXES.map((m) => `<button type="button" class="ol-opt${x.mix === m.id ? ' is-on' : ''}" data-m="${m.id}">${m.t}<small>${m.s.join(' / ')} %</small></button>`).join('')}
        <p class="ol__lab">Partner up</p>${M().LINKS.map((l) => `<button type="button" class="ol-opt${x.link === l.id ? ' is-on' : ''}" data-l="${l.id}">${l.t}<small>${rupees(l.cost)} a month</small></button>`).join('')}
      </div>
      <div class="ol__tower">
        <div class="ol__roof">${now ? `Month ${month}: ${now.n} members` : 'Doors open soon'}</div>
        <div class="ol__windows">${Array.from({ length: 24 }, (_, i) => `<i class="${i < lit ? 'is-lit' : ''}"></i>`).join('')}</div>
        <div class="ol__bars">${Array.from({ length: 12 }, (_, i) => { const m = shown[i]; return `<span><b class="${m && m.cash < 0 ? 'is-red' : ''}" style="height:${m ? Math.max(4, Math.abs(m.cash) / top * 100) : 0}%"></b><em>${i + 1}</em></span>`; }).join('')}</div>
        <p class="ol__cash">${now ? `Savings ${rupees(now.cash)} · this month ${rupees(now.profit)}` : `Starting savings ${rupees(M().START)}`}</p>
      </div>
      <div class="ol__side">
        <button type="button" class="btn btn--accent ol__go js-run" ${x.mix && x.link && !running ? '' : 'disabled'}>Run 12 months</button>
        <div class="ol__prices">${M().TIERS.map((t, i) => `<div class="ol-price"><span>${t.t}</span><button type="button" data-p="${i}:-50">−</button><b>${rupees(list()[i].price)}</b><button type="button" data-p="${i}:50">+</button></div>`).join('')}</div>
        ${x.runs.map((p, i) => `<button type="button" class="ol-result${p.ok ? ' is-ok' : ' is-bad'}${x.kept === key(p) ? ' is-kept' : ''}" data-keep="${i}" ${running || !enough() ? 'disabled' : ''}>${M().MIXES.find((m) => m.id === p.mix).t} + ${M().LINKS.find((l) => l.id === p.link).t}<small>${p.ok ? 'Survives' : 'Struggles'} · ${p.members} members · ${rupees(p.cash)}</small></button>`).join('')}
      </div></div>`;
    el.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { x.mix = b.dataset.m; save(); }));
    el.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { x.link = b.dataset.l; save(); }));
    el.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
      const [i, v] = b.dataset.p.split(':').map(Number);
      list()[i].price = Math.min(900, Math.max(100, list()[i].price + v));
      x.runs = []; x.kept = null; ctx.feedback('New prices: run the year again.', 'info'); save();
    }));
    el.querySelectorAll('[data-keep]').forEach((b) => b.addEventListener('click', () => keep(+b.dataset.keep)));
    el.querySelector('.js-run').addEventListener('click', start);
    ctx.refresh();
  };
  const save = () => { if (running) return; App.State.save(); App.Sound.play('tap'); render(); };

  const start = () => {
    const x = d();
    if (running) return;
    const r = M().run(list(), x.mix, x.link), at = x.runs.findIndex((p) => key(p) === key(r));
    if (at >= 0) x.runs.splice(at, 1);
    x.runs.push(r); x.runs = x.runs.slice(-3); App.State.save(); App.Sound.play('move');
    running = true; month = App.Anim.reduced() ? 12 : 1; render();
    const tick = () => {
      if (month >= 12) {
        running = false; render();
        ctx.feedback(r.ok ? 'This library is still standing after a year.' : 'The money runs short on this plan.', r.ok ? 'ok' : 'bad');
        return;
      }
      month++; render(); timer = setTimeout(tick, 220);
    };
    timer = setTimeout(tick, 220);
  };

  const keep = (i) => {
    const x = d(), r = x.runs[i];
    if (!r.ok) { x.tries++; App.Sound.play('bad'); ctx.feedback('That plan cannot pay its bills. Keep one that survives.', 'bad'); App.State.save(); return; }
    A().award('year:plan', A().pointsFor(x.tries, 30));
    x.kept = key(r); x.plan = { ...r, prices: list().map((t) => t.price) }; App.State.save(); App.Sound.play('ok');
    ctx.feedback('Plan chosen. The library opens on these numbers.', 'ok'); render();
    if (A().yearDone(x)) A().complete('year');
  };

  /* what the hint hand should touch next */
  const target = () => {
    const x = d();
    if (x.kept) return App.$next();
    const good = x.runs.findIndex((p) => p.ok);
    if (enough() && good >= 0) return el.querySelector(`[data-keep="${good}"]`);
    const w = M().winner(list());
    if (!w) {
      const i = list().findIndex((t, k) => t.price !== M().GOOD[k].price);
      if (i >= 0) return el.querySelector(`[data-p="${i}:${list()[i].price < M().GOOD[i].price ? 50 : -50}"]`);
    }
    const tried = x.runs.map(key);
    let plan = w || { mix: 'balanced', link: 'school' };
    if (good >= 0 || tried.includes(`${plan.mix}/${plan.link}`)) plan = { mix: M().MIXES.map((m) => m.id).find((m) => !tried.includes(`${m}/${plan.link}`)) || plan.mix, link: plan.link };
    if (x.mix !== plan.mix) return el.querySelector(`[data-m="${plan.mix}"]`);
    if (x.link !== plan.link) return el.querySelector(`[data-l="${plan.link}"]`);
    return el.querySelector('.js-run');
  };

  App.Activities.year = {
    mount(root, c) { el = root; ctx = c; running = false; month = 12; render(); },
    unmount() { clearTimeout(timer); running = false; },
    progress: () => (d().kept ? 1 : Math.min(2, d().runs.length) * .35),
    guide: () => {
      const x = d();
      if (x.kept) return 'Your plan is set. Press Next.';
      if (!x.mix || !x.link) return 'Choose who to attract and a partner.';
      return enough() ? 'Compare your runs and tap the plan you will keep.' : 'Run the year, then try a different plan to compare.';
    },
    pointer: () => { const snap = JSON.stringify([d(), list()]); return { find: target, done: () => running || JSON.stringify([d(), list()]) !== snap }; },
    hints: () => (d().kept ? ['Press Next to go on.'] : ['Try two different plans and watch the savings bars.', 'A plan survives when savings never drop below zero and month twelve earns money.'])
  };
})();

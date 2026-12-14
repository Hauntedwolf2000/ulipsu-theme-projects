/* Stage 2 – Memberships (design three tiers, then find each break-even on the balance beam by
   adding members until the money they bring in carries the month's costs). */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, M = () => App.Money;
  const d = () => App.State.data('tiers');
  let el, ctx;
  const weighing = () => (d().locked ? d().found.length : -1);
  const rupees = (v) => `₹${v.toLocaleString('en-IN')}`;

  const design = (x) => `<div class="ol-cards">${M().TIERS.map((t, i) => {
    const q = x.list[i];
    return `<div class="ol-card">${App.pic(t.pic)}<p class="ol__big">${t.t}</p>
      <div class="ol-price"><button type="button" data-p="${i}:-50">−</button><b>${rupees(q.price)}</b><button type="button" data-p="${i}:50">+</button></div>
      <div class="ol-perks">${M().PERKS.map((p) => `<button type="button" class="ol-perk${q.perks.includes(p.id) ? ' is-on' : ''}" data-k="${i}:${p.id}">${p.t} +₹${p.v}</button>`).join('')}</div>
      <p class="ol-keep">Costs you ${rupees(M().cost(q))} · keeps <b>${rupees(M().margin(q))}</b></p></div>`;
  }).join('')}</div>
    <button type="button" class="btn btn--accent ol__go js-lock">Print the price board</button>`;

  const beam = (x) => {
    const i = Math.min(x.found.length, 2), t = M().TIERS[i], q = x.list[i], n = x.found.length >= 3 ? M().breakEven(q) : x.count;
    const inc = n * q.price, out = M().FIXED + n * M().cost(q), tilt = Math.max(-9, Math.min(9, (inc - out) / 500));
    return `<div class="ol-scale">
      <div class="ol-beam" style="transform:rotate(${tilt}deg)">
        <div class="ol-pan ol-pan--in"><p>Money in<br><b>${rupees(inc)}</b></p></div>
        <div class="ol-pan ol-pan--out"><p>Money out<br><b>${rupees(out)}</b></p></div></div>
      <div class="ol-pivot"></div></div>
      <div class="ol-weigh">${x.found.length >= 3
        ? `<p class="ol__big">Break-even: ${x.list.map((s, k) => `${M().TIERS[k].t} ${M().breakEven(s)}`).join(' · ')}</p>`
        : `${App.pic(t.pic)}<p class="ol__big">${t.t} members: ${n}</p>
          <div class="ol-price">${[-10, -1, 1, 10].map((v) => `<button type="button" data-n="${v}">${v > 0 ? '+' : ''}${v}</button>`).join('')}</div>
          <button type="button" class="btn btn--accent ol__go js-weigh">This is the fewest that covers it</button>`}
      </div>`;
  };

  const render = () => {
    const x = d();
    el.innerHTML = `<div class="ol ol--tiers">${x.locked ? beam(x) : design(x)}</div>`;
    const save = () => { App.State.save(); App.Sound.play('tap'); render(); };
    el.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { const [i, v] = b.dataset.p.split(':').map(Number); x.list[i].price = Math.min(900, Math.max(100, x.list[i].price + v)); save(); }));
    el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
      const [i, id] = b.dataset.k.split(':'), list = x.list[i].perks;
      list.includes(id) ? list.splice(list.indexOf(id), 1) : list.push(id);
      save();
    }));
    el.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => { x.count = Math.min(400, Math.max(0, x.count + +b.dataset.n)); save(); }));
    el.querySelector('.js-lock')?.addEventListener('click', lock);
    el.querySelector('.js-weigh')?.addEventListener('click', weigh);
    ctx.refresh();
  };

  const lock = () => {
    const x = d(), why = M().tierFault(x.list);
    if (why) {
      x.tries++; App.Sound.play('bad');
      if (x.tries >= A().REVEAL_AFTER) { x.list = M().GOOD.map((t) => ({ price: t.price, perks: t.perks.slice() })); ctx.feedback('Here is a board that works. Print it.', 'info'); }
      else ctx.feedback(why, 'bad');
    } else {
      A().award('tiers:board', A().pointsFor(x.tries, 15));
      x.locked = true; x.tries = 0; App.Sound.play('ok'); ctx.feedback('Three memberships, each worth its price.', 'ok');
    }
    App.State.save(); render();
  };

  const weigh = () => {
    const x = d(), i = weighing(), need = M().breakEven(x.list[i]);
    if (x.count !== need) {
      x.tries++; App.Sound.play('bad');
      if (x.tries >= A().REVEAL_AFTER) { x.count = need; ctx.feedback(`${rupees(M().FIXED)} ÷ ${rupees(M().margin(x.list[i]))} rounds up to ${need}.`, 'info'); }
      else ctx.feedback(x.count < need ? 'The costs still weigh more.' : 'That covers it, but fewer members would too.', 'bad');
    } else {
      A().award(`tiers:${M().TIERS[i].id}`, A().pointsFor(x.tries, 10));
      x.found.push(need); x.count = 0; x.tries = 0; App.Sound.play('ok'); ctx.feedback(`${need} members carry the month.`, 'ok');
    }
    App.State.save(); render();
    if (A().tiersDone(x)) A().complete('tiers');
  };

  /* the next control that moves the board towards one that works */
  const fix = () => {
    const x = d();
    if (!M().tierFault(x.list)) return '.js-lock';
    for (let i = 0; i < 3; i++) {
      const q = x.list[i], g = M().GOOD[i];
      if (q.price !== g.price) return `[data-p="${i}:${q.price < g.price ? 50 : -50}"]`;
      const id = M().PERKS.map((p) => p.id).find((k) => q.perks.includes(k) !== g.perks.includes(k));
      if (id) return `[data-k="${i}:${id}"]`;
    }
    return '.js-lock';
  };

  App.Activities.tiers = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => (d().locked ? .4 : 0) + d().found.length * .2,
    guide: () => (!d().locked ? 'Set a price and perks for each membership, then print the board.' : d().found.length < 3 ? `Add ${M().TIERS[weighing()].t.toLowerCase()} members until the beam stops tipping to the costs.` : 'All three break-even points found. Press Next.'),
    pointer: () => {
      const snap = JSON.stringify(d());
      return {
        find: () => {
          const x = d();
          if (!x.locked) return el.querySelector(fix());
          if (x.found.length >= 3) return App.$next();
          const gap = M().breakEven(x.list[weighing()]) - x.count;
          return el.querySelector(gap === 0 ? '.js-weigh' : `[data-n="${gap >= 10 ? 10 : gap > 0 ? 1 : gap <= -10 ? -10 : -1}"]`);
        },
        done: () => JSON.stringify(d()) !== snap
      };
    },
    hints: () => (!d().locked ? ['Each step up should cost more and give more.', 'Every price must be above what that member costs you.']
      : d().found.length < 3 ? [`Each member keeps ${rupees(M().margin(d().list[weighing()]))} towards ${rupees(M().FIXED)} of monthly bills.`, 'Divide the monthly bills by what one member keeps, and round up.'] : ['Press Next to go on.'])
  };
})();

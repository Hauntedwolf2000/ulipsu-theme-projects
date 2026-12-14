/* Stage 1 – Set up (build the library). Each thing the library needs is moved into the building as a
   monthly cost or a cost that comes with every member; the two meters grow as it is furnished. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, M = () => App.Money;
  const d = () => App.State.data('setup');
  let el, ctx;
  const next = () => M().COSTS.find((c) => !d().placed.includes(c.id));

  const render = () => {
    const x = d(), c = next();
    const room = (per) => M().COSTS.filter((k) => k.per === per && x.placed.includes(k.id)).map((k) => `<div class="ol-item">${App.pic(k.pic)}<p>${k.t}<br><b>₹${k.v.toLocaleString('en-IN')}</b></p></div>`).join('');
    const sum = (per) => M().COSTS.filter((k) => k.per === per && x.placed.includes(k.id)).reduce((s, k) => s + k.v, 0);
    el.innerHTML = `<div class="ol ol--setup">
      <div class="ol__house">
        <div class="ol__roof">Your community library</div>
        <button type="button" class="ol__floor" data-bin="month" ${c ? '' : 'disabled'}><span class="ol__sign">Paid every month<br><b>₹${sum(false).toLocaleString('en-IN')}</b></span><span class="ol__shelf">${room(false)}</span></button>
        <button type="button" class="ol__floor" data-bin="member" ${c ? '' : 'disabled'}><span class="ol__sign">Paid for each member<br><b>₹${sum(true)}</b></span><span class="ol__shelf">${room(true)}</span></button>
      </div>
      <div class="ol__cart">${c ? `${App.pic(c.pic)}<p class="ol__big">${c.t}</p><p>₹${c.v.toLocaleString('en-IN')}</p><p class="ol__tip">Tap the floor where this cost belongs.</p>` : `${App.pic('shed')}<p class="ol__big">Ready to open</p><p>₹${M().FIXED.toLocaleString('en-IN')} a month<br>and ₹${M().BASE} a member</p>`}</div>
    </div>`;
    el.querySelectorAll('[data-bin]').forEach((b) => b.addEventListener('click', () => place(b.dataset.bin)));
    ctx.refresh();
  };

  const place = (bin) => {
    const x = d(), c = next();
    if (!c) return;
    const want = c.per ? 'member' : 'month';
    if (bin !== want) {
      x.tries++; App.Sound.play('bad');
      if (x.tries < A().REVEAL_AFTER) { ctx.feedback(`Would ${c.t.toLowerCase()} change if one more member joined?`, 'bad'); App.State.save(); return; }
      ctx.feedback(c.per ? `${c.t} grows with every member.` : `${c.t} stays the same however many join.`, 'info');
    } else App.Sound.play('ok');
    A().award(`setup:${c.id}`, A().pointsFor(x.tries, 5));
    x.placed.push(c.id); x.tries = 0; App.State.save(); render();
    if (A().setupDone(x)) A().complete('setup');
  };

  App.Activities.setup = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => d().placed.length / M().COSTS.length,
    guide: () => (next() ? `Where does "${next().t}" go: every month, or each member?` : 'Your costs are built in. Press Next.'),
    pointer: () => {
      const snap = JSON.stringify(d());
      return { find: () => (next() ? el.querySelector(`[data-bin="${next().per ? 'member' : 'month'}"]`) : App.$next()), done: () => JSON.stringify(d()) !== snap };
    },
    hints: () => (next() ? ['Imagine ten more people join. Does this bill get bigger?', 'A bill that does not change is paid every month.'] : ['Press Next to go on.'])
  };
})();

/* Stage 2 – Build the casing (protect the circuit). Every part changes the four meters at once, so the
   learner trades weight against strength and light until all the adventure's targets are met. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, L = () => App.Lab;
  const d = () => App.State.data('casing');
  let el, ctx;

  const meters = (s) => { const t = L().targets(); return Object.keys(t).map((k) => `<div class="tl-meter${s[k] >= t[k] ? ' is-ok' : ''}"><span>${L().NAME[k]}</span><i><u style="width:${Math.min(10, s[k]) * 10}%"></u><em style="left:${t[k] * 10}%"></em></i><b>${s[k]}</b></div>`).join(''); };
  const row = (label, key, map) => `<div class="tl-row"><span>${label}</span>${Object.entries(map).map(([id, m]) => `<button type="button" class="tl-opt${d().c[key] === id ? ' is-on' : ''}" data-k="${key}:${id}">${m.t}</button>`).join('')}</div>`;

  const render = () => {
    const x = d(), c = x.c, b = L().BODY[c.body];
    el.innerHTML = `<div class="tl tl--casing">
      <div class="tl__rack">
        ${row('Body', 'body', L().BODY)}
        <div class="tl-row"><span>Batteries</span>${[1, 2, 3].map((n) => `<button type="button" class="tl-opt${c.cells === n ? ' is-on' : ''}" data-k="cells:${n}">${n}</button>`).join('')}</div>
        ${row('Reflector', 'reflect', L().REFLECT)}${row('Grip', 'grip', L().GRIP)}${row('Switch', 'sw', L().SWITCH)}
      </div>
      <div class="tl__view">
        <div class="tl__build">${b ? App.pic(b.pic, '', 'tl__body') : App.pic('switch', '', 'tl__body')}
          <div class="tl__cells">${Array.from({ length: c.cells }, () => App.pic('battery')).join('')}</div></div>
        ${meters(L().score(c))}
        <button type="button" class="btn btn--accent js-build" ${L().complete(c) && !x.done ? '' : 'disabled'}>${x.done ? 'Prototype built' : 'Build the prototype'}</button>
      </div></div>`;
    el.querySelectorAll('[data-k]').forEach((q) => q.addEventListener('click', () => {
      const [k, v] = q.dataset.k.split(':');
      x.c[k] = k === 'cells' ? +v : v; App.State.save(); App.Sound.play('move'); render();
    }));
    el.querySelector('.js-build').addEventListener('click', build);
    ctx.refresh();
  };
  const build = () => {
    const x = d();
    if (L().passes(x.c)) {
      A().award('casing:build', A().pointsFor(x.tries, 30));
      x.done = true; App.State.save(); App.Sound.play('ok'); ctx.feedback('Every meter reaches its mark. Time to test it for real.', 'ok'); render();
      if (A().casingDone(x)) A().complete('casing');
      return;
    }
    x.tries++; App.Sound.play('bad');
    if (x.tries >= A().REVEAL_AFTER) { x.c = L().answer(); ctx.feedback('This mix reaches every mark. Build it.', 'info'); }
    else {
      const s = L().score(x.c), t = L().targets(), low = Object.keys(t).find((k) => s[k] < t[k]);
      ctx.feedback(`${L().NAME[low]} is below its mark.`, 'bad');
    }
    App.State.save(); render();
  };
  const next = () => {
    const x = d();
    if (L().passes(x.c)) return '.js-build';
    const a = L().answer(), k = ['body', 'cells', 'reflect', 'grip', 'sw'].find((q) => x.c[q] !== a[q]);
    return `[data-k="${k}:${a[k]}"]`;
  };

  App.Activities.casing = {
    mount(root, c) { el = root; ctx = c; if (d().done) d().done = App.Lab.passes(d().c); render(); },
    progress: () => (d().done ? 1 : ['body', 'reflect', 'grip', 'sw'].filter((k) => d().c[k]).length / 5),
    guide: () => (d().done ? 'Prototype ready. Press Next to test it.' : !App.Lab.complete(d().c) ? 'Pick a body, batteries, reflector, grip and switch spot.' : 'Watch the white marks, then build the prototype.'),
    pointer: () => {
      const snap = JSON.stringify(d());
      return { find: () => (d().done ? App.$next() : el.querySelector(next())), done: () => JSON.stringify(d()) !== snap };
    },
    hints: () => (d().done ? ['Press Next to go on.'] : ['A stronger body is often heavier. Look at two meters together.', 'Find one part that lifts the low meter without sinking another.'])
  };
})();

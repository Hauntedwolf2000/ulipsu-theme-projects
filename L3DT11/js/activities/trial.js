/* Stage 3 – Test it (drop, carry, cold hands and blackout). Each test plays out on the learner's own
   prototype; the blackout test darkens the tent and shows how far its beam really reaches. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, L = () => App.Lab;
  const d = () => App.State.data('trial');
  const c = () => App.State.data('casing').c;
  let el, ctx, timer = 0, busy = null;
  const next = () => L().TESTS.find((t) => !d().passed.includes(t.id));
  const RESULT = { drop: 'It hit the floor and still works.', carry: 'It slips into the bag with room to spare.', glove: 'Switched on first time with cold fingers.', dark: 'The beam reaches the far side of the tent.' };

  const render = () => {
    const x = d(), t = next(), s = L().score(c()), dark = busy === 'dark' || (!t && !busy);
    el.innerHTML = `<div class="tl tl--trial">
      <div class="tl__arena${dark ? ' is-dark' : ''}${busy ? ` is-${busy}` : ''}">
        ${dark ? `<div class="tl__beam" style="width:${s.brightness * 8}%"></div>` : ''}
        ${App.pic('camptent', '', 'tl__tent')}
        <div class="tl__torch">${App.pic('torch')}</div>
        <div class="tl__camper">${App.Avatar.svg('leo', { mood: t ? (busy ? 'think' : 'neutral') : 'happy' })}</div>
      </div>
      <div class="tl__tests">${L().TESTS.map((q) => {
        const ok = x.passed.includes(q.id), open = t && t.id === q.id;
        return `<button type="button" class="tl-test${ok ? ' is-ok' : ''}" data-r="${q.id}" ${open && !busy ? '' : 'disabled'}><b>${q.t}</b><small>${ok ? `Passed · ${L().NAME[q.m]} ${s[q.m]}` : open ? 'Run it' : 'Waiting'}</small></button>`;
      }).join('')}</div></div>`;
    el.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => run(b.dataset.r)));
    ctx.refresh();
  };
  const run = (id) => {
    if (busy) return;
    busy = id; App.Sound.play('move'); render();
    timer = setTimeout(() => {
      const x = d();
      busy = null; x.passed.push(id);
      A().award(`trial:${id}`, 10); App.State.save(); App.Sound.play('ok'); ctx.feedback(RESULT[id], 'ok'); render();
      if (A().trialDone(x)) A().complete('trial');
    }, App.Anim.reduced() ? 1 : 1600);
  };

  App.Activities.trial = {
    mount(root, k) { el = root; ctx = k; busy = null; render(); },
    unmount() { clearTimeout(timer); busy = null; },
    progress: () => d().passed.length / 4,
    guide: () => (next() ? `Run the ${next().t.toLowerCase()} on your prototype.` : 'All four tests passed. Press Next.'),
    pointer: () => {
      const snap = JSON.stringify(d());
      return { find: () => (next() ? el.querySelector(`[data-r="${next().id}"]`) : App.$next()), done: () => !!busy || JSON.stringify(d()) !== snap };
    },
    hints: () => (next() ? ['Tap the lit test.'] : ['Press Next to go on.'])
  };
})();

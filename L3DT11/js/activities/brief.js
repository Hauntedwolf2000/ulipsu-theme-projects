/* Brief – the branching choices (App.Path.BRIEF). One step per screen,
   three option cards each; every later stage is built from these choices.
   Shared shell: change the choices in path.js, not here. */
(() => {
  'use strict';
  const App = window.App;
  let el, ctx, step = 0;
  const P = () => App.State.get().path;
  const steps = () => App.Path.BRIEF;
  const cur = () => steps()[step];

  const art = (a) => (!a ? '' : a.startsWith('avatar:') ? App.Avatar.svg(a.slice(7), { mood: 'happy' }) : App.pic(a));

  const render = () => {
    const st = cur(), p = P();
    const opts = st.options.map((o, i) => `<button type="button" class="opt opt--n${i + 1}${p[st.key] === o.id ? ' is-on' : ''}" data-id="${o.id}" aria-pressed="${p[st.key] === o.id}">
        <span class="opt__num">${i + 1}</span>
        <span class="opt__art${o.art && o.art.startsWith('avatar:') ? ' opt__art--avatar' : ' opt__art--idea'}">${art(o.art)}</span>
        <span class="opt__title">${App.esc(o.title)}</span><span class="opt__text">${App.esc(o.note)}</span></button>`).join('');
    el.innerHTML = `<div class="decide brief"><div class="decide__head"><p class="decide__kicker">${App.esc(st.kicker || '')}</p><h2 class="decide__ask">${App.esc(st.ask)}</h2></div><div class="decide__opts">${opts}</div></div>`;
    el.querySelectorAll('.opt').forEach((b, i) => {
      b.addEventListener('click', () => { P()[st.key] = b.dataset.id; App.State.save(); App.Sound.play('tap'); render(); ctx.refresh(); });
      App.Anim.rise(b, i * 70);
    });
  };

  const lockIn = () => {
    if (step < steps().length - 1) { step++; App.Sound.play('ok'); render(); ctx.refresh(); return; }
    const s = App.State.get();
    s.unlocked = Math.max(s.unlocked, 2);
    App.State.save();
    App.Sound.play('deal');
    App.Nav.go(2);
  };

  App.Activities.brief = {
    mount(root, c) { el = root; ctx = c; step = 0; while (step < steps().length - 1 && P()[cur().key]) step++; render(); },
    guide: () => (P()[cur().key] ? 'Good choice! Press the button to go on.' : 'Tap the card you want.'),
    progress: () => (step + (P()[cur().key] ? 1 : 0)) / steps().length,
    pointer: () => {
      const snap = JSON.stringify([P(), step]);
      return {
        find: () => (P()[cur().key] ? App.$next() : el.querySelector('.opt')),
        done: () => JSON.stringify([P(), step]) !== snap
      };
    },
    hints: () => ['Every card works: pick the one you like most.', 'Your choice changes what you meet in every stage.'],
    cta: () => ({ label: step < steps().length - 1 ? 'Next' : 'Lock in choice', enabled: !!P()[cur().key], action: lockIn }),
    back: () => { if (step > 0) { step--; render(); ctx.refresh(); return true; } return false; }
  };
})();

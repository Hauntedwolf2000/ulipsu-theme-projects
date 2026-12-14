/* Stage 3 – Show night (final touches and performance). The learner sets the stage light that matches
   each scene's feeling, raises the curtain and watches the audience follow their script. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, P = () => App.Play;
  const d = () => App.State.data('show');
  const WANT = ['grey', 'amber', 'gold'];
  let el, ctx, timer = 0, at = -1;
  const words = (k) => { const l = App.State.data('script').lines[k]; return `${P().TRAITS[l.open].open} ${P().story().lines[Math.floor(k / 3)][k % 3][l.say]}`; };
  const lit = () => WANT.every((w, i) => d().light[i] === w);

  const render = () => {
    const x = d(), playing = at >= 0, scene = playing ? Math.floor(at / 3) : Math.min(2, x.light.length);
    const light = P().LIGHTS.find((l) => l.id === (playing ? x.light[scene] : x.light[x.light.length - 1]));
    el.innerHTML = `<div class="ply ply--show">
      <div class="ply-theatre" style="--light:${light ? light.c : '#3a2440'}">
        <div class="ply-curtain${playing || x.done ? ' is-open' : ''}"></div>
        ${P().CAST.map((c, i) => `<div class="ply-actor ply-actor--${i}${playing && at % 3 === i ? ' is-talking' : ''}">${playing && at % 3 === i ? `<p class="ply-bubble">${words(at)}</p>` : ''}${App.pic(c.id)}</div>`).join('')}
        <div class="ply-crowd">${App.pic('audience')}</div>
        <div class="ply-meter"><i style="height:${x.done ? 100 : playing ? (at + 1) / 9 * 100 : 0}%"></i></div>
      </div>
      <div class="ply-desk">${x.done ? '<p class="ply-name">Standing ovation! Every voice sounded unique and the story was easy to follow.</p>'
        : playing ? `<p class="ply-name">Scene ${scene + 1}: ${P().SCENES[scene]}</p><button type="button" class="btn btn--accent js-up" disabled>Show in progress</button>`
          : P().SCENES.map((t, i) => `<div class="ply-cue"><span>${i + 1}. ${t}</span>${P().LIGHTS.map((l) => `<button type="button" class="ply-light${x.light[i] === l.id ? ' is-on' : ''}" data-s="${i}:${l.id}" style="--c:${l.c}">${l.t}</button>`).join('')}</div>`).join('') +
            `<button type="button" class="btn btn--accent ply__go js-up" ${x.light.filter(Boolean).length === 3 ? '' : 'disabled'}>Raise the curtain</button>`}
      </div></div>`;
    el.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
      const [i, l] = b.dataset.s.split(':');
      x.light[+i] = l; App.State.save(); App.Sound.play('tap'); render();
    }));
    el.querySelector('.js-up')?.addEventListener('click', up);
    ctx.refresh();
  };
  const up = () => {
    const x = d();
    if (!lit()) {
      x.tries++; App.Sound.play('bad');
      if (x.tries >= A().REVEAL_AFTER) { x.light = WANT.slice(); ctx.feedback('The lights now follow the feeling of each scene.', 'info'); }
      else ctx.feedback('One light fights the feeling of its scene.', 'bad');
      App.State.save(); render(); return;
    }
    A().award('show:light', A().pointsFor(x.tries, 20));
    App.Sound.play('move'); at = 0; render();
    const ms = App.Anim.reduced() ? 1 : 1500;
    const tick = () => {
      at++;
      if (at < 9) { render(); timer = setTimeout(tick, ms); return; }
      at = -1; x.done = true; App.State.save(); App.Sound.play('ok'); ctx.feedback('The audience loved it.', 'ok'); render();
      if (A().showDone(x)) A().complete('show');
    };
    timer = setTimeout(tick, ms);
  };
  const target = () => {
    const i = WANT.findIndex((w, k) => d().light[k] !== w);
    return i < 0 ? '.js-up' : `[data-s="${i}:${WANT[i]}"]`;
  };

  App.Activities.show = {
    mount(root, c) { el = root; ctx = c; at = -1; render(); },
    unmount() { clearTimeout(timer); at = -1; },
    progress: () => (d().done ? 1 : d().light.filter(Boolean).length / 5),
    guide: () => (d().done ? 'What a performance. Press Next.' : at >= 0 ? 'Watch your play.' : 'Pick a light for each scene, then raise the curtain.'),
    pointer: () => {
      const snap = JSON.stringify(d());
      return { find: () => (d().done ? App.$next() : el.querySelector(target())), done: () => at >= 0 || JSON.stringify(d()) !== snap };
    },
    hints: () => (d().done ? ['Press Next to go on.'] : ['A worried scene, a hard-working scene and a happy scene need different light.', 'Grey for trouble, amber for effort, gold for joy.'])
  };
})();

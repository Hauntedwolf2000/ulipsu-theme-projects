/* Stage 1 – Cast (introduce your characters). The learner gives each puppet its own personality;
   the puppet shows how it will talk and move. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, P = () => App.Play;
  const d = () => App.State.data('cast');
  let el, ctx;
  const distinct = () => new Set(Object.values(d().trait)).size === 3 && Object.keys(d().trait).length === 3;

  const render = () => {
    const x = d();
    el.innerHTML = `<div class="ply ply--cast">
      ${P().CAST.map((c) => {
        const k = x.trait[c.id], t = P().TRAITS[k];
        return `<div class="ply-booth${k ? ` is-${k}` : ''}">
          <p class="ply-say">${t ? `${t.open} <em>(${t.mark})</em>` : '…'}</p>
          <div class="ply-doll">${App.pic(c.id)}</div>
          <p class="ply-name">${c.t}</p>
          <div class="ply-traits">${Object.entries(P().TRAITS).map(([id, q]) => `<button type="button" class="ply-trait${k === id ? ' is-on' : ''}" data-c="${c.id}:${id}" ${x.done ? 'disabled' : ''}>${q.t}</button>`).join('')}</div></div>`;
      }).join('')}
      <button type="button" class="btn btn--accent ply__go js-cast" ${Object.keys(x.trait).length === 3 && !x.done ? '' : 'disabled'}>${x.done ? 'Cast is ready' : 'Open the script'}</button></div>`;
    el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
      const [id, k] = b.dataset.c.split(':');
      x.trait[id] = k; App.State.save(); App.Sound.play('tap'); render();
    }));
    el.querySelector('.js-cast').addEventListener('click', lock);
    ctx.refresh();
  };
  const lock = () => {
    const x = d();
    if (distinct()) {
      A().award('cast:three', A().pointsFor(x.tries, 20));
      x.done = true; App.State.save(); App.Sound.play('ok'); ctx.feedback('Three puppets, three different voices.', 'ok'); render();
      if (A().castDone(x)) A().complete('cast');
      return;
    }
    x.tries++; App.Sound.play('bad');
    if (x.tries >= A().REVEAL_AFTER) { x.trait = { crow: 'funny', rabbit: 'confident', turtle: 'shy' }; ctx.feedback('Here are three different voices.', 'info'); }
    else ctx.feedback('Two puppets would sound the same. Make each one different.', 'bad');
    App.State.save(); render();
  };
  const next = () => {
    const x = d();
    if (distinct()) return '.js-cast';
    const used = [];
    for (const c of P().CAST) {
      const k = x.trait[c.id];
      if (!k || used.includes(k)) return `[data-c="${c.id}:${Object.keys(P().TRAITS).find((t) => !Object.values(x.trait).includes(t))}"]`;
      used.push(k);
    }
    return '.js-cast';
  };

  App.Activities.cast = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => (d().done ? 1 : Object.keys(d().trait).length / 4),
    guide: () => (d().done ? 'Your cast is ready. Press Next to write.' : Object.keys(d().trait).length < 3 ? 'Give every puppet its own personality.' : 'Happy with them? Open the script.'),
    pointer: () => {
      const snap = JSON.stringify(d());
      return { find: () => (d().done ? App.$next() : el.querySelector(next())), done: () => JSON.stringify(d()) !== snap };
    },
    hints: () => (d().done ? ['Press Next to go on.'] : ['A play is livelier when its characters think differently.', 'No two puppets should share a personality.'])
  };
})();

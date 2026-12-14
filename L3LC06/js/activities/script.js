/* Stage 2 – Script (write the dialogue). Each line is built from two strips: how this character would
   begin, and what they say. A rehearsal of the scene shows which lines lose the audience. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, P = () => App.Play;
  const d = () => App.State.data('script');
  const N = 9;
  let el, ctx;
  const scene = () => Math.min(2, d().scenes);
  const id = (s, i) => s * 3 + i;
  const lineOk = (k) => { const l = d().lines[k]; return !!l && l.open === App.State.data('cast').trait[P().CAST[k % 3].id] && l.say === 0; };
  const written = (k) => { const l = d().lines[k]; return !!l && l.open != null && l.say != null; };
  const cur = () => d().focus;

  const render = () => {
    const x = d(), s = scene(), over = x.scenes >= 3, k = cur(), who = P().CAST[k % 3], line = x.lines[k] || {};
    const words = P().story().lines[s];
    el.innerHTML = `<div class="ply ply--script">
      <div class="ply-page"><p class="ply-title">${P().story().t} · ${over ? 'Script complete' : `Scene ${s + 1}: ${P().SCENES[s]}`}</p>
        ${P().CAST.map((c, i) => {
          const j = id(s, i), l = x.lines[j] || {}, flag = x.flag.includes(j);
          return `<button type="button" class="ply-line${!over && k === j ? ' is-on' : ''}${flag ? ' is-flag' : ''}" data-l="${j}" ${over ? 'disabled' : ''}>
            ${App.pic(c.id)}<span><b>${c.t.split(' ')[0].toUpperCase()}</b> <i>(${P().traitOf(c.id).t.toLowerCase()})</i><br>
            ${l.open ? P().TRAITS[l.open].open : '<u>opening</u>'} ${l.say != null ? words[i][l.say] : '<u>what they say</u>'}</span></button>`;
        }).join('')}
      </div>
      <div class="ply-strips">${over ? `${App.pic('scriptbook')}<p class="ply-name">Three scenes written. Time to perform.</p>`
        : `<p class="ply-lab">How does ${who.t.split(' ')[0]} begin?</p>
          <div class="ply-opens">${Object.entries(P().TRAITS).map(([t, q]) => `<button type="button" class="ply-strip${line.open === t ? ' is-on' : ''}" data-o="${t}">${q.open}</button>`).join('')}</div>
          <p class="ply-lab">What do they say?</p>
          ${(k % 2 ? [1, 0] : [0, 1]).map((v) => `<button type="button" class="ply-strip${line.say === v ? ' is-on' : ''}" data-w="${v}">${words[k % 3][v]}</button>`).join('')}
          <button type="button" class="btn btn--accent ply__go js-reh" ${[0, 1, 2].every((i) => written(id(s, i))) ? '' : 'disabled'}>Rehearse the scene</button>`}
      </div></div>`;
    el.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { x.focus = +b.dataset.l; App.State.save(); App.Sound.play('tap'); render(); }));
    el.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => put('open', b.dataset.o)));
    el.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => put('say', +b.dataset.w)));
    el.querySelector('.js-reh')?.addEventListener('click', rehearse);
    ctx.refresh();
  };
  const put = (key, v) => {
    const x = d(), k = cur();
    x.lines[k] = { ...(x.lines[k] || {}), [key]: v };
    x.flag = x.flag.filter((j) => j !== k);
    if (written(k)) { const gap = [0, 1, 2].map((i) => id(scene(), i)).find((j) => !written(j)); if (gap != null) x.focus = gap; }
    App.State.save(); App.Sound.play('move'); render();
  };
  const rehearse = () => {
    const x = d(), s = scene(), bad = [0, 1, 2].map((i) => id(s, i)).filter((k) => !lineOk(k));
    if (bad.length) {
      x.tries++; App.Sound.play('bad'); x.flag = bad; x.focus = bad[0];
      if (x.tries >= A().REVEAL_AFTER) {
        bad.forEach((k) => { x.lines[k] = { open: App.State.data('cast').trait[P().CAST[k % 3].id], say: 0 }; });
        x.flag = []; ctx.feedback('The flagged lines are rewritten. Read them, then rehearse.', 'info');
      } else {
        const off = bad.some((k) => x.lines[k].say !== 0);
        ctx.feedback(off ? 'The audience lost the story at a red line.' : 'A red line does not sound like that character.', 'bad');
      }
      App.State.save(); render(); return;
    }
    A().award(`script:${s}`, A().pointsFor(x.tries, 20));
    x.scenes++; x.tries = 0; x.flag = []; x.focus = Math.min(N - 1, x.scenes * 3); App.State.save(); App.Sound.play('ok');
    ctx.feedback('The scene flows and every voice is clear.', 'ok'); render();
    if (A().scriptDone(x)) A().complete('script');
  };
  /* the next strip the hint hand should tap */
  const target = () => {
    const x = d(), s = scene(), k = [0, 1, 2].map((i) => id(s, i)).find((j) => !lineOk(j));
    if (k == null) return '.js-reh';
    if (cur() !== k) return `[data-l="${k}"]`;
    const want = App.State.data('cast').trait[P().CAST[k % 3].id];
    return (x.lines[k] || {}).open !== want ? `[data-o="${want}"]` : '[data-w="0"]';
  };

  App.Activities.script = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => d().scenes / 3,
    guide: () => (d().scenes >= 3 ? 'The script is done. Press Next.' : `Build a line for each puppet in scene ${scene() + 1}, then rehearse.`),
    pointer: () => {
      const snap = JSON.stringify(d());
      return { find: () => (d().scenes >= 3 ? App.$next() : el.querySelector(target())), done: () => JSON.stringify(d()) !== snap };
    },
    hints: () => (d().scenes >= 3 ? ['Press Next to go on.'] : ['Check the word in brackets beside each name. Would they really start like that?', 'Every line should push the story on from the one before.'])
  };
})();

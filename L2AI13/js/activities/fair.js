/* Stage 2 – Fair week (run new days through the tree). The learner carries each day's readings down
   their own tree, gate by gate; the leaf it reaches decides which stall opens. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, T = () => App.Tree;
  const d = () => App.State.data('fair');
  const STALL = { sunny: 'icecream', windy: 'kitestall', rainy: 'umbrellastall', cloudy: 'balloons' };
  const SKY = { sunny: 'sun', rainy: 'raincloud' };
  let el, ctx;
  const def = () => T().WEATHER;
  const tree = () => App.State.data('train').set;
  const days = () => {
    const r = App.rng(App.State.get().seed + 31);
    return ['rainy', 'sunny', 'windy', 'cloudy', App.rng(App.State.get().seed + 32)() > .5 ? 'rainy' : 'sunny'].map((k) => {
      /* a new day of this kind that the learner tree (any threshold they chose) reads correctly */
      let w = T().day(r, k);
      for (let i = 0; i < 60 && T().labelOf(def(), T().walk(def(), tree(), w)) !== k; i++) w = T().day(r, k);
      return w;
    });
  };
  const today = () => days()[d().day];
  /* where the day has got to */
  const node = () => d().path.reduce((id, side) => def().nodes[id][side], 'g0');
  const atLeaf = () => !T().isGate(def(), node());

  const render = () => {
    const x = d(), over = x.day >= 5, row = over ? days()[4] : today(), id = over ? T().walk(def(), tree(), row) : node(), leaf = over || atLeaf();
    const kind = leaf ? T().labelOf(def(), id) : null;
    const read = Object.entries(def().features).map(([k, m]) => `<p class="st-read"><span>${m.t}</span><b>${row[k]}${m.u}</b></p>`).join('');
    el.innerHTML = `<div class="st st--fair">
      <div class="st__station">${App.pic('mast')}<p class="st__day">${over ? 'Week done' : `Day ${x.day + 1} of 5`}</p>${read}</div>
      <div class="st__beach${kind ? ` is-${kind}` : ''}">
        ${T().svg(def(), { set: tree(), focus: id })}
        <div class="st__stalls">${Object.entries(STALL).map(([k, pic]) => `<div class="st__stall${kind === k ? ' is-open' : ''}">${App.pic(pic)}</div>`).join('')}</div>
        ${kind && SKY[kind] ? App.pic(SKY[kind], '', 'st__weather') : ''}
      </div>
      <div class="st__bench st__bench--row">${over ? '<p class="st__aim">Five days forecast. Your tree kept the fair dry and busy.</p>'
        : leaf ? `<p class="st__aim">Forecast: <b>${T().LABEL[kind].t}</b>. The ${T().LABEL[kind].t.toLowerCase()} stall opens.</p><button type="button" class="btn btn--accent st__go js-open">Open the gates</button>`
          : `<p class="st__aim">${T().ask(def(), tree()[id])}</p><button type="button" class="st__chip st__yn" data-s="yes">Yes</button><button type="button" class="st__chip st__yn" data-s="no">No</button>`}
      </div></div>`;
    el.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => answer(b.dataset.s)));
    el.querySelector('.js-open')?.addEventListener('click', open);
    ctx.refresh();
  };

  const right = () => (today()[tree()[node()].f] > tree()[node()].t ? 'yes' : 'no');
  const answer = (side) => {
    const x = d(), want = right(), c = tree()[node()];
    if (side !== want) {
      x.tries++; App.Sound.play('bad');
      if (x.tries < A().REVEAL_AFTER) { ctx.feedback(`Compare the ${def().features[c.f].t.toLowerCase()} reading with ${c.t}.`, 'bad'); App.State.save(); return; }
      ctx.feedback(`It is ${want}: the reading is ${today()[c.f]}.`, 'info');
    } else App.Sound.play('move');
    x.path.push(want); App.State.save(); render();
  };
  const open = () => {
    const x = d();
    A().award(`fair:${x.day}`, A().pointsFor(x.tries, 10));
    x.day++; x.path = []; x.tries = 0; App.State.save(); App.Sound.play('ok');
    ctx.feedback('Forecast matched the sky. Visitors stayed happy.', 'ok');
    render();
    if (A().fairDone(x)) A().complete('fair');
  };

  App.Activities.fair = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => d().day / 5,
    guide: () => (d().day >= 5 ? 'The week is over. Press Next.' : atLeaf() ? 'The day reached a leaf. Open the gates.' : 'Read the station board and answer this gate.'),
    pointer: () => {
      const snap = JSON.stringify(d());
      return {
        find: () => (d().day >= 5 ? App.$next() : el.querySelector(atLeaf() ? '.js-open' : `[data-s="${right()}"]`)),
        done: () => JSON.stringify(d()) !== snap
      };
    },
    hints: () => (d().day >= 5 ? ['Press Next to go on.'] : atLeaf() ? ['Press Open the gates.'] : ['Find the reading the gate names on the station board.', 'Is that number more than the one in the gate?'])
  };
})();

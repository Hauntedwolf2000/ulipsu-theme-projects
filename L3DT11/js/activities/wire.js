/* Stage 1 – Wire it (set up the electrical connection). The learner lays wires terminal to terminal on
   the bench, then flips the switch: only a complete single loop lights the bulb. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess;
  const d = () => App.State.data('wire');
  const POS = { 'b+': [330, 250], 'b-': [130, 250], s1: [460, 90], s2: [620, 90], l1: [800, 250], l2: [960, 250] };
  const PART = { b: 'battery', s: 'switch', l: 'bulb' };
  const ANSWER = [['b+', 's1'], ['s2', 'l1'], ['l2', 'b-']];
  let el, ctx, pick = null;
  const used = (t) => d().wires.findIndex((w) => w.includes(t));
  const other = (t) => t[0] + { '+': '-', '-': '+', 1: '2', 2: '1' }[t[1]];
  /* walk the loop from the battery plus: every wire then every part, back to the battery minus */
  const loop = () => {
    let at = 'b+';
    const seen = new Set();
    for (let i = 0; i < 4; i++) {
      const w = d().wires.find((q) => q.includes(at));
      if (!w) return false;
      const to = w[0] === at ? w[1] : w[0];
      if (to === 'b-') return seen.has('s') && seen.has('l');
      seen.add(to[0]); at = other(to);
    }
    return false;
  };
  const short = () => d().wires.some((w) => w.includes('b+') && w.includes('b-'));

  const render = () => {
    const x = d(), lit = x.on;
    const wires = x.wires.map(([a, b]) => { const p = POS[a], q = POS[b]; return `<path class="tl-wire${lit ? ' is-live' : ''}" d="M${p[0]} ${p[1]}C${p[0]} ${Math.max(p[1], q[1]) + 90} ${q[0]} ${Math.max(p[1], q[1]) + 90} ${q[0]} ${q[1]}"/>`; }).join('');
    el.innerHTML = `<div class="tl tl--wire">
      <div class="tl__mat">
        <svg class="tl-svg" viewBox="0 0 1090 400" preserveAspectRatio="none">${lit ? '<circle class="tl-glow" cx="880" cy="190" r="150"/>' : ''}${wires}</svg>
        ${[['battery', 130, 190, 200], ['switch', 460, 30, 160], ['bulb', 800, 190, 160]].map(([p, x0, y0, w]) => `<div class="tl__part" style="left:${x0 / 10.9}%;top:${y0 / 4}%;width:${w / 10.9}%">${App.pic(p)}</div>`).join('')}
        ${Object.entries(POS).map(([t, p]) => `<button type="button" class="tl-term${pick === t ? ' is-on' : ''}${used(t) >= 0 ? ' is-used' : ''}" data-t="${t}" style="left:${p[0] / 10.9}%;top:${p[1] / 4}%" aria-label="${PART[t[0]]} terminal ${t[1]}">${t[0] === 'b' ? (t[1] === '+' ? '+' : '−') : ''}</button>`).join('')}
      </div>
      <div class="tl__strip"><p>${x.done ? 'The loop is closed and the bulb shines.' : pick ? 'Now tap the terminal to join it to.' : `${x.wires.length} of 3 wires. Tap a terminal; tap a wired one to pull its wire.`}</p>
        <button type="button" class="btn btn--accent js-flip" ${x.wires.length === 3 && !x.done ? '' : 'disabled'}>Flip the switch</button></div></div>`;
    el.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => tap(b.dataset.t)));
    el.querySelector('.js-flip').addEventListener('click', flip);
    ctx.refresh();
  };
  const tap = (t) => {
    const x = d();
    if (x.done) return;
    const i = used(t);
    if (i >= 0) { x.wires.splice(i, 1); pick = null; }
    else if (!pick || pick === t) pick = pick === t ? null : t;
    else { x.wires.push([pick, t]); pick = null; }
    App.State.save(); App.Sound.play('tap'); render();
  };
  const flip = () => {
    const x = d();
    if (loop()) {
      A().award('wire:loop', A().pointsFor(x.tries, 30));
      x.on = x.done = true; App.State.save(); App.Sound.play('ok'); ctx.feedback('Current goes right round the loop.', 'ok'); render();
      if (A().wireDone(x)) A().complete('wire');
      return;
    }
    x.tries++; App.Sound.play('bad');
    if (x.tries >= A().REVEAL_AFTER) { x.wires = ANSWER.map((w) => w.slice()); ctx.feedback('Here is one loop that works. Flip the switch.', 'info'); }
    else ctx.feedback(short() ? 'The battery is wired to itself: a short circuit!' : 'No light. The loop is broken somewhere.', 'bad');
    App.State.save(); render();
  };
  /* the next terminal the hint hand should tap */
  const next = () => {
    const x = d();
    if (x.wires.length === 3 && loop()) return '.js-flip';
    const wrong = x.wires.find((w) => !ANSWER.some((a) => a.includes(w[0]) && a.includes(w[1])));
    if (wrong) return `[data-t="${wrong[0]}"]`;
    const want = ANSWER.find((a) => used(a[0]) < 0);
    if (pick && pick !== want[0]) return `[data-t="${pick}"]`;
    return `[data-t="${pick ? want[1] : want[0]}"]`;
  };

  App.Activities.wire = {
    mount(root, c) { el = root; ctx = c; pick = null; render(); },
    progress: () => (d().done ? 1 : d().wires.length / 4),
    guide: () => (d().done ? 'The circuit works. Press Next.' : d().wires.length < 3 ? 'Join the battery, switch and bulb into one loop.' : 'Flip the switch to test your loop.'),
    pointer: () => {
      const snap = JSON.stringify([d(), pick]);
      return { find: () => (d().done ? App.$next() : el.querySelector(next())), done: () => JSON.stringify([d(), pick]) !== snap };
    },
    hints: () => (d().done ? ['Press Next to go on.'] : ['Electricity needs a path out of the battery and back again.', 'Go from one end of the battery, through the switch, through the bulb, to the other end.'])
  };
})();

/* Stage 3 – Load Test (use two sides to find an angle, then prove the bridge).
   The learner sets the access ramp angle from its height and length, sends the chosen vehicle
   across the finished bridge. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, B = () => App.Bridge;
  const d = () => App.State.data('loadtest');
  let el, ctx, raf = 0, driving = false;
  const step = () => { const x = d(); return !x.ramp ? 'ramp' : !x.crossed ? 'drive' : 'done'; };
  const vehicle = () => App.Path.choice('vehicle') || 'bus';
  /* the ramp yard: the ramp hangs from the platform edge at the chosen angle */
  const rampSVG = () => {
    const x = d(), r = B().ramp(), U = 44, top = 70, ground = top + r.h * U, edge = 900;
    let g = `<rect width="1248" height="360" class="by-sky"/><rect y="${ground}" width="1248" height="${360 - ground}" class="by-earth"/>
      <rect x="${edge}" y="${top}" width="348" height="${ground - top}" class="by-pier"/><rect x="${edge}" y="${top - 8}" width="348" height="12" class="by-deck"/>
      <image href="Assets/Images/Objects/${vehicle()}.webp" x="${edge + 90}" y="${top - 88}" width="170" height="80" preserveAspectRatio="xMidYMax meet"/>
      <image href="Assets/Images/Objects/cone.webp" x="${edge + 20}" y="${top - 52}" width="34" height="44"/>
      <text x="${edge + 40}" y="${(top + ground) / 2}" class="by-txt by-len">height ${r.h} m</text>`;
    const a = x.angle;
    if (a) {
      const ex = edge - r.len * U * Math.cos(a * Math.PI / 180), ey = top + r.len * U * Math.sin(a * Math.PI / 180);
      g += `<line class="by-beam${x.ramp ? '' : ' is-bad'}" x1="${edge}" y1="${top}" x2="${ex}" y2="${ey}"/><text x="${edge - 80}" y="${top + 24}" class="by-txt by-ang">${a}°</text>
        <text x="${(edge + ex) / 2 - 40}" y="${(top + ey) / 2 - 8}" class="by-txt by-len">ramp ${r.len} m</text>`;
    } else g += `<line class="by-beam is-ghost" x1="${edge}" y1="${top}" x2="${edge - r.len * U}" y2="${top}"/><text x="${edge - r.len * U / 2}" y="${top - 16}" class="by-txt by-len">ramp ${r.len} m</text>`;
    return `<svg class="by-svg" viewBox="0 0 1248 360" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Access ramp">${g}</svg>`;
  };
  const bridgeSVG = () => {
    const angles = {}, cut = {};
    B().supports().forEach((s) => { angles[s.key] = s.ang; cut[s.key] = s.ans; });
    return B().svg({ angles, cut, ledges: false, vehicle: vehicle(), vx: d().crossed ? 1110 : 20 });
  };

  const render = () => {
    const x = d(), st = step(), r = B().ramp();
    const deck = st === 'ramp'
      ? `<div class="by-card by-card--wide"><p class="by-card__name">Access ramp: ${r.len} m long, climbing ${r.h} m</p>
           <p class="by-card__msg">sin θ = opposite ÷ hypotenuse. &nbsp; sin 30° = 0.5 &nbsp; sin 45° = 0.707 &nbsp; sin 60° = 0.866</p></div>
         <div class="by-card"><p class="by-card__name">Set the ramp angle</p><div class="by-angles">${[30, 45, 60].map((a) => `<button type="button" class="by-angle${x.angle === a ? ' is-on' : ''}" data-g="${a}">${a}°</button>`).join('')}</div></div>`
      : st === 'drive'
        ? `<p class="by__finished">The ramp meets the ground. Time for the real test.</p><button type="button" class="btn btn--accent by__go js-drive" ${driving ? 'disabled' : ''}>Send it across</button>`
        : '<p class="by__finished">Your vehicle crossed. Every beam held.</p>';
    el.innerHTML = `<div class="by"><div class="by__scene">${st === 'ramp' ? rampSVG() : bridgeSVG()}</div><div class="by__deck">${deck}</div></div>`;
    el.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => setRamp(+b.dataset.g)));
    el.querySelector('.js-drive')?.addEventListener('click', drive);
    ctx.refresh();
  };

  const setRamp = (a) => {
    const x = d(), r = B().ramp();
    x.angle = a;
    if (a === r.ang) {
      A().award('loadtest:ramp', A().pointsFor(x.tries, 10));
      x.ramp = true; App.Sound.play('ok'); ctx.feedback(`${r.h} ÷ ${r.len} is the sine of ${a}°. The ramp lands flat.`, 'ok');
    } else {
      x.tries++; App.Sound.play('bad');
      if (x.tries >= A().REVEAL_AFTER) { x.angle = r.ang; x.ramp = true; ctx.feedback(`The angle is ${r.ang}°, because ${r.h} ÷ ${r.len} matches its sine.`, 'info'); }
      else ctx.feedback(a < r.ang ? 'The ramp hangs in the air. It needs to be steeper.' : 'The ramp digs into the ground. It is too steep.', 'bad');
    }
    App.State.save(); render();
  };

  const drive = () => {
    if (driving) return;
    driving = true; App.Sound.play('move');
    const car = el.querySelector('.by-vehicle'), t0 = performance.now(), ms = App.Anim.reduced() ? 1 : 2600;
    el.querySelector('.js-drive').disabled = true;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      car.setAttribute('x', 20 + 1090 * k);
      car.setAttribute('y', -4 + Math.sin(k * Math.PI) * 3);
      if (k < 1) { raf = requestAnimationFrame(tick); return; }
      driving = false; d().crossed = true;
      A().award('loadtest:cross', 10); App.State.save(); App.Sound.play('ok');
      ctx.feedback('It crossed. Every joint held.', 'ok'); render();
      if (A().loadtestDone(d())) A().complete('loadtest');
    };
    raf = requestAnimationFrame(tick);
  };

  App.Activities.loadtest = {
    mount(root, c) { el = root; ctx = c; driving = false; render(); },
    unmount() { cancelAnimationFrame(raf); driving = false; },
    progress: () => ({ ramp: 0, drive: .5, done: 1 })[step()],
    guide: () => ({
      ramp: 'Tap the angle that makes the ramp land exactly on the ground.',
      drive: 'Send your vehicle over the bridge.',
      done: 'Bridge passed. Press Next.'
    })[step()],
    pointer: () => {
      const snap = JSON.stringify(d());
      return {
        find: () => {
          const st = step();
          if (st === 'done') return App.$next();
          return el.querySelector(st === 'ramp' ? `[data-g="${B().ramp().ang}"]` : '.js-drive');
        },
        done: () => JSON.stringify(d()) !== snap || driving
      };
    },
    hints: () => ({
      ramp: ['You know the height and the ramp length. Which ratio uses those two?', 'Divide height by ramp length, then find that number among the sines.'],
      drive: ['Press Send it across.'],
      done: ['Press Next to go on.']
    })[step()]
  };
})();

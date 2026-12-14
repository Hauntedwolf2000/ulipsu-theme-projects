/* bench.js – one loom bench, used by all three stages: thread shelf, code reel, round table.
   The learner loads the colour list, sets the repeats and the turn angle, then runs the loop and
   sees exactly what that code draws, right or wrong. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, L = () => App.Loom;

  App.Bench = (stageId, sidesOf, opts) => {
    const d = () => App.State.data(stageId);
    let el, ctx, raf = 0, running = false;
    const n = () => sidesOf();
    const want = () => 360 / n();
    const ready = () => d().colours.length === n() && new Set(d().colours).size === n() && d().loops === 360 && d().angle === want();
    const step = () => (d().done ? 'done' : d().colours.length < n() ? 'colours' : d().colours.length > n() || new Set(d().colours).size < d().colours.length ? 'fix' : d().loops !== 360 ? 'loops' : d().angle !== want() ? 'angle' : 'run');

    const render = () => {
      const x = d(), N = n();
      el.innerHTML = `<div class="lm">
        <div class="lm__shelf"><p class="lm__label">Thread shelf</p>
          <div class="lm__spools">${L().THREADS.map((t) => `<button type="button" class="lm__spool" data-c="${t.id}" style="--c:${t.hex}" aria-label="Add ${t.id} thread" ${x.done ? 'disabled' : ''}></button>`).join('')}</div>
          <p class="lm__order">${opts.order(N)}</p></div>
        <div class="lm__code">
          <p class="lm__line"><b>colours</b> = [ ${x.colours.map((c, i) => `<button type="button" class="lm__chip" data-rm="${i}" style="--c:${L().hex(c)}" aria-label="Remove ${c}" ${x.done ? 'disabled' : ''}></button>`).join('')}<span class="lm__slot">${x.colours.length ? '' : 'empty'}</span> ]</p>
          <p class="lm__line"><b>for</b> i <b>in</b> range( ${[N, 60, 360].map((v) => `<button type="button" class="lm__pick${x.loops === v ? ' is-on' : ''}" data-l="${v}" ${x.done ? 'disabled' : ''}>${v}</button>`).join('')} ):</p>
          <p class="lm__line lm__in">pen.color( colours[ i % ${x.colours.length || '?'} ] )</p>
          <p class="lm__line lm__in">pen.forward( i )</p>
          <p class="lm__line lm__in">pen.left( <span class="lm__angle">${x.angle}</span> )</p>
          <div class="lm__steps">${[-10, -1, 1, 10].map((v) => `<button type="button" class="lm__pick" data-t="${v}" ${x.done ? 'disabled' : ''}>${v > 0 ? '+' : ''}${v}°</button>`).join('')}</div>
          <button type="button" class="btn btn--accent lm__run js-run" ${x.colours.length && !running ? '' : 'disabled'}>${x.done ? 'Weave again' : 'Run the loom'}</button>
        </div>
        <div class="lm__table"><div class="lm__disc"><canvas class="lm__canvas" width="460" height="460" aria-label="Spiral drawn by your code"></canvas>
          ${App.pic('penarm', '', 'lm__arm')}</div>
          ${opts.extra ? opts.extra(x, N) : ''}</div>
      </div>`;
      const cv = el.querySelector('canvas');
      if (x.run) L().draw(cv, x.run);
      el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { if (x.colours.length < 10) change(() => x.colours.push(b.dataset.c)); }));
      el.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => change(() => x.colours.splice(+b.dataset.rm, 1))));
      el.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => change(() => { x.loops = +b.dataset.l; })));
      el.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => change(() => { x.angle = Math.min(180, Math.max(1, x.angle + +b.dataset.t)); })));
      el.querySelector('.js-run').addEventListener('click', run);
      opts.bind?.(el, x, render);
      ctx.refresh();
    };
    const change = (fn) => { if (running) return; fn(); App.State.save(); App.Sound.play('tap'); render(); };

    const run = () => {
      if (running) return;
      const x = d();
      running = true; x.run = { colours: x.colours.slice(), loops: x.loops || n(), angle: x.angle };
      App.Sound.play('move'); el.querySelector('.js-run').disabled = true;
      const cv = el.querySelector('canvas'), arm = el.querySelector('.lm__arm'), t0 = performance.now(), ms = App.Anim.reduced() ? 1 : 2400;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / ms), at = L().draw(cv, x.run, Math.ceil(x.run.loops * k));
        if (at) { arm.style.left = `${at[0] / 4.6}%`; arm.style.top = `${at[1] / 4.6}%`; }
        if (k < 1) { raf = requestAnimationFrame(tick); return; }
        running = false; arm.style.left = arm.style.top = '';
        judge();
      };
      raf = requestAnimationFrame(tick);
    };

    const judge = () => {
      const x = d(), N = n();
      if (x.done) { render(); return; }
      const why = L().fault(x.run, N);
      if (!why) {
        A().award(`${stageId}:weave`, A().pointsFor(x.tries, 30));
        x.done = true; App.State.save(); App.Sound.play('ok');
        ctx.feedback(`A true ${L().SIDES[N]} spiral: 360 ÷ ${N} = ${want()}°.`, 'ok'); render();
        opts.finish();
        return;
      }
      x.tries++; App.Sound.play('bad');
      if (x.tries >= A().REVEAL_AFTER) {
        x.colours = L().THREADS.slice(0, N).map((t) => t.id); x.loops = 360; x.angle = want();
        ctx.feedback(`Code fixed: ${N} colours, range(360), turn ${want()}°. Run it.`, 'info');
      } else ctx.feedback(why, 'bad');
      App.State.save(); render();
    };

    const target = () => {
      const x = d(), st = step();
      if (st === 'done') return opts.after?.(el, x) || App.$next();
      if (st === 'colours') { const t = L().THREADS.find((q) => !x.colours.includes(q.id)); return el.querySelector(`[data-c="${t.id}"]`); }
      if (st === 'fix') { const dup = x.colours.findIndex((c, i) => x.colours.indexOf(c) !== i); return el.querySelector(`[data-rm="${dup >= 0 ? dup : x.colours.length - 1}"]`); }
      if (st === 'loops') return el.querySelector('[data-l="360"]');
      if (st === 'angle') { const gap = want() - x.angle; return el.querySelector(`[data-t="${gap >= 10 ? 10 : gap > 0 ? 1 : gap <= -10 ? -10 : -1}"]`); }
      return el.querySelector('.js-run');
    };

    return {
      mount(root, c) { el = root; ctx = c; running = false; render(); },
      unmount() { cancelAnimationFrame(raf); running = false; },
      progress: () => (d().done ? 1 : (Math.min(d().colours.length, n()) / n()) * .4 + (d().loops === 360 ? .2 : 0) + (d().angle === want() ? .3 : 0)),
      guide: () => ({
        colours: `Tap threads to fill the colour list (${d().colours.length} of ${n()}).`,
        fix: 'Tap a thread inside the list to take it out: one colour for each side.',
        loops: 'Choose how many times the loop repeats.',
        angle: `Step the turn angle until it suits ${n()} sides.`,
        run: 'Run the loom and watch your code draw.',
        done: 'Woven! Press Next.'
      })[step()],
      pointer: () => { const snap = JSON.stringify(d()); return { find: target, done: () => running || JSON.stringify(d()) !== snap }; },
      hints: () => ({
        colours: ['Count the sides of the shape.', `The list needs ${n()} different colours.`],
        fix: ['Look for two threads alike, or one too many.'],
        loops: ['A short loop stops early. Which number lets the spiral grow?', 'The project uses 360 repeats.'],
        angle: ['Going right round a shape turns you one full circle.', 'Share 360° equally between the corners.'],
        run: ['Press Run the loom.'],
        done: ['Press Next to go on.']
      })[step()],
      ready
    };
  };
})();

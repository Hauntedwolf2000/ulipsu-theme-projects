/* Stage 1 – Blueprint (design with right-angled triangles).
   The learner swings each strut through 30, 45 and 60 degrees; the triangle redraws live and the
   foot moves down the pier until it rests on the rock ledge. Then the blueprint is locked. */
(() => {
  'use strict';
  const App = window.App;
  const A = () => App.Assess, B = () => App.Bridge;
  const d = () => App.State.data('survey');
  let el, ctx;
  const off = () => B().supports().find((s) => d().angles[s.key] !== s.ang);

  const render = () => {
    const x = d(), list = B().supports();
    el.innerHTML = `<div class="by">
      <div class="by__scene">${B().svg({ angles: x.angles, labels: false })}</div>
      <div class="by__deck">
        ${list.map((s) => {
          const c = x.angles[s.key], state = !c ? '' : c === s.ang ? ' is-ok' : ' is-miss';
          const msg = !c ? 'Choose an angle' : c === s.ang ? 'Foot on the ledge' : c < s.ang ? 'Foot above the ledge' : 'Foot below the ledge';
          return `<div class="by-card${state}"><p class="by-card__name">${s.name}</p>
            <div class="by-angles">${[30, 45, 60].map((a) => `<button type="button" class="by-angle${c === a ? ' is-on' : ''}" data-a="${s.key}:${a}" ${x.locked ? 'disabled' : ''}>${a}°</button>`).join('')}</div>
            <p class="by-card__msg">${msg}</p></div>`;
        }).join('')}
        <button type="button" class="btn btn--accent by__go js-lock" ${x.locked ? 'disabled' : ''}>${x.locked ? 'Blueprint locked' : 'Lock blueprint'}</button>
      </div></div>`;
    el.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => {
      const [k, a] = b.dataset.a.split(':');
      x.angles[k] = +a; App.State.save(); App.Sound.play('move'); render();
    }));
    el.querySelector('.js-lock').addEventListener('click', lock);
    ctx.refresh();
  };

  const lock = () => {
    const x = d(), bad = off();
    if (!bad) {
      A().award('survey:main', A().pointsFor(x.tries, 20));
      x.locked = true; App.State.save(); App.Sound.play('ok');
      ctx.feedback('All three struts rest on rock.', 'ok'); render();
      if (A().surveyDone(x)) A().complete('survey');
      return;
    }
    x.tries++; App.Sound.play('bad');
    if (x.tries >= A().REVEAL_AFTER) {
      B().supports().forEach((s) => { x.angles[s.key] = s.ang; });
      ctx.feedback('Here are the angles that reach the ledges. Now lock it.', 'info');
    } else ctx.feedback(`${bad.name} has nothing to push against. Its foot must sit on the ledge.`, 'bad');
    App.State.save(); render();
  };

  App.Activities.survey = {
    mount(root, c) { el = root; ctx = c; render(); },
    progress: () => (d().locked ? 1 : B().supports().filter((s) => d().angles[s.key] === s.ang).length / 4),
    guide: () => {
      if (d().locked) return 'Blueprint locked. Press Next to cut the beams.';
      const s = off();
      return s ? `Tap an angle for the ${s.name.toLowerCase()} and watch where its foot lands.` : 'Every foot is on rock. Lock your blueprint.';
    },
    pointer: () => {
      const snap = JSON.stringify(d());
      return {
        find: () => {
          if (d().locked) return App.$next();
          const s = off();
          return el.querySelector(s ? `[data-a="${s.key}:${s.ang}"]` : '.js-lock');
        },
        done: () => JSON.stringify(d()) !== snap
      };
    },
    hints: () => {
      if (d().locked) return ['Press Next to go on.'];
      const s = off();
      return s ? ['A steeper angle pushes the foot further down the pier.', 'Compare where the foot is with the ledge: above means go steeper.'] : ['Press Lock blueprint.'];
    }
  };
})();

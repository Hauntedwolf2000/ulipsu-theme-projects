/* ==========================================================
   path.js – the learner's brief and the content built from it.
   The learner makes 1-2 choices on the brief screen; the rest
   (teammates' hidden needs, numbers, orders) is seeded per learner
   from App.State.get().seed. Every later stage and the project page
   read from here, so no two learners make the same project.
   ========================================================== */
(() => {
  'use strict';
  const App = window.App;
  const S = () => App.State.get();
  /* a seeded pick that stays the same for this learner after a reload */
  const seeded = (salt, list) => list[Math.floor(App.rng(S().seed + salt)() * list.length)];

  /* PROJECT:BEGIN – this project's own settings; everything outside these marks is the shared shell and must not change */
  const BRIEF = [
    { key: 'site', kicker: 'Step 1 of 2', ask: 'Where will your bridge stand?', options: [
      { id: 'gorge', title: 'Red Gorge', note: 'Steep rock on both banks.', art: 'cliff' },
      { id: 'harbour', title: 'Tug Harbour', note: 'Boats pass underneath.', art: 'boat' },
      { id: 'forest', title: 'Fern Crossing', note: 'A river through the woods.', art: 'tree' }
    ] },
    { key: 'vehicle', kicker: 'Step 2 of 2', ask: 'What must cross it safely?', options: [
      { id: 'bus', title: 'School bus', note: 'Full of pupils.', art: 'bus' },
      { id: 'ambulance', title: 'Ambulance', note: 'It cannot wait.', art: 'ambulance' },
      { id: 'truck', title: 'Supply truck', note: 'The heaviest load.', art: 'truck' }
    ] }
  ];
  const CONTENT = {};
  /* PROJECT:END */

  App.Path = {
    BRIEF,
    ...CONTENT,
    seeded,
    choice: (key) => S().path[key] || null,
    option: (key) => { const step = BRIEF.find((b) => b.key === key); return step ? step.options.find((o) => o.id === S().path[key]) || null : null; },
    briefDone: () => BRIEF.every((b) => !!S().path[b.key])
  };
})();

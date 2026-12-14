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
    { key: 'story', kicker: 'One choice', ask: 'Which story will your puppets tell?', options: [
      { id: 'pond', title: 'The Dry Pond', note: 'A fable about water.', art: 'crow' },
      { id: 'nest', title: 'The Fallen Nest', note: 'A rescue after a storm.', art: 'rabbit' },
      { id: 'race', title: 'The Race Day Quarrel', note: 'A modern team problem.', art: 'turtle' }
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

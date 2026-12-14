/* ==========================================================
   assessment.js – learning validation and scoring rules.
   Activities report learner actions here; only these rules can
   mark a stage complete, so progress cannot be faked by navigation.
   Each rule checks what the learner actually did in the simulation.
   ========================================================== */
(() => {
  'use strict';
  const App = window.App;

  /* PROJECT:BEGIN – this project's own settings; everything outside these marks is the shared shell and must not change */
  const RULES = {
    pentagonDone: (d) => d.done === true && d.colours.length === 5 && d.angle === 72,
    hexagonDone: (d) => d.done === true && d.colours.length === 6 && d.angle === 60,
    commissionDone: (d) => d.done === true && d.run && d.run.angle * d.colours.length === 360
  };
  /* PROJECT:END */

  const Assess = {
    REVEAL_AFTER: 3,    // wrong tries before the correct answer is shown
    ...RULES,

    /* XP: each key is awarded once. Fewer tries = more points. */
    award(key, pts) {
      const s = App.State.get();
      if (s.awards[key] != null) return 0;
      s.awards[key] = pts;
      App.State.save();
      App.Progress?.xpBump(pts);
      return pts;
    },
    /* full points first time, 60% after one wrong try, 30% after two, 0 once the answer was shown */
    pointsFor: (wrong, full = 10) => (wrong <= 0 ? full : wrong === 1 ? Math.round(full * .6) : wrong === 2 ? Math.round(full * .3) : 0),
    attempt(stageId) { const s = App.State.get(); s.attempts[stageId] = (s.attempts[stageId] || 0) + 1; },

    complete(stageId) {
      const s = App.State.get();
      const idx = App.STAGES.findIndex((st) => st.id === stageId);
      const first = !s.completed[stageId];
      s.completed[stageId] = true;
      s.unlocked = Math.max(s.unlocked, idx + 1);
      App.State.save();
      if (first) {
        App.Sound.play('win');
        App.Progress?.celebrate(stageId);
        App.Mission?.show(stageId);
      }
      App.Nav?.refresh();
    },
    allLearningDone() {
      const s = App.State.get();
      return App.STAGES.filter((st) => st.inBar).every((st) => s.completed[st.id]);
    }
  };
  App.Assess = Assess;
})();

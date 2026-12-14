/* ==========================================================
   state.js – single source of truth for learner progress.
   Saved to localStorage so the learner can resume after reload.
   No personal information is stored or transmitted; the optional
   name on the certificate stays in this browser only.
   ========================================================== */
(() => {
  'use strict';
  const App = window.App = window.App || {};
  /* PROJECT:BEGIN – this project's own settings; everything outside these marks is the shared shell and must not change */
  const KEY = 'ulipsu_L3MA19_bridge_v1';
  const PREFIX = 'ulipsu_L3MA19_bridge';

  /* one entry per learning stage: everything the learner did there (simulation variables, tries, results) */
  const freshData = () => ({
    survey: { angles: {}, tries: 0, locked: false },
    fabricate: { ratio: {}, entry: '', cut: {}, built: {}, tries: {} },
    loadtest: { angle: null, tries: 0, ramp: false, crossed: false }
  });
  /* PROJECT:END */

  const defaults = () => ({
    version: 1,
    stage: 0,             // index into App.STAGES
    unlocked: 0,          // highest stage index the learner may open
    completed: {},        // stageId -> true (set only by assessment rules)
    awards: {},           // awardKey -> points (each key awarded once)
    hints: {},            // stageId -> number of hints opened
    attempts: {},         // stageId -> number of checks made
    narrated: {},         // stageId -> the guide has introduced it
    muted: false,
    path: {},             // branching brief: the learner's choices (App.Path.BRIEF keys)
    seed: Math.floor(Math.random() * 1e9),
    data: freshData(),
    shot: null,          // optional small picture of the learner's build for the project page {bg, items}
    finishedAt: null
  });

  const load = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && raw.version === 1) {
        const d = defaults();
        Object.keys(d).forEach((k) => { if (!(k in raw)) raw[k] = d[k]; });
        const fd = freshData();
        Object.keys(fd).forEach((k) => { raw.data[k] = Object.assign(fd[k], raw.data[k] || {}); });
        return raw;
      }
    } catch (e) { /* storage unavailable or corrupt – start fresh */ }
    return defaults();
  };

  let s = load();
  const listeners = [];

  App.State = {
    get: () => s,
    data: (id) => s.data[id],
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore quota / private mode */ }
      listeners.forEach((fn) => fn(s));
    },
    onChange: (fn) => listeners.push(fn),
    xp: () => Object.values(s.awards).reduce((t, v) => t + v, 0),
    /* reset one activity (used by "try again" inside a stage) */
    resetStage(id) {
      s.data[id] = freshData()[id];
      delete s.completed[id];
      Object.keys(s.awards).forEach((k) => { if (k.startsWith(`${id}:`)) delete s.awards[k]; });
      s.finishedAt = null;
      this.save();
    },
    /* start the whole project over: every saved trace of this project is removed; only the sound setting is kept */
    resetAll() {
      const muted = s.muted;
      try { Object.keys(localStorage).forEach((k) => { if (k.startsWith(PREFIX)) localStorage.removeItem(k); }); } catch (e) { /* storage blocked */ }
      s = defaults();
      s.muted = muted;
      this.save();
    }
  };
})();

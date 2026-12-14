/* ==========================================================
   narration.js – every voice-over line Tara says, one clip per line.
   VO Studio (Digital_project/VO_Studio) reads this file: open this
   project folder there to make a clip for each line in your own voice.
   Clips go to vo/<clip id>.mp3 and Tara plays them; a line with no
   clip is spoken by the browser voice. Edit wording here only; after a
   change, make that clip again in VO Studio.
   NARRATION  clip id -> the words (what VO Studio records)
   SCREENS    stage id -> the clips Tara says on that screen, in order
   Rules: one idea per line, 1-2 short sentences, never the same words as
   the on-screen task line, every fact said once in the whole project.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    /* intro: who I am / the situation / your mission / what you will learn / start */
    intro1: "Hi, I'm Tara, the engineer in charge of this yard.",
    intro2: "A flood washed the old bridge away, and the two halves of town cannot reach each other.",
    intro3: "You will design a new bridge from right-angled triangles, cut every beam and test it with a real load.",
    intro4: "On the way you will use sine, cosine and tangent to find lengths that nobody can measure.",
    intro5: "Your numbers decide whether it fits. Press Start when you are ready!",
    n_brief: "Choose your river site and the vehicle your bridge has to carry.",
    n_survey: "Swing each strut until its foot sits on the rock ledge. Only thirty, forty five and sixty degrees will do.",
    n_fabricate: "Pick the ratio that links what you know to what you need, then cut the beam. The crane will show if it fits.",
    n_loadtest: "Last checks: set the access ramp, then send your vehicle across.",
    n_done: "Bridge open! Your certificate and your project page are ready."
  };
  var SCREENS = {
    intro: ['intro1', 'intro2', 'intro3', 'intro4', 'intro5'],
    brief: ['n_brief'],
    survey: ['n_survey'],
    fabricate: ['n_fabricate'],
    loadtest: ['n_loadtest'],
    done: ['n_done']
  };
  /* the app reads App.NARRATION (lines per screen) and App.NARRATION_IDS (clip ids per screen) */
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();

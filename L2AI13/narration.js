/* ==========================================================
   narration.js – every voice-over line Nila says, one clip per line.
   VO Studio (Digital_project/VO_Studio) reads this file: open this
   project folder there to make a clip for each line in your own voice.
   Clips go to vo/<clip id>.mp3 and Nila plays them; a line with no
   clip is spoken by the browser voice. Edit wording here only; after a
   change, make that clip again in VO Studio.
   NARRATION  clip id -> the words (what VO Studio records)
   SCREENS    stage id -> the clips Nila says on that screen, in order
   Rules: one idea per line, 1-2 short sentences, never the same words as
   the on-screen task line, every fact said once in the whole project.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    /* intro: who I am / the situation / your mission / what you will learn / start */
    intro1: "Hi, I'm Nila, and this is my weather station.",
    intro2: "A sudden downpour soaked Ben's fair last week, because nobody saw it coming.",
    intro3: "You will grow a decision tree from recorded days, then use it to run the whole fair week.",
    intro4: "You will find out which readings matter, and how a machine turns them into a forecast.",
    intro5: "Watch the clouds, trust your data, and press Start!",
    n_brief: "Choose the fair you want to look after.",
    n_train: "Each dot is a day we recorded. Build gates that send each kind of weather into its own basket.",
    n_fair: "These days are new. Carry each one down your tree and open the right stall.",
    n_flood: "The river is rising. Grow a flood tree from the river, rain, soil and land readings, then test your alarm.",
    n_done: "Forecasts delivered! Your certificate and project page are ready."
  };
  var SCREENS = {
    intro: ['intro1', 'intro2', 'intro3', 'intro4', 'intro5'],
    brief: ['n_brief'],
    train: ['n_train'],
    fair: ['n_fair'],
    flood: ['n_flood'],
    done: ['n_done']
  };
  /* the app reads App.NARRATION (lines per screen) and App.NARRATION_IDS (clip ids per screen) */
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();

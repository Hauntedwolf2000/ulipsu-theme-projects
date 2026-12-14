/* ==========================================================
   narration.js – every voice-over line Meera says, one clip per line.
   VO Studio (Digital_project/VO_Studio) reads this file: open this
   project folder there to make a clip for each line in your own voice.
   Clips go to vo/<clip id>.mp3 and Meera plays them; a line with no
   clip is spoken by the browser voice. Edit wording here only; after a
   change, make that clip again in VO Studio.
   NARRATION  clip id -> the words (what VO Studio records)
   SCREENS    stage id -> the clips Meera says on that screen, in order
   Rules: one idea per line, 1-2 short sentences, never the same words as
   the on-screen task line, every fact said once in the whole project.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    /* intro: who I am / the situation / your mission / what you will learn / start */
    intro1: "Hello, coder. I'm Meera, and I look after the drawing loom.",
    intro2: "Jo runs a little shop and wants patterns nobody else has, woven by a program you write.",
    intro3: "You will weave a pentagon spiral, then a hexagon, then fill a surprise order.",
    intro4: "You will learn how a list of colours, a for loop and a turn angle work together.",
    intro5: "The loom draws exactly what your code says. Press Start when you are ready!",
    n_brief: "Pick the product your art will go on.",
    n_pentagon: "Load one colour for each side, choose the repeats and set the turn. Then run it and look closely.",
    n_hexagon: "Six sides this time. Decide which parts of your program must change.",
    n_commission: "Here is a shape you have not woven yet. Work out its turn before you run the loom.",
    n_done: "Your patterns are on the shelf! Your certificate and project page are ready."
  };
  var SCREENS = {
    intro: ['intro1', 'intro2', 'intro3', 'intro4', 'intro5'],
    brief: ['n_brief'],
    pentagon: ['n_pentagon'],
    hexagon: ['n_hexagon'],
    commission: ['n_commission'],
    done: ['n_done']
  };
  /* the app reads App.NARRATION (lines per screen) and App.NARRATION_IDS (clip ids per screen) */
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();

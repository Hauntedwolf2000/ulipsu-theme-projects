/* ==========================================================
   narration.js – every voice-over line Kiran says, one clip per line.
   VO Studio (Digital_project/VO_Studio) reads this file: open this
   project folder there to make a clip for each line in your own voice.
   Clips go to vo/<clip id>.mp3 and Kiran plays them; a line with no
   clip is spoken by the browser voice. Edit wording here only; after a
   change, make that clip again in VO Studio.
   NARRATION  clip id -> the words (what VO Studio records)
   SCREENS    stage id -> the clips Kiran says on that screen, in order
   Rules: one idea per line, 1-2 short sentences, never the same words as
   the on-screen task line, every fact said once in the whole project.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    /* intro: who I am / the situation / your mission / what you will learn / start */
    intro1: "Hey, I'm Kiran, and this is my maker bench.",
    intro2: "Leo heads out after dark soon, and a torch from the shop will not do.",
    intro3: "You will wire a light, build a case around it and put it through four tough tests.",
    intro4: "You will learn how a circuit closes, and why every design choice costs something.",
    intro5: "Goggles down, ideas up. Press Start!",
    n_brief: "Pick what your flashlight is for. It changes what it has to do.",
    n_wire: "Join the battery, the switch and the bulb with three wires, then flip the switch.",
    n_casing: "Choose the parts of your case and watch the four meters. Each must reach its white mark.",
    n_trial: "Now find out if it really works. Run each test in turn.",
    n_done: "Your torch passed! The certificate and report are ready."
  };
  var SCREENS = {
    intro: ['intro1', 'intro2', 'intro3', 'intro4', 'intro5'],
    brief: ['n_brief'],
    wire: ['n_wire'],
    casing: ['n_casing'],
    trial: ['n_trial'],
    done: ['n_done']
  };
  /* the app reads App.NARRATION (lines per screen) and App.NARRATION_IDS (clip ids per screen) */
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();

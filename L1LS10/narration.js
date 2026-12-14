/* ==========================================================
   narration.js – every voice-over line Anu says, one clip per line.
   VO Studio (Digital_project/VO_Studio) reads this file: open this
   project folder there to make a clip for each line in your own voice.
   Clips go to vo/<clip id>.mp3 and Anu plays them; a line with no
   clip is spoken by the browser voice. Edit wording here only; after a
   change, make that clip again in VO Studio.
   NARRATION  clip id -> the words (what VO Studio records)
   SCREENS    stage id -> the clips Anu says on that screen, in order
   Rules: one idea per line, 1-2 short sentences, never the same words as
   the on-screen task line, every fact said once in the whole project.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    /* intro: who I am / the situation / your mission / what you will learn / start */
    intro1: "Hi, I'm Anu, your trail guide.",
    intro2: "Kabir wants to climb to the very top, and it takes four whole days.",
    intro3: "You will pack breakfast, lunch and dinner, then walk each day and see how it goes.",
    intro4: "You will learn about carbs, protein and fats, and how to mix them on your plate.",
    intro5: "Boots on! Press Start!",
    n_brief: "Which hill shall we climb?",
    n_pack: "Pick a food for each meal and give it its sticker. Yellow is carbs, blue is protein, green is fats.",
    n_chart: "Count your stickers and build one tower for each colour.",
    n_balance: "Swap meals until every day has all three colours, with no food more than twice.",
    n_done: "You reached the top! Your certificate and tracker are ready."
  };
  var SCREENS = {
    intro: ['intro1', 'intro2', 'intro3', 'intro4', 'intro5'],
    brief: ['n_brief'],
    pack: ['n_pack'],
    chart: ['n_chart'],
    balance: ['n_balance'],
    done: ['n_done']
  };
  /* the app reads App.NARRATION (lines per screen) and App.NARRATION_IDS (clip ids per screen) */
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();

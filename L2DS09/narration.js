/* ==========================================================
   narration.js – every voice-over line Priya says, one clip per line.
   VO Studio (Digital_project/VO_Studio) reads this file: open this
   project folder there to make a clip for each line in your own voice.
   Clips go to vo/<clip id>.mp3 and Priya plays them; a line with no
   clip is spoken by the browser voice. Edit wording here only; after a
   change, make that clip again in VO Studio.
   NARRATION  clip id -> the words (what VO Studio records)
   SCREENS    stage id -> the clips Priya says on that screen, in order
   Rules: one idea per line, 1-2 short sentences, never the same words as
   the on-screen task line, every fact said once in the whole project.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    /* intro: who I am / the situation / your mission / what you will learn / start */
    intro1: "Hi, I'm Priya, on duty in the metro control room.",
    intro2: "Some months our stops overflow, and other months our buses drive around almost empty.",
    intro3: "You will chart a year of passengers, forecast the next three months and plan the buses.",
    intro4: "You will learn to read peaks and dips, draw a trend and give it a high case and a low case.",
    intro5: "Dev is waiting for your plan. Press Start!",
    n_brief: "Pick the route you will plan for.",
    n_trace: "Put each month's count on the big screen, then point to the busiest and the quietest month.",
    n_forecast: "Set a line through the year, give it a band, and let it run three months ahead.",
    n_dispatch: "Send enough buses to cover the high case, without sending more than you need.",
    n_done: "Your timetable is live! The certificate and report are ready."
  };
  var SCREENS = {
    intro: ['intro1', 'intro2', 'intro3', 'intro4', 'intro5'],
    brief: ['n_brief'],
    trace: ['n_trace'],
    forecast: ['n_forecast'],
    dispatch: ['n_dispatch'],
    done: ['n_done']
  };
  /* the app reads App.NARRATION (lines per screen) and App.NARRATION_IDS (clip ids per screen) */
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();

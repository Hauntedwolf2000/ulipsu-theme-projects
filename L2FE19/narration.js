/* ==========================================================
   narration.js – every voice-over line Omar says, one clip per line.
   VO Studio (Digital_project/VO_Studio) reads this file: open this
   project folder there to make a clip for each line in your own voice.
   Clips go to vo/<clip id>.mp3 and Omar plays them; a line with no
   clip is spoken by the browser voice. Edit wording here only; after a
   change, make that clip again in VO Studio.
   NARRATION  clip id -> the words (what VO Studio records)
   SCREENS    stage id -> the clips Omar says on that screen, in order
   Rules: one idea per line, 1-2 short sentences, never the same words as
   the on-screen task line, every fact said once in the whole project.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    /* intro: who I am / the situation / your mission / what you will learn / start */
    intro1: "Hello, I'm Omar, and I love a good book swap.",
    intro2: "Asha has offered a space for a community library, but the bills will arrive every month.",
    intro3: "You will set up the library, design three memberships and run its first year.",
    intro4: "You will find out which costs stay fixed, where break-even sits and how the member mix changes everything.",
    intro5: "Keep the doors open and the readers happy. Press Start!",
    n_brief: "Pick the space your library will use.",
    n_setup: "Move each cost into the building. Is it paid every month, or once for every member?",
    n_tiers: "Design three memberships. Then add members to the beam until each one covers the monthly bills.",
    n_year: "Choose who to attract and a partner, run the year, compare two plans and keep the one that lasts.",
    n_done: "Your library is open! The certificate and project page are yours."
  };
  var SCREENS = {
    intro: ['intro1', 'intro2', 'intro3', 'intro4', 'intro5'],
    brief: ['n_brief'],
    setup: ['n_setup'],
    tiers: ['n_tiers'],
    year: ['n_year'],
    done: ['n_done']
  };
  /* the app reads App.NARRATION (lines per screen) and App.NARRATION_IDS (clip ids per screen) */
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();

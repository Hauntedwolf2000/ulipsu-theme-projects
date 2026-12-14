/* ==========================================================
   narration.js – every voice-over line Mira says, one clip per line.
   VO Studio (Digital_project/VO_Studio) reads this file: open this
   project folder there to make a clip for each line in your own voice.
   Clips go to vo/<clip id>.mp3 and Mira plays them; a line with no
   clip is spoken by the browser voice. Edit wording here only; after a
   change, make that clip again in VO Studio.
   NARRATION  clip id -> the words (what VO Studio records)
   SCREENS    stage id -> the clips Mira says on that screen, in order
   Rules: one idea per line, 1-2 short sentences, never the same words as
   the on-screen task line, every fact said once in the whole project.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    /* intro: who I am / the situation / your mission / what you will learn / start */
    intro1: "Hello! I'm Mira, director of this little puppet theatre.",
    intro2: "The audience is coming, and Sam and I still have no play to perform.",
    intro3: "You will cast three puppets, write their lines scene by scene and put on the show.",
    intro4: "You will learn how the way someone talks shows who they are, and how each line moves a story on.",
    intro5: "Warm up your imagination and press Start!",
    n_brief: "Choose the story your puppets will tell.",
    n_cast: "Give each puppet a different personality. Listen to how each one begins to speak.",
    n_script: "Build every line: how the character starts, and what they say. Then rehearse the scene.",
    n_show: "Match the stage light to the feeling of each scene, then raise the curtain.",
    n_done: "Bravo! Your certificate and script are ready."
  };
  var SCREENS = {
    intro: ['intro1', 'intro2', 'intro3', 'intro4', 'intro5'],
    brief: ['n_brief'],
    cast: ['n_cast'],
    script: ['n_script'],
    show: ['n_show'],
    done: ['n_done']
  };
  /* the app reads App.NARRATION (lines per screen) and App.NARRATION_IDS (clip ids per screen) */
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();

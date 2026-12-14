/* Intro – the title and a scene only; the guide (narrator.js) explains the project aloud.
   Shared shell: change only the PROJECT block (title line and scene). */
(() => {
  'use strict';
  const App = window.App;

  /* PROJECT:BEGIN – this project's own settings; everything outside these marks is the shared shell and must not change */
  const HEADLINE = 'Rain ruined the fair. Can your AI see it coming?';
  /* the scene: the project's characters and objects (AI-generated pictures), no paragraphs of text */
  const scene = () => `<div class="intro__scene st-intro">
      ${App.pic('mast')}
      ${App.pic('raincloud')}
      <div class="st-intro__who">${App.Avatar.svg('ben', { mood: 'sad' })}</div>
      ${App.pic('icecream')}
    </div>`;
  /* PROJECT:END */

  const start = () => {
    const s = App.State.get();
    s.unlocked = Math.max(s.unlocked, 1);
    App.State.save();
    App.Sound.play('open');
    // resume where the learner stopped, otherwise begin with the brief
    App.Nav.go(Math.min(Math.max(1, s.resumeStage || 1), s.unlocked));
  };

  App.Activities.intro = {
    mount(el) {
      el.innerHTML = `<div class="intro"><h2 class="intro__title">${HEADLINE}</h2>${scene()}</div>`;
    },
    guide: () => (App.Narrator?.isOpen() ? '' : 'Press Start to begin.'),
    pointer: () => ({ find: () => App.$next(), done: () => false }),
    hints: () => ['Press the button in the bottom-right corner to begin.'],
    cta: () => ({ label: App.State.get().unlocked > 1 ? 'Continue' : 'Start', enabled: true, action: start })
  };
})();

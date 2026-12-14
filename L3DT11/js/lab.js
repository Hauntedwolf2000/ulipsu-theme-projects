/* lab.js – the flashlight model: parts, the four test scores and the targets set by the adventure. */
(() => {
  'use strict';
  const App = window.App;
  const BODY = { paper: { t: 'Paper roll', d: 2, w: 1, pic: 'papertube' }, box: { t: 'Cardboard box', d: 3, w: 2, pic: 'cardbox' }, pvc: { t: 'Plastic pipe', d: 7, w: 3, pic: 'pvcpipe' }, steel: { t: 'Steel tube', d: 9, w: 6, pic: 'steeltube' } };
  const REFLECT = { none: { t: 'No reflector', b: 0 }, foil: { t: 'Foil cone', b: 3 } };
  const GRIP = { none: { t: 'Bare', e: 0, d: 0, w: 0, p: 0 }, sleeve: { t: 'Rubber sleeve', e: 2, d: 2, w: 1, p: 0 }, strap: { t: 'Wrist strap', e: 2, d: 0, w: 0, p: 1 } };
  const SWITCH = { side: { t: 'Side, by the thumb', e: 6 }, end: { t: 'Bottom end', e: 4 }, inside: { t: 'Inside the lid', e: 1 } };
  const TESTS = [{ id: 'drop', t: 'Drop test', m: 'durability' }, { id: 'carry', t: 'Carry test', m: 'portability' }, { id: 'glove', t: 'Cold hands test', m: 'ease' }, { id: 'dark', t: 'Blackout test', m: 'brightness' }];
  const NAME = { durability: 'Durability', portability: 'Portability', ease: 'Ease of use', brightness: 'Brightness' };
  const BASE = { durability: 7, portability: 4, ease: 7, brightness: 7 };
  const EXTRA = { hike: { portability: 5 }, camp: { durability: 8 }, power: { brightness: 9 } };
  const targets = () => ({ ...BASE, ...(EXTRA[App.Path.choice('trip')] || {}) });
  const score = (c) => {
    const b = BODY[c.body], g = GRIP[c.grip], r = REFLECT[c.reflect], s = SWITCH[c.sw];
    const weight = (b ? b.w : 0) + c.cells + (g ? g.w : 0);
    return { durability: (b ? b.d : 0) + (g ? g.d : 0), portability: Math.max(0, 10 - weight + (g ? g.p : 0)), ease: (s ? s.e : 0) + (g ? g.e : 0), brightness: c.cells * 2 + (r ? r.b : 0) };
  };
  const complete = (c) => !!(c.body && c.reflect && c.grip && c.sw && c.cells);
  const passes = (c) => { const s = score(c), t = targets(); return complete(c) && Object.keys(t).every((k) => s[k] >= t[k]); };
  /* a design that meets this adventure's targets (hint hand and reveal) */
  const answer = () => {
    for (const body of Object.keys(BODY)) for (const cells of [2, 3, 1]) for (const reflect of ['foil', 'none']) for (const grip of ['strap', 'sleeve', 'none']) for (const sw of ['side']) {
      const c = { body, cells, reflect, grip, sw };
      if (passes(c)) return c;
    }
    return null;
  };
  App.Lab = { BODY, REFLECT, GRIP, SWITCH, TESTS, NAME, targets, score, complete, passes, answer };
})();

/* bridge.js – the learner's bridge: seeded numbers, right-triangle maths and the river scene drawing.
   Used by every stage and by the project page, so all of them show the same bridge. */
(() => {
  'use strict';
  const App = window.App;
  const T = { sin: { 30: .5, 45: .707, 60: .866 }, cos: { 30: .866, 45: .707, 60: .5 }, tan: { 30: .577, 45: 1, 60: 1.732 } };
  const S = 19, DECK = 58;                       // pixels per metre, deck height in the scene
  const r1 = (v) => Math.round(v * 10) / 10;
  const rnd = (salt) => App.rng(App.State.get().seed + salt)();
  const DEF = [
    { key: 'a', name: 'Left strut', face: 190, dir: 1, find: 'strut', ratio: 'cos' },
    { key: 'b', name: 'Middle strut', face: 560, dir: 1, find: 'strut', ratio: 'sin' },
    { key: 'c', name: 'Right post', face: 1058, dir: -1, find: 'post', ratio: 'tan' }
  ];
  const supports = () => {
    const angs = [30, 45, 60];
    for (let i = 2; i > 0; i--) { const j = Math.floor(rnd(40 + i) * (i + 1)); [angs[i], angs[j]] = [angs[j], angs[i]]; }
    return DEF.map((d, i) => {
      const ang = angs[i], b = 5 + Math.floor(rnd(50 + i) * 4), h = r1(b * T.tan[ang]);
      const ans = d.ratio === 'cos' ? r1(b / T.cos[ang]) : d.ratio === 'sin' ? r1(h / T.sin[ang]) : r1(b * T.tan[ang]);
      const known = d.ratio === 'sin' ? { label: 'ledge depth', v: h, side: 'opp' } : { label: 'deck reach', v: b, side: 'adj' };
      return { ...d, ang, b, h, ans, known, unknownSide: d.ratio === 'tan' ? 'opp' : 'hyp', unknown: d.find === 'post' ? 'post height' : 'strut length' };
    });
  };
  const ramp = () => {
    const h = 3 + Math.floor(rnd(71) * 3), ang = [30, 45, 60][Math.floor(rnd(72) * 3)];
    return { h, ang, len: r1(h / T.sin[ang]) };
  };

  const img = (n, x, y, w, h, extra = '') => `<image href="Assets/Images/Objects/${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet" ${extra}/>`;
  const txt = (x, y, t, cls = '', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="by-txt ${cls}">${t}</text>`;

  /* the river cross-section. o.angles {a:45..} chosen struts, o.cut {a:len} fitted beams, o.ledges, o.labels, o.focus, o.vehicle */
  const svg = (o = {}) => {
    const list = supports();
    let g = `<rect width="1248" height="360" class="by-sky"/><rect y="318" width="1248" height="42" class="by-water"/>` +
      `<path class="by-wave" d="M0 330q26-8 52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0"/>`;
    const cliff = `<image href="Assets/Images/Objects/cliff.webp" x="0" y="${DECK - 6}" width="190" height="${366 - DECK}" preserveAspectRatio="none"/>`;
    g += cliff + `<g transform="translate(1248 0) scale(-1 1)">${cliff}</g>`;
    g += img('tree', 6, 4, 60, 56) + img('tree', 1180, 4, 60, 56);
    g += `<rect x="546" y="${DECK}" width="14" height="${322 - DECK}" class="by-pier"/>` + img('rock', 505, 292, 96, 56);
    g += `<rect x="150" y="${DECK - 10}" width="948" height="12" rx="3" class="by-deck"/>`;
    list.forEach((s) => {
      const fx = s.face, topX = fx + s.dir * s.b * S, ledgeY = DECK + s.h * S;
      const focus = o.focus === s.key;
      if (o.ledges !== false) g += `<g class="by-ledge"><rect x="${s.dir > 0 ? fx - 4 : fx - 22}" y="${ledgeY}" width="26" height="9" rx="2"/></g>` + txt(fx - s.dir * 34, ledgeY + 9, 'ledge', 'by-small');
      const chosen = o.angles && o.angles[s.key];
      if (chosen) {
        const footY = DECK + s.b * T.tan[chosen] * S, ok = chosen === s.ang;
        const fitted = o.cut && o.cut[s.key] != null;
        g += `<g class="by-plan${ok ? ' is-ok' : ''}${focus ? ' is-focus' : ''}"><path d="M${fx} ${DECK}H${topX}L${fx} ${footY}Z"/>` +
          `<path class="by-right" d="M${fx} ${DECK + 14}h${s.dir * 14}v-14"/></g>`;
        g += txt(topX - s.dir * 40, DECK + 17, `${chosen}°`, 'by-ang');
        if (o.labels) {
          g += txt((fx + topX) / 2, DECK - 16, s.ratio === 'sin' && !fitted ? '' : `${s.b} m`, 'by-len');
          if (s.ratio === 'sin') g += txt(fx - s.dir * 30, (DECK + footY) / 2, `${s.h} m`, 'by-len');
        }
      }
      if (o.cut && o.cut[s.key] != null) {
        const len = o.cut[s.key] * S, ang = s.ang * Math.PI / 180, footY = DECK + s.b * T.tan[s.ang] * S;
        const ex = s.find === 'post' ? fx + s.dir * 7 : fx + s.dir * len * Math.cos(ang), ey = s.find === 'post' ? footY - len : footY - len * Math.sin(ang);
        const good = Math.abs(o.cut[s.key] - s.ans) <= .15;
        g += `<line class="by-beam${good ? '' : ' is-bad'}" x1="${s.find === 'post' ? fx + s.dir * 7 : fx}" y1="${footY}" x2="${ex}" y2="${ey}"/>`;
        if (good && s.find === 'post') g += `<line class="by-beam" x1="${fx}" y1="${footY}" x2="${topX}" y2="${DECK}"/>`;
        g += txt((fx + ex) / 2 + s.dir * 26, (footY + ey) / 2 + 14, `${o.cut[s.key]} m`, 'by-len');
      }
    });
    if (o.vehicle) g += img(o.vehicle, o.vx == null ? 20 : o.vx, DECK - 62, 110, 54, 'class="by-vehicle"');
    return `<svg class="by-svg" viewBox="0 0 1248 360" preserveAspectRatio="xMidYMid slice" role="img" aria-label="River bridge">${g}</svg>`;
  };

  App.Bridge = { T, r1, supports, ramp, svg };
})();

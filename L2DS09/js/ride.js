/* ride.js – a year of ridership (thousands of riders a month), the trend line, its confidence band,
   and the control-room chart that all three stages draw on. Practice data, generated per learner. */
(() => {
  'use strict';
  const App = window.App;
  const YEARS = [
    [48, 44, 52, 56, 52, 64, 56, 52, 60, 64, 68, 72],
    [44, 48, 56, 52, 60, 72, 64, 52, 56, 60, 64, 68],
    [52, 40, 48, 56, 52, 60, 64, 68, 56, 72, 64, 68],
    [48, 52, 44, 56, 60, 56, 52, 64, 72, 64, 68, 68]
  ];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const LEVELS = [72, 68, 64, 60, 56, 52, 48, 44, 40];
  const CAP = 8;                                   // thousand riders one bus carries in a month
  const data = () => YEARS[Math.floor(App.rng(App.State.get().seed + 7)() * YEARS.length)];
  const line = (a, b, m) => a + b * m;             // m = 0 for January
  const miss = (a, b) => data().reduce((s, v, m) => s + Math.abs(v - line(a, b, m)), 0) / 12;
  const best = () => {
    let out = null;
    for (let a = 36; a <= 60; a += 2) for (let b = 0; b <= 3; b += .5) { const e = miss(a, b); if (!out || e < out.e) out = { a, b, e }; }
    return out;
  };
  const good = (a, b) => miss(a, b) <= best().e + .35;
  const inside = (a, b, w) => data().filter((v, m) => Math.abs(v - line(a, b, m)) <= w).length;
  const width = (a, b) => { for (let w = 2; w <= 30; w += 2) if (inside(a, b, w) >= 11) return w; return 30; };
  /* the three forecast months */
  const ahead = (f) => [12, 13, 14].map((m) => ({ m, mid: line(f.a, f.b, m), low: line(f.a, f.b, m) - f.w, high: line(f.a, f.b, m) + f.w }));
  const actual = (f, i) => Math.round(line(f.a, f.b, 12 + i) + (App.rng(App.State.get().seed + 60 + i)() - .5) * f.w);
  const buses = (riders) => Math.ceil(riders / CAP);

  const X = (m) => 62 + m * 56, Y = (v) => 330 - (v - 36) * 7.2;
  /* o.points = plotted values (or nulls), o.fit = {a,b,w}, o.ahead = show forecast, o.marks = {peak,low} */
  const chart = (o = {}) => {
    let g = '';
    LEVELS.forEach((v) => { g += `<line class="mc-grid" x1="40" x2="880" y1="${Y(v)}" y2="${Y(v)}"/><text class="mc-axis" x="30" y="${Y(v) + 4}">${v}</text>`; });
    MONTHS.forEach((t, m) => { g += `<text class="mc-axis${m > 11 ? ' is-next' : ''}" x="${X(m)}" y="358">${t}</text>`; });
    const f = o.fit;
    if (f) {
      const last = o.ahead ? 14 : 11;
      if (f.w) g += `<path class="mc-band" d="M${X(0)} ${Y(line(f.a, f.b, 0) + f.w)}L${X(last)} ${Y(line(f.a, f.b, last) + f.w)}L${X(last)} ${Y(line(f.a, f.b, last) - f.w)}L${X(0)} ${Y(line(f.a, f.b, 0) - f.w)}Z"/>`;
      g += `<line class="mc-trend" x1="${X(0)}" y1="${Y(line(f.a, f.b, 0))}" x2="${X(11)}" y2="${Y(line(f.a, f.b, 11))}"/>`;
      if (o.ahead) g += `<line class="mc-trend is-next" x1="${X(11)}" y1="${Y(line(f.a, f.b, 11))}" x2="${X(14)}" y2="${Y(line(f.a, f.b, 14))}"/>` +
        [12, 13, 14].map((m) => `<circle class="mc-next" cx="${X(m)}" cy="${Y(line(f.a, f.b, m))}" r="7"/>`).join('');
    }
    const p = (o.points || []).map((v, m) => (v == null ? null : [X(m), Y(v)]));
    let path = '';
    p.forEach((q, i) => { if (q) path += `${path && p[i - 1] ? 'L' : 'M'}${q[0]} ${q[1]}`; });
    g += `<path class="mc-line" d="${path}"/>` + p.map((q, m) => {
      if (!q) return '';
      const cls = o.marks && o.marks.peak === m ? ' is-peak' : o.marks && o.marks.low === m ? ' is-low' : '';
      return `<circle class="mc-dot${cls}" cx="${q[0]}" cy="${q[1]}" r="${cls ? 11 : 6}"/>`;
    }).join('');
    return `<svg class="mc-svg" viewBox="0 0 900 366" preserveAspectRatio="none" role="img" aria-label="Riders per month, in thousands">${g}</svg>`;
  };

  App.Ride = { MONTHS, LEVELS, CAP, data, miss, best, good, inside, width, ahead, actual, buses, chart, X, Y };
})();

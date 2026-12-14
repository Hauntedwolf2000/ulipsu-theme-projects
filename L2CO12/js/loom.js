/* loom.js – the turtle loop as the learner writes it, drawn on the round table.
   for i in range(loops): pen.color(colours[i % len(colours)]); pen.forward(i); pen.left(angle) */
(() => {
  'use strict';
  const App = window.App;
  const THREADS = [
    { id: 'red', hex: '#ff4d6d' }, { id: 'orange', hex: '#ff9f1c' }, { id: 'yellow', hex: '#ffd93d' }, { id: 'lime', hex: '#9be15d' },
    { id: 'green', hex: '#20bf6b' }, { id: 'teal', hex: '#1ec8c8' }, { id: 'blue', hex: '#3d8bff' }, { id: 'violet', hex: '#9b5de5' },
    { id: 'pink', hex: '#ff7ac8' }, { id: 'white', hex: '#f4f4ff' }
  ];
  const hex = (id) => (THREADS.find((t) => t.id === id) || THREADS[9]).hex;
  const points = (loops, angle) => {
    const out = [[0, 0]]; let x = 0, y = 0, h = 0;
    for (let i = 0; i < loops; i++) { x += i * Math.cos(h); y -= i * Math.sin(h); out.push([x, y]); h += angle * Math.PI / 180; }
    return out;
  };
  /* draws the first `upto` segments, scaled so the whole run fits the canvas */
  const draw = (cv, run, upto) => {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    if (!run || !run.colours.length) return;
    const p = points(run.loops, run.angle);
    let r = 1; p.forEach(([x, y]) => { r = Math.max(r, Math.hypot(x, y)); });
    const k = (Math.min(W, H) / 2 - 10) / r, n = Math.min(upto == null ? run.loops : upto, run.loops);
    g.lineWidth = Math.max(1.2, W / 260); g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      g.strokeStyle = hex(run.colours[i % run.colours.length]);
      g.beginPath(); g.moveTo(W / 2 + p[i][0] * k, H / 2 + p[i][1] * k); g.lineTo(W / 2 + p[i + 1][0] * k, H / 2 + p[i + 1][1] * k); g.stroke();
    }
    return n ? [W / 2 + p[n][0] * k, H / 2 + p[n][1] * k] : null;
  };
  const picture = (run, size = 420) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const g = cv.getContext('2d'); draw(cv, run);
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#17122b'; g.fillRect(0, 0, size, size);
    return cv.toDataURL('image/png');
  };
  const SIDES = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 8: 'octagon' };
  /* what is wrong with a run for an n-sided spiral, or '' when it is right */
  const fault = (run, n) => {
    if (run.angle !== 360 / n) return `The turn is ${run.angle}°, so the corners do not close into a ${SIDES[n]}.`;
    if (run.colours.length !== n) return `${run.colours.length} colours on ${n} sides: the colours creep round instead of holding one side each.`;
    if (new Set(run.colours).size !== n) return 'Two sides share a colour. Give every side its own thread.';
    if (run.loops !== 360) return `Only ${run.loops} repeats: the loom stopped before the spiral grew.`;
    return '';
  };
  const commissionSides = () => [3, 4, 8][Math.floor(App.rng(App.State.get().seed + 9)() * 3)];
  App.Loom = { THREADS, hex, draw, picture, fault, SIDES, commissionSides };
})();

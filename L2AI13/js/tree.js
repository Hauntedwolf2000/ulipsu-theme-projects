/* tree.js – decision tree engine: seeded training days, gates the learner configures, and the drawing
   that shows every day rolling down to the branch it reaches. Used by the train, fair and flood stages. */
(() => {
  'use strict';
  const App = window.App;
  const LABEL = {
    windy: { t: 'Windy', c: '#6c5ce7' }, sunny: { t: 'Sunny', c: '#f5a623' }, rainy: { t: 'Rainy', c: '#1f78d1' },
    cloudy: { t: 'Cloudy', c: '#8d99a6' }, flood: { t: 'Flood', c: '#c0392b' }, safe: { t: 'Safe', c: '#1e9650' }
  };
  const rnd = (salt) => App.rng(App.State.get().seed + salt);
  const pick = (r, a, b) => a + Math.floor(r() * (b - a + 1));

  /* one weather day of a given kind */
  const day = (r, kind) => ({
    label: kind,
    temp: pick(r, 14, 34),
    wind: kind === 'windy' ? pick(r, 34, 58) : pick(r, 5, 28),
    cloud: kind === 'sunny' ? pick(r, 8, 38) : kind === 'windy' ? pick(r, 10, 92) : pick(r, 66, 95),
    humidity: kind === 'rainy' ? pick(r, 76, 95) : kind === 'cloudy' ? pick(r, 38, 58) : pick(r, 25, 90)
  });

  const WEATHER = {
    features: {
      temp: { t: 'Temperature', u: '°C', steps: [10, 20, 30] }, humidity: { t: 'Humidity', u: '%', steps: [30, 40, 50, 60, 70, 80] },
      wind: { t: 'Wind speed', u: ' km/h', steps: [10, 20, 30, 40, 50] }, cloud: { t: 'Cloud cover', u: '%', steps: [20, 30, 40, 50, 60, 70, 80] }
    },
    nodes: {
      g0: { x: 560, y: 38, yes: 'windy', no: 'g1' }, g1: { x: 370, y: 140, yes: 'g2', no: 'sunny' }, g2: { x: 640, y: 222, yes: 'rainy', no: 'cloudy' },
      windy: { x: 1030, y: 112 }, sunny: { x: 130, y: 250 }, rainy: { x: 1040, y: 262 }, cloudy: { x: 400, y: 306 }
    },
    gates: ['g0', 'g1', 'g2'],
    aim: { g0: 'Send every windy day down the YES branch, and nothing else.', g1: 'Now peel off the sunny days on the NO branch.', g2: 'Last gate: rainy days YES, cloudy days NO.' },
    data: () => { const r = rnd(11); return ['windy', 'sunny', 'rainy', 'cloudy'].flatMap((k) => [16, 24, 28, 32].map((temp) => ({ ...day(r, k), temp }))); }
  };
  const FLOOD = {
    features: {
      rain: { t: 'Rainfall', u: '', steps: [1, 2] }, river: { t: 'River level', u: '', steps: [1, 2] },
      soil: { t: 'Soil moisture', u: '', steps: [1, 2] }, height: { t: 'Land height', u: '', steps: [1, 2] }
    },
    nodes: {
      g0: { x: 560, y: 46, yes: 'flood', no: 'g1' }, g1: { x: 400, y: 184, yes: 'safe', no: 'flood2' },
      flood: { x: 960, y: 130, is: 'flood' }, safe: { x: 800, y: 280, is: 'safe' }, flood2: { x: 140, y: 280, is: 'flood' }
    },
    gates: ['g0', 'g1'],
    aim: { g0: 'Find the gate that catches a group made of floods only.', g1: 'Split what is left: safe places YES, floods NO.' },
    data: () => {
      /* rainfall and soil cycle through every value in every group, so neither can separate the camps */
      const n = (i, k) => 1 + ((i + k + App.State.get().seed % 3) % 3), out = [];
      const add = (count, row, label) => { for (let i = 0; i < count; i++) out.push({ rain: n(i, 0), soil: n(i, 1), ...row(i), label }); };
      add(5, (i) => ({ river: 3, height: n(i, 2) }), 'flood');
      add(4, (i) => ({ river: 1 + (i % 2), height: 1 }), 'flood');
      add(7, (i) => ({ river: 1 + (i % 2), height: 2 + (i % 2) }), 'safe');
      return out;
    }
  };

  const isGate = (def, id) => !!def.nodes[id].yes;
  const labelOf = (def, id) => def.nodes[id].is || id;
  /* the node a row ends on, using the gates set so far */
  const walk = (def, set, row) => {
    let id = 'g0';
    while (isGate(def, id) && set[id]) id = row[set[id].f] > set[id].t ? def.nodes[id].yes : def.nodes[id].no;
    return id;
  };
  const labels = (def, id) => (isGate(def, id) ? [...labels(def, def.nodes[id].yes), ...labels(def, def.nodes[id].no)] : [labelOf(def, id)]);
  /* a gate is right when each leaf under it gets only its own kind, and gets all of that kind
     unless the other branch still has a leaf for it */
  const fits = (def, set, gate, cfg) => {
    const above = { ...set };
    delete above[gate];
    const rows = def.data().filter((r) => walk(def, above, r) === gate);
    return ['yes', 'no'].every((side) => {
      const child = def.nodes[gate][side];
      if (isGate(def, child)) return true;
      const got = rows.filter((r) => (r[cfg.f] > cfg.t) === (side === 'yes'));
      const want = rows.filter((r) => r.label === labelOf(def, child));
      const later = labels(def, def.nodes[gate][side === 'yes' ? 'no' : 'yes']).includes(labelOf(def, child));
      return got.length > 0 && got.every((r) => r.label === labelOf(def, child)) && (later || got.length === want.length);
    });
  };
  /* the first working setting of a gate (hint hand and reveal) */
  const answer = (def, set, gate) => {
    for (const [f, m] of Object.entries(def.features)) for (const t of m.steps) if (fits(def, set, gate, { f, t })) return { f, t };
    return null;
  };
  const ask = (def, c) => `${def.features[c.f].t} > ${c.t}${def.features[c.f].u}?`;

  /* draws the tree. o.set = configured gates, o.rows = days to drop, o.focus = node id to highlight */
  const svg = (def, o = {}) => {
    const set = o.set || {}, N = def.nodes;
    const shown = (id) => id === 'g0' || Object.entries(N).some(([g, n]) => (n.yes === id || n.no === id) && set[g]);
    let edges = '', boxes = '', balls = '';
    def.gates.forEach((g) => {
      if (!set[g]) return;
      ['yes', 'no'].forEach((side) => {
        const a = N[g], b = N[a[side]];
        edges += `<path class="st-edge st-edge--${side}" d="M${a.x} ${a.y + 22}C${a.x} ${b.y - 30} ${b.x} ${a.y + 20} ${b.x} ${b.y - 24}"/>` +
          `<text class="st-txt st-txt--edge" x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2}">${side.toUpperCase()}</text>`;
      });
    });
    Object.keys(N).forEach((id) => {
      if (!shown(id)) return;
      const n = N[id], focus = o.focus === id ? ' is-focus' : '';
      if (isGate(def, id)) boxes += `<g class="st-gate${focus}"><rect x="${n.x - 120}" y="${n.y - 22}" width="240" height="44" rx="22"/><text class="st-txt" x="${n.x}" y="${n.y + 6}">${set[id] ? ask(def, set[id]) : '? gate ?'}</text></g>`;
      else {
        const l = LABEL[labelOf(def, id)];
        boxes += `<g class="st-leaf${focus}"><rect x="${n.x - 66}" y="${n.y - 24}" width="132" height="34" rx="8" fill="${l.c}"/><text class="st-txt st-txt--leaf" x="${n.x}" y="${n.y}">${l.t}</text></g>`;
      }
    });
    const count = {};
    (o.rows || []).forEach((row) => {
      const id = walk(def, set, row), n = N[id], i = (count[id] = (count[id] || 0) + 1) - 1;
      const x = isGate(def, id) ? n.x + 136 + (i % 8) * 19 : n.x - 66 + (i % 8) * 19;
      const y = (isGate(def, id) ? n.y - 10 : n.y + 22) + Math.floor(i / 8) * 19;
      balls += `<circle class="st-ball" cx="${x}" cy="${y}" r="8" fill="${LABEL[row.label].c}"/>`;
    });
    return `<svg class="st-svg" viewBox="0 0 1180 350" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Decision tree">${edges}${boxes}${balls}</svg>`;
  };
  const legend = (ids) => `<div class="st-legend">${ids.map((k) => `<span><i style="background:${LABEL[k].c}"></i>${LABEL[k].t}</span>`).join('')}</div>`;

  App.Tree = { LABEL, WEATHER, FLOOD, day, walk, fits, answer, ask, svg, legend, isGate, labelOf };
})();

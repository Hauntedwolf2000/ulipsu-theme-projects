/* money.js – the library's numbers: costs, membership tiers, break-even and a 12-month run.
   All amounts are practice values in rupees. */
(() => {
  'use strict';
  const App = window.App;
  const COSTS = [
    { id: 'rent', t: 'Room rent', v: 5000, per: false, pic: 'rentkey' },
    { id: 'books', t: 'New books', v: 80, per: true, pic: 'newbooks' },
    { id: 'shelves', t: 'Shelf loan', v: 1000, per: false, pic: 'bookshelf' },
    { id: 'repair', t: 'Book repairs', v: 20, per: true, pic: 'repairkit' },
    { id: 'catalogue', t: 'Catalogue app', v: 500, per: false, pic: 'catalogue' }
  ];
  const FIXED = COSTS.filter((c) => !c.per).reduce((s, c) => s + c.v, 0);
  const BASE = COSTS.filter((c) => c.per).reduce((s, c) => s + c.v, 0);
  const TIERS = [{ id: 'student', t: 'Student', pic: 'student' }, { id: 'regular', t: 'Regular', pic: 'reader' }, { id: 'premium', t: 'Premium', pic: 'patron' }];
  const PERKS = [{ id: 'extra', t: '3 books at once', v: 40 }, { id: 'events', t: 'Events', v: 60 }, { id: 'early', t: 'Early booking', v: 30 }, { id: 'delivery', t: 'Home delivery', v: 90 }];
  const MIXES = [{ id: 'students', t: 'Mostly students', s: [60, 30, 10] }, { id: 'balanced', t: 'Balanced', s: [30, 50, 20] }, { id: 'premium', t: 'Premium push', s: [20, 30, 50] }];
  const LINKS = [{ id: 'school', t: 'School partners', extra: 30, cost: 500, pic: 'school' }, { id: 'authors', t: 'Author events', extra: 18, cost: 1000, pic: 'author' }, { id: 'bulk', t: 'Bulk memberships', extra: 24, cost: 800, pic: 'boxes' }];
  const START = 15000;

  const cost = (tier) => BASE + tier.perks.reduce((s, id) => s + PERKS.find((p) => p.id === id).v, 0);
  const margin = (tier) => tier.price - cost(tier);
  const breakEven = (tier) => (margin(tier) > 0 ? Math.ceil(FIXED / margin(tier)) : Infinity);
  /* what is wrong with the three tiers, or '' */
  const tierFault = (list) => {
    const names = TIERS.map((t) => t.t);
    for (let i = 0; i < 3; i++) if (margin(list[i]) <= 0) return `${names[i]} loses money on every member: its price must be above ₹${cost(list[i])}.`;
    for (let i = 1; i < 3; i++) {
      if (list[i].price <= list[i - 1].price) return `${names[i]} should cost more than ${names[i - 1]}.`;
      if (list[i].perks.length <= list[i - 1].perks.length) return `${names[i]} needs more perks than ${names[i - 1]}, or nobody will pay extra.`;
    }
    return '';
  };
  const GOOD = [{ price: 200, perks: [] }, { price: 350, perks: ['extra', 'events'] }, { price: 600, perks: ['extra', 'events', 'delivery'] }];

  /* twelve months: members arrive over the first eight, money in minus money out */
  const run = (list, mixId, linkId) => {
    const mix = MIXES.find((m) => m.id === mixId), link = LINKS.find((l) => l.id === linkId);
    const pull = [120 - list[0].price * .25, 100 - list[1].price * .12, 60 - list[2].price * .05].map((v, i) => Math.max(4, v + list[i].perks.length * 6));
    const target = pull.reduce((s, v, i) => s + v * mix.s[i] / 100, 0) + link.extra;
    let cash = START, low = START, last = 0;
    const months = [];
    for (let m = 1; m <= 12; m++) {
      const n = Math.round(target * Math.min(1, m / 8));
      last = Math.round(list.reduce((s, t, i) => s + n * mix.s[i] / 100 * margin(t), 0) - FIXED - link.cost);
      cash += last; low = Math.min(low, cash);
      months.push({ n, cash, profit: last });
    }
    return { mix: mixId, link: linkId, months, cash, ok: low >= 0 && last > 0, members: months[11].n };
  };
  const winner = (list) => { for (const m of MIXES) for (const l of LINKS) if (run(list, m.id, l.id).ok) return { mix: m.id, link: l.id }; return null; };

  App.Money = { COSTS, TIERS, PERKS, MIXES, LINKS, FIXED, BASE, START, GOOD, cost, margin, breakEven, tierFault, run, winner };
})();

/* food.js – twelve foods, the three macronutrient stickers and the rules for a balanced, varied tracker. */
(() => {
  'use strict';
  const App = window.App;
  const MACRO = { c: { t: 'Carbs', col: '#f6c315' }, p: { t: 'Protein', col: '#2f7fe0' }, f: { t: 'Fats', col: '#2fa65a' } };
  const FOOD = {
    idli: { t: 'Idli', m: 'c' }, rice: { t: 'Rice', m: 'c' }, chapati: { t: 'Chapati', m: 'c' }, banana: { t: 'Banana', m: 'c' },
    egg: { t: 'Egg', m: 'p' }, dal: { t: 'Dal', m: 'p' }, paneer: { t: 'Paneer', m: 'p' }, chicken: { t: 'Chicken', m: 'p' },
    nuts: { t: 'Nuts', m: 'f' }, avocado: { t: 'Avocado', m: 'f' }, coconut: { t: 'Coconut', m: 'f' }, ghee: { t: 'Ghee', m: 'f' }
  };
  const MEALS = ['Breakfast', 'Lunch', 'Dinner'];
  /* meals: flat list, 3 per day */
  const day = (meals, i) => meals.slice(i * 3, i * 3 + 3);
  const macros = (ids) => ids.map((id) => FOOD[id].m);
  const counts = (meals) => { const n = { c: 0, p: 0, f: 0 }; macros(meals).forEach((m) => n[m]++); return n; };
  const uses = (meals, id) => meals.filter((x) => x === id).length;
  const dayFull = (meals, i) => new Set(macros(day(meals, i))).size === 3;
  const balanced = (meals) => [0, 1, 2, 3].every((i) => dayFull(meals, i)) && Object.keys(FOOD).every((id) => uses(meals, id) <= 2);
  /* one swap that helps: { at: meal index, food } */
  const swap = (meals) => {
    const spare = (m) => Object.keys(FOOD).filter((id) => FOOD[id].m === m).sort((a, b) => uses(meals, a) - uses(meals, b))[0];
    for (let i = 0; i < 4; i++) {
      if (dayFull(meals, i)) continue;
      const ms = macros(day(meals, i)), lack = ['c', 'p', 'f'].find((m) => !ms.includes(m));
      return { at: i * 3 + ms.findIndex((m, k) => ms.indexOf(m) !== k), food: spare(lack) };
    }
    const heavy = meals.findIndex((id) => uses(meals, id) > 2);
    return heavy < 0 ? null : { at: heavy, food: spare(FOOD[meals[heavy]].m) };
  };
  const FEEL = { c: 'Kabir ran out of go halfway: no carbs.', p: 'Sore legs on the climb: no protein.', f: 'Hungry again before the top: no fats.' };
  const feel = (ids) => { const lack = ['c', 'p', 'f'].filter((m) => !macros(ids).includes(m)); return lack.length ? { ok: false, lack, text: FEEL[lack[0]] } : { ok: true, lack, text: 'A strong, happy walk: all three colours in the pack.' }; };
  const sticker = (m) => `<i class="tf-dot" style="background:${MACRO[m].col}" title="${MACRO[m].t}"></i>`;

  App.Food = { MACRO, FOOD, MEALS, day, macros, counts, uses, dayFull, balanced, swap, feel, sticker };
})();

import {REMINDER_COPY} from './local-reminder-copy.js';

// Rows with a similar angle should not follow one another when alternatives remain.
const related = {
  water: [[0,14,24,28],[2,6,11,17],[3,19],[4,21],[8,23,27],[9,25,29],[12,20,26],[15,18,22]],
  morning: [[2,8,27],[3,11,21],[4,13,15,24],[6,19,26],[9,12,18],[10,16,20,29],[22,28]],
  midday: [[0,1,9,13,26,29],[2,8,11,19],[3,6,14,21,27],[4,15,18,22,28],[5,7,16],[12,17,20,24]],
  middayActive: [[0,5,17,22,23,28],[1,14],[2,10,19,25],[3,12,13,16,29],[4,20],[6,21,26],[7,18,24],[8,15],[9,27]],
  evening: [[0,9,16,22,26],[1,5,11,18,25],[2,6,13,24],[3,8,21],[4,23],[7,12,20,28],[14,29],[15,17,27]],
  eveningActive: [[0,1,8,13,22,28],[2,15,19],[3,6,11,16,24],[4,9],[7,12,23],[10,18,20,27],[14,17,21,25,26,29]],
};

export function createReminderRotation(saved, random = Math.random) {
  const state = {};
  function choose(kind, at) {
    const size = REMINDER_COPY[kind].length;
    const valid = n => Number.isInteger(n) && n >= 0 && n < size;
    const slot = at.getTime();
    const previous = saved?.[kind];
    if (!state[kind]) {
      const remaining = previous?.remaining;
      state[kind] = {
        remaining: Array.isArray(remaining) && remaining.length <= size &&
          remaining.every(valid) && !remaining.includes(previous.last) &&
          new Set(remaining).size === remaining.length
          ? [...remaining] : [],
        last: valid(previous?.last) ? previous.last : null,
        slots: {},
      };
    }
    const deck = state[kind];
    const existing = deck.slots[slot] ?? previous?.slots?.[slot];
    if (valid(existing)) return deck.slots[slot] = existing;
    if (!deck.remaining.length) deck.remaining = Array.from({length:size}, (_, i) => i);
    const group = related[kind].find(rows => rows.includes(deck.last)) || [];
    const different = deck.remaining.filter(i => i !== deck.last);
    const varied = different.filter(i => !group.includes(i));
    const pool = varied.length ? varied : different.length ? different : deck.remaining;
    const row = pool[Math.floor(random() * pool.length)];
    deck.remaining.splice(deck.remaining.indexOf(row), 1);
    deck.last = row;
    deck.slots[slot] = row;
    return row;
  }
  // Retain only the current horizon, including alternative messages for a slot
  // whose meal state changes back. No food, measurements or account in payloads.
  function snapshot(now) {
    for (const kind of Object.keys(REMINDER_COPY)) {
      const previous = saved?.[kind];
      if (!previous && !state[kind]) continue;
      const slots = Object.fromEntries(Object.entries(previous?.slots || {})
        .filter(([time, row]) => Number(time) >= now.getTime() &&
          Number(time) < now.getTime() + 48 * 3600000 &&
          Number.isInteger(row) && row >= 0 && row < REMINDER_COPY[kind].length)
        .slice(-12));
      const current = state[kind] || {remaining:previous.remaining, last:previous.last, slots:{}};
      state[kind] = {...current, slots:{...slots, ...current.slots}};
    }
    return state;
  }
  return {choose, snapshot};
}

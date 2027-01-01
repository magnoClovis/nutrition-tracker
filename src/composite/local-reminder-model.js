import {REMINDER_COPY} from './local-reminder-copy.js';

// Local, non-critical Android reminders. Dates are constructed in the device's
// civil timezone; no health data or account identifier enters a notification.
export const REMINDER_CHANNEL_ID = 'trofia_reminders_v1';
export const REMINDER_IDS = Object.freeze({
  water: [2601001, 2601002],
  daily: [2601010, 2601011, 2601012, 2601013, 2601014, 2601015],
});
export const OWNED_REMINDER_IDS = Object.freeze([
  ...REMINDER_IDS.water,
  ...REMINDER_IDS.daily,
]);
export const DEFAULT_REMINDER_PREFERENCES = Object.freeze({
  enabled: false,
  water: true,
  daily: false,
  activeStart: '09:00',
  activeEnd: '20:00',
});

const MIN_LEAD_MS = 45 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function minutesOf(value, fallback) {
  if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) return fallback;
  const [hours, minutes] = value.split(':').map(Number);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return fallback;
  return hours * 60 + minutes;
}

export function normalizeReminderPreferences(value) {
  const source = value && typeof value === 'object' ? value : {};
  const start = minutesOf(source.activeStart, 540);
  const end = minutesOf(source.activeEnd, 1200);
  const validWindow = start >= 360 && end <= 1380 && end - start >= 240;
  return {
    enabled: source.enabled === true,
    water: source.water !== false,
    daily: source.daily === true,
    activeStart: validWindow ? `${String(Math.floor(start / 60)).padStart(2, '0')}:${String(start % 60).padStart(2, '0')}` : '09:00',
    activeEnd: validWindow ? `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}` : '20:00',
  };
}

function localAt(day, minuteOfDay) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(),
    Math.floor(minuteOfDay / 60), minuteOfDay % 60);
}

function waterQuantity(value) {
  if (typeof value === 'number') return value;
  return typeof value === 'string' && value.trim() ? Number(value) : NaN;
}

function notification(id, kind, at, language, choose) {
  const locale = String(language || 'pt').slice(0, 2).toLowerCase();
  const column = locale === 'en' ? 1 : locale === 'es' ? 2 : 0;
  const row = choose ? choose(kind, at) : 0;
  return {
    id,
    title: 'Trofia',
    body: REMINDER_COPY[kind][row][column],
    channelId: REMINDER_CHANNEL_ID,
    schedule: {at},
    isExactNotification: false,
    extra: {kind: kind === 'water' ? 'water' : 'diary'},
  };
}

/** Build at most two water reminders for a confirmed current civil day and
 * three generic daily check-ins per day for today/tomorrow. */
export function buildLocalReminderPlan({now = new Date(), preferences, waterState, language = 'pt', choose, pendingAt} = {}) {
  const prefs = normalizeReminderPreferences(preferences);
  if (!prefs.enabled || (!prefs.water && !prefs.daily)) return [];
  const current = new Date(now);
  if (Number.isNaN(current.getTime())) return [];
  const start = minutesOf(prefs.activeStart, 540);
  const end = minutesOf(prefs.activeEnd, 1200);
  const result = [];
  function eligible(at, kind) {
    const lead = at.getTime() - current.getTime();
    return lead > 0 && lead < 2 * DAY_MS &&
      (lead >= MIN_LEAD_MS || pendingAt?.(at.getTime(), kind) === true);
  }
  const today = new Date(current.getFullYear(), current.getMonth(), current.getDate());

  const confirmedToday = waterState?.date === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (prefs.water && confirmedToday) {
    const goal = waterQuantity(waterState.goal);
    const entries = waterState.intake;
    const total = Array.isArray(entries) ? entries.reduce((sum, entry) => {
      const ml = waterQuantity(entry?.ml);
      return Number.isFinite(ml) && ml >= 0 ? sum + ml : NaN;
    }, 0) : NaN;
    if (Number.isFinite(goal) && goal > 0 && Number.isFinite(total) && total < goal) {
      const deficitRatio = Math.min(1, (goal - total) / goal);
      const count = deficitRatio > 0.5 ? 2 : 1;
      const slots = [start + Math.floor((end - start) / 3), start + Math.floor((end - start) * 2 / 3)];
      const future = slots.map(minute => localAt(today, minute))
        .filter(at => eligible(at, 'water'));
      future.slice(0, count).forEach((at, index) => result.push(notification(REMINDER_IDS.water[index], 'water', at, language, choose)));
    }
  }

  if (prefs.daily) {
    for (let offset = 0; offset < 2; offset += 1) {
      const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      const slots = [
        ['morning', start + 30],
        ['midday', Math.floor((start + end) / 2)],
        ['evening', end - 30],
      ];
      slots.forEach(([kind, minute], index) => {
        const at = localAt(day, minute);
        if (eligible(at, 'diary')) {
          const active = offset === 0 && confirmedToday && waterState.hasMeals === true && kind !== 'morning';
          result.push(notification(REMINDER_IDS.daily[offset * 3 + index], active ? kind + 'Active' : kind, at, language, choose));
        }
      });
    }
  }
  return result;
}

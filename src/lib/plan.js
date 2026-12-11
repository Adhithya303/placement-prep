import plan from '../data/plan.json';

export { plan };
export const topics = plan.topics;
export const weeks = plan.weeks;

export const dayByNumber = (n) => plan.days.find((d) => d.day === n) || null;

// id -> problem for every core, stretch and pool problem.
let problemCache = null;
export function problemIndex() {
  if (!problemCache) {
    problemCache = {};
    plan.days.forEach((d) =>
      [...d.core, ...d.stretch].forEach((p) => { problemCache[p.id] = { ...p, date: d.date }; })
    );
    plan.pools.forEach((w) =>
      w.problems.forEach((p) => { problemCache[p.id] = { ...p, date: w.from, optional: true }; })
    );
  }
  return problemCache;
}

const phaseMap = Object.fromEntries(plan.phases.map((p) => [p.id, p]));
export const phaseById = (id) => phaseMap[id];

export function phaseForDate(date) {
  return plan.phases.find((p) => date >= p.from && date <= p.to) || null;
}

export function dayForDate(date) {
  return plan.days.find((d) => d.date === date) || null;
}

export function bufferForDate(date) {
  return plan.buffer.find((b) => b.date === date) || null;
}

// 'before' | 'active' | 'after'
export function planStatus(date) {
  if (date < plan.startDate) return 'before';
  if (date > plan.bufferEnd) return 'after';
  return 'active';
}

export function dayLabel(date) {
  const d = dayForDate(date);
  if (d) return `Day ${d.day}`;
  const b = bufferForDate(date);
  return b ? `Buffer ${b.label}` : date;
}

// Flat list of every core problem with its day, date and phase.
let coreCache = null;
export function allCoreItems() {
  if (!coreCache) {
    coreCache = plan.days.flatMap((d) =>
      d.core.map((c) => ({ ...c, kind: 'core', date: d.date, day: d.day, phase: d.phase }))
    );
  }
  return coreCache;
}

export function requiredTasks(entry) {
  return entry.tasks.filter((t) => t.required && t.label);
}

// Items that must be finished on a date: core problems plus required tasks.
export function requiredItems(date) {
  const day = dayForDate(date);
  if (day) {
    return [
      ...day.core.map((c) => ({ ...c, kind: 'core', date, day: day.day, phase: day.phase })),
      ...requiredTasks(day).map((t) => ({ ...t, title: t.label, kind: 'task', date, day: day.day, phase: day.phase })),
    ];
  }
  const b = bufferForDate(date);
  if (b) return requiredTasks(b).map((t) => ({ ...t, title: t.label, kind: 'task', date, phase: 'buffer' }));
  return [];
}

export function allRequiredDates() {
  return [...plan.days.map((d) => d.date), ...plan.buffer.map((b) => b.date)];
}

export function currentPool(date) {
  return plan.pools.find((p) => date >= p.from && date <= p.to) || null;
}

import { plan, phaseForDate, requiredItems, requiredTasks, phaseById } from './plan.js';
import { daysBetween } from './dates.js';

export const weeks = plan.weeks;
export const isStudy = (e) => typeof e.day === 'number';

// 37 study days, then 8 buffer days, in date order.
let entryCache = null;
export function allEntries() {
  if (!entryCache) entryCache = [...plan.days, ...plan.buffer].sort((a, b) => (a.date < b.date ? -1 : 1));
  return entryCache;
}

export const entryForDate = (date) => allEntries().find((e) => e.date === date) || null;

export function describe(e) {
  const study = isStudy(e);
  const phase = phaseForDate(e.date) || phaseById('buffer');
  return {
    date: e.date,
    study,
    label: study ? `Day ${e.day}` : `Buffer ${e.label}`,
    phase,
    subject: study ? e.oopsOrOsTopic : e.focus,
    subjectLabel: study ? 'Subject' : 'Focus',
    dbms: study ? e.dbmsCnTopic : '',
    apt: study ? e.aptitudeTopic : '',
  };
}

// 'done' | 'unfinished' | 'upcoming' (today and future count as upcoming)
export function dayStatus(entry, done, today) {
  const items = requiredItems(entry.date);
  if (items.length > 0 && items.every((i) => done[i.id])) return 'done';
  return entry.date < today ? 'unfinished' : 'upcoming';
}

export const weekForDate = (date) => weeks.find((w) => date >= w.from && date <= w.to) || null;

export function previousWeek(today) {
  const cur = weekForDate(today);
  if (cur) return weeks[weeks.indexOf(cur) - 1] || null;
  return today > weeks[weeks.length - 1].to ? weeks[weeks.length - 1] : null;
}

export const weekEntries = (w) => allEntries().filter((e) => e.date >= w.from && e.date <= w.to);
export const poolForWeek = (w) => (w && w.poolWeek ? plan.pools.find((p) => p.week === w.poolWeek) : null);
export const daysLeftInWeek = (today, w) => daysBetween(today, w.to);

export function weekTotals(w, done) {
  let coreDone = 0, coreTotal = 0, taskDone = 0, taskTotal = 0;
  for (const e of weekEntries(w)) {
    for (const c of e.core || []) { coreTotal++; if (done[c.id]) coreDone++; }
    for (const t of requiredTasks(e)) { taskTotal++; if (done[t.id]) taskDone++; }
  }
  return { coreDone, coreTotal, taskDone, taskTotal };
}

// Consecutive study days (ending today, or yesterday if today has no ticks yet)
// with at least one required item done.
export function streak(done, today) {
  const past = plan.days.filter((d) => d.date <= today);
  let n = 0;
  for (let i = past.length - 1; i >= 0; i--) {
    const any = requiredItems(past[i].date).some((it) => done[it.id]);
    if (any) n++;
    else if (past[i].date !== today) break;
  }
  return n;
}

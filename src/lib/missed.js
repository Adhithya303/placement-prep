import { allRequiredDates, requiredItems } from './plan.js';

function isResolved(data, item, today) {
  const p = data.progress[item.date];
  if (!p) return false;
  if (item.kind === 'task' ? p.taskDone?.[item.id] : p.done?.[item.id]) return true;
  if (p.skipped?.[item.id]) return true;
  const c = p.carried?.[item.id];
  return Boolean(c && c.to >= today);
}

// Unfinished required items on past dates, newest day first.
export function computeMissed(data, today) {
  const dates = allRequiredDates().filter((d) => d < today).sort().reverse();
  const out = [];
  for (const date of dates) {
    for (const item of requiredItems(date)) {
      if (!isResolved(data, item, today)) out.push(item);
    }
  }
  return out;
}

// Items carried into `today` from earlier days (done or not).
export function carriedToday(data, today) {
  const out = [];
  for (const date of allRequiredDates().filter((d) => d < today).sort()) {
    const p = data.progress[date];
    if (!p || !p.carried) continue;
    for (const item of requiredItems(date)) {
      if (p.carried[item.id]?.to === today) out.push(item);
    }
  }
  return out;
}

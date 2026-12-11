import { plan } from './plan.js';
import { addDaysStr } from './dates.js';

export const OFFSETS = [1, 3, 7];

// Revision dates for a problem that failed on `failedOn`, limited to plan dates.
export function scheduleDates(failedOn) {
  return OFFSETS.map((offset) => ({ offset, due: addDaysStr(failedOn, offset) }))
    .filter((s) => s.due >= plan.startDate && s.due <= plan.bufferEnd);
}

// Call after a note changes. Creates the schedule when status becomes Failed,
// removes it when the status changes to anything else.
export function syncRevision(data, id, status, today) {
  const has = Boolean(data.revisions[id]);
  if (status === 'Failed') {
    if (has) return data;
    return { ...data, revisions: { ...data.revisions, [id]: { failedOn: today, steps: {} } } };
  }
  if (!has) return data;
  const revisions = { ...data.revisions };
  delete revisions[id];
  return { ...data, revisions };
}

// Revisions due today or overdue and not yet marked revised.
export function dueItems(data, today) {
  const out = [];
  for (const [id, rec] of Object.entries(data.revisions)) {
    for (const s of scheduleDates(rec.failedOn)) {
      const st = (rec.steps && rec.steps[s.offset]) || {};
      if (st.revised) continue;
      const due = st.snoozeTo || s.due;
      if (due <= today) out.push({ id, offset: s.offset, due, overdue: due < today });
    }
  }
  return out.sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
}

function setStep(data, id, offset, step) {
  const rec = data.revisions[id];
  if (!rec) return data;
  const steps = { ...rec.steps, [offset]: step };
  return { ...data, revisions: { ...data.revisions, [id]: { ...rec, steps } } };
}

export const markRevised = (data, id, offset) => setStep(data, id, offset, { revised: true });
export const snooze = (data, id, offset, today) => setStep(data, id, offset, { snoozeTo: addDaysStr(today, 1) });

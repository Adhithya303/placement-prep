import { nowIso } from './dates.js';

export const KEY = 'bootcamp-tracker.v1';
export const BACKUP_KEY = 'bootcamp-tracker.v1.backup';
export const SCHEMA_VERSION = 2;

export function defaultData() {
  return {
    schemaVersion: SCHEMA_VERSION,
    profile: null,
    progress: {},
    notes: {},
    lastPopupDate: '',
    topics: {}, // topicId -> { status, confidence }
    pools: {}, // reserved for pool settings; pool ticks live in progress
    mockLog: [], // [{ id, date, type, result, note }]
    settings: { driveDate: '', darkMode: false },
    revisions: {}, // problemId -> { failedOn, steps: { 1|3|7: { revised, snoozeTo } } }
  };
}

// Migration hook: migrations[n] upgrades data from version n to n + 1.
// Existing keys are never removed.
const migrations = {
  1: (d) => {
    const base = defaultData();
    return { ...base, ...d, schemaVersion: 2 };
  },
};

export function migrate(data) {
  let d = data;
  while (d.schemaVersion < SCHEMA_VERSION) {
    const step = migrations[d.schemaVersion];
    if (!step) throw new Error(`No migration from version ${d.schemaVersion}`);
    d = step(d);
  }
  return d;
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function isValidShape(d) {
  return (
    isObj(d) &&
    Number.isInteger(d.schemaVersion) &&
    (d.profile === null || (isObj(d.profile) && typeof d.profile.pinHash === 'string')) &&
    isObj(d.progress) &&
    isObj(d.notes)
  );
}

function normalise(d) {
  const base = defaultData();
  return {
    ...base,
    ...d,
    lastPopupDate: d.lastPopupDate || '',
    topics: isObj(d.topics) ? d.topics : {},
    pools: isObj(d.pools) ? d.pools : {},
    revisions: isObj(d.revisions) ? d.revisions : {},
    mockLog: Array.isArray(d.mockLog) ? d.mockLog : [],
    settings: { ...base.settings, ...(isObj(d.settings) ? d.settings : {}) },
  };
}

// Returns { data, warning }. Never throws.
export function loadData() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw === null) return { data: defaultData(), warning: '' };
    const parsed = JSON.parse(raw);
    if (!isValidShape(parsed)) throw new Error('Invalid shape');
    if (parsed.schemaVersion > SCHEMA_VERSION) throw new Error('Newer schema');
    if (parsed.schemaVersion < SCHEMA_VERSION) {
      // Keep the raw old-version string before upgrading.
      try { localStorage.setItem(BACKUP_KEY, raw); } catch { /* ignore */ }
    }
    return { data: normalise(migrate(parsed)), warning: '' };
  } catch {
    try {
      if (raw !== null) localStorage.setItem(BACKUP_KEY, raw);
    } catch { /* ignore */ }
    return {
      data: defaultData(),
      warning: 'Saved data could not be read. A copy was kept as "bootcamp-tracker.v1.backup" and the app started fresh.',
    };
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// ---- Export / import / reset ----

export function exportJson(data) {
  return JSON.stringify(data, null, 2);
}

export function downloadExport(data) {
  const blob = new Blob([exportJson(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bootcamp-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Returns { ok, data?, error? }
export function parseImport(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' };
  }
  if (!isValidShape(parsed)) return { ok: false, error: 'This file is not a Bootcamp Tracker backup.' };
  if (parsed.schemaVersion > SCHEMA_VERSION) {
    return { ok: false, error: `Backup version ${parsed.schemaVersion} is newer than this app supports.` };
  }
  try {
    return { ok: true, data: normalise(migrate(parsed)) };
  } catch {
    return { ok: false, error: 'This backup version cannot be upgraded.' };
  }
}

// Clears progress, notes, topics, revisions and the mock log. Keeps profile and settings.
export function resetProgress(data) {
  return {
    ...data, progress: {}, notes: {}, topics: {}, pools: {}, mockLog: [], revisions: {}, lastPopupDate: '',
  };
}

// ---- Progress helpers (pure: return a new data object) ----

const dayRec = (data, date) => {
  const p = data.progress[date] || {};
  return { done: {}, skipped: {}, carried: {}, taskDone: {}, ...p };
};

function withDay(data, date, fn) {
  const rec = dayRec(data, date);
  fn(rec);
  return { ...data, progress: { ...data.progress, [date]: rec } };
}

// item: { id, kind: 'core' | 'task', date }
export function setDone(data, item, late = false) {
  return withDay(data, item.date, (rec) => {
    if (item.kind === 'task') rec.taskDone = { ...rec.taskDone, [item.id]: true };
    else rec.done = { ...rec.done, [item.id]: { at: nowIso(), late } };
  });
}

export function unsetDone(data, id) {
  const progress = {};
  for (const [date, p] of Object.entries(data.progress)) {
    const rec = dayRec(data, date);
    const done = { ...rec.done };
    const taskDone = { ...rec.taskDone };
    delete done[id];
    delete taskDone[id];
    progress[date] = { ...rec, done, taskDone };
  }
  return { ...data, progress };
}

export function setSkipped(data, item, reason) {
  return withDay(data, item.date, (rec) => {
    rec.skipped = { ...rec.skipped, [item.id]: { reason } };
  });
}

export function setCarried(data, item, to) {
  return withDay(data, item.date, (rec) => {
    rec.carried = { ...rec.carried, [item.id]: { to } };
  });
}

// Map of every completed id (core, stretch, pool) to its done entry.
export function doneMap(data) {
  const out = {};
  for (const p of Object.values(data.progress)) {
    for (const [id, v] of Object.entries(p.done || {})) out[id] = v;
    for (const id of Object.keys(p.taskDone || {})) out[id] = { at: '', late: false };
  }
  return out;
}

export function setNote(data, id, note) {
  return { ...data, notes: { ...data.notes, [id]: { ...note, updatedAt: nowIso() } } };
}

// Tick or untick an item. Items ticked after their own date are marked late.
export function toggleItem(data, item, today) {
  return doneMap(data)[item.id] ? unsetDone(data, item.id) : setDone(data, item, item.date < today);
}

export function setTopic(data, id, patch) {
  const prev = data.topics[id] || { status: '', confidence: 0 };
  return { ...data, topics: { ...data.topics, [id]: { ...prev, ...patch } } };
}

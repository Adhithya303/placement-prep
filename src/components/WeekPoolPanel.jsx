import React from 'react';
import { ProblemRow } from './TodayCard.jsx';
import { poolForWeek, weekForDate } from '../lib/weeks.js';
import { setDone, unsetDone } from '../lib/storage.js';

// Shows the current week's pool on every day of that week. Ticks live in
// progress (found by id), so they persist for the whole week.
export default function WeekPoolPanel({ today, done, update, onNotes }) {
  const week = weekForDate(today);
  const pool = poolForWeek(week);

  if (!pool) {
    return (
      <section className="card" aria-labelledby="pool-title">
        <h2 id="pool-title" className="section-title">This week&apos;s pool</h2>
        <p className="muted">No pool this week.</p>
      </section>
    );
  }

  const count = pool.problems.filter((p) => done[p.id]).length;
  const toggle = (p) =>
    update((d) => (done[p.id] ? unsetDone(d, p.id) : setDone(d, { id: p.id, kind: 'core', date: today })));

  return (
    <section className="card" aria-labelledby="pool-title">
      <h2 id="pool-title" className="section-title">This week&apos;s pool</h2>
      <p className="muted small">Week {pool.week} · {count} of {pool.problems.length} pool done</p>
      <ul className="list">
        {pool.problems.map((p) => (
          <ProblemRow key={p.id} item={{ ...p, optional: true }} checked={Boolean(done[p.id])} onToggle={() => toggle(p)} onNotes={onNotes} />
        ))}
      </ul>
    </section>
  );
}

import React from 'react';
import { previousWeek, weekTotals } from '../lib/weeks.js';
import { weekReview } from '../lib/topics.js';
import { formatShort } from '../lib/dates.js';

export default function LastWeekCard({ today, done, onOpenWeeks }) {
  const week = previousWeek(today);
  return (
    <section className="card" aria-labelledby="last-title">
      <h2 id="last-title" className="section-title">Last week</h2>
      {!week ? (
        <p className="muted">No previous week yet.</p>
      ) : (
        <>
          <p className="muted small">{week.label} · {formatShort(week.from)} to {formatShort(week.to)}</p>
          {(() => {
            const t = weekTotals(week, done);
            const topics = weekReview(done, week, today).completed.length;
            return (
              <dl className="stats">
                <div><dt>Core completed</dt><dd>{t.coreDone}</dd></div>
                <div><dt>Required tasks completed</dt><dd>{t.taskDone}</dd></div>
                <div><dt>Topics fully finished</dt><dd>{topics}</dd></div>
              </dl>
            );
          })()}
        </>
      )}
      <button className="toggle" onClick={onOpenWeeks}>Open Weeks view</button>
    </section>
  );
}

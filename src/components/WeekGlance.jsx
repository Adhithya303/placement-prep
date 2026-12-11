import React from 'react';
import { poolForWeek, weekForDate, daysLeftInWeek } from '../lib/weeks.js';
import { weekReview } from '../lib/topics.js';
import { formatShort } from '../lib/dates.js';

export default function WeekGlance({ today, done }) {
  const week = weekForDate(today);
  if (!week) return null;
  const { newTopics } = weekReview(done, week, today);
  const pool = poolForWeek(week);
  const left = daysLeftInWeek(today, week);
  const shown = newTopics.slice(0, 3);
  const more = newTopics.length - shown.length;
  return (
    <section className="card" aria-labelledby="glance-title">
      <h2 id="glance-title" className="section-title">This week at a glance</h2>
      <p className="small">{week.label} · {formatShort(week.from)} to {formatShort(week.to)}</p>
      <p className="small">
        {newTopics.length === 0
          ? 'No new topics.'
          : `New: ${shown.map((n) => `${n.topic.name} (Day ${n.day})`).join('; ')}${more > 0 ? `; +${more} more` : ''}`}
      </p>
      <p className="small">{pool ? `Pool: ${pool.problems.filter((p) => done[p.id]).length} of ${pool.problems.length} done` : 'No pool this week.'}</p>
      <p className="small">{left === 0 ? 'Last day of this week.' : `${left} ${left === 1 ? 'day' : 'days'} remaining.`}</p>
    </section>
  );
}

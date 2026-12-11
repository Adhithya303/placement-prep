import React, { useEffect } from 'react';
import MockLog from './MockLog.jsx';
import { weeks, weekForDate, weekTotals } from '../lib/weeks.js';
import { phaseById } from '../lib/plan.js';
import { weekReview } from '../lib/topics.js';
import { formatShort } from '../lib/dates.js';

function WeekCard({ week, done, today, current, onOpenDay, onOpenAttention }) {
  const r = weekReview(done, week, today);
  const t = weekTotals(week, done);
  const phase = phaseById(week.phase);
  const upcoming = week.from > today;

  const byDay = [];
  for (const c of r.completed) {
    const g = byDay.find((x) => x.day === c.day);
    if (g) g.topics.push(c.topic); else byDay.push({ day: c.day, date: c.date, topics: [c.topic] });
  }

  return (
    <section className={`card week-card${current ? ' print-target' : ''}`} aria-labelledby={`week-${week.id}`}>
      <h2 id={`week-${week.id}`} className="section-title">
        {week.label} · {formatShort(week.from)} to {formatShort(week.to)} {current && <span className="tag tag-accent">This week</span>}
      </h2>
      <p className="muted small">{phase.name} · Core {t.coreDone} of {t.coreTotal} · Required tasks {t.taskDone} of {t.taskTotal}</p>

      {upcoming ? <p className="muted">Upcoming.</p> : (
        <>
          <h3 className="sub-title">Completed</h3>
          {byDay.length === 0 ? <p className="muted">None yet.</p> : (
            <ul className="plain-list">
              {byDay.map((g) => (
                <li key={g.day}>
                  <button className="link-btn" onClick={() => onOpenDay(g.date)}>Day {g.day}</button>: {g.topics.map((x) => x.name).join('; ')}
                </li>
              ))}
            </ul>
          )}
          <h3 className="sub-title">Not completed</h3>
          {r.notCompleted.length === 0 ? <p className="muted">Nothing outstanding.</p> : (
            <>
              <p className="small">{r.unfinished} unfinished required {r.unfinished === 1 ? 'item' : 'items'} in {r.notCompleted.length} {r.notCompleted.length === 1 ? 'topic' : 'topics'}.</p>
              <ul className="plain-list">
                {r.notCompleted.map((n) => (
                  <li key={n.topic.id}>
                    <button className="link-btn" onClick={() => onOpenDay(n.date)}>Day {n.day}</button>: {n.topic.name} ({n.left} left)
                  </li>
                ))}
              </ul>
              <button className="toggle no-print" onClick={onOpenAttention}>Open attention list</button>
            </>
          )}
        </>
      )}

      <h3 className="sub-title">New topics this week</h3>
      {r.newTopics.length === 0 ? <p className="muted">None.</p> : (
        <ul className="plain-list">
          {r.newTopics.map((n) => <li key={n.topic.id}>Day {n.day}: {n.topic.name}</li>)}
        </ul>
      )}
    </section>
  );
}

export default function WeeksView({ nav, data, done, today, update, onOpenDay, onOpenAttention }) {
  const cur = weekForDate(today) || weeks[0];

  useEffect(() => {
    const clear = () => document.body.classList.remove('print-week');
    window.addEventListener('afterprint', clear);
    return () => { window.removeEventListener('afterprint', clear); clear(); };
  }, []);

  const print = () => {
    document.body.classList.add('print-week');
    window.print();
  };

  return (
    <div className="page">
      <header className="header">
        <h1 className="app-title">Weeks</h1>
        {nav}
      </header>
      <div className="row-actions no-print week-tools">
        <button className="btn" onClick={print}>Print this week</button>
      </div>
      <div className="stack">
        {weeks.map((w) => (
          <WeekCard
            key={w.id} week={w} done={done} today={today} current={w.id === cur.id}
            onOpenDay={onOpenDay} onOpenAttention={onOpenAttention}
          />
        ))}
        <MockLog data={data} update={update} today={today} mode="full" />
      </div>
    </div>
  );
}

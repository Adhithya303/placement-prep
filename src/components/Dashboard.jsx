import React, { useMemo } from 'react';
import TodayCard from './TodayCard.jsx';
import TomorrowCard from './TomorrowCard.jsx';
import RevisionQueue from './RevisionQueue.jsx';
import WeekGlance from './WeekGlance.jsx';
import LastWeekCard from './LastWeekCard.jsx';
import WeekPoolPanel from './WeekPoolPanel.jsx';
import MockLog from './MockLog.jsx';
import DriveCountdown from './DriveCountdown.jsx';
import ProgressBar from './ProgressBar.jsx';
import { allCoreItems, dayForDate, phaseForDate, plan } from '../lib/plan.js';
import { streak } from '../lib/weeks.js';
import { formatDate, getOverrideDate } from '../lib/dates.js';

export default function Dashboard({
  data, today, update, done, missedCount, nav, onView, onOpenAttention, onNotes, onOpenDay,
}) {
  const phase = phaseForDate(today);
  const day = dayForDate(today);
  const override = getOverrideDate();

  const stats = useMemo(() => {
    const core = allCoreItems();
    const byPhase = plan.phases
      .filter((p) => p.id !== 'buffer')
      .map((p) => {
        const items = core.filter((c) => c.phase === p.id);
        return { ...p, planned: items.length, done: items.filter((c) => done[c.id]).length };
      });
    const completed = core.filter((c) => done[c.id]);
    const newDone = completed.filter((c) => c.origin === 'original' || c.origin === 'added').length;
    return { byPhase, coreDone: completed.length, corePlanned: core.length, newDone };
  }, [done]);

  const run = useMemo(() => streak(done, today), [done, today]);

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1 className="app-title">Bootcamp Tracker</h1>
          <p className="muted small">
            {data.profile.name} · {formatDate(today)}
            {phase ? ` · ${phase.name}` : ''}
            {day ? ` · Day ${day.day}` : ''}
          </p>
          <DriveCountdown driveDate={data.settings.driveDate} today={today} />
        </div>
        {nav}
      </header>

      {override && <p className="banner" role="status">Test date: {override}. Real today is ignored.</p>}

      <div className="layout">
        <div className="col-main">
          <TodayCard data={data} today={today} update={update} done={done} onNotes={onNotes} />
          <TomorrowCard today={today} onOpenDay={onOpenDay} />
          <RevisionQueue data={data} today={today} update={update} />
        </div>

        <aside className="col-side" aria-label="Progress">
          <WeekGlance today={today} done={done} />
          <LastWeekCard today={today} done={done} onOpenWeeks={() => onView('weeks')} />

          <section className="card" aria-labelledby="phase-title">
            <h2 id="phase-title" className="section-title">Phase progress</h2>
            {stats.byPhase.map((p) => (
              <div key={p.id} className="phase-row">
                <div className="phase-head">
                  <span>{p.name}</span>
                  <span className="muted small">{p.done} / {p.planned} core</span>
                </div>
                <ProgressBar value={p.done} max={p.planned} label={`${p.name} core progress`} />
              </div>
            ))}
          </section>

          <section className="card" aria-labelledby="count-title">
            <h2 id="count-title" className="section-title">Totals</h2>
            <dl className="stats">
              <div><dt>Core completed</dt><dd>{stats.coreDone} / {stats.corePlanned}</dd></div>
              <div><dt>New problems completed</dt><dd>{stats.newDone}</dd></div>
              <div><dt>Streak</dt><dd>{run} {run === 1 ? 'day' : 'days'}</dd></div>
              <div>
                <dt>Unfinished</dt>
                <dd>
                  {missedCount === 0 ? '0' : (
                    <button className="link-btn" onClick={onOpenAttention}>{missedCount} to review</button>
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <WeekPoolPanel today={today} done={done} update={update} onNotes={onNotes} />
          <MockLog data={data} update={update} today={today} mode="latest" onMore={() => onView('weeks')} />
        </aside>
      </div>
    </div>
  );
}

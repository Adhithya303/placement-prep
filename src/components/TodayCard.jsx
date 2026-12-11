import React, { useState } from 'react';
import ProgressBar from './ProgressBar.jsx';
import TopicList from './TopicList.jsx';
import { Preview } from './TomorrowCard.jsx';
import { bufferForDate, dayForDate, dayLabel, planStatus, plan, requiredItems } from '../lib/plan.js';
import { carriedToday } from '../lib/missed.js';
import { setDone, unsetDone } from '../lib/storage.js';
import { topicsForDate } from '../lib/topics.js';
import { addDaysStr } from '../lib/dates.js';

const ORIGIN_LABEL = { original: 'Original', added: 'Added', revision: 'Revision' };

export function ProblemRow({ item, checked, onToggle, onNotes }) {
  return (
    <li className={`row${checked ? ' row-done' : ''}`}>
      <label className="check">
        <input type="checkbox" checked={checked} onChange={onToggle} aria-label={`Mark ${item.title} done`} />
        <span className="row-title">{item.title}</span>
      </label>
      <span className="row-meta">
        {item.origin && (
          <span className={`tag${item.origin === 'revision' ? ' tag-accent' : ''}`}>{ORIGIN_LABEL[item.origin]}</span>
        )}
        {item.optional && <span className="tag">Optional</span>}
        {item.url && (
          <a href={item.url} target="_blank" rel="noopener noreferrer" title={item.verify ? 'Search link. Check it opens the right problem.' : undefined}>
            {item.platform}
          </a>
        )}
        {item.verify && <span className="tag">verify link</span>}
        {onNotes && (
          <button className="btn btn-small" onClick={() => onNotes(item)} aria-label={`Notes for ${item.title}`}>Notes</button>
        )}
      </span>
      {item.notes && <p className="row-note muted small">{item.notes}</p>}
    </li>
  );
}

export function TaskRow({ item, checked, onToggle }) {
  return (
    <li className={`row${checked ? ' row-done' : ''}`}>
      <label className="check">
        <input type="checkbox" checked={checked} onChange={onToggle} aria-label={`Mark ${item.title} done`} />
        <span className="row-title">{item.title}</span>
      </label>
      {item.minutes ? <span className="row-meta muted small">{item.minutes} min</span> : null}
    </li>
  );
}

export default function TodayCard({ data, today, update, done, onNotes }) {
  const [showStretch, setShowStretch] = useState(false);
  const status = planStatus(today);
  const day = dayForDate(today);
  const buf = bufferForDate(today);
  const carried = carriedToday(data, today);
  const required = requiredItems(today);

  const toggle = (item) => {
    update((d) => (done[item.id] ? unsetDone(d, item.id) : setDone(d, item, item.date < today)));
  };
  const toggleStretch = (item) => {
    update((d) => (done[item.id] ? unsetDone(d, item.id) : setDone(d, { id: item.id, kind: 'core', date: today })));
  };

  const doneCount = required.filter((i) => done[i.id]).length;
  const renderItem = (i) =>
    i.kind === 'core' ? (
      <ProblemRow key={i.id} item={i} checked={Boolean(done[i.id])} onToggle={() => toggle(i)} onNotes={onNotes} />
    ) : (
      <TaskRow key={i.id} item={i} checked={Boolean(done[i.id])} onToggle={() => toggle(i)} />
    );

  const groups = [];
  for (const c of carried) {
    const g = groups.find((x) => x.date === c.date);
    if (g) g.items.push(c);
    else groups.push({ date: c.date, items: [c] });
  }

  return (
    <section className="card" aria-labelledby="today-title">
      <h2 id="today-title" className="section-title">Today</h2>

      {groups.map((g) => (
        <div key={g.date} className="block">
          <h3 className="sub-title">Carried from {dayLabel(g.date)}</h3>
          <ul className="list">{g.items.map(renderItem)}</ul>
        </div>
      ))}

      {status === 'before' && addDaysStr(today, 1) === plan.startDate ? (
        <Preview entry={dayForDate(plan.startDate)} label="Starts tomorrow" />
      ) : status === 'before' ? (
        <p className="muted">Nothing scheduled yet.</p>
      ) : null}
      {status === 'after' && <p className="muted">Bootcamp complete. Review your weak list.</p>}

      {buf && <p className="muted focus-line">Focus: {buf.focus}</p>}
      {required.length > 0 && (
        <>
          <h3 className="sub-title">Required</h3>
          <ul className="list">{required.map(renderItem)}</ul>
          <div className="progress-line">
            <span>{doneCount} of {required.length} required done today</span>
            <ProgressBar value={doneCount} max={required.length} label="Required items done today" />
          </div>
        </>
      )}

      {day && (
        <TopicList topics={topicsForDate(today)} data={data} done={done} update={update} title="Topics" />
      )}

      {day && day.stretch.length > 0 && (
        <div className="block">
          <button
            className="toggle" aria-expanded={showStretch} aria-controls="stretch-list"
            onClick={() => setShowStretch((s) => !s)}
          >
            {showStretch ? 'Hide' : 'Show'} stretch <span className="tag">Optional</span>
          </button>
          {showStretch && (
            <ul className="list" id="stretch-list">
              {day.stretch.map((s) => (
                <ProblemRow key={s.id} item={s} checked={Boolean(done[s.id])} onToggle={() => toggleStretch(s)} onNotes={onNotes} />
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

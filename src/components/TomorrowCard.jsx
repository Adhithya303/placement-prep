import React from 'react';
import { plan, requiredTasks } from '../lib/plan.js';
import { describe, entryForDate, isStudy } from '../lib/weeks.js';
import { addDaysStr, formatShort } from '../lib/dates.js';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Read-only summary of one plan entry (no checkboxes).
export function Preview({ entry, label }) {
  const info = describe(entry);
  return (
    <div className="preview">
      <p>
        <strong>{info.label}</strong> · {formatShort(entry.date)} {label && <span className="tag tag-accent">{label}</span>}
      </p>
      <p className="muted small">{info.phase.name}</p>
      <p>{info.subjectLabel}: {info.subject}</p>
      {isStudy(entry) && (
        <ul className="plain-list">
          {entry.core.map((c) => <li key={c.id}>{c.title}</li>)}
        </ul>
      )}
      <p className="muted small">{plural(requiredTasks(entry).length, 'required task', 'required tasks')}</p>
    </div>
  );
}

export default function TomorrowCard({ today, onOpenDay }) {
  const tomorrow = addDaysStr(today, 1);
  const entry = entryForDate(tomorrow);
  let body;
  if (entry) {
    body = <Preview entry={entry} label={tomorrow === plan.startDate ? 'Starts tomorrow' : ''} />;
  } else if (tomorrow < plan.startDate) {
    body = <p className="muted">Bootcamp starts {formatShort(plan.startDate)}.</p>;
  } else {
    body = <p className="muted">Plan complete.</p>;
  }
  return (
    <section
      className={`card${entry ? ' card-click' : ''}`} aria-labelledby="tomorrow-title"
      onClick={entry ? () => onOpenDay(tomorrow) : undefined}
    >
      <h2 id="tomorrow-title" className="section-title">Tomorrow</h2>
      {body}
      {entry && (
        <button className="btn btn-small" onClick={(e) => { e.stopPropagation(); onOpenDay(tomorrow); }}>
          Open details
        </button>
      )}
    </section>
  );
}

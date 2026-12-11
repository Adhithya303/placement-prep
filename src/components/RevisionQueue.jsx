import React from 'react';
import { dueItems, markRevised, snooze } from '../lib/revisions.js';
import { problemIndex } from '../lib/plan.js';
import { formatShort } from '../lib/dates.js';

export default function RevisionQueue({ data, today, update }) {
  const items = dueItems(data, today);
  const index = problemIndex();
  return (
    <section className="card" aria-labelledby="rev-title">
      <h2 id="rev-title" className="section-title">Due for revision today</h2>
      {items.length === 0 ? (
        <p className="muted">Nothing due.</p>
      ) : (
        <ul className="list">
          {items.map((it) => {
            const p = index[it.id];
            return (
              <li key={`${it.id}-${it.offset}`} className="attn-item">
                <span className="row-title">
                  {p ? p.title : it.id}{' '}
                  <span className="muted small">
                    day +{it.offset}{it.overdue ? `, was due ${formatShort(it.due)}` : ''}
                  </span>
                </span>
                <span className="row-actions">
                  <button className="btn btn-small btn-primary" onClick={() => update((d) => markRevised(d, it.id, it.offset))}>Revised</button>
                  <button className="btn btn-small" onClick={() => update((d) => snooze(d, it.id, it.offset, today))}>Snooze to tomorrow</button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

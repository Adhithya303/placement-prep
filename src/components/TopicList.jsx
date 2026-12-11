import React from 'react';
import { STATUSES, effectiveStatus } from '../lib/topics.js';
import { setTopic } from '../lib/storage.js';

export default function TopicList({ topics, data, done, update, title }) {
  if (!topics.length) return null;
  return (
    <div className="block">
      {title && <h3 className="sub-title">{title}</h3>}
      <ul className="list">
        {topics.map((t) => {
          const status = effectiveStatus(data, t, done);
          const conf = (data.topics[t.id] && data.topics[t.id].confidence) || 0;
          return (
            <li key={t.id} className="row topic-row">
              <span className="row-title">{t.name}</span>
              <span className="row-meta">
                <select
                  aria-label={`Status of ${t.name}`} value={status}
                  onChange={(e) => update((d) => setTopic(d, t.id, { status: e.target.value }))}
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <span className="stars" role="group" aria-label={`Confidence for ${t.name}`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n} type="button" className={`star${conf >= n ? ' star-on' : ''}`}
                      aria-pressed={conf === n} aria-label={`Confidence ${n} of 5`}
                      onClick={() => update((d) => setTopic(d, t.id, { confidence: conf === n ? 0 : n }))}
                    >
                      {n}
                    </button>
                  ))}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

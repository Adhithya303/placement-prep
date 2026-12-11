import React, { useState } from 'react';
import { Modal } from './DayPopup.jsx';
import { dayLabel } from '../lib/plan.js';
import { formatShort } from '../lib/dates.js';
import { setCarried, setDone, setSkipped } from '../lib/storage.js';

const LIMIT = 10;

export default function AttentionModal({ items, today, update, onClose }) {
  const [showAll, setShowAll] = useState(false);
  const [skipId, setSkipId] = useState(null);
  const [reason, setReason] = useState('');

  const n = items.length;
  const visible = showAll ? items : items.slice(0, LIMIT);

  const groups = [];
  for (const it of visible) {
    const g = groups[groups.length - 1];
    if (g && g.date === it.date) g.items.push(it);
    else groups.push({ date: it.date, items: [it] });
  }

  function confirmSkip(item) {
    const r = reason.trim();
    if (!r) return;
    update((d) => setSkipped(d, item, r));
    setSkipId(null);
    setReason('');
  }

  return (
    <Modal label="Unfinished items from earlier days" onClose={onClose}>
      {n === 0 ? (
        <>
          <h2 className="modal-title">All caught up</h2>
          <p className="muted">No unfinished items from earlier days.</p>
        </>
      ) : (
        <h2 className="modal-title">
          Attention: {n} unfinished {n === 1 ? 'item' : 'items'} from earlier days
        </h2>
      )}

      <div className="attn-list">
        {groups.map((g) => (
          <div key={g.date} className="block">
            <h3 className="sub-title">{dayLabel(g.date)} · {formatShort(g.date)}</h3>
            <ul className="list">
              {g.items.map((it) => (
                <li key={it.id} className="attn-item">
                  <span className="row-title">{it.title}</span>
                  {skipId === it.id ? (
                    <form
                      className="skip-form"
                      onSubmit={(e) => { e.preventDefault(); confirmSkip(it); }}
                    >
                      <input
                        autoFocus value={reason} maxLength={80} placeholder="Short reason"
                        aria-label={`Reason for skipping ${it.title}`}
                        onChange={(e) => setReason(e.target.value)}
                      />
                      <button className="btn btn-small btn-primary" disabled={!reason.trim()}>Confirm skip</button>
                      <button type="button" className="btn btn-small" onClick={() => { setSkipId(null); setReason(''); }}>Cancel</button>
                    </form>
                  ) : (
                    <span className="row-actions">
                      <button className="btn btn-small btn-primary" onClick={() => update((d) => setDone(d, it, true))}>Done now</button>
                      <button className="btn btn-small" onClick={() => update((d) => setCarried(d, it, today))}>Carry to today</button>
                      <button className="btn btn-small" onClick={() => { setSkipId(it.id); setReason(''); }}>Skip</button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {n > LIMIT && (
        <button className="toggle" onClick={() => setShowAll((s) => !s)}>
          {showAll ? 'Show fewer' : `Show all (${n})`}
        </button>
      )}
      <div className="row-actions">
        <button className="btn" onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}

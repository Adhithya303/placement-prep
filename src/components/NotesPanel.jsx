import React, { useEffect, useRef, useState } from 'react';
import { Modal } from './DayPopup.jsx';
import { setNote } from '../lib/storage.js';
import { syncRevision } from '../lib/revisions.js';
import { todayStr } from '../lib/dates.js';

const STATUSES = ['Solved independently', 'Needed hints', 'Failed', 'Not attempted'];
const MAX = 1000;

function fmt(iso) {
  if (!iso) return 'Not saved yet';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
}

export default function NotesPanel({ item, data, update, onClose }) {
  const saved = data.notes[item.id] || { status: '', text: '', updatedAt: '' };
  const [status, setStatus] = useState(saved.status);
  const [text, setText] = useState(saved.text);
  const timer = useRef(null);
  const pending = useRef(null);
  const updateRef = useRef(update);
  updateRef.current = update;

  const flush = () => {
    clearTimeout(timer.current);
    if (pending.current) {
      const note = pending.current;
      pending.current = null;
      updateRef.current((d) => syncRevision(setNote(d, item.id, note), item.id, note.status, todayStr()));
    }
  };

  const change = (next) => {
    pending.current = next;
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 300);
  };

  useEffect(() => flush, []); // flush on close so nothing is lost

  return (
    <Modal label={`Notes for ${item.title}`} side onClose={onClose}>
      <h2 className="modal-title">Notes</h2>
      <p className="muted">{item.title}</p>

      <fieldset className="field">
        <legend>Status</legend>
        {STATUSES.map((s) => (
          <label key={s} className="radio">
            <input
              type="radio" name="status" value={s} checked={status === s}
              onChange={() => { setStatus(s); change({ status: s, text }); }}
            />
            <span>{s}</span>
          </label>
        ))}
      </fieldset>

      <label className="field">
        <span>Mistake and notes</span>
        <textarea
          rows={8} maxLength={MAX} value={text}
          onChange={(e) => { setText(e.target.value); change({ status, text: e.target.value }); }}
        />
        <span className="muted small">{text.length} / {MAX}</span>
      </label>

      <p className="muted small">Last updated: {fmt(saved.updatedAt)}. Saves automatically.</p>
      <div className="row-actions">
        <button className="btn" onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}

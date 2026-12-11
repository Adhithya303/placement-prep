import React, { useEffect, useRef } from 'react';
import { plan, phaseForDate, dayForDate, bufferForDate, planStatus, requiredTasks } from '../lib/plan.js';
import { daysBetween, formatDate, formatShort } from '../lib/dates.js';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Open modals, newest last. Only the top one handles Esc and Tab.
const stack = [];

// Shared modal: focus trap, Esc to close, click outside to close.
export function Modal({ label, onClose, side = false, children }) {
  const box = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const prev = document.activeElement;
    const el = box.current;
    const me = {};
    stack.push(me);
    const first = el.querySelector(FOCUSABLE);
    (first || el).focus();
    const onKey = (e) => {
      if (stack[stack.length - 1] !== me) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const nodes = [...el.querySelectorAll(FOCUSABLE)];
      if (!nodes.length) {
        e.preventDefault();
        return;
      }
      const a = nodes[0];
      const z = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === el)) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stack.splice(stack.indexOf(me), 1);
      if (prev && prev.focus) prev.focus();
    };
  }, []);

  return (
    <div
      className={`backdrop${side ? ' backdrop-side' : ''}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`modal${side ? ' modal-side' : ''}`} role="dialog" aria-modal="true" aria-label={label} ref={box} tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default function DayPopup({ today, onOpenToday, onClose }) {
  const status = planStatus(today);
  const day = dayForDate(today);
  const buf = bufferForDate(today);
  const phase = phaseForDate(today);

  let heading = 'Bootcamp Tracker';
  let line = '';
  if (status === 'before') {
    const n = daysBetween(today, plan.startDate);
    line = `Bootcamp starts ${formatShort(plan.startDate)}. ${plural(n, 'day', 'days')} to go.`;
  } else if (status === 'after') {
    line = 'Bootcamp complete. Review your weak list.';
  } else if (day) {
    heading = `Day ${day.day} · ${phase.name} · ${formatShort(today)}`;
    line = `${plural(day.core.length, 'core problem', 'core problems')} · ${day.oopsOrOsTopic} · ${plural(requiredTasks(day).length, 'required task', 'required tasks')}`;
  } else if (buf) {
    heading = `Buffer ${buf.label} · ${phase.name} · ${formatShort(today)}`;
    line = `${buf.focus} · ${plural(requiredTasks(buf).length, 'required task', 'required tasks')}`;
  }

  return (
    <Modal label="Today's plan" onClose={onClose}>
      <h2 className="modal-title">{heading}</h2>
      <p className="muted small">{formatDate(today)}</p>
      <p className="popup-line">{line}</p>
      <div className="row-actions">
        {(day || buf) && (
          <button className="btn btn-primary" onClick={onOpenToday}>Open today</button>
        )}
        <button className="btn" onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}

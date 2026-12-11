import React from 'react';
import { Modal } from './DayPopup.jsx';
import { ProblemRow, TaskRow } from './TodayCard.jsx';
import TopicList from './TopicList.jsx';
import { requiredItems } from '../lib/plan.js';
import { allEntries, dayStatus, describe, entryForDate, isStudy } from '../lib/weeks.js';
import { topicsForDate } from '../lib/topics.js';
import { toggleItem } from '../lib/storage.js';
import { formatDate } from '../lib/dates.js';

const ORIGIN_LABEL = { original: 'Original', added: 'Added', revision: 'Revision' };
export const STATUS_LABEL = { done: 'Done', unfinished: 'Unfinished', upcoming: 'Upcoming' };

function ReadRow({ item }) {
  return (
    <li className="row">
      <span className="row-title">{item.title}</span>
      <span className="row-meta">
        {item.origin && (
          <span className={`tag${item.origin === 'revision' ? ' tag-accent' : ''}`}>{ORIGIN_LABEL[item.origin]}</span>
        )}
        {item.url && (
          <a href={item.url} target="_blank" rel="noopener noreferrer">{item.platform}</a>
        )}
        {item.verify && <span className="tag">verify link</span>}
      </span>
      {item.notes && <p className="row-note muted small">{item.notes}</p>}
    </li>
  );
}

// Shared body for Plan rows (read-only) and Day detail (interactive).
export function DayBody({ entry, done, today, update, onNotes, interactive }) {
  const status = dayStatus(entry, done, today);
  const required = requiredItems(entry.date);
  const reqIds = new Set(required.map((r) => r.id));
  const core = required.filter((r) => r.kind === 'core');
  const tasks = required.filter((r) => r.kind === 'task');
  const optionalTasks = (entry.tasks || []).filter((t) => !t.required && t.label);
  const toggle = (item) => update((d) => toggleItem(d, item, today));

  return (
    <div className="day-body">
      <p className="muted small">Status: {STATUS_LABEL[status]}</p>
      {isStudy(entry) && (
        <>
          <h3 className="sub-title">Core</h3>
          <ul className="list">
            {interactive
              ? core.map((c) => (
                <ProblemRow key={c.id} item={c} checked={Boolean(done[c.id])} onToggle={() => toggle(c)} onNotes={onNotes} />
              ))
              : entry.core.map((c) => <ReadRow key={c.id} item={c} />)}
          </ul>
          {entry.stretch.length > 0 && (
            <>
              <h3 className="sub-title">Stretch <span className="tag">Optional</span></h3>
              <ul className="list">{entry.stretch.map((s) => <ReadRow key={s.id} item={s} />)}</ul>
            </>
          )}
        </>
      )}
      <h3 className="sub-title">Tasks</h3>
      <ul className="list">
        {interactive
          ? tasks.map((t) => <TaskRow key={t.id} item={t} checked={Boolean(done[t.id])} onToggle={() => toggle(t)} />)
          : (entry.tasks || []).filter((t) => t.label).map((t) => (
            <li key={t.id} className="row">
              <span className="row-title">{t.label}</span>
              <span className="tag">{reqIds.has(t.id) ? 'Required' : 'Optional'}</span>
            </li>
          ))}
        {interactive && optionalTasks.map((t) => (
          <li key={t.id} className="row">
            <span className="row-title muted">{t.label}</span>
            <span className="tag">Optional</span>
          </li>
        ))}
        {tasks.length === 0 && !interactive && (entry.tasks || []).length === 0 && <li className="muted">No tasks.</li>}
      </ul>
    </div>
  );
}

export default function DayDetail({ date, data, done, today, update, onNotes, onNavigate, onClose }) {
  const entry = entryForDate(date);
  if (!entry) return null;
  const info = describe(entry);
  const entries = allEntries();
  const i = entries.indexOf(entry);

  const problems = isStudy(entry) ? [...entry.core, ...entry.stretch] : [];
  const noted = problems.filter((p) => {
    const n = data.notes[p.id];
    return n && (n.status || (n.text && n.text.trim()));
  }).length;
  const failed = problems.filter((p) => data.notes[p.id] && data.notes[p.id].status === 'Failed').length;

  return (
    <Modal label={`${info.label} details`} side onClose={onClose}>
      <h2 className="modal-title">{info.label} · {info.phase.name}</h2>
      <p className="muted small">{formatDate(date)}</p>
      {(info.dbms || info.apt) && (
        <p className="small">
          {info.dbms && <>DBMS/CN: {info.dbms}. </>}
          {info.apt && <>Aptitude: {info.apt}.</>}
        </p>
      )}
      <TopicList topics={topicsForDate(date)} data={data} done={done} update={update} title="Topic" />
      <DayBody entry={entry} done={done} today={today} update={update} onNotes={onNotes} interactive />
      {isStudy(entry) && (
        <p className="muted small notes-summary">
          Notes: {noted} of {problems.length} problems have a note. {failed} marked Failed.
        </p>
      )}
      <div className="row-actions">
        <button className="btn" disabled={i <= 0} onClick={() => onNavigate(entries[i - 1].date)}>Previous day</button>
        <button className="btn" disabled={i >= entries.length - 1} onClick={() => onNavigate(entries[i + 1].date)}>Next day</button>
        <button className="btn" onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}

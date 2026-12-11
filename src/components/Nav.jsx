import React from 'react';

export default function Nav({ view, onView, missedCount, onOpenAttention, onSignOut }) {
  const item = (id, label) => (
    <button
      className={`btn${view === id ? ' btn-active' : ''}`}
      aria-current={view === id ? 'page' : undefined}
      onClick={() => onView(id)}
    >
      {label}
    </button>
  );
  return (
    <nav className="header-actions no-print" aria-label="Main">
      {missedCount > 0 && (
        <button className="badge" onClick={onOpenAttention} aria-label={`${missedCount} unfinished items from earlier days`}>
          {missedCount}
        </button>
      )}
      {item('dashboard', 'Today')}
      {item('plan', 'Plan')}
      {item('weeks', 'Weeks')}
      {item('settings', 'Settings')}
      <button className="btn" onClick={onSignOut}>Sign out</button>
    </nav>
  );
}

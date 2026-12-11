import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Login from './components/Login.jsx';
import Dashboard from './components/Dashboard.jsx';
import DayPopup from './components/DayPopup.jsx';
import AttentionModal from './components/AttentionModal.jsx';
import NotesPanel from './components/NotesPanel.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import PlanView from './components/PlanView.jsx';
import WeeksView from './components/WeeksView.jsx';
import DayDetail from './components/DayDetail.jsx';
import Nav from './components/Nav.jsx';
import { doneMap, loadData, saveData } from './lib/storage.js';
import { computeMissed } from './lib/missed.js';
import { isSignedIn, setSignedIn } from './lib/auth.js';
import { todayStr } from './lib/dates.js';

export default function App() {
  const initial = useRef(null);
  if (!initial.current) initial.current = loadData();

  const [data, setData] = useState(initial.current.data);
  const [warning, setWarning] = useState(initial.current.warning);
  const [signedIn, setSigned] = useState(() => isSignedIn() && Boolean(initial.current.data.profile));
  const [today, setToday] = useState(todayStr());
  const [view, setView] = useState('dashboard'); // dashboard | plan | weeks | settings
  const [popup, setPopup] = useState(false);
  const [attention, setAttention] = useState(false);
  const [notesItem, setNotesItem] = useState(null);
  const [detailDate, setDetailDate] = useState(null);
  const [focusSearch, setFocusSearch] = useState(false);
  const autoShown = useRef(false);
  const firstSave = useRef(true);

  // Persist on every change (skip the initial load).
  useEffect(() => {
    if (firstSave.current) { firstSave.current = false; return; }
    saveData(data);
  }, [data]);

  // Theme follows the saved setting, including on the login screen.
  useEffect(() => {
    document.documentElement.dataset.theme = data.settings.darkMode ? 'dark' : 'light';
  }, [data.settings.darkMode]);

  // Re-read "today" when the tab becomes visible again (local midnight rollover).
  useEffect(() => {
    const onVis = () => setToday(todayStr());
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Keyboard shortcuts. Ignored while typing or while a panel is open.
  useEffect(() => {
    if (!signedIn) return undefined;
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      const tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === 't') setView('dashboard');
      else if (e.key === 'p') setView('plan');
      else if (e.key === 'w') setView('weeks');
      else if (e.key === '/') {
        e.preventDefault();
        setView('plan');
        setFocusSearch(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [signedIn]);

  const update = useCallback((fn) => setData((d) => fn(d)), []);
  const replaceData = useCallback((d) => setData(d), []);

  const done = useMemo(() => doneMap(data), [data]);
  const missed = useMemo(() => (data.profile ? computeMissed(data, today) : []), [data, today]);

  // Popup once per local day after login.
  useEffect(() => {
    if (signedIn && data.lastPopupDate !== today) {
      setPopup(true);
      setData((d) => ({ ...d, lastPopupDate: today }));
    }
  }, [signedIn, today]); // eslint-disable-line react-hooks/exhaustive-deps

  // Open the attention alert once per load, after the popup is closed.
  useEffect(() => {
    if (signedIn && view === 'dashboard' && !popup && !autoShown.current && missed.length > 0) {
      autoShown.current = true;
      setAttention(true);
    }
  }, [signedIn, view, popup, missed.length]);

  const signOut = () => {
    setSignedIn(false);
    setSigned(false);
    setView('dashboard');
    setPopup(false);
    setAttention(false);
    setNotesItem(null);
    setDetailDate(null);
    autoShown.current = false;
  };

  const onCreate = (profile) => {
    setData((d) => ({ ...d, profile }));
    setSignedIn(true);
    setSigned(true);
  };
  const onLogin = () => {
    setSignedIn(true);
    setSigned(true);
  };

  const warningBar = warning && (
    <p className="banner banner-warn no-print" role="alert">
      {warning} <button className="link-btn" onClick={() => setWarning('')}>Dismiss</button>
    </p>
  );

  if (!signedIn) {
    return (
      <>
        {warningBar}
        <Login profile={data.profile} onCreate={onCreate} onLogin={onLogin} />
      </>
    );
  }

  const nav = (
    <Nav
      view={view} onView={setView} missedCount={missed.length}
      onOpenAttention={() => setAttention(true)} onSignOut={signOut}
    />
  );

  let main;
  if (view === 'settings') {
    main = (
      <SettingsPanel
        data={data} update={update} replaceData={replaceData}
        onBack={() => setView('dashboard')} onSignOut={signOut}
      />
    );
  } else if (view === 'plan') {
    main = (
      <PlanView
        nav={nav} done={done} today={today} update={update} onOpenDay={setDetailDate}
        focusSearch={focusSearch} onSearchFocused={() => setFocusSearch(false)}
      />
    );
  } else if (view === 'weeks') {
    main = (
      <WeeksView
        nav={nav} data={data} done={done} today={today} update={update}
        onOpenDay={setDetailDate} onOpenAttention={() => setAttention(true)}
      />
    );
  } else {
    main = (
      <Dashboard
        data={data} today={today} update={update} done={done} missedCount={missed.length} nav={nav}
        onView={setView} onOpenAttention={() => setAttention(true)} onNotes={setNotesItem} onOpenDay={setDetailDate}
      />
    );
  }

  return (
    <>
      {warningBar}
      {main}
      {popup && (
        <DayPopup
          today={today}
          onClose={() => setPopup(false)}
          onOpenToday={() => { setPopup(false); setView('dashboard'); }}
        />
      )}
      {attention && !popup && (
        <AttentionModal items={missed} today={today} update={update} onClose={() => setAttention(false)} />
      )}
      {detailDate && (
        <DayDetail
          date={detailDate} data={data} done={done} today={today} update={update}
          onNotes={setNotesItem} onNavigate={setDetailDate} onClose={() => setDetailDate(null)}
        />
      )}
      {notesItem && (
        <NotesPanel key={notesItem.id} item={notesItem} data={data} update={update} onClose={() => setNotesItem(null)} />
      )}
    </>
  );
}

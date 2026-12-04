import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { applyResults, buildCategories, groupUnits, shuffle, starsFor } from '../practice/logic.js';
import { loadRate, loadStats, saveRate, saveStats } from '../practice/store.js';
import { stopSpeaking } from '../practice/speech.js';
import UnitsView from './practice/UnitsView.jsx';
import WordsView from './practice/WordsView.jsx';
import SessionView from './practice/SessionView.jsx';
import ResultView from './practice/ResultView.jsx';

export default function PracticePage({ languages, selected, courseData, onSelectLanguage, onAward, quiz }) {
  const [view, setView] = useState('units'); // units | words | session | result | quiz
  const [catDay, setCatDay] = useState(null);
  const [session, setSession] = useState(null);
  const [sessionId, setSessionId] = useState(0);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState(() => loadStats(selected));
  const [rate, setRate] = useState(() => loadRate());

  useEffect(() => {
    setStats(loadStats(selected));
  }, [selected]);

  useEffect(() => () => stopSpeaking(), []);

  const cats = useMemo(() => buildCategories(courseData[selected]), [courseData, selected]);
  const units = useMemo(() => groupUnits(cats, 4), [cats]);
  const pool = useMemo(() => cats.flatMap(c => c.words), [cats]);
  const category = cats.find(c => c.day === catDay) || null;

  const changeLanguage = id => {
    onSelectLanguage(id);
    setCatDay(null);
    setView('units');
  };

  const changeRate = r => {
    setRate(r);
    saveRate(r);
  };

  const toggleFav = key => {
    setStats(prev => {
      const cur = prev[key] || { ok: 0, ko: 0 };
      const next = { ...prev, [key]: { ...cur, fav: !cur.fav } };
      saveStats(selected, next);
      return next;
    });
  };

  const start = (words, modes, label) => {
    setSession({ words, modes, label });
    setSessionId(n => n + 1);
    setView('session');
  };

  const startReview = () => {
    const errors = pool.filter(w => stats[w.key] && stats[w.key].ko > 0);
    const base = errors.length >= 3 ? errors : pool;
    start(shuffle(base).slice(0, 12), ['listen', 'read', 'write'], 'Révision');
  };

  const finish = res => {
    const next = applyResults(stats, res.results);
    setStats(next);
    saveStats(selected, next);
    const xp = res.correct * 2;
    onAward(xp);
    setResult({ ...res, xp, stars: starsFor(res.correct, res.total) });
    setView('result');
  };

  const leave = () => {
    stopSpeaking();
    setView(category && session && session.label !== 'Révision' ? 'words' : 'units');
  };

  if (view === 'quiz') {
    return (
      <>
        <div className="px-quizback">
          <button className="back" onClick={() => setView('units')}><ArrowLeft /> Retour aux exercices</button>
        </div>
        {quiz}
      </>
    );
  }

  if (view === 'words' && category) {
    return (
      <WordsView
        category={category}
        stats={stats}
        langId={selected}
        rate={rate}
        onBack={() => setView('units')}
        onToggleFav={toggleFav}
        onStart={modes => start(category.words, modes, category.title)}
      />
    );
  }

  if (view === 'session' && session) {
    return (
      <SessionView
        key={sessionId}
        session={session}
        pool={pool}
        langId={selected}
        rate={rate}
        onFinish={finish}
        onExit={leave}
      />
    );
  }

  if (view === 'result' && result) {
    return (
      <ResultView
        result={result}
        label={session ? session.label : ''}
        onQuit={leave}
        onContinue={() => start(session.words, session.modes, session.label)}
      />
    );
  }

  return (
    <UnitsView
      languages={languages}
      selected={selected}
      units={units}
      pool={pool}
      stats={stats}
      rate={rate}
      onRate={changeRate}
      onSelectLanguage={changeLanguage}
      onOpenCategory={day => {
        setCatDay(day);
        setView('words');
      }}
      onReview={startReview}
      onQuiz={() => setView('quiz')}
    />
  );
}

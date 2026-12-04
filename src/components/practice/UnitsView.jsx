import React from 'react';
import { RotateCcw, Zap } from 'lucide-react';
import { learnedCount } from '../../practice/logic.js';

function Ring({ pct, label }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <span className="px-ring">
      <svg viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#1d4585" strokeWidth="5" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="#18c8ff"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          transform="rotate(-90 40 40)"
        />
      </svg>
      <b>{label}</b>
    </span>
  );
}

export default function UnitsView({ languages, selected, units, pool, stats, rate, onRate, onSelectLanguage, onOpenCategory, onReview, onQuiz }) {
  const learned = learnedCount(pool, stats);

  return (
    <main>
      <div className="hx-ex-head">
        <div>
          <h2>Exercices</h2>
          <small>Choisis un thème et entraîne-toi.</small>
        </div>
      </div>

      <div className="hx-tabs">
        {languages.map(l => (
          <button key={l.id} className={'hx-tab' + (l.id === selected ? ' on' : '')} onClick={() => onSelectLanguage(l.id)}>
            <span>{l.flag}</span><b>{l.name}</b>
          </button>
        ))}
      </div>

      <div className="hx-card px-summary">
        <div><b>{learned}</b><small>mots appris</small></div>
        <div><b>{pool.length}</b><small>mots au total</small></div>
        <div className="px-speed">
          <small>Voix</small>
          <span>
            <button className={rate === 1 ? 'on' : ''} onClick={() => onRate(1)}>Normale</button>
            <button className={rate < 1 ? 'on' : ''} onClick={() => onRate(0.6)}>Lente</button>
          </span>
        </div>
      </div>

      <div className="px-actions">
        <button className="px-action" onClick={onReview}><RotateCcw /> Réviser</button>
        <button className="px-action" onClick={onQuiz}><Zap /> Quiz du jour</button>
      </div>

      {units.map((unit, ui) => (
        <section key={ui} className="px-unit">
          <h3>Unité {ui + 1}</h3>
          <div className="px-grid">
            {unit.map(c => {
              const n = c.words.filter(w => stats[w.key] && stats[w.key].ok >= 1).length;
              const pct = Math.round((n / c.words.length) * 100);
              return (
                <button key={c.day} className="px-cat" onClick={() => onOpenCategory(c.day)}>
                  <Ring pct={pct} label={'J' + String(c.day).padStart(2, '0')} />
                  <span>{c.title}</span>
                  <small>{n} / {c.words.length} mots</small>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}

import React from 'react';
import { Star } from 'lucide-react';

export default function ResultView({ result, label, onQuit, onContinue }) {
  const wrong = result.total - result.correct;

  const byWord = [];
  const index = {};
  result.results.forEach(r => {
    if (!(r.key in index)) {
      index[r.key] = byWord.length;
      byWord.push({ key: r.key, foreign: r.foreign, fr: r.fr, ok: 0, ko: 0 });
    }
    const row = byWord[index[r.key]];
    if (r.ok) row.ok += 1;
    else row.ko += 1;
  });

  return (
    <main>
      <div className="hx-card px-result">
        <small>{label}</small>
        <div className="px-stars">
          {[1, 2, 3].map(n => (
            <Star key={n} className={n <= result.stars ? 'on' : ''} />
          ))}
        </div>
        <div className="px-counts">
          <div><b>{result.correct}</b><small>bonnes réponses</small></div>
          <div><b>{wrong}</b><small>erreurs</small></div>
          <div><b>+{result.xp}</b><small>XP</small></div>
        </div>
      </div>

      <div className="section"><h3>Mots</h3></div>
      <div className="px-resultlist">
        {byWord.map(w => (
          <div className="px-word" key={w.key}>
            <div className="px-wtext">
              <b>{w.foreign}</b>
              <em>{w.fr}</em>
            </div>
            <span className="px-score">✓ {w.ok} · ✗ {w.ko}</span>
          </div>
        ))}
      </div>

      <div className="px-endbtns">
        <button className="px-quit" onClick={onQuit}>Quitter</button>
        <button className="gold" onClick={onContinue}>Continuer</button>
      </div>
    </main>
  );
}

import React, { useState } from 'react';
import { ArrowLeft, Star, Volume2 } from 'lucide-react';
import { canSpeak, speak } from '../../practice/speech.js';

const TABS = [['all', 'Tous'], ['learned', 'Appris'], ['errors', 'Erreurs'], ['fav', 'Favoris']];
const MODES = [['listen', 'Écoute'], ['read', 'Lecture'], ['write', 'Écriture']];

export default function WordsView({ category, stats, langId, rate, onBack, onToggleFav, onStart }) {
  const hasVoice = canSpeak();
  const [tab, setTab] = useState('all');
  const [sheet, setSheet] = useState(false);
  const [modes, setModes] = useState({ listen: hasVoice, read: true, write: true });

  const st = w => stats[w.key] || { ok: 0, ko: 0 };
  const list = category.words.filter(w => {
    if (tab === 'learned') return st(w).ok >= 1;
    if (tab === 'errors') return st(w).ko > 0;
    if (tab === 'fav') return !!st(w).fav;
    return true;
  });
  const chosen = Object.keys(modes).filter(k => modes[k]);

  return (
    <main>
      <button className="back" onClick={onBack}><ArrowLeft /> Retour</button>
      <div className="hx-course-head">
        <div>
          <h2>{category.title}</h2>
          <small>{category.goal}</small>
        </div>
      </div>

      <div className="px-tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {list.length === 0 && <p className="px-empty">Aucun mot dans cette liste pour l'instant.</p>}
      {list.map(w => (
        <div className="px-word" key={w.key}>
          <div className="px-wtext">
            <b>{w.foreign}</b>
            <em>{w.fr}</em>
            <small>✓ {st(w).ok} · ✗ {st(w).ko}</small>
          </div>
          {hasVoice && (
            <button className="px-icon" aria-label="Écouter" onClick={() => speak(w.foreign, langId, rate)}><Volume2 /></button>
          )}
          <button className={'px-icon' + (st(w).fav ? ' fav' : '')} aria-label="Favori" onClick={() => onToggleFav(w.key)}><Star /></button>
        </div>
      ))}

      <button className="gold full px-start" onClick={() => setSheet(true)}>S'entraîner</button>

      {sheet && (
        <div className="px-sheet-bg" onClick={() => setSheet(false)}>
          <div className="px-sheet" onClick={e => e.stopPropagation()}>
            <h3>Que veux-tu travailler ?</h3>
            {MODES.map(([id, label]) => {
              const off = id === 'listen' && !hasVoice;
              return (
                <button
                  key={id}
                  disabled={off}
                  className={'px-mode' + (modes[id] ? ' on' : '')}
                  onClick={() => setModes({ ...modes, [id]: !modes[id] })}
                >
                  <span>{label}{off ? ' (voix indisponible sur cet appareil)' : ''}</span>
                  <i>{modes[id] ? '✓' : ''}</i>
                </button>
              );
            })}
            <button className="gold full" disabled={chosen.length === 0} onClick={() => onStart(chosen)}>C'est parti !</button>
          </div>
        </div>
      )}
    </main>
  );
}

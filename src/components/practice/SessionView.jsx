import React, { useEffect, useState } from 'react';
import { Check, Star, Volume2, X } from 'lucide-react';
import { makeQuestions, norm, shuffle } from '../../practice/logic.js';
import { canSpeak, speak } from '../../practice/speech.js';

function PlayButton({ text, langId, rate, big }) {
  return (
    <button type="button" className={'px-play' + (big ? ' big' : '')} aria-label="Écouter" onClick={() => speak(text, langId, rate)}>
      <Volume2 />
    </button>
  );
}

function ListenChoice({ q, langId, rate, locked, onAnswer }) {
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    speak(q.word.foreign, langId, rate);
  }, []);
  const pick = o => {
    if (locked) return;
    const ok = o.key === q.word.key;
    setPicked(o.key);
    onAnswer(ok, q.word.foreign, [{ key: q.word.key, foreign: q.word.foreign, fr: q.word.fr, ok }]);
  };
  return (
    <>
      <div className="px-prompt">
        <PlayButton text={q.word.foreign} langId={langId} rate={rate} />
        <span>Qu'entends-tu ?</span>
      </div>
      <div className="px-options">
        {q.options.map(o => (
          <button
            key={o.key}
            className={'px-opt' + (locked && o.key === q.word.key ? ' right' : locked && picked === o.key ? ' wrong' : '')}
            onClick={() => pick(o)}
          >
            {o.foreign}
          </button>
        ))}
      </div>
    </>
  );
}

function TrueFalse({ q, langId, rate, locked, onAnswer }) {
  const w = q.word;
  const [stage, setStage] = useState('judge');
  const [picked, setPicked] = useState(null);
  const [options] = useState(() => shuffle([w.fr, q.shown]));
  const res = ok => [{ key: w.key, foreign: w.foreign, fr: w.fr, ok }];

  const judge = said => {
    if (locked) return;
    if (said) return onAnswer(q.isTrue, w.fr, res(q.isTrue));
    if (q.isTrue) return onAnswer(false, w.fr, res(false));
    setStage('pick');
  };
  const choose = t => {
    if (locked) return;
    setPicked(t);
    onAnswer(t === w.fr, w.fr, res(t === w.fr));
  };

  return (
    <>
      <div className="px-card">
        <span>La traduction est-elle correcte ?</span>
        <b>{w.foreign}</b>
        <small>signifie</small>
        <strong>{q.shown}</strong>
        <PlayButton text={w.foreign} langId={langId} rate={rate} />
      </div>
      {stage === 'judge' ? (
        <div className="px-tf">
          <button className="yes" aria-label="Oui" onClick={() => judge(true)}><Check /></button>
          <button className="no" aria-label="Non" onClick={() => judge(false)}><X /></button>
        </div>
      ) : (
        <>
          <p className="px-sub">Et quelle est la bonne réponse ?</p>
          <div className="px-options col">
            {options.map(t => (
              <button
                key={t}
                className={'px-opt' + (locked && t === w.fr ? ' right' : locked && picked === t ? ' wrong' : '')}
                onClick={() => choose(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function TileQuestion({ q, mode, langId, rate, locked, onAnswer }) {
  const w = q.word;
  const target = [...norm(w.foreign)];
  const [typed, setTyped] = useState([]);
  useEffect(() => {
    if (mode === 'listen') speak(w.foreign, langId, rate);
  }, []);

  const add = t => {
    if (locked || typed.length >= target.length) return;
    const next = [...typed, t];
    setTyped(next);
    if (next.length === target.length) {
      const ok = next.map(x => x.ch).join('') === target.join('');
      onAnswer(ok, w.foreign, [{ key: w.key, foreign: w.foreign, fr: w.fr, ok }]);
    }
  };
  const back = () => {
    if (!locked) setTyped(typed.slice(0, -1));
  };

  const used = new Set(typed.map(t => t.id));
  let slot = 0;
  const slots = [...w.foreign].map((ch, idx) => {
    if (/\s/.test(ch)) return <span className="px-gap" key={idx} />;
    const t = typed[slot];
    slot += 1;
    return <span className="px-slot" key={idx}>{t ? t.ch : ''}</span>;
  });

  return (
    <>
      {mode === 'listen' ? (
        <div className="px-prompt">
          <PlayButton text={w.foreign} langId={langId} rate={rate} />
          <span>Qu'entends-tu ?</span>
        </div>
      ) : (
        <div className="px-card">
          <span>Comment écrit-on :</span>
          <b>{w.fr}</b>
        </div>
      )}
      <div className="px-slots">
        {slots}
        <button type="button" className="px-back" aria-label="Effacer" onClick={back}>⌫</button>
      </div>
      <div className="px-tiles">
        {q.tiles.filter(t => !used.has(t.id)).map(t => (
          <button key={t.id} className="px-tile" onClick={() => add(t)}>{t.ch}</button>
        ))}
      </div>
    </>
  );
}

function Match({ q, langId, rate, locked, onAnswer }) {
  const [active, setActive] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrong, setWrong] = useState([]);

  const pickAudio = w => {
    if (locked || matched.includes(w.key)) return;
    setActive(w.key);
    speak(w.foreign, langId, rate);
  };
  const pickWord = w => {
    if (locked || active === null || matched.includes(w.key)) return;
    if (w.key === active) {
      const nm = [...matched, w.key];
      setMatched(nm);
      setActive(null);
      if (nm.length === q.items.length) {
        onAnswer(
          wrong.length === 0,
          q.items.map(i => i.foreign).join(' · '),
          q.items.map(i => ({ key: i.key, foreign: i.foreign, fr: i.fr, ok: !wrong.includes(i.key) }))
        );
      }
    } else {
      if (!wrong.includes(active)) setWrong([...wrong, active]);
      setActive(null);
    }
  };

  return (
    <>
      <div className="px-prompt"><span>Associe les audios aux mots</span></div>
      <div className="px-match">
        <div>
          {q.audioOrder.map(w => (
            <button
              key={w.key}
              className={'px-m-audio' + (matched.includes(w.key) ? ' done' : active === w.key ? ' on' : '')}
              onClick={() => pickAudio(w)}
              aria-label="Écouter"
            >
              <Volume2 />
            </button>
          ))}
        </div>
        <div>
          {q.wordOrder.map(w => (
            <button key={w.key} className={'px-m-word' + (matched.includes(w.key) ? ' done' : '')} onClick={() => pickWord(w)}>
              {w.foreign}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export default function SessionView({ session, pool, langId, rate, onFinish, onExit }) {
  const [questions] = useState(() => makeQuestions({ words: session.words, pool, modes: session.modes, count: 10, voice: canSpeak() }));
  const [i, setI] = useState(0);
  const [results, setResults] = useState([]);
  const [fb, setFb] = useState(null);

  if (!questions.length) {
    return (
      <main>
        <p className="px-empty">Aucun mot disponible pour cette série.</p>
        <button className="gold full" onClick={onExit}>Retour</button>
      </main>
    );
  }

  const q = questions[i];
  const locked = !!fb;
  const answer = (ok, text, items) => {
    if (fb) return;
    setResults(prev => [...prev, ...items]);
    setFb({ ok, text });
  };
  const next = () => {
    if (i + 1 >= questions.length) {
      const correct = results.filter(r => r.ok).length;
      onFinish({ results, correct, total: results.length });
    } else {
      setFb(null);
      setI(i + 1);
    }
  };

  return (
    <main className="px-session">
      <div className="px-top">
        <button className="px-x" aria-label="Quitter" onClick={onExit}><X /></button>
        <div className="px-progress"><span style={{ width: ((i + (fb ? 1 : 0)) / questions.length) * 100 + '%' }} /></div>
        <Star />
      </div>

      {q.type === 'listenChoice' && <ListenChoice key={i} q={q} langId={langId} rate={rate} locked={locked} onAnswer={answer} />}
      {q.type === 'tf' && <TrueFalse key={i} q={q} langId={langId} rate={rate} locked={locked} onAnswer={answer} />}
      {q.type === 'listenType' && <TileQuestion key={i} q={q} mode="listen" langId={langId} rate={rate} locked={locked} onAnswer={answer} />}
      {q.type === 'writeFromFr' && <TileQuestion key={i} q={q} mode="fr" langId={langId} rate={rate} locked={locked} onAnswer={answer} />}
      {q.type === 'match' && <Match key={i} q={q} langId={langId} rate={rate} locked={locked} onAnswer={answer} />}

      {fb && (
        <div className={'px-fb ' + (fb.ok ? 'ok' : 'ko')}>
          <div>
            <small>{fb.ok ? 'Bonne réponse' : 'Bonne réponse :'}</small>
            <b>{fb.text}</b>
          </div>
          <button onClick={next} aria-label="Continuer">›</button>
        </div>
      )}
    </main>
  );
}

import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Dumbbell, MessageCircle, Target, Trophy } from 'lucide-react';

export default function ExercisePage({
  course, questions, questionIndex, score, answer, validated, finished,
  onPick, onNext, onRestart, onBack,
}) {
  const inProgress = questionIndex > 0 || answer != null || validated;
  const [started, setStarted] = useState(() => inProgress || finished);
  const q = questions[questionIndex];

  if (!started) {
    return (
      <main>
        <div className="hx-ex-head">
          <span className="hx-tile-icon"><Dumbbell /></span>
          <div>
            <h2>Exercices</h2>
            <small>Teste tes connaissances et progresse !</small>
          </div>
        </div>

        <div className="hx-card hx-lang-banner">
          <span className="flag">{course.flag}</span>
          <div><b>{course.name}</b><small>{course.tag}</small></div>
          <button onClick={onBack}>Changer de langue</button>
        </div>

        <div className="section">
          <h2>Exercices disponibles</h2>
          <p>5 questions · 4 choix de réponse</p>
        </div>

        <div className="hx-excard">
          <span className="hx-tile-icon hx-blue"><MessageCircle /></span>
          <div>
            <small className="hx-chip">Série 1</small>
            <b>Exercice de {course.name}</b>
            <small>5 questions · 4 choix</small>
          </div>
          <button onClick={() => setStarted(true)}>
            {finished ? 'Revoir' : inProgress ? 'Reprendre' : 'Commencer'} <ChevronRight />
          </button>
        </div>

        <div className="hx-card hx-cta">
          <span className="hx-tile-icon"><Target /></span>
          <div><b>Chaque exercice te rapproche de ton objectif !</b><small>Petits efforts, grands résultats.</small></div>
        </div>
      </main>
    );
  }

  return (
    <main>
      <button className="back" onClick={() => setStarted(false)}><ArrowLeft /> Exercices</button>
      <div className="lesson">
        <small className="lessonbadge">
          {course.name.toUpperCase()} · QUESTION {Math.min(questionIndex + 1, 5)}/5
        </small>
        {finished ? (
          <>
            <h2>Exercice terminé !</h2>
            <p>Tu as obtenu {score} bonne(s) réponse(s) sur 5.</p>
            <div className="complete"><Trophy /> Ton score : {Math.round((score / 5) * 100)} %</div>
            <button className="gold full" onClick={onRestart}>Recommencer</button>
          </>
        ) : q ? (
          <>
            <div className="bar"><span style={{ width: ((questionIndex + 1) / 5) * 100 + '%' }} /></div>
            <h2>{q.question}</h2>
            <p>Choisis la bonne réponse.</p>
            {q.options.map((o, i) => (
              <button
                className={'option ' + (validated && i === q.correct ? 'right' : validated && answer === i ? 'wrong' : '')}
                key={i}
                onClick={() => onPick(i)}
              >
                {o}
                {validated && i === q.correct && <CheckCircle2 />}
              </button>
            ))}
            {validated && (
              <p className={'feedback ' + (answer === q.correct ? 'right' : '')}>
                {answer === q.correct
                  ? 'Bravo ! Bonne réponse.'
                  : 'Pas tout à fait. La bonne réponse est : ' + q.options[q.correct] + '.'}
              </p>
            )}
            <button className="gold full" disabled={!validated} onClick={onNext}>
              {!validated ? 'Choisis une réponse' : questionIndex === 4 ? 'Voir mon score' : 'Question suivante'}
            </button>
          </>
        ) : (
          <p>Aucune question disponible.</p>
        )}
      </div>
    </main>
  );
}

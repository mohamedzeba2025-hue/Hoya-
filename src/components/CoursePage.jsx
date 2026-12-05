import React, { useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, ChevronRight, Languages, Play } from 'lucide-react';

const levelOf = day => (day <= 30 ? 'A1' : day <= 60 ? 'A2/B1' : 'B2');

export default function CoursePage({
  languages, selected, course, courseLessons, selectedDay, done, dayAnswer, dayValidated,
  onSelectLanguage, onSelectDay, onPickOption, onSubmitLesson, onBack,
}) {
  const [view, setView] = useState('list');
  const [answerChecked, setAnswerChecked] = useState(false);
  const isDone = l => !!done[selected + '-' + l.day];
  const finished = courseLessons.filter(isDone).length;
  const percent = courseLessons.length ? Math.round((finished / courseLessons.length) * 100) : 0;
  const d = courseLessons.find(x => x.day === selectedDay);

  if (view === 'lesson' && d) {
    return (
      <main>
        <button className="back" onClick={() => setView('list')}><ArrowLeft /> Toutes les leçons</button>
        <div className="lesson">
          <small className="lessonbadge">LEÇON {d.day} · {levelOf(d.day)}</small>
          <h2>{d.title}</h2>
          <p><b>Objectif :</b> {d.goal}</p>

          <div className="section"><h3><Languages /> Vocabulaire</h3></div>
          {d.vocab.map((v, i) => (
            <div className="word" key={i}><b>{v[0]}</b><span>{v[1]}</span></div>
          ))}

          <div className="section"><h3><BookOpen /> Grammaire</h3></div>
          <p>{d.grammar}</p>

          <div className="section"><h3>Exemples</h3></div>
          {d.examples.map((e, i) => (
            <div className="word" key={i}><b>{e}</b></div>
          ))}

          <div className="section"><h3><BookOpen /> Dialogue</h3></div>
          {d.dialogue.map((line, i) => (
            <div className={'dialogue ' + (i % 2 ? 'other' : '')} key={i}>
              <label>{line[0]}</label>
              <p>{line[1]}</p>
            </div>
          ))}

          <div className="section"><h3>Mini-exercice</h3></div>
          <p>{d.quiz.q}</p>
          {d.quiz.options.map((opt, i) => (
            <button
              className={'option ' + (answerChecked && i === d.quiz.correct ? 'right' : answerChecked && dayAnswer === i ? 'wrong' : '')}
              key={i}
              onClick={() => { setAnswerChecked(false); onPickOption(i); }}
            >
              {opt}
              {answerChecked && i === d.quiz.correct && <CheckCircle2 />}
            </button>
          ))}
          {answerChecked && (
            <p className={'feedback ' + (dayAnswer === d.quiz.correct ? 'right' : '')}>
              {dayAnswer === d.quiz.correct ? 'Bonne réponse ! ' : 'Réponse : ' + d.quiz.options[d.quiz.correct] + '. '}
              {d.quiz.explanation}
            </p>
          )}
          <button
            className="gold full"
            disabled={dayAnswer === null}
            onClick={() => {
              if (!answerChecked) {
                setAnswerChecked(true);
              } else if (dayAnswer === d.quiz.correct) {
                onSubmitLesson(d);
                setAnswerChecked(false);
              } else {
                setAnswerChecked(false);
              }
            }}
          >
            {!answerChecked ? 'Vérifier ma réponse' : dayAnswer === d.quiz.correct ? 'Terminer la leçon' : 'Réessayer'}
          </button>
          {isDone(d) && <div className="complete"><CheckCircle2 /> Leçon validée !</div>}
        </div>
      </main>
    );
  }

  return (
    <main>
      <button className="back" onClick={onBack}><ArrowLeft /> Retour</button>

      <div className="hx-tabs">
        {languages.map(l => (
          <button key={l.id} className={'hx-tab' + (l.id === selected ? ' on' : '')} onClick={() => onSelectLanguage(l.id)}>
            <span>{l.flag}</span><b>{l.name}</b>
          </button>
        ))}
      </div>

      <div className="hx-course-head">
        <span className="hx-bigflag">{course.flag}</span>
        <div>
          <h2>Parcours {course.name}</h2>
          <small>{course.tag} · {courseLessons.length} leçons</small>
        </div>
      </div>

      <div className="hx-card hx-course-progress">
        <div className="bar"><span style={{ width: percent + '%' }} /></div>
        <small>{finished} / {courseLessons.length} leçons terminées · {percent}%</small>
      </div>

      {courseLessons.map((l, i) => (
        <button
          className={'hx-lcard' + (isDone(l) ? ' done' : '')}
          key={l.day}
          onClick={() => { setAnswerChecked(false); onSelectDay(l.day); setView('lesson'); }}
        >
          <span className={'hx-day hx-c' + (i % 6)}>J{String(l.day).padStart(2, '0')}<BookOpen /></span>
          <span className="hx-lbody">
            <b>{l.title}</b>
            <small>{l.goal}</small>
            <span className="minibar"><span style={{ width: (isDone(l) ? 100 : 0) + '%' }} /></span>
          </span>
          <span className="hx-status">
            {isDone(l) ? <><CheckCircle2 /> Terminée</> : <><Play /> À faire</>}
          </span>
          <ChevronRight />
        </button>
      ))}
    </main>
  );
}

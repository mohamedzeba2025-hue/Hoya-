import React from 'react';
import { ChevronRight, Target, Trophy, Zap, CalendarDays, BookOpen, Star, Crown, Flame } from 'lucide-react';
import ProgressRing from './ProgressRing.jsx';

const countDone = (done, id) =>
  Object.keys(done).filter(k => k.startsWith(id + '-') && done[k]).length;

export default function HomePage({ userName, xp, level, levelName, done, streak, languages, courseData, onOpenLanguage, onNavigate }) {
  const total = languages.reduce((s, l) => s + courseData[l.id].length, 0);
  const finished = languages.reduce((s, l) => s + countDone(done, l.id), 0);
  const percent = total ? Math.round((finished / total) * 100) : 0;
  const name = (userName || '').trim() || 'Hoya';

  const tiles = [
    { Icon: Target, title: 'Mes objectifs', text: 'Fixe et suis tes objectifs', tone: 'blue', soon: true },
    { Icon: Trophy, title: 'Classement', text: 'Grimpe dans le classement', tone: 'violet', soon: true },
    { Icon: Zap, title: 'Récompenses', text: 'Gagne des XP et débloque des badges', tone: 'sky', go: 'rewards' },
    { Icon: CalendarDays, title: 'Mon planning', text: 'Garde le rythme', tone: 'green', soon: true },
  ];

  return (
    <main>
      <div className="hx-hero">
        <h1>Toujours plus loin, <span>{name} !</span> 👋</h1>
        <p>Chaque petit effort te rapproche de tes grands objectifs.</p>
      </div>

      <a
        href="https://github.com/mohamedzeba2025-hue/Hoya-/releases/latest/download/app-release.apk"
        className="hx-download-app"
        style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,width:'100%',margin:'0 0 18px',padding:'14px 18px',borderRadius:14,background:'linear-gradient(100deg,#0c8cff,#13bdf0)',color:'#fff',fontWeight:800,fontSize:14,textDecoration:'none',boxShadow:'0 8px 20px #087cdd44'}}
        aria-label="Télécharger la dernière version de Hoya pour Android"
      >
        <span aria-hidden="true" style={{fontSize:19}}>⬇</span>
        Télécharger Hoya APK
      </a>

      <div className="hx-card hx-progress">
        <ProgressRing percent={percent} />
        <div className="hx-progress-body">
          <h3>Ta progression</h3>
          <small>{finished} / {total} leçons terminées</small>
          <div className="bar"><span style={{ width: percent + '%' }} /></div>
          <div className="hx-meta"><Star /> {levelName} · Niveau {level} · {xp} XP</div>
          <div className="hx-meta"><Flame /> {streak} jour{streak > 1 ? 's' : ''} d'affilée</div>
        </div>
      </div>

      <div className="hx-row">
        <div className="section">
          <small>APPRENTISSAGE</small>
          <h2>Choisis ta langue</h2>
        </div>
        <button className="hx-pill" onClick={() => onNavigate('course')}>Voir les cours <ChevronRight /></button>
      </div>

      {languages.map(l => {
        const n = countDone(done, l.id);
        const t = courseData[l.id].length;
        return (
          <div className="lang" key={l.id}>
            <span className="flag">{l.flag}</span>
            <div className="langtext">
              <b>{l.name}</b>
              <small>{t} leçons</small>
              <div className="minibar"><span style={{ width: (t ? (n / t) * 100 : 0) + '%' }} /></div>
              <small>{n} / {t} leçons terminées</small>
            </div>
            <button aria-label={'Ouvrir ' + l.name} onClick={() => onOpenLanguage(l.id)}><ChevronRight /></button>
          </div>
        );
      })}

      <div className="hx-tiles">
        {tiles.map(({ Icon, title, text, tone, soon, go }) => (
          <button key={title} className={'hx-tile hx-' + tone} disabled={!!soon} onClick={() => go && onNavigate(go)}>
            <span className="hx-tile-icon"><Icon /></span>
            <b>{title}</b>
            <small>{text}</small>
            {soon ? <em>Bientôt</em> : <ChevronRight />}
          </button>
        ))}
      </div>

      <div className="hx-card hx-cta">
        <span className="hx-tile-icon"><Target /></span>
        <div><b>Tu peux le faire !</b><small>La régularité est la clé du succès.</small></div>
        <button onClick={() => onOpenLanguage(languages[0].id)}>Commencer <ChevronRight /></button>
      </div>

      <div className="section"><h2>Ma progression</h2></div>
      <div className="hx-stats">
        <div className="hx-card"><BookOpen /><small>Leçons terminées</small><b>{finished} / {total}</b></div>
        <div className="hx-card"><Star /><small>XP gagnés</small><b>{xp}</b></div>
        <div className="hx-card"><Crown /><small>Niveau actuel</small><b>Niveau {level}</b></div>
      </div>
    </main>
  );
}

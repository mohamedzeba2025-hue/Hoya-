import React from 'react';
import { BookOpen, CheckCircle2, ChevronRight, Flame, Headphones, Info, RotateCcw, Settings, Star, UserRound, Zap } from 'lucide-react';

export default function ProfilePage({
  userName, level, levelName, xp, xpInLevel, streak, finished, total, exercisesDone,
  badgesUnlocked, badgesTotal, languages, courseData, done, profilePanel,
  onTogglePanel, onNameChange, onSaveName, onOpenLanguage, onReset,
}) {
  const initials = (userName.trim() || 'Hoya').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const countDone = id => Object.keys(done).filter(k => k.startsWith(id + '-') && done[k]).length;

  const menu = [
    { id: 'personal', Icon: UserRound, title: 'Mon profil', text: 'Informations personnelles' },
    { id: 'settings', Icon: Settings, title: 'Paramètres', text: 'Données et sauvegarde' },
    { id: 'help', Icon: Headphones, title: 'Aide et support', text: 'Comment utiliser Hoya' },
    { id: 'about', Icon: Info, title: 'À propos de Hoya', text: 'Version 1.0.0' },
  ];

  return (
    <main>
      <div className="hx-phero">
        <span className="hx-pavatar">{initials}</span>
        <div>
          <small>Bonjour,</small>
          <h1>{userName || 'Apprenant Hoya'}</h1>
          <span className="hx-badge-level">{levelName} · Niveau {level}</span>
        </div>
      </div>

      <div className="hx-card hx-streak-card">
        <Flame />
        <div><small>Série actuelle</small><b>{streak} jour{streak > 1 ? 's' : ''}</b></div>
        <span className="hx-xp">{xp} XP</span>
      </div>

      <div className="hx-pstats">
        <div className="hx-card">
          <BookOpen /><small>Leçons terminées</small>
          <b>{finished} / {total}</b>
          <div className="bar"><span style={{ width: pct(finished, total) + '%' }} /></div>
        </div>
        <div className="hx-card">
          <CheckCircle2 /><small>Exercices réussis</small>
          <b>{exercisesDone}</b>
        </div>
        <div className="hx-card">
          <Star /><small>Badges obtenus</small>
          <b>{badgesUnlocked} / {badgesTotal}</b>
          <div className="bar"><span style={{ width: pct(badgesUnlocked, badgesTotal) + '%' }} /></div>
        </div>
        <div className="hx-card">
          <Zap /><small>XP total</small>
          <b>{xp}</b>
        </div>
      </div>

      <div className="hx-card hx-langprog">
        <h3>Ma progression par langue</h3>
        <div className="hx-langgrid">
          {languages.map(l => (
            <button key={l.id} onClick={() => onOpenLanguage(l.id)}>
              <span className="flag">{l.flag}</span>
              <b>{l.name}</b>
              <small>{countDone(l.id)} / {courseData[l.id].length}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="hx-card hx-goal">
        <h3>Mon objectif actuel</h3>
        <small>Atteindre le niveau {level + 1}</small>
        <div className="bar"><span style={{ width: pct(xpInLevel, 500) + '%' }} /></div>
        <small>{xpInLevel} / 500 XP</small>
      </div>

      <div className="hx-menu">
        {menu.map(({ id, Icon, title, text }) => (
          <button key={id} onClick={() => onTogglePanel(id)}>
            <span className="hx-mi"><Icon /></span>
            <span className="hx-mt"><b>{title}</b><small>{text}</small></span>
            <ChevronRight />
          </button>
        ))}
        <button className="danger" onClick={onReset}>
          <span className="hx-mi"><RotateCcw /></span>
          <span className="hx-mt"><b>Réinitialiser ma progression</b><small>Efface XP, leçons et séries sur cet appareil</small></span>
          <ChevronRight />
        </button>
      </div>

      {profilePanel === 'personal' && (
        <div className="lesson profile-panel">
          <h3>Personnaliser ton profil</h3>
          <p>Choisis le nom affiché dans Hoya.</p>
          <input value={userName} onChange={e => onNameChange(e.target.value)} maxLength={30} placeholder="Ton nom" />
          <button className="gold full" onClick={onSaveName}>Enregistrer</button>
        </div>
      )}
      {profilePanel === 'settings' && (
        <div className="lesson profile-panel">
          <h3>Paramètres</h3>
          <p>Les données d'apprentissage sont enregistrées sur cet appareil.</p>
        </div>
      )}
      {profilePanel === 'help' && (
        <div className="lesson profile-panel">
          <h3>Aide et support</h3>
          <p>Ouvre l'onglet Cours pour suivre tes leçons, puis l'onglet Exercices pour t'entraîner. Le contact par e-mail sera bientôt disponible.</p>
        </div>
      )}
      {profilePanel === 'about' && (
        <div className="lesson profile-panel">
          <h3>À propos de Hoya</h3>
          <p>Hoya · Version 1.0.0. Apprends un jour à la fois.</p>
        </div>
      )}
    </main>
  );
}

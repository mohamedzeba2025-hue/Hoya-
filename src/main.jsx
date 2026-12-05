import React,{useEffect,useState} from 'react';
import Welcome from './components/Welcome.jsx';
import{createRoot}from'react-dom/client';
import{BookOpen,Flame,Trophy,UserRound,ChevronRight,CheckCircle2,Languages,ArrowLeft,Home,Dumbbell,Settings,Star,Volume2}from'lucide-react';
import'./styles.css';
import HomePage from './components/HomePage.jsx';
import CoursePage from './components/CoursePage.jsx';
import ExercisePage from './components/ExercisePage.jsx';
import ProfilePage from './components/ProfilePage.jsx';
import'./redesign.css';
import PracticePage from './components/PracticePage.jsx';
import './practice.css';
import{spanishLessons}from'./spanish-course.js';
import{englishLessons}from'./english-course.js';
import{italianLessons}from'./italian-course.js';
import{exercises}from'./exercises.js';
import{awardLessonXP,awardExerciseXP,awardPracticeXP,recordActivityDay}from'./progress.js';
import{readStored,readStoredXP,readStoredCourseSelection,writeStored,removeStored}from'./storage.js';

const languages=[{id:'en',name:'Anglais',flag:'🇬🇧',tag:'From Zero to Conversation'},{id:'es',name:'Espagnol',flag:'🇪🇸',tag:'Español en 110 días'},{id:'it',name:'Italien',flag:'🇮🇹',tag:'Da zero alla conversazione'}];
const lessons={en:{title:'Hello, nice to meet you',vocab:[['Hello','Bonjour'],['Good morning','Bonjour (matin)'],['My name is…','Je m’appelle…'],['What is your name?','Comment tu t’appelles ?'],['Nice to meet you','Enchanté(e)'],['How are you?','Comment vas-tu ?'],['I’m fine','Je vais bien'],['Thank you','Merci']],dialogue:[['A','Hello! What is your name?'],['B','My name is Alex. And you?'],['A','I’m Sam. Nice to meet you!'],['B','Nice to meet you, too.']]},es:{title:'Saluer et se présenter',vocab:[['Hola','Salut'],['Buenos días','Bonjour'],['Buenas tardes','Bonsoir'],['Me llamo…','Je m’appelle…'],['¿Cómo te llamas?','Comment tu t’appelles ?'],['Mucho gusto','Enchanté(e)'],['¿Cómo estás?','Comment vas-tu ?'],['Estoy bien','Je vais bien'],['Gracias','Merci']],dialogue:[['A','¡Hola! ¿Cómo te llamas?'],['B','Me llamo Ana. ¿Y tú?'],['A','Me llamo Luis. Mucho gusto.'],['B','¡Mucho gusto!']]},it:{title:'Fare conoscenza',vocab:[['Ciao','Salut'],['Buongiorno','Bonjour'],['Come ti chiami?','Comment tu t’appelles ?'],['Mi chiamo…','Je m’appelle…'],['Piacere','Enchanté(e)'],['Come stai?','Comment vas-tu ?'],['Sto bene','Je vais bien'],['Grazie','Merci']],dialogue:[['A','Ciao! Come ti chiami?'],['B','Mi chiamo Luca. E tu?'],['A','Mi chiamo Sara. Piacere!'],['B','Piacere!']]}};
const courseData={en:englishLessons,es:spanishLessons,it:italianLessons};


function todayKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}

function calculateStreak(days){const set=new Set(Array.isArray(days)?days:[]);let d=new Date();const key=(date)=>date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');if(!set.has(key(d)))d.setDate(d.getDate()-1);let count=0;while(set.has(key(d))){count++;d.setDate(d.getDate()-1)}return count}

function App(){const[userName,setUserName]=useState(()=>readStored('hoya_user_name','')),[showWelcome,setShowWelcome]=useState(()=>!readStored('hoya_user_name','').trim()),[storageWarning,setStorageWarning]=useState(false),[profilePanel,setProfilePanel]=useState(''),[selected,setSelected]=useState(()=>readStoredCourseSelection().language),[selectedDay,setSelectedDay]=useState(()=>readStoredCourseSelection().day),[dayAnswer,setDayAnswer]=useState(null),[dayValidated,setDayValidated]=useState(false),[page,setPage]=useState('home'),[done,setDone]=useState(()=>readStored('hoya_done',{})),[answer,setAnswer]=useState(null),[validated,setValidated]=useState(false),[questionIndex,setQuestionIndex]=useState(0),[score,setScore]=useState(0),[finished,setFinished]=useState(false),[exerciseProgress,setExerciseProgress]=useState(()=>readStored('hoya_exercise_progress',{})),[exerciseXpAwarded,setExerciseXpAwarded]=useState(()=>readStored('hoya_exercise_xp_awarded',{})),[activityDays,setActivityDays]=useState(()=>readStored('hoya_activity_days',[])),[xp,setXp]=useState(()=>readStoredXP(120));
  const persist=(key,value)=>{if(!writeStored(key,value))setStorageWarning(true)};
  useEffect(()=>{persist('hoya_selected_language',selected)},[selected]);
  useEffect(()=>{persist('hoya_selected_day',selectedDay)},[selectedDay]);
  useEffect(()=>{persist('hoya_xp',xp)},[xp]);
  useEffect(()=>{persist('hoya_done',done)},[done]);
  useEffect(()=>{persist('hoya_exercise_progress',exerciseProgress)},[exerciseProgress]);
  useEffect(()=>{persist('hoya_exercise_xp_awarded',exerciseXpAwarded)},[exerciseXpAwarded]);
  useEffect(()=>{persist('hoya_activity_days',activityDays)},[activityDays]);
  const markActiveDay=()=>setActivityDays(prev=>recordActivityDay(prev,todayKey()));
  useEffect(()=>{if(page==='exercise'){setExerciseProgress(prev=>({...prev,[selected]:{questionIndex,score,answer,validated,finished}}))}},[page,selected,questionIndex,score,answer,validated,finished]);
  const course=languages.find(l=>l.id===selected),lesson=lessons[selected],courseLessons=courseData[selected],level=Math.floor(xp/500)+1,xpInLevel=xp%500,levelName=level===1?'Débutant':level===2?'Intermédiaire':level===3?'Avancé':'Expert';
  const open=(p)=>{setPage(p);if(p==='exercise'){const saved=exerciseProgress[selected]||{questionIndex:0,score:0,answer:null,validated:false,finished:false};setQuestionIndex(saved.questionIndex||0);setScore(saved.score||0);setAnswer(saved.answer??null);setValidated(!!saved.validated);setFinished(!!saved.finished)}else{setAnswer(null);setValidated(false)}};
  const selectLanguage=id=>{setSelectedDay(current=>selected===id?current:1);setSelected(id);setDayAnswer(null);setDayValidated(false)};
  const awardPractice=n=>{const reward=awardPracticeXP({dailyAwards:readStored('hoya_practice_xp_daily',{}),xp,language:selected,points:n,dayKey:todayKey()});if(reward.awarded){setXp(reward.xp);persist('hoya_practice_xp_daily',reward.dailyAwards)}markActiveDay()};
  const selectLanguagePractice=id=>{selectLanguage(id);const saved=exerciseProgress[id]||{questionIndex:0,score:0,answer:null,validated:false,finished:false};setQuestionIndex(saved.questionIndex||0);setScore(saved.score||0);setAnswer(saved.answer??null);setValidated(!!saved.validated);setFinished(!!saved.finished)};
  const openLanguage=id=>{selectLanguage(id);open('course')};
  const pickDayOption=i=>{if(!dayValidated){setDayAnswer(i);setDayValidated(true)}};
  const submitLesson=d=>{if(dayAnswer===d.quiz.correct){const reward=awardLessonXP({completedLessons:done,xp,lessonKey:selected+'-'+d.day});if(reward.awarded){setDone(reward.completedLessons);setXp(reward.xp)}markActiveDay();setDayAnswer(null);setDayValidated(false)}else{setDayAnswer(null);setDayValidated(false)}};
  const pickExerciseOption=i=>{const q=exercises[selected][questionIndex];if(!validated){setAnswer(i);setValidated(true);if(i===q.correct)setScore(prev=>prev+1)}};
  const nextQuestion=()=>{if(questionIndex===4){setFinished(true);const reward=awardExerciseXP({awardedExercises:exerciseXpAwarded,xp,language:selected,score});if(reward.awarded){setXp(reward.xp);setExerciseXpAwarded(reward.awardedExercises)}markActiveDay()}else{setQuestionIndex(questionIndex+1);setAnswer(null);setValidated(false)}};
  const restartExercise=()=>{setQuestionIndex(0);setScore(0);setAnswer(null);setValidated(false);setFinished(false)};
  const saveName=()=>{const n=userName.trim()||'Apprenant Hoya';persist('hoya_user_name',n);setUserName(n);setProfilePanel('')};
  const resetProgress=()=>{if(window.confirm('Réinitialiser la progression, les XP et les séries sur cet appareil ? Cette action est irréversible.')){if(!removeStored(['hoya_xp','hoya_done','hoya_exercise_progress','hoya_exercise_xp_awarded','hoya_practice_xp_daily','hoya_activity_days','hoya_words_en','hoya_words_es','hoya_words_it','hoya_voice_rate']))setStorageWarning(true);setXp(0);setDone({});setExerciseProgress({});setExerciseXpAwarded({});setActivityDays([]);setProfilePanel('')}};
  const doneCount=Object.values(done).filter(Boolean).length;
  const unlockedBadges=[doneCount>=1,calculateStreak(activityDays)>=7,doneCount>=10,calculateStreak(activityDays)>=30].filter(Boolean).length;
  return showWelcome?<Welcome onStart={name=>{persist('hoya_user_name',name);setUserName(name);setShowWelcome(false)}}/>:<div className="app"><header><div className="logo"><img src="/hoya-192.png?v=3" alt="Hoya" /><div><b>Hoya</b><small>APPRENDS UN JOUR À LA FOIS</small></div></div><button className="settings" onClick={()=>open('profile')}><Settings/></button></header>{storageWarning&&<div className="storage-warning" role="status" aria-live="polite" style={{margin:'10px 16px 0',padding:'11px 12px',border:'1px solid #e6c46a',borderRadius:11,background:'#fff7df',color:'#70551b',fontSize:12,lineHeight:1.45}}>La sauvegarde locale est indisponible. Ta progression peut ne pas être conservée après fermeture de l'application.</div>}
  {page==='home'&&<HomePage userName={userName} xp={xp} level={level} levelName={levelName} done={done} streak={calculateStreak(activityDays)} languages={languages} courseData={courseData} onOpenLanguage={openLanguage} onNavigate={open}/>}
  {page==='course'&&<CoursePage languages={languages} selected={selected} course={course} courseLessons={courseLessons} selectedDay={selectedDay} done={done} dayAnswer={dayAnswer} dayValidated={dayValidated} onSelectLanguage={selectLanguage} onSelectDay={day=>{setSelectedDay(day);setDayAnswer(null);setDayValidated(false)}} onPickOption={pickDayOption} onSubmitLesson={submitLesson} onBack={()=>open('home')}/>}
  {page==='exercise'&&<PracticePage languages={languages} selected={selected} courseData={courseData} onSelectLanguage={selectLanguagePractice} onAward={awardPractice} quiz={<ExercisePage key={selected} course={course} questions={exercises[selected]} questionIndex={questionIndex} score={score} answer={answer} validated={validated} finished={finished} onPick={pickExerciseOption} onNext={nextQuestion} onRestart={restartExercise} onBack={()=>open('home')}/>}/>}
  {page==='rewards'&&<main className="screen-badges"><div className="section"><small>TES RÉCOMPENSES</small><h2>Badges</h2><p>Chaque progrès compte !</p></div><div className="badges">{[['⭐','Premier pas','Terminer une leçon',Object.values(done).filter(Boolean).length>=1],['🔥','7 jours','Apprendre 7 jours',calculateStreak(activityDays)>=7],['📚','Curieux','10 leçons',Object.values(done).filter(Boolean).length>=10],['🏆','Champion','30 jours',calculateStreak(activityDays)>=30]].map(x=><div className={'badge '+(x[3]?'unlocked':'locked')} key={x[1]}><span>{x[0]}</span><b>{x[1]}</b><small>{x[3]?'Badge débloqué !':x[2]}</small></div>)}</div></main>}
  {page==='profile'&&<ProfilePage userName={userName} level={level} levelName={levelName} xp={xp} xpInLevel={xpInLevel} streak={calculateStreak(activityDays)} finished={doneCount} total={languages.reduce((s,l)=>s+courseData[l.id].length,0)} exercisesDone={Object.values(exerciseXpAwarded||{}).filter(Boolean).length} badgesUnlocked={unlockedBadges} badgesTotal={4} languages={languages} courseData={courseData} done={done} profilePanel={profilePanel} onTogglePanel={name=>setProfilePanel(profilePanel===name?'':name)} onNameChange={setUserName} onSaveName={saveName} onOpenLanguage={openLanguage} onReset={resetProgress}/>}
  <nav className="bottom">{[['home',Home,'Accueil'],['course',BookOpen,'Cours'],['exercise',Dumbbell,'Exercices'],['rewards',Trophy,'Badges'],['profile',UserRound,'Profil']].map(([p,I,label])=><button className={page===p?'active':''} onClick={()=>open(p)} key={p}><I/><small>{label}</small></button>)}</nav></div>}
createRoot(document.getElementById('root')).render(<App/>);
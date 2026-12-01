const badgeDefinitions = [
  { id:"first-lesson", icon:"⭐", name:"Premier pas", isUnlocked:({totalLessons})=>totalLessons>=1, progress:({totalLessons})=>`${Math.min(totalLessons,1)} / 1 leçon` },
  { id:"seven-day-streak", icon:"🔥", name:"7 jours", isUnlocked:({streak})=>streak>=7, progress:({streak})=>`${Math.min(streak,7)} / 7 jours consécutifs` },
  { id:"curious", icon:"📚", name:"Curieux", isUnlocked:({totalLessons})=>totalLessons>=10, progress:({totalLessons})=>`${Math.min(totalLessons,10)} / 10 leçons` },
  { id:"english-mastery", icon:"🇬🇧", name:"Maîtrise de l'anglais", isUnlocked:({englishLessons})=>englishLessons>=50, progress:({englishLessons})=>`${Math.min(englishLessons,50)} / 50 leçons anglaises` },
  { id:"thirty-day-streak", icon:"🏆", name:"Champion", isUnlocked:({streak})=>streak>=30, progress:({streak})=>`${Math.min(streak,30)} / 30 jours consécutifs` },
];

export function getBadges(completedLessons, streak) {
  const entries = Object.entries(completedLessons && typeof completedLessons === "object" ? completedLessons : {}).filter(([, completed]) => completed === true);
  const stats = {
    totalLessons: entries.length,
    englishLessons: entries.filter(([key]) => key.startsWith("en-")).length,
    streak: Number.isFinite(streak) ? Math.max(0, Math.trunc(streak)) : 0,
  };
  return badgeDefinitions.map(badge => {
    const unlocked = badge.isUnlocked(stats);
    return { id:badge.id, icon:badge.icon, name:badge.name, unlocked, progressLabel:unlocked ? "Condition remplie" : badge.progress(stats) };
  });
}

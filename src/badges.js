const badgeDefinitions = [
  { id:"first-lesson", icon:"⭐", name:"Premier pas", isUnlocked:({totalLessons})=>totalLessons>=1, progress:({totalLessons})=>`${Math.min(totalLessons,1)} / 1 leçon` },
  { id:"seven-day-streak", icon:"🔥", name:"7 jours", isUnlocked:({longestStreak})=>longestStreak>=7, progress:({longestStreak})=>`${Math.min(longestStreak,7)} / 7 jours consécutifs` },
  { id:"curious", icon:"📚", name:"Curieux", isUnlocked:({totalLessons})=>totalLessons>=10, progress:({totalLessons})=>`${Math.min(totalLessons,10)} / 10 leçons` },
  { id:"english-mastery", icon:"🇬🇧", name:"Maîtrise de l'anglais", isUnlocked:({englishLessons})=>englishLessons>=50, progress:({englishLessons})=>`${Math.min(englishLessons,50)} / 50 leçons anglaises` },
  { id:"thirty-day-streak", icon:"🏆", name:"Champion", isUnlocked:({longestStreak})=>longestStreak>=30, progress:({longestStreak})=>`${Math.min(longestStreak,30)} / 30 jours consécutifs` },
];

function getLongestStreak(days) {
  const validDays = [...new Set((Array.isArray(days) ? days : []).filter(day => /^\d{4}-\d{2}-\d{2}$/.test(day)))].sort();
  let longest = 0;
  let current = 0;
  let previous = null;
  for (const day of validDays) {
    const [year, month, date] = day.split("-").map(Number);
    const timestamp = Date.UTC(year, month - 1, date);
    if (previous !== null && timestamp - previous === 86400000) current += 1;
    else current = 1;
    longest = Math.max(longest, current);
    previous = timestamp;
  }
  return longest;
}

export function getBadges(completedLessons, activityDays) {
  const entries = Object.entries(completedLessons && typeof completedLessons === "object" ? completedLessons : {}).filter(([, completed]) => completed === true);
  const stats = {
    totalLessons: entries.length,
    englishLessons: entries.filter(([key]) => key.startsWith("en-")).length,
    longestStreak: getLongestStreak(activityDays),
  };
  return badgeDefinitions.map(badge => {
    const unlocked = badge.isUnlocked(stats);
    return { id:badge.id, icon:badge.icon, name:badge.name, unlocked, progressLabel:unlocked ? "Condition remplie" : badge.progress(stats) };
  });
}

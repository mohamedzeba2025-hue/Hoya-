// Voix du téléphone (synthèse vocale). Aucun fichier audio à fournir.
// Clés = identifiants des langues dans l'app (languages[].id).
const LANG = { en: 'en-US', es: 'es-ES', it: 'it-IT' };

export const canSpeak = () =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof window.SpeechSynthesisUtterance === 'function';

export function speak(text, langId, rate = 1) {
  if (!canSpeak()) return;
  try {
    window.speechSynthesis.cancel();
    const u = new window.SpeechSynthesisUtterance(text);
    u.lang = LANG[langId] || 'en-US';
    u.rate = rate;
    window.speechSynthesis.speak(u);
  } catch {
    /* pas de voix disponible */
  }
}

export function stopSpeaking() {
  try {
    if (canSpeak()) window.speechSynthesis.cancel();
  } catch {
    /* rien */
  }
}

// Voix : sur l'application Android on utilise le moteur vocal du téléphone via le plugin Capacitor ;
// sur le site (navigateur), on utilise la synthèse vocale du navigateur. Aucun fichier audio.
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

// Clés = identifiants des langues dans l'app (languages[].id).
const LANG = { en: 'en-US', es: 'es-ES', it: 'it-IT' };

const isNative = () => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

const hasWebVoice = () =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof window.SpeechSynthesisUtterance === 'function';

export const canSpeak = () => isNative() || hasWebVoice();

export function speak(text, langId, rate = 1) {
  const lang = LANG[langId] || 'en-US';
  if (isNative()) {
    (async () => {
      try {
        await TextToSpeech.stop();
      } catch {
        /* rien à arrêter */
      }
      try {
        await TextToSpeech.speak({ text, lang, rate, pitch: 1.0, volume: 1.0 });
      } catch {
        /* pas de voix pour cette langue sur ce téléphone */
      }
    })();
    return;
  }
  if (!hasWebVoice()) return;
  try {
    window.speechSynthesis.cancel();
    const u = new window.SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = rate;
    window.speechSynthesis.speak(u);
  } catch {
    /* pas de voix disponible */
  }
}

export function stopSpeaking() {
  if (isNative()) {
    TextToSpeech.stop().catch(() => {});
    return;
  }
  try {
    if (hasWebVoice()) window.speechSynthesis.cancel();
  } catch {
    /* rien */
  }
}
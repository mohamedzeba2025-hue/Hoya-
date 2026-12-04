const read = (key, fallback) => {
  try {
    const v = window.localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export const loadStats = lang => read('hoya_words_' + lang, {});
export const saveStats = (lang, stats) => write('hoya_words_' + lang, stats);
export const loadRate = () => read('hoya_voice_rate', 1);
export const saveRate = rate => write('hoya_voice_rate', rate);

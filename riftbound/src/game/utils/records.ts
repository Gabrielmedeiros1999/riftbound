const BEST_WAVE_KEY = "riftbound-best-wave";
const BEST_TIME_KEY = "riftbound-best-time";

export function getBestWave(): number {
  try {
    const saved = localStorage.getItem(BEST_WAVE_KEY);
    const wave = Number(saved);

    return Number.isFinite(wave) && wave > 0 ? wave : 0;
  } catch {
    return 0;
  }
}

export function saveBestWave(wave: number): number {
  const currentRecord = getBestWave();

  if (wave <= currentRecord) {
    return currentRecord;
  }

  try {
    localStorage.setItem(BEST_WAVE_KEY, String(wave));
  } catch (error) {
    console.warn("Não foi possível salvar o recorde.", error);
  }

  return wave;
}

// Recorde de tempo vivo, em segundos.
export function getBestTime(): number {
  try {
    const saved = localStorage.getItem(BEST_TIME_KEY);
    const seconds = Number(saved);

    return Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  } catch {
    return 0;
  }
}

export function saveBestTime(seconds: number): number {
  const currentRecord = getBestTime();

  if (seconds <= currentRecord) {
    return currentRecord;
  }

  try {
    localStorage.setItem(BEST_TIME_KEY, String(seconds));
  } catch (error) {
    console.warn("Não foi possível salvar o recorde de tempo.", error);
  }

  return seconds;
}
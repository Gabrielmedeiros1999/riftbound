// Sequência de vitórias.
//
// Regras:
// - Matar o chefe final conta 1 vitória (a sequência sobe).
// - Depois de matar o chefe, morrer para as sombras NÃO tira a vitória.
// - Morrer antes de chegar ao chefe, ou morrer para o chefe, zera a sequência.

const STORAGE_KEY = "riftbound-victories";
const MAX_RECENT = 10;

export type VictoryStats = {
  current: number; // vitórias seguidas agora
  best: number; // maior sequência já alcançada
  total: number; // vitórias no total
  recent: boolean[]; // últimas partidas, da mais antiga para a mais nova (true = vitória)
};

const DEFAULT_STATS: VictoryStats = {
  current: 0,
  best: 0,
  total: 0,
  recent: [],
};

function validNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

export function getVictories(): VictoryStats {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return { ...DEFAULT_STATS, recent: [] };

    const parsed = JSON.parse(saved);

    const recent: boolean[] = Array.isArray(parsed.recent)
      ? parsed.recent
          .filter((value: unknown): value is boolean => typeof value === "boolean")
          .slice(-MAX_RECENT)
      : [];

    return {
      current: validNumber(parsed.current),
      best: validNumber(parsed.best),
      total: validNumber(parsed.total),
      recent,
    };
  } catch {
    return { ...DEFAULT_STATS, recent: [] };
  }
}

function save(stats: VictoryStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (error) {
    console.warn("Não foi possível salvar as vitórias.", error);
  }
}

// Chamar ao derrotar o chefe final. Devolve os números já atualizados.
export function registerVictory(): VictoryStats {
  const stats = getVictories();
  const current = stats.current + 1;

  const updated: VictoryStats = {
    current,
    best: Math.max(stats.best, current),
    total: stats.total + 1,
    recent: [...stats.recent, true].slice(-MAX_RECENT),
  };

  save(updated);
  return updated;
}

// Chamar ao morrer antes do chefe (ou para ele). Zera a sequência.
export function registerDefeat(): VictoryStats {
  const stats = getVictories();

  const updated: VictoryStats = {
    ...stats,
    current: 0,
    recent: [...stats.recent, false].slice(-MAX_RECENT),
  };

  save(updated);
  return updated;
}
// Códice de sinergias: guarda no navegador quais sinergias o jogador já descobriu.
// Persiste entre partidas (localStorage). Se o storage estiver bloqueado,
// o jogo continua normalmente, só não lembra das descobertas.

const STORAGE_KEY = "arena-synergy-codex";

export function getDiscoveredSynergies(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();

    return new Set(parsed.filter((id): id is string => typeof id === "string"));
  } catch {
    return new Set();
  }
}

// Marca a sinergia como descoberta. Devolve true se for a PRIMEIRA vez.
export function discoverSynergy(id: string): boolean {
  const discovered = getDiscoveredSynergies();

  if (discovered.has(id)) return false;

  discovered.add(id);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...discovered]));
  } catch {
    // Sem storage: ignora.
  }

  return true;
}
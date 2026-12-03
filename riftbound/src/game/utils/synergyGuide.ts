// Conteúdo do guia de sinergias (GuideScene).
//
// ATENÇÃO: este arquivo é só texto de ajuda. As regras de verdade continuam
// em ArenaScene.getSynergyDefs(). Se você criar/alterar uma sinergia lá,
// lembre de atualizar a lista abaixo.

export type SynergyGuideEntry = {
  id: string; // mesmo id usado em ArenaScene (this.synergies)
  group: "weapons" | "class";
  title: string; // igual ao nome da carta no jogo
  icon: string; // mesmo emoji de ArenaScene.upgradeIcons
  requires: string; // o que o jogador precisa ter
  description: string; // o que a sinergia faz
  tip?: string; // como aproveitar melhor
};

export const GUIDE_HOW_IT_WORKS: string[] = [
  "Ao subir de nível você escolhe 1 entre 3 melhorias. Armas novas e seus níveis contam como requisitos.",
  "Quando você cumpre os requisitos de uma sinergia, a carta dela aparece com BORDA DOURADA e ganha prioridade na escolha.",
  "Cada sinergia só pode ser escolhida uma vez por partida e vale até o fim dela.",
  "🔥 QUEIMADURA causa dano ao longo do tempo. ❄️ GELO retarda o inimigo. Muitas sinergias reagem a esses dois status.",
  "Sinergias ainda não descobertas aparecem como ???. Os requisitos ficam visíveis: monte a combinação em uma partida para revelar o nome e o efeito.",
];

export const SYNERGY_GUIDE: SynergyGuideEntry[] = [
  // --- Entre armas ---
  {
    id: "thermal-shock",
    group: "weapons",
    title: "CHOQUE TERMICO",
    icon: "💥",
    requires: "🔥 BOLA DE FOGO + ❄️ LANCA DE GELO",
    description:
      "Bola de fogo em inimigo gelado estilhaça o gelo: +60% de dano e uma explosão que congela os vizinhos.",
    tip: "Congele primeiro, queime depois. Os vizinhos levam 50% do dano e ficam gelados.",
  },
  {
    id: "conductor",
    group: "weapons",
    title: "CONDUTOR",
    icon: "🔗",
    requires: "❄️ LANCA DE GELO + ⚡ RAIO ENCADEADO",
    description:
      "O raio salta +2 vezes e causa +50% de dano em inimigos gelados.",
    tip: "Mantenha a horda gelada com a lança para o raio render o máximo.",
  },
  {
    id: "firestorm",
    group: "weapons",
    title: "TEMPESTADE IGNEA",
    icon: "🌩️",
    requires: "🔥 BOLA DE FOGO + ⚡ RAIO ENCADEADO",
    description: "Todo inimigo atingido pelo raio é incendiado.",
    tip: "Cada salto do raio espalha queimadura: ótimo contra grupos.",
  },
  {
    id: "elemental-arrows",
    group: "weapons",
    title: "FLECHAS ELEMENTARES",
    icon: "✨",
    requires: "🏹 ARCO ARCANO + (🔥 BOLA DE FOGO ou ❄️ LANCA DE GELO)",
    description:
      "As flechas herdam queimadura e/ou gelo das suas outras armas.",
    tip: "Com fogo e gelo juntos, cada flecha aplica os dois status.",
  },
  {
    id: "frost-aura",
    group: "weapons",
    title: "AURA GELIDA",
    icon: "🧊",
    requires: "🌀 AURA DE ESPINHOS + ❄️ LANCA DE GELO",
    description: "A aura retarda todos os inimigos que ela toca.",
    tip: "Segura a horda perto de você e deixa o alvo pronto para Condutor e Choque Térmico.",
  },
  {
    id: "fire-aura",
    group: "weapons",
    title: "AURA IGNEA",
    icon: "☄️",
    requires: "🌀 AURA DE ESPINHOS + 🔥 BOLA DE FOGO",
    description: "A aura incendeia todos os inimigos que ela toca.",
    tip: "Combina com Banquete: inimigos em chamas que morrem curam você.",
  },
  {
    id: "feast",
    group: "weapons",
    title: "BANQUETE",
    icon: "🍖",
    requires: "🩸 SEDE DE SANGUE + 🔥 BOLA DE FOGO",
    description: "Matar um inimigo em chamas cura 4 de vida.",
    tip: "Funciona com qualquer fonte de queimadura: Aura Ígnea, Tempestade Ígnea, flechas...",
  },
  {
    id: "shatter-chain",
    group: "weapons",
    title: "ESTILHACO EM CADEIA",
    icon: "💎",
    requires: "❄️ LANCA DE GELO no NV 2 ou mais",
    description:
      "Inimigo gelado que morre explode em gelo, ferindo e congelando os vizinhos.",
    tip: "Não exige outra arma. Vizinhos que morrem na explosão também estilhaçam: reação em cadeia.",
  },

  // --- Por classe ---
  {
    id: "ember-dash",
    group: "class",
    title: "RASTRO ARDENTE",
    icon: "🌋",
    requires: "Classe ASSASSINO + 🔥 BOLA DE FOGO",
    description:
      "O dash deixa um rastro de fogo que incendeia quem pisar nele.",
    tip: "O rastro dura cerca de 3 segundos. Esquive através da horda.",
  },
  {
    id: "frost-nova",
    group: "class",
    title: "EXPLOSAO GELIDA",
    icon: "🌨️",
    requires: "Classe MAGO + ❄️ LANCA DE GELO",
    description:
      "A explosão arcana também congela todos os inimigos atingidos.",
    tip: "Gelo por 3 segundos: use a explosão e depois finalize com fogo ou raio.",
  },
  {
    id: "thorn-shield",
    group: "class",
    title: "ESCUDO ESPINHOSO",
    icon: "🛡️",
    requires: "Classe GUERREIRO + 🌀 AURA DE ESPINHOS",
    description: "Com o escudo ativo, a aura causa o triplo de dano.",
    tip: "Ative o escudo (K) quando estiver cercado.",
  },
];

export const GUIDE_TIPS: string[] = [
  "LANCA DE GELO e BOLA DE FOGO participam de 5 sinergias ou mais cada. São as armas mais flexíveis para começar.",
  "AURA DE ESPINHOS entra em 3 sinergias (Gélida, Ígnea e Escudo Espinhoso) e RAIO ENCADEADO em 2 (Condutor e Tempestade Ígnea).",
  "Sinergias de classe só aparecem para a classe indicada. Pense nelas ao escolher o personagem.",
  "Montar o trio gelo + fogo + raio libera Choque Térmico, Condutor e Tempestade Ígnea ao mesmo tempo.",
  "Elites dropam baús: o brilho mostra a raridade (cinza comum, azul raro, roxo épico). Quanto mais raro, mais melhorias e cura.",
  "Potes com + verde aparecem pelo mapa: quebre-os com qualquer ataque para recuperar vida. Quanto mais ferido você estiver, mais potes (e maiores) surgem. Eles somem depois de 45 s.",
  "Esquive (Espaço) no instante em que um ataque ou meteoro te alcança: ESQUIVA PERFEITA! Zera a recarga da esquiva e dá FOCO (+30% de dano por 3 s).",
  "Críticos (amarelos) causam o dobro de dano. Matar vários inimigos de uma vez dá DUPLO, TRIPLO, MASSACRE e sobe o tom dos golpes.",
];
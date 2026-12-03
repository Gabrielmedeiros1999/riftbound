import Phaser from "phaser";
import { getMatchHistory } from "../utils/history";
import { getPermanentStats } from "../utils/permanentStats";
import { getDiscoveredSynergies } from "../utils/codex";
import { SYNERGY_GUIDE } from "../utils/synergyGuide";
import { isMobileDevice } from "../utils/mobileControls";
import { fitDesignHeight } from "../utils/viewport";

type EndSceneData = {
  result: "victory" | "defeat";
  wave?: number;
  bestWave?: number;
  survivalTime?: number; // em segundos
  stage?: number;

  // Dados extras da partida (enviados pelo ArenaScene.endRun)
  level?: number;
  enemiesDefeated?: number;
  previousBestWave?: number; // recorde ANTES desta partida (0 = não havia)
  previousBestTime?: number; // idem, em segundos
  perfectDodges?: number;
  newSynergies?: string[]; // nomes das sinergias descobertas pela 1ª vez
  chests?: { common: number; rare: number; epic: number };
};

// Marcos de abates totais (soma de todas as partidas).
const KILL_MILESTONES = [
  100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000,
];

const MONO = "monospace";
const GOLD = "#fbbf24";

export class EndScene extends Phaser.Scene {
  constructor() {
    super("EndScene");
  }

  private leaving = false;

  create(data: EndSceneData) {
    const { width, height } = fitDesignHeight(this);
    const compact = height < 560;
    const victory = data.result === "victory";

    this.leaving = false;

    const wave = data.wave ?? 0;
    const time = data.survivalTime ?? 0;
    const level = data.level ?? 0;
    const kills = data.enemiesDefeated ?? 0;

    this.cameras.main.setBackgroundColor("#0b0812");
    this.cameras.main.fadeIn(300, 0, 0, 0);

    // Brilho de fundo
    const glow = this.add.graphics();
    glow.fillStyle(victory ? 0x16a34a : 0x7f1d1d, 0.15);
    glow.fillEllipse(width / 2, height * 0.15, 440, 200);

    // ---- Título ----
    const title = this.add
      .text(width / 2, compact ? 30 : 54, victory ? "VITÓRIA!" : "FIM DE JOGO", {
        fontFamily: MONO,
        fontSize: compact ? "28px" : "40px",
        fontStyle: "bold",
        color: victory ? "#86efac" : "#fca5a5",
        align: "center",
      })
      .setOrigin(0.5)
      .setScale(0.7);

    this.tweens.add({
      targets: title,
      scale: 1,
      duration: 350,
      ease: "Back.easeOut",
    });

    this.add
      .text(
        width / 2,
        compact ? 56 : 92,
        victory ? "Você derrotou o Guardião da Fenda." : "A arena consumiu você.",
        {
          fontFamily: MONO,
          fontSize: compact ? "12px" : "14px",
          color: "#d1d5db",
          align: "center",
        },
      )
      .setOrigin(0.5);

    // ---- Recordes ----
    const prevTime = data.previousBestTime ?? 0;
    const prevWave = data.previousBestWave ?? 0;

    const timeRecord = prevTime > 0 && time > prevTime;
    const waveRecord = prevWave > 0 && wave > prevWave;

    const timeSub = this.recordLabel(
      timeRecord,
      prevTime > 0 ? prevTime - time : 0,
      `RECORDE ${this.formatTime(prevTime)}`,
      (missing) => `FALTARAM ${missing}s`,
      60,
      prevTime > 0,
    );

    const waveSub = this.recordLabel(
      waveRecord,
      prevWave > 0 ? prevWave - wave : 0,
      `RECORDE ONDA ${prevWave}`,
      (missing) => `FALTAM ${missing} ONDA${missing > 1 ? "S" : ""}`,
      2,
      prevWave > 0,
    );

    // ---- Cartões de estatística ----
    const tileH = compact ? 56 : 76;
    const tileY = compact ? 104 : 168;
    const gap = 10;
    const tileW = Math.min(150, (width - 40 - gap * 3) / 4);
    const rowW = tileW * 4 + gap * 3;
    const startX = (width - rowW) / 2 + tileW / 2;

    const tiles = [
      { label: "TEMPO", value: time, format: (n: number) => this.formatTime(n), sub: timeSub },
      { label: "ONDA", value: wave, format: (n: number) => String(n), sub: waveSub },
      { label: "NÍVEL", value: level, format: (n: number) => String(n), sub: undefined },
      { label: "ABATES", value: kills, format: (n: number) => String(n), sub: undefined },
    ];

    tiles.forEach((tile, i) => {
      this.createTile(
        startX + i * (tileW + gap),
        tileY,
        tileW,
        tileH,
        tile.label,
        tile.value,
        tile.format,
        tile.sub,
        compact,
        i * 150,
      );
    });

    if (timeRecord || waveRecord) {
      this.time.delayedCall(500, () => {
        this.cameras.main.flash(300, 251, 191, 36, false);
      });
    }

    // ---- Destaques da partida ----
    const permanent = getPermanentStats();
    const killsBefore = Math.max(0, permanent.totalEnemiesDefeated - kills);
    const milestoneAfter = this.milestoneFor(permanent.totalEnemiesDefeated);
    const milestoneBefore = this.milestoneFor(killsBefore);
    const crossed = milestoneAfter.previous > milestoneBefore.previous;

    const highlights: { text: string; color: string }[] = [];

    if (crossed) {
      highlights.push({
        text: `MARCO ATINGIDO: ${milestoneAfter.previous} ABATES!`,
        color: GOLD,
      });
    }

    if (data.newSynergies && data.newSynergies.length > 0) {
      highlights.push({
        text: `NOVAS SINERGIAS: ${data.newSynergies.join(", ")}`,
        color: GOLD,
      });
    }

    const chests = data.chests;
    if (chests && chests.common + chests.rare + chests.epic > 0) {
      const parts: string[] = [];
      if (chests.common) parts.push(`COMUM x${chests.common}`);
      if (chests.rare) parts.push(`RARO x${chests.rare}`);
      if (chests.epic) parts.push(`ÉPICO x${chests.epic}`);
      highlights.push({ text: `BAÚS ABERTOS: ${parts.join("  ")}`, color: "#c4b5fd" });
    }

    if ((data.perfectDodges ?? 0) > 0) {
      highlights.push({
        text: `ESQUIVAS PERFEITAS: ${data.perfectDodges}`,
        color: "#7dd3fc",
      });
    }

    if (highlights.length === 0) {
      highlights.push({
        text: "Tente descobrir uma sinergia nova na próxima!",
        color: "#9ca3af",
      });
    }

    let y = tileY + tileH / 2 + (compact ? 14 : 22);
    const maxLines = compact ? 2 : 4;

    highlights.slice(0, maxLines).forEach((line, i) => {
      const text = this.add
        .text(width / 2, y, line.text, {
          fontFamily: MONO,
          fontSize: compact ? "11px" : "13px",
          fontStyle: "bold",
          color: line.color,
          align: "center",
          wordWrap: { width: Math.min(width - 40, 640) },
        })
        .setOrigin(0.5, 0)
        .setAlpha(0);

      this.tweens.add({
        targets: text,
        alpha: 1,
        delay: 500 + i * 150,
        duration: 300,
      });

      y += text.height + (compact ? 3 : 5);
    });

    // ---- Progresso ("falta pouco") ----
    y += compact ? 10 : 18;

    const barW = Math.min(width - 60, 480);
    const barX = (width - barW) / 2;

    const killsFraction =
      (permanent.totalEnemiesDefeated - milestoneAfter.previous) /
      Math.max(1, milestoneAfter.next - milestoneAfter.previous);

    y = this.createProgress(
      barX,
      y,
      barW,
      "ABATES TOTAIS",
      `${permanent.totalEnemiesDefeated} / ${milestoneAfter.next}`,
      killsFraction,
      compact,
    );

    const found = getDiscoveredSynergies().size;
    const total = SYNERGY_GUIDE.length;

    y = this.createProgress(
      barX,
      y,
      barW,
      "CÓDICE DE SINERGIAS",
      `${found} / ${total}`,
      found / Math.max(1, total),
      compact,
    );

    // ---- Botões ----
    const onTouch = isMobileDevice(this);

    if (compact) {
      const by = height - 36;

      this.createButton(width / 2 - 130, by, "[ JOGAR NOVAMENTE ]", () => this.playAgain(), true, true);
      this.createButton(width / 2 + 130, by, "[ MENU ]", () => this.goMenu(), true, false);
    } else {
      y += 18;

      this.createButton(width / 2, y + 26, "[ JOGAR NOVAMENTE ]", () => this.playAgain(), false, true);
      this.createButton(width / 2, y + 84, "[ VOLTAR AO MENU ]", () => this.goMenu(), false, false);

      y += 84 + 36;

      if (!onTouch) {
        this.add
          .text(width / 2, y, "ENTER: jogar novamente   |   ESC: menu", {
            fontFamily: MONO,
            fontSize: "11px",
            color: "#6b7280",
          })
          .setOrigin(0.5, 0);

        y += 22;
      }

      // ---- Histórico (só se houver espaço) ----
      const history = getMatchHistory().slice(0, 3);

      if (history.length > 0 && y + 24 + history.length * 20 < height - 12) {
        this.add
          .text(width / 2, y, "ÚLTIMAS PARTIDAS", {
            fontFamily: MONO,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#c4b5fd",
          })
          .setOrigin(0.5, 0);

        const lines = history
          .map((match, index) => {
            return `${index + 1}. Onda ${match.wave} | Nível ${match.level} | ${this.formatTime(match.survivalTime)}`;
          })
          .join("\n");

        this.add
          .text(width / 2, y + 20, lines, {
            fontFamily: MONO,
            fontSize: "12px",
            color: "#9ca3af",
            align: "center",
            lineSpacing: 4,
          })
          .setOrigin(0.5, 0);
      }
    }

    // ---- Atalhos: recomeçar com um toque ----
    const keyboard = this.input.keyboard;

    if (keyboard) {
      ["ENTER", "SPACE", "R"].forEach((key) =>
        keyboard.on(`keydown-${key}`, () => this.playAgain()),
      );
      ["ESC", "M"].forEach((key) =>
        keyboard.on(`keydown-${key}`, () => this.goMenu()),
      );
    }
  }

  // -------------------------------------------------------------------------
  // Recordes e marcos
  // -------------------------------------------------------------------------

  // Texto pequeno sob o cartão: novo recorde, "faltou pouco" ou o recorde atual.
  private recordLabel(
    isRecord: boolean,
    missing: number,
    recordText: string,
    closeText: (missing: number) => string,
    closeLimit: number,
    hasPrevious: boolean,
  ): { text: string; color: string; pulse: boolean } | undefined {
    if (isRecord) return { text: "NOVO RECORDE!", color: GOLD, pulse: true };
    if (!hasPrevious) return undefined;

    if (missing > 0 && missing <= closeLimit) {
      return { text: closeText(missing), color: "#fb923c", pulse: false };
    }

    return { text: recordText, color: "#6b7280", pulse: false };
  }

  // Marco anterior e próximo marco de abates para o total informado.
  private milestoneFor(total: number): { previous: number; next: number } {
    let previous = 0;

    for (const milestone of KILL_MILESTONES) {
      if (total < milestone) return { previous, next: milestone };
      previous = milestone;
    }

    // Passou de todos: o próximo é o múltiplo de 100000 seguinte.
    const last = KILL_MILESTONES[KILL_MILESTONES.length - 1];
    return { previous, next: last * Math.floor(total / last + 1) };
  }

  // -------------------------------------------------------------------------
  // Peças de interface
  // -------------------------------------------------------------------------

  private createTile(
    cx: number,
    cy: number,
    w: number,
    h: number,
    label: string,
    value: number,
    format: (n: number) => string,
    sub: { text: string; color: string; pulse: boolean } | undefined,
    compact: boolean,
    delay: number,
  ) {
    const highlighted = sub?.pulse === true;

    this.add
      .rectangle(cx, cy, w, h, 0x140c24)
      .setStrokeStyle(2, highlighted ? 0xfbbf24 : 0x4c1d95);

    this.add
      .text(cx, cy - h / 2 + (compact ? 9 : 12), label, {
        fontFamily: MONO,
        fontSize: compact ? "9px" : "11px",
        color: "#a78bfa",
      })
      .setOrigin(0.5);

    const valueText = this.add
      .text(cx, cy + (sub ? -2 : 6), format(0), {
        fontFamily: MONO,
        fontSize: compact ? "20px" : "28px",
        fontStyle: "bold",
        color: highlighted ? GOLD : "#ffffff",
      })
      .setOrigin(0.5);

    // Número sobe de 0 até o valor final.
    const counter = { v: 0 };

    this.tweens.add({
      targets: counter,
      v: value,
      duration: 700,
      delay,
      ease: "Cubic.easeOut",
      onUpdate: () => valueText.setText(format(Math.round(counter.v))),
      onComplete: () => valueText.setText(format(value)),
    });

    if (sub) {
      const subText = this.add
        .text(cx, cy + h / 2 - (compact ? 9 : 12), sub.text, {
          fontFamily: MONO,
          fontSize: compact ? "8px" : "10px",
          fontStyle: sub.pulse ? "bold" : "normal",
          color: sub.color,
        })
        .setOrigin(0.5);

      if (sub.pulse) {
        this.tweens.add({
          targets: subText,
          scale: 1.15,
          duration: 500,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
    }
  }

  // Barra de progresso com rótulo e valor. Devolve o próximo y livre.
  private createProgress(
    x: number,
    y: number,
    w: number,
    label: string,
    valueLabel: string,
    fraction: number,
    compact: boolean,
  ): number {
    const fontSize = compact ? "10px" : "12px";

    this.add.text(x, y, label, {
      fontFamily: MONO,
      fontSize,
      color: "#c4b5fd",
    });

    this.add
      .text(x + w, y, valueLabel, {
        fontFamily: MONO,
        fontSize,
        fontStyle: "bold",
        color: "#e5e7eb",
      })
      .setOrigin(1, 0);

    const barY = y + (compact ? 18 : 24);

    this.add.rectangle(x, barY, w, 10, 0x2a1a45).setOrigin(0, 0.5);

    const fill = this.add
      .rectangle(x, barY, w, 10, 0xfbbf24)
      .setOrigin(0, 0.5)
      .setScale(0, 1);

    this.tweens.add({
      targets: fill,
      scaleX: Phaser.Math.Clamp(fraction, 0, 1),
      duration: 800,
      delay: 600,
      ease: "Cubic.easeOut",
    });

    return barY + (compact ? 14 : 20);
  }

  private createButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void,
    compact: boolean,
    primary: boolean,
  ) {
    const fill = primary ? "#5b21b6" : "#3b2a5c";
    const hover = primary ? "#7c3aed" : "#4c3a73";

    const button = this.add
      .text(x, y, label, {
        fontFamily: MONO,
        fontSize: compact ? "14px" : primary ? "20px" : "16px",
        color: "#ffffff",
        backgroundColor: fill,
        padding: compact ? { x: 14, y: 9 } : { x: 22, y: primary ? 14 : 11 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    button.on("pointerover", () => button.setStyle({ backgroundColor: hover }));
    button.on("pointerout", () => button.setStyle({ backgroundColor: fill }));
    button.on("pointerdown", onClick);
  }

  // -------------------------------------------------------------------------
  // Navegação
  // -------------------------------------------------------------------------

  // Recomeço rápido: vai direto para a arena (a classe escolhida fica no registry).
  private playAgain() {
    this.go("ArenaScene");
  }

  private goMenu() {
    this.go("MenuScene");
  }

  private go(sceneKey: string) {
    if (this.leaving) return;
    this.leaving = true;

    this.cameras.main.fadeOut(150, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => {
      this.scene.start(sceneKey);
    });
  }

  private formatTime(totalSeconds: number): string {
    const s = Math.max(0, Math.floor(totalSeconds));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }
}
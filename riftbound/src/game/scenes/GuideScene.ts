import Phaser from "phaser";
import {
  GUIDE_HOW_IT_WORKS,
  GUIDE_TIPS,
  SYNERGY_GUIDE,
  type SynergyGuideEntry,
} from "../utils/synergyGuide";
import { getDiscoveredSynergies } from "../utils/codex";

const MONO = "monospace";
const GOLD = "#fbbf24";

const BUTTON_FILL = 0x5b21b6;
const BUTTON_FILL_ACTIVE = 0x7c3aed;
const BUTTON_STROKE = 0x8b5cf6;

// Tela com o guia de sinergias: uma lista rolável (mouse, setas/W/S ou arrastar).
export class GuideScene extends Phaser.Scene {
  constructor() {
    super("GuideScene");
  }

  private content!: Phaser.GameObjects.Container;
  private thumb!: Phaser.GameObjects.Rectangle;
  private keys!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
  };

  private compact = false; // celular na horizontal (tela baixa)
  private discovered = new Set<string>(); // sinergias já descobertas (códice)
  private panelW = 0;
  private viewTop = 0;
  private viewHeight = 0;
  private contentHeight = 0;
  private trackHeight = 0;
  private thumbHeight = 0;

  private scrollY = 0;
  private maxScroll = 0;

  private dragging = false;
  private dragStartY = 0;
  private dragStartScroll = 0;

  private leaving = false;

  create() {
    const { width, height } = this.scale;

    // A cena pode ser reaberta (ou refeita na rotação do celular): zera tudo.
    this.scrollY = 0;
    this.dragging = false;
    this.leaving = false;
    this.compact = height < 560;

    this.cameras.main.setBackgroundColor("#0b0812");
    this.cameras.main.fadeIn(250, 0, 0, 0);

    const headerH = this.compact ? 50 : 96;
    const footerH = this.compact ? 54 : 84;

    this.panelW = Math.min(width - 40, 760);
    this.viewTop = headerH;
    this.viewHeight = height - headerH - footerH;

    this.createBackground();
    this.createHeader();
    this.createContent();
    this.createScrollbar();
    this.createBackButton();
    this.createInput();

    this.setScroll(0);
  }

  update(_time: number, delta: number) {
    if (this.maxScroll <= 0 || !this.keys) return;

    const up = this.keys.up.isDown || this.keys.w.isDown;
    const down = this.keys.down.isDown || this.keys.s.isDown;

    if (up === down) return;

    this.setScroll(this.scrollY + (down ? 1 : -1) * delta * 0.5);
  }

  // -------------------------------------------------------------------------
  // Fundo e cabeçalho
  // -------------------------------------------------------------------------

  private createBackground() {
    const { width, height } = this.scale;

    // Degradê vertical em faixas (igual ao menu).
    const bands = 24;
    const top = Phaser.Display.Color.ValueToColor(0x0b0812);
    const bottom = Phaser.Display.Color.ValueToColor(0x1e1233);

    for (let i = 0; i < bands; i++) {
      const mix = Phaser.Display.Color.Interpolate.ColorWithColor(
        top,
        bottom,
        bands - 1,
        i,
      );

      this.add
        .rectangle(
          width / 2,
          (i + 0.5) * (height / bands),
          width,
          height / bands + 1,
          Phaser.Display.Color.GetColor(mix.r, mix.g, mix.b),
        )
        .setDepth(-100);
    }
  }

  private createHeader() {
    const { width } = this.scale;

    this.add
      .text(width / 2, this.compact ? 24 : 40, "GUIA DE SINERGIAS", {
        fontFamily: MONO,
        fontSize: this.compact ? "22px" : "30px",
        fontStyle: "bold",
        color: "#c4b5fd",
        stroke: "#4c1d95",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10);

    if (!this.compact) {
      this.add
        .text(
          width / 2,
          74,
          "COMBINE ARMAS E CLASSES  |  ROLE PARA VER TUDO",
          {
            fontFamily: MONO,
            fontSize: "11px",
            color: "#a78bfa",
            letterSpacing: 2,
          },
        )
        .setOrigin(0.5)
        .setDepth(10);
    }
  }

  // -------------------------------------------------------------------------
  // Conteúdo rolável
  // -------------------------------------------------------------------------

  private createContent() {
    const { width } = this.scale;
    const panelX = Math.round((width - this.panelW) / 2);

    this.content = this.add.container(panelX, this.viewTop).setDepth(5);

    // Máscara: só aparece o que está dentro da área da lista.
    const maskShape = this.make.graphics({}, false);
    maskShape.fillStyle(0xffffff);
    maskShape.fillRect(
      panelX - 8,
      this.viewTop,
      this.panelW + 16,
      this.viewHeight,
    );
    this.content.setMask(maskShape.createGeometryMask());

    this.discovered = getDiscoveredSynergies();

    const weaponEntries = SYNERGY_GUIDE.filter((e) => e.group === "weapons");
    const classEntries = SYNERGY_GUIDE.filter((e) => e.group === "class");
    const countFound = (list: SynergyGuideEntry[]) =>
      list.filter((e) => this.discovered.has(e.id)).length;

    let y = 4;

    y = this.addProgress(y);

    y = this.addSectionTitle("COMO FUNCIONA", y);
    y = this.addInfoPanel(GUIDE_HOW_IT_WORKS, y);
    y += 20;

    y = this.addSectionTitle(
      `SINERGIAS ENTRE ARMAS (${countFound(weaponEntries)}/${weaponEntries.length})`,
      y,
    );
    for (const entry of weaponEntries) {
      y += this.addCard(entry, y) + 10;
    }
    y += 10;

    y = this.addSectionTitle(
      `SINERGIAS DE CLASSE (${countFound(classEntries)}/${classEntries.length})`,
      y,
    );
    for (const entry of classEntries) {
      y += this.addCard(entry, y) + 10;
    }
    y += 10;

    y = this.addSectionTitle("DICAS", y);
    y = this.addInfoPanel(GUIDE_TIPS, y);

    this.contentHeight = y + 16;
    this.maxScroll = Math.max(0, this.contentHeight - this.viewHeight);
  }

  // Barra do códice: quantas sinergias já foram descobertas.
  private addProgress(y: number): number {
    const total = SYNERGY_GUIDE.length;
    const found = SYNERGY_GUIDE.filter((e) => this.discovered.has(e.id)).length;

    const label = this.add.text(
      0,
      y,
      `CÓDICE: ${found}/${total} SINERGIAS DESCOBERTAS`,
      {
        fontFamily: MONO,
        fontSize: this.compact ? "12px" : "13px",
        fontStyle: "bold",
        color: found === total ? GOLD : "#e9d5ff",
      },
    );

    const barY = y + label.height + 6;

    const track = this.add
      .rectangle(0, barY, this.panelW, 10, 0x2a1a45)
      .setOrigin(0, 0);

    const fill = this.add
      .rectangle(0, barY, this.panelW * (found / total), 10, 0xfbbf24)
      .setOrigin(0, 0);

    this.content.add([label, track, fill]);

    return barY + 10 + 18;
  }

  // Título de seção com uma linha embaixo. Devolve o próximo y livre.
  private addSectionTitle(label: string, y: number): number {
    const text = this.add.text(0, y, label, {
      fontFamily: MONO,
      fontSize: this.compact ? "14px" : "16px",
      fontStyle: "bold",
      color: "#c4b5fd",
    });

    const line = this.add
      .rectangle(0, y + text.height + 4, this.panelW, 2, 0x6d28d9)
      .setOrigin(0, 0);

    this.content.add([text, line]);

    return y + text.height + 4 + 2 + 12;
  }

  // Caixa com uma lista de frases (uma por linha, com marcador). Devolve o próximo y livre.
  private addInfoPanel(lines: string[], y: number): number {
    const pad = 12;
    const textW = this.panelW - pad * 2;

    const texts: Phaser.GameObjects.Text[] = [];
    let cy = pad;

    for (const line of lines) {
      const text = this.add.text(pad, cy, `• ${line}`, {
        fontFamily: MONO,
        fontSize: this.compact ? "11px" : "12px",
        color: "#e5e7eb",
        lineSpacing: 3,
        wordWrap: { width: textW },
      });

      texts.push(text);
      cy += text.height + 8;
    }

    const h = cy - 8 + pad;

    const bg = this.add
      .rectangle(0, 0, this.panelW, h, 0x140c24)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0x4c1d95);

    const panel = this.add.container(0, y, [bg, ...texts]);
    this.content.add(panel);

    return y + h;
  }

  // Cartão de uma sinergia. Devolve a altura do cartão.
  private addCard(entry: SynergyGuideEntry, y: number): number {
    // Sinergia ainda não descoberta: mostra os requisitos, esconde nome e efeito.
    const known = this.discovered.has(entry.id);

    const pad = 12;
    const iconW = this.compact ? 44 : 54;
    const textX = pad + iconW;
    const textW = this.panelW - textX - pad;

    const title = this.add.text(textX, pad, known ? entry.title : "???", {
      fontFamily: MONO,
      fontSize: this.compact ? "14px" : "16px",
      fontStyle: "bold",
      color: known ? GOLD : "#9ca3af",
    });

    let cy = pad + title.height + 4;

    const requires = this.add.text(textX, cy, `REQUER: ${entry.requires}`, {
      fontFamily: MONO,
      fontSize: "11px",
      color: "#7dd3fc",
      lineSpacing: 2,
      wordWrap: { width: textW },
    });

    cy += requires.height + 6;

    const description = this.add.text(
      textX,
      cy,
      known
        ? entry.description
        : "Efeito desconhecido. Monte essa combinação em uma partida para descobrir!",
      {
      fontFamily: MONO,
      fontSize: this.compact ? "11px" : "12px",
      color: known ? "#e5e7eb" : "#9ca3af",
      lineSpacing: 3,
      wordWrap: { width: textW },
    },
    );

    cy += description.height;

    const parts: Phaser.GameObjects.GameObject[] = [title, requires, description];

    if (known && entry.tip) {
      cy += 6;

      const tip = this.add.text(textX, cy, `DICA: ${entry.tip}`, {
        fontFamily: MONO,
        fontSize: "11px",
        color: "#a1a1aa",
        lineSpacing: 3,
        wordWrap: { width: textW },
      });

      parts.push(tip);
      cy += tip.height;
    }

    const h = cy + pad;

    const bg = this.add
      .rectangle(0, 0, this.panelW, h, 0x1a1030)
      .setOrigin(0, 0)
      .setStrokeStyle(2, known ? 0x6d28d9 : 0x3b2a5c);

    // Faixa dourada: lembra a borda dourada da carta no jogo (cinza se não descoberta).
    const bar = this.add
      .rectangle(0, 0, 4, h, known ? 0xfbbf24 : 0x6b7280)
      .setOrigin(0, 0);

    const icon = this.add
      .text(pad + iconW / 2 - 4, h / 2, known ? entry.icon : "❓", {
        fontFamily: MONO,
        fontSize: this.compact ? "24px" : "30px",
      })
      .setOrigin(0.5);

    const card = this.add.container(0, y, [bg, bar, icon, ...parts]);
    this.content.add(card);

    return h;
  }

  // -------------------------------------------------------------------------
  // Rolagem
  // -------------------------------------------------------------------------

  private createScrollbar() {
    const { width } = this.scale;

    // Se couber tudo na tela, não precisa de barra.
    if (this.maxScroll <= 0) {
      this.thumb = this.add.rectangle(0, 0, 0, 0, 0x000000, 0).setVisible(false);
      return;
    }

    const x = width - 8;

    this.trackHeight = this.viewHeight;
    this.thumbHeight = Math.max(
      28,
      (this.viewHeight / this.contentHeight) * this.trackHeight,
    );

    this.add
      .rectangle(x, this.viewTop, 4, this.trackHeight, 0x2a1a45)
      .setOrigin(0.5, 0)
      .setDepth(10);

    this.thumb = this.add
      .rectangle(x, this.viewTop, 4, this.thumbHeight, 0xa78bfa)
      .setOrigin(0.5, 0)
      .setDepth(11);
  }

  private setScroll(value: number) {
    this.scrollY = Phaser.Math.Clamp(value, 0, this.maxScroll);

    this.content.setY(Math.round(this.viewTop - this.scrollY));

    if (this.maxScroll > 0) {
      const ratio = this.scrollY / this.maxScroll;

      this.thumb.setY(
        this.viewTop + ratio * (this.trackHeight - this.thumbHeight),
      );
    }
  }

  private createInput() {
    // Roda do mouse.
    this.input.on(
      "wheel",
      (
        _pointer: Phaser.Input.Pointer,
        _over: unknown,
        _dx: number,
        dy: number,
      ) => {
        this.setScroll(this.scrollY + dy * 0.8);
      },
    );

    // Arrastar com o dedo/mouse dentro da área da lista.
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      const inside =
        pointer.y >= this.viewTop && pointer.y <= this.viewTop + this.viewHeight;

      if (!inside) return;

      this.dragging = true;
      this.dragStartY = pointer.y;
      this.dragStartScroll = this.scrollY;
    });

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!this.dragging || !pointer.isDown) return;

      this.setScroll(this.dragStartScroll + (this.dragStartY - pointer.y));
    });

    this.input.on("pointerup", () => {
      this.dragging = false;
    });

    const keyboard = this.input.keyboard;

    if (!keyboard) return;

    // Setas e W/S rolam continuamente (veja update).
    this.keys = {
      up: keyboard.addKey("UP"),
      down: keyboard.addKey("DOWN"),
      w: keyboard.addKey("W"),
      s: keyboard.addKey("S"),
    };

    keyboard.on("keydown-PAGEUP", () =>
      this.setScroll(this.scrollY - this.viewHeight * 0.8),
    );
    keyboard.on("keydown-PAGEDOWN", () =>
      this.setScroll(this.scrollY + this.viewHeight * 0.8),
    );
    keyboard.on("keydown-HOME", () => this.setScroll(0));
    keyboard.on("keydown-END", () => this.setScroll(this.maxScroll));

    ["ESC", "BACKSPACE", "ENTER"].forEach((key) =>
      keyboard.on(`keydown-${key}`, () => this.goBack()),
    );
  }

  // -------------------------------------------------------------------------
  // Botão voltar
  // -------------------------------------------------------------------------

  private createBackButton() {
    const { width, height } = this.scale;

    const w = 220;
    const h = this.compact ? 36 : 46;
    const y = height - (this.compact ? 27 : 42);

    const bg = this.add
      .rectangle(width / 2, y, w, h, BUTTON_FILL)
      .setStrokeStyle(2, BUTTON_STROKE)
      .setDepth(20)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(width / 2, y, "[ VOLTAR ]", {
        fontFamily: MONO,
        fontSize: this.compact ? "15px" : "18px",
        color: "#ffffff",
      })
      .setOrigin(0.5)
      .setDepth(21);

    bg.on("pointerover", () => bg.setFillStyle(BUTTON_FILL_ACTIVE));
    bg.on("pointerout", () => bg.setFillStyle(BUTTON_FILL));
    bg.on("pointerdown", () => this.goBack());
  }

  private goBack() {
    if (this.leaving) return;

    this.leaving = true;

    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => {
      this.scene.start("MenuScene");
    });
  }
}
import type GameState from "../GameState";
import type MiniGame from "./MiniGame";
import type p5 from "p5";
import { playSound } from "../AudioFeedback";
import { t } from "../i18n";
const SLOT_SYMBOLS = ["X", "Y", "Z"] as const;
type SlotSymbol = (typeof SLOT_SYMBOLS)[number];

export default class Slots implements MiniGame {
  gameState: GameState;
  canvas: p5;
  sidebarView: HTMLElement;
  sidebarButton: HTMLElement;

  private slots: [SlotSymbol, SlotSymbol, SlotSymbol];
  private finalSlots: [SlotSymbol, SlotSymbol, SlotSymbol];
  private bet: number;
  private spinBet: number;
  private spinning: boolean;
  private reelStopTimes: [number, number, number];
  private lastSymbolChangeTimes: [number, number, number];
  message: string;
  private sidebarReady: boolean;
  private readonly minBet = 10;
  private readonly betStep = 10;
  private readonly jackpotMultiplier = 10;
  private readonly pairMultiplier = 1.25;

  constructor(
    gameState: GameState,
    canvas: p5,
    relatedView: HTMLElement,
    relatedButton: HTMLElement,
  ) {
    this.gameState = gameState;
    this.canvas = canvas;
    this.sidebarView = relatedView;
    this.sidebarButton = relatedButton;

    this.slots = ["X", "Y", "Z"];
    this.finalSlots = ["X", "Y", "Z"];
    this.bet = this.minBet;
    this.spinBet = 0;
    this.spinning = false;
    this.reelStopTimes = [0, 0, 0];
    this.lastSymbolChangeTimes = [0, 0, 0];
    this.message = t("slotsIntro");
    this.sidebarReady = false;
  }

  displayCanvas = (): void => {
    const result = this.update(this.canvas.millis());
    if (result) {
      this.message = result;
    }
    this.drawSlotsFrame();
  };

  drawSlotsFrame = () => {
    const slots = this.getSlots();
    const cellWidth = 150;
    const cellHeight = 170;
    const gap = 22;
    const totalWidth = cellWidth * 3 + gap * 2;
    const startX = (this.canvas.width - totalWidth) / 2;
    const y = 170;

    this.canvas.noStroke();
    this.canvas.fill(244, 240, 232);
    this.canvas.textAlign(this.canvas.CENTER, this.canvas.CENTER);
    this.canvas.textSize(26);
    this.canvas.text(t("slotsTitle"), this.canvas.width / 2, 82);

    this.canvas.textSize(16);
    this.canvas.fill(245, 196, 81);
    this.canvas.text(
      t("slotsWinHint"),
      this.canvas.width / 2,
      118,
    );

    for (let index = 0; index < slots.length; index += 1) {
      const x = startX + index * (cellWidth + gap);
      this.drawSlotCell(x, y, cellWidth, cellHeight, slots[index]);
    }

    this.canvas.noStroke();
    this.canvas.fill(244, 240, 232);
    this.canvas.textSize(18);
    this.canvas.text(
      this.spinning ? t("slotsSpinning") : t("slotsReady"),
      this.canvas.width / 2,
      405,
    );
  };

  drawSlotCell = (
    x: number,
    y: number,
    width: number,
    height: number,
    symbol: string,
  ): void => {
    this.canvas.stroke(245, 196, 81);
    this.canvas.strokeWeight(4);
    this.canvas.fill(18, 18, 18);
    this.canvas.rect(x, y, width, height, 8);
    this.canvas.noStroke();
    this.canvas.fill(245, 196, 81);
    this.canvas.textAlign(this.canvas.CENTER, this.canvas.CENTER);
    this.canvas.textSize(78);
    this.canvas.text(symbol, x + width / 2, y + height / 2);
  };

  displaySidebar = () => {
    this.setupSidebar();
    this.updateSidebar();
  };

  private setupSidebar = (): void => {
    if (this.sidebarReady) {
      return;
    }

    document.getElementById("slot-bet-down")?.addEventListener("click", () => {
      this.decreaseBet();
      this.updateSidebar();
    });

    document.getElementById("slot-bet-up")?.addEventListener("click", () => {
      this.increaseBet();
      this.updateSidebar();
    });

    document.getElementById("slot-bet")?.addEventListener("input", (event) => {
      const input = event.currentTarget as HTMLInputElement;
      this.setBet(input.valueAsNumber);
      this.updateSidebar();
    });

    document.getElementById("slot-spin")?.addEventListener("click", () => {
      this.message = this.startSpin(this.canvas.millis());
      this.updateSidebar();
    });

    this.sidebarReady = true;
  };

  private updateSidebar = (): void => {
    const stats = document.getElementById("stats");
    if (stats) {
      stats.textContent = `Coins: ${Math.floor(this.gameState.chips)}`;
    }

    const betInput = document.getElementById(
      "slot-bet",
    ) as HTMLInputElement | null;
    if (betInput) {
      betInput.max = String(Math.max(0, Math.floor(this.gameState.chips)));
      betInput.value = String(this.bet);
      betInput.disabled = this.spinning;
    }

    const betDown = document.getElementById(
      "slot-bet-down",
    ) as HTMLButtonElement | null;
    if (betDown) {
      betDown.disabled = this.spinning || this.bet <= this.minBet;
    }

    const betUp = document.getElementById(
      "slot-bet-up",
    ) as HTMLButtonElement | null;
    if (betUp) {
      betUp.disabled =
        this.spinning || this.bet >= Math.floor(this.gameState.chips);
    }

    const spinButton = document.getElementById(
      "slot-spin",
    ) as HTMLButtonElement | null;
    if (spinButton) {
      spinButton.disabled =
        this.spinning ||
        this.gameState.chips < this.minBet ||
        this.bet < this.minBet;
    }

    const slotInfo = document.getElementById("slot-info");
    if (slotInfo) {
      slotInfo.textContent = t("slotsInfo", {
        message: this.message,
        bet: this.bet,
        pair: this.pairMultiplier,
        jackpot: this.jackpotMultiplier,
      });
    }

    const message = document.getElementById("message");
    if (message) {
      message.textContent = this.message;
    }
  };

  getCurrentBet = (): number => {
    return this.bet;
  };

  getSlots = (): [SlotSymbol, SlotSymbol, SlotSymbol] => {
    return this.slots;
  };

  getJackpotMultiplier = (): number => {
    return this.jackpotMultiplier;
  };

  getPairMultiplier = (): number => {
    return this.pairMultiplier;
  };

  getResultMessage = (): string => {
    return this.message;
  };

  isSpinning = (): boolean => {
    return this.spinning;
  };

  setBet = (value: number): void => {
    if (this.spinning) {
      return;
    }

    const safeValue = Number.isFinite(value) ? Math.floor(value) : this.minBet;
    const maxBet = Math.floor(this.gameState.chips);

    if (maxBet < this.minBet) {
      this.bet = 0;
      return;
    }

    this.bet = Math.min(Math.max(this.minBet, safeValue), maxBet);
  };

  increaseBet = (): void => {
    this.setBet(this.bet + this.betStep);
  };

  decreaseBet = (): void => {
    this.setBet(this.bet - this.betStep);
  };

  startSpin = (now: number): string => {
    if (this.spinning) {
      return t("slotsAlreadySpinning");
    }

    if (this.gameState.chips < this.minBet) {
      return t("slotsMinCoins", { amount: this.minBet });
    }

    this.setBet(this.bet);

    if (this.bet > this.gameState.chips) {
      return t("slotsBetTooHigh");
    }

    this.gameState.addCoins(-this.bet);
    this.spinBet = this.bet;
    this.finalSlots = [
      this.randomSymbol(),
      this.randomSymbol(),
      this.randomSymbol(),
    ];
    this.reelStopTimes = [now + 900, now + 1500, now + 2200];
    this.lastSymbolChangeTimes = [now, now, now];
    this.spinning = true;
    this.message = t("slotsSpinning");
    playSound("spin");

    return t("slotsSpinning");
  };

  update = (now: number): string | null => {
    if (!this.spinning) {
      return null;
    }

    let allStopped = true;

    this.slots = this.slots.map((symbol, index) => {
      if (now >= this.reelStopTimes[index]) {
        return this.finalSlots[index];
      }

      allStopped = false;
      const timeLeft = this.reelStopTimes[index] - now;
      const interval = timeLeft < 450 ? 180 : 70;

      if (now - this.lastSymbolChangeTimes[index] >= interval) {
        this.lastSymbolChangeTimes[index] = now;
        return this.randomSymbol();
      }

      return symbol;
    }) as [SlotSymbol, SlotSymbol, SlotSymbol];

    if (!allStopped) {
      return null;
    }

    this.spinning = false;

    if (this.hasJackpot()) {
      const win = this.spinBet * this.jackpotMultiplier;
      this.gameState.addCoins(win);
      this.message = t("slotsJackpot", { amount: win });
      playSound("win");
      return this.message;
    }

    if (this.hasPair()) {
      const win = Math.ceil(this.spinBet * this.pairMultiplier);
      this.gameState.addCoins(win);
      this.message = t("slotsPair", { amount: win });
      playSound("win");
      return this.message;
    }

    this.message = t("slotsLose", { amount: this.spinBet });
    playSound("lose");
    return this.message;
  };

  private randomSymbol(): SlotSymbol {
    return SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
  }

  private hasJackpot(): boolean {
    return this.slots[0] === this.slots[1] && this.slots[1] === this.slots[2];
  }

  private hasPair(): boolean {
    return (
      this.slots[0] === this.slots[1] ||
      this.slots[0] === this.slots[2] ||
      this.slots[1] === this.slots[2]
    );
  }
}

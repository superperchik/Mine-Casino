import type p5 from "p5";
import type GameState from "../GameState";
import type MiniGame from "./MiniGame";
import { playSound } from "../AudioFeedback";
import { t } from "../i18n";

type Color = "red" | "black" | "green";

type Phase = "betting" | "spinning" | "done";

const WHEEL: Color[] = [
  "green",
  "red",
  "black",
  "red",
  "black",
  "red",
  "black",
  "red",
  "black",
  "red",
  "black",
  "red",
  "black",
  "red",
  "black",
];

const PAYOUT: Record<Color, number> = {
  red: 2,
  black: 2,
  green: 14,
};

export default class Roulette implements MiniGame {
  gameState: GameState;
  canvas: p5;
  message: string;
  sidebarView: HTMLElement;
  sidebarButton: HTMLElement;

  phase: Phase;
  bet: number;
  choice: Color;

  angle: number;
  startAngle: number;
  totalRotation: number;
  spinStart: number;
  spinDuration: number;
  resultColor: Color | null;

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

    this.message = t("rouletteStart");
    this.phase = "betting";
    this.bet = 10;
    this.choice = "red";

    this.angle = 0;
    this.startAngle = 0;
    this.totalRotation = 0;
    this.spinStart = 0;
    this.spinDuration = 3500;
    this.resultColor = null;

    this.initSidebar();
  }

  displayCanvas = (): void => {
    this.update(this.canvas.millis());
    this.drawTable();
    this.updateUi();
  };

  update = (now: number): void => {
    if (this.phase !== "spinning") return;

    const t = Math.min((now - this.spinStart) / this.spinDuration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    this.angle = this.startAngle + this.totalRotation * eased;

    if (t >= 1) {
      this.angle = this.startAngle + this.totalRotation;
      this.phase = "done";
      this.settle();
    }
  };

  changeBet = (delta: number): void => {
    if (this.phase === "spinning") return;

    const next = this.bet + delta;
    if (next < 10) return;
    if (next > this.gameState.chips) return;
    this.bet = next;
  };

  chooseAndSpin = (color: Color): void => {
    if (this.phase === "spinning") return;
    if (this.phase === "done") this.newRound();
    this.choice = color;
    this.spin();
  };

  spin = (): void => {
    if (this.phase === "spinning") return;
    if (this.gameState.chips < this.bet) {
      this.message = t("rouletteNoCoins");
      return;
    }

    this.gameState.addCoins(-this.bet);

    const winIndex = Math.floor(Math.random() * WHEEL.length);
    this.resultColor = WHEEL[winIndex];

    const segAngle = this.canvas.TWO_PI / WHEEL.length;
    const topAngle = -this.canvas.HALF_PI; // Zeiger sitzt oben
    const centerOfSegment = winIndex * segAngle + segAngle / 2;
    const finalBase = topAngle - centerOfSegment;

    const twoPi = this.canvas.TWO_PI;
    let delta = (finalBase - this.angle) % twoPi;
    if (delta < 0) delta += twoPi;
    const extraTurns = 5;

    this.startAngle = this.angle;
    this.totalRotation = delta + extraTurns * twoPi;
    this.spinStart = this.canvas.millis();
    this.phase = "spinning";
    this.message = t("rouletteSpinning");
    playSound("spin");
  };

  newRound = (): void => {
    if (this.phase !== "done") return;
    this.phase = "betting";
    if (this.bet > this.gameState.chips) {
      this.bet = Math.max(10, Math.floor(this.gameState.chips));
    }
    this.message = t("rouletteNewRound");
  };

  settle = (): void => {
    if (this.resultColor === null) return;
    const colorName = this.colorLabel(this.resultColor);

    if (this.resultColor === this.choice) {
      const win = this.bet * PAYOUT[this.choice];
      this.gameState.addCoins(win);
      this.message = t("rouletteWin", {
        color: colorName,
        amount: win - this.bet,
      });
      playSound("win");
    } else {
      this.message = t("rouletteLose", { color: colorName });
      playSound("lose");
    }
  };

  drawTable = (): void => {
    const cx = this.canvas.width / 2;
    const cy = 250;
    const radius = 140;

    this.drawWheel(cx, cy, radius);
    this.drawPointer(cx, cy, radius);

    this.canvas.noStroke();
    this.canvas.fill(244, 240, 232);
    this.canvas.textAlign(this.canvas.CENTER, this.canvas.CENTER);
    this.canvas.textSize(18);
    this.canvas.text(
      `${t("rouletteChoice")}: ${this.colorLabel(this.choice)}   |   ${t("bet")}: ${this.bet}`,
      cx,
      cy + radius + 35,
    );

    if (this.phase === "done" && this.resultColor !== null) {
      const won = this.resultColor === this.choice;
      const y = cy + radius + 70;

      this.canvas.noStroke();
      this.canvas.fill(this.fillFor(this.resultColor));
      this.canvas.circle(cx - 95, y, 26);

      this.canvas.fill(
        won ? this.canvas.color(80, 220, 120) : this.canvas.color(230, 90, 90),
      );
      this.canvas.textSize(22);
      this.canvas.text(
        `${t("rouletteResult")}: ${this.colorLabel(this.resultColor)} - ${won ? t("rouletteWon") : t("rouletteLost")}`,
        cx + 15,
        y,
      );
    }
  };

  drawWheel = (cx: number, cy: number, radius: number): void => {
    const segAngle = this.canvas.TWO_PI / WHEEL.length;

    this.canvas.push();
    this.canvas.translate(cx, cy);
    this.canvas.rotate(this.angle);

    for (let i = 0; i < WHEEL.length; i++) {
      this.canvas.stroke(20);
      this.canvas.strokeWeight(2);
      this.canvas.fill(this.fillFor(WHEEL[i]));
      this.canvas.arc(
        0,
        0,
        radius * 2,
        radius * 2,
        i * segAngle,
        (i + 1) * segAngle,
        this.canvas.PIE,
      );
    }

    this.canvas.noStroke();
    this.canvas.fill(245, 196, 81);
    this.canvas.circle(0, 0, 36);

    this.canvas.pop(); // Zeichen-Zustand zuruecksetzen (Drehung weg)
  };

  drawPointer = (cx: number, cy: number, radius: number): void => {
    const tipY = cy - radius - 4;
    this.canvas.noStroke();
    this.canvas.fill(245, 196, 81);
    this.canvas.triangle(cx - 14, tipY - 22, cx + 14, tipY - 22, cx, tipY + 6);
  };

  fillFor = (color: Color): p5.Color => {
    if (color === "red") return this.canvas.color(200, 40, 40);
    if (color === "black") return this.canvas.color(30, 30, 30);
    return this.canvas.color(30, 160, 70); // green
  };

  colorLabel = (color: Color): string => {
    if (color === "red") return t("rouletteRed");
    if (color === "black") return t("rouletteBlack");
    return t("rouletteGreen");
  };

  setBet = (value: number): void => {
    const safeValue = Number.isFinite(value) ? Math.floor(value) : 10;
    const maxBet = Math.floor(this.gameState.chips);

    if (maxBet < 10) {
      this.bet = 0;
      return;
    }

    this.bet = Math.min(Math.max(10, safeValue), maxBet);
  };

  initSidebar = (): void => {
    document.getElementById("roul-bet")?.addEventListener("input", (event) => {
      const input = event.currentTarget as HTMLInputElement;
      this.setBet(input.valueAsNumber);
    });

    document
      .getElementById("roul-bet-down")!
      .addEventListener("click", () => this.changeBet(-10));
    document
      .getElementById("roul-bet-up")!
      .addEventListener("click", () => this.changeBet(10));
    document
      .getElementById("roul-red")!
      .addEventListener("click", () => this.chooseAndSpin("red"));
    document
      .getElementById("roul-black")!
      .addEventListener("click", () => this.chooseAndSpin("black"));
    document
      .getElementById("roul-green")!
      .addEventListener("click", () => this.chooseAndSpin("green"));
  };

  updateUi = (): void => {
    document.getElementById("stats")!.textContent = t("statsCoins", {
      coins: Math.floor(this.gameState.chips),
    });
    const betInput = document.getElementById(
      "roul-bet",
    ) as HTMLInputElement | null;
    if (betInput) {
      betInput.max = String(Math.max(0, Math.floor(this.gameState.chips)));
      betInput.value = String(this.bet);
    }
    document.getElementById("message")!.textContent = this.message;

    const betDown = document.getElementById(
      "roul-bet-down",
    ) as HTMLButtonElement;
    const betUp = document.getElementById("roul-bet-up") as HTMLButtonElement;
    const red = document.getElementById("roul-red") as HTMLButtonElement;
    const black = document.getElementById("roul-black") as HTMLButtonElement;
    const green = document.getElementById("roul-green") as HTMLButtonElement;

    const busy = this.phase === "spinning";

    betDown.disabled = busy;
    betUp.disabled = busy;
    red.disabled = busy;
    black.disabled = busy;
    green.disabled = busy;

    red.classList.toggle("active", this.choice === "red");
    black.classList.toggle("active", this.choice === "black");
    green.classList.toggle("active", this.choice === "green");
  };
}

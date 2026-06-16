import type p5 from "p5";
import type GameState from "../GameState";
import type MiniGame from "./MiniGame";
import { playSound } from "../AudioFeedback";
import { t } from "../i18n";

const REWARDS = [10000, 25000, 50000, 100000, 250000, 500000, 1000000] as const;

type Phase = "ready" | "spinning" | "done";

export default class FortuneWheel implements MiniGame {
  gameState: GameState;
  canvas: p5;
  sidebarView: HTMLElement;
  sidebarButton: HTMLElement;
  message: string;

  private phase: Phase;
  private angle: number;
  private startAngle: number;
  private totalRotation: number;
  private spinStart: number;
  private spinDuration: number;
  private resultReward: number;
  private uiReady: boolean;
  private readonly spinCost = 100000;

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
    this.message = t("fortuneReady");
    this.phase = "ready";
    this.angle = 0;
    this.startAngle = 0;
    this.totalRotation = 0;
    this.spinStart = 0;
    this.spinDuration = 3600;
    this.resultReward = 0;
    this.uiReady = false;
  }

  displayCanvas = (): void => {
    this.update(this.canvas.millis());
    this.drawWheel();
  };

  displaySidebar = (): void => {
    this.setupUi();
    this.updateUi();
  };

  private setupUi = (): void => {
    if (this.uiReady) return;
    this.uiReady = true;

    document.getElementById("fortune-spin")?.addEventListener("click", () => {
      if (this.phase === "done") this.newRound();
      else this.spin();
      this.updateUi();
    });
  };

  private updateUi = (): void => {
    document.getElementById("stats")!.textContent =
      t("statsCoins", { coins: Math.floor(this.gameState.chips) });
    document.getElementById("message")!.textContent = this.message;

    const info = document.getElementById("fortune-info");
    if (info) {
      info.textContent = this.message;
    }

    const spinButton = document.getElementById("fortune-spin") as HTMLButtonElement | null;
    if (spinButton) {
      spinButton.disabled =
        this.phase === "spinning" || this.gameState.chips < this.spinCost;
      spinButton.textContent =
        this.phase === "done" ? t("fortuneNewRound") : t("fortuneSpin");
    }
  };

  private spin = (): void => {
    if (this.phase === "spinning") return;

    if (this.gameState.chips < this.spinCost) {
      this.message = t("fortuneNeedCoins");
      return;
    }

    this.gameState.addCoins(-this.spinCost);

    const rewardIndex = Math.floor(Math.random() * REWARDS.length);
    this.resultReward = REWARDS[rewardIndex];

    const segmentAngle = this.canvas.TWO_PI / REWARDS.length;
    const pointerAngle = -this.canvas.HALF_PI;
    const targetCenter = rewardIndex * segmentAngle + segmentAngle / 2;
    let delta = (pointerAngle - targetCenter - this.angle) % this.canvas.TWO_PI;
    if (delta < 0) delta += this.canvas.TWO_PI;

    this.startAngle = this.angle;
    this.totalRotation = delta + 6 * this.canvas.TWO_PI;
    this.spinStart = this.canvas.millis();
    this.phase = "spinning";
    this.message = t("fortuneSpinning");
    playSound("spin");
  };

  private newRound = (): void => {
    this.phase = "ready";
    this.message = t("fortuneReady");
  };

  private update = (now: number): void => {
    if (this.phase !== "spinning") return;

    const progress = Math.min((now - this.spinStart) / this.spinDuration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    this.angle = this.startAngle + this.totalRotation * eased;

    if (progress >= 1) {
      this.phase = "done";
      this.gameState.addCoins(this.resultReward);
      this.message = t("fortuneReward", { amount: this.resultReward });
      playSound("win");
    }
  };

  private drawWheel = (): void => {
    const centerX = this.canvas.width / 2;
    const centerY = 255;
    const radius = 145;
    const segmentAngle = this.canvas.TWO_PI / REWARDS.length;

    this.canvas.push();
    this.canvas.translate(centerX, centerY);
    this.canvas.rotate(this.angle);

    for (let index = 0; index < REWARDS.length; index += 1) {
      this.canvas.fill(index % 2 === 0 ? "#d6a83f" : "#5b4bc4");
      this.canvas.stroke(20);
      this.canvas.strokeWeight(2);
      this.canvas.arc(
        0,
        0,
        radius * 2,
        radius * 2,
        index * segmentAngle,
        (index + 1) * segmentAngle,
        this.canvas.PIE,
      );
    }

    this.canvas.fill(244, 240, 232);
    this.canvas.circle(0, 0, 42);
    this.canvas.pop();

    this.canvas.noStroke();
    this.canvas.fill(245, 196, 81);
    this.canvas.triangle(centerX - 14, centerY - radius - 26, centerX + 14, centerY - radius - 26, centerX, centerY - radius + 6);

    this.canvas.fill(244, 240, 232);
    this.canvas.textAlign(this.canvas.CENTER, this.canvas.CENTER);
    this.canvas.textSize(22);
    this.canvas.text(t("fortuneTitle"), centerX, 75);
    this.canvas.textSize(16);
    this.canvas.text(this.message, centerX, 435);
  };
}

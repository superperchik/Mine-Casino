import type p5 from "p5";
import type GameState from "../GameState";
import type MiniGame from "./MiniGame";

export class Miner implements MiniGame {
  gameState: GameState;
  canvas: p5;
  name: string;

  message: string;
  clickUpgradeCost: number;
  coinsPerClick: number;
  autoUpgradeCost: number;
  cookieX: number;
  cookieY: number;
  cookieRadius: number;
  lastAutoTick: number;
  autoCoinsPerSecond: number;

  constructor(gameState: GameState, canvas: p5) {
    this.gameState = gameState;
    this.canvas = canvas;
    this.name = "Miner";

    this.message = "Miner";
    this.clickUpgradeCost = 10;
    this.coinsPerClick = 1;
    this.autoUpgradeCost = 5;

    this.cookieX = gameState.canvasWidth / 2;
    this.cookieY = gameState.canvasHeight / 2 + 20;

    this.cookieRadius = 110;
    this.lastAutoTick = 0;
    this.autoCoinsPerSecond = 0;
  }

  displayCanvas = (): any => {
    this.drawCookie();
    this.drawHud();

    if (this.canvas.millis() - this.lastAutoTick >= 1000) {
      this.addCoins(this.autoCoinsPerSecond);
      this.lastAutoTick = this.canvas.millis();
    }

    this.mousePressed();

    this.updateUi();
  };

  displaySidebar = (): any => {
    this.setupUi();
    this.updateUi();
  };

  addCoins = (amount: number) => {
    this.gameState.coins += amount;
  };

  buyClickUpgrade = () => {
    if (this.gameState.coins < this.clickUpgradeCost) {
      this.message = "Nicht genug Coins fuer das Klick-Upgrade.";
      return;
    }

    this.addCoins(-this.clickUpgradeCost);
    this.coinsPerClick += 1;
    this.clickUpgradeCost = Math.ceil(this.clickUpgradeCost * 1.6);
    this.message = "Klick-Upgrade gekauft.";
  };

  buyAutoUpgrade = () => {
    if (this.gameState.coins < this.autoUpgradeCost) {
      this.message = "Nicht genug Coins fuer den Auto-Baecker.";
      return;
    }

    this.addCoins(-this.autoUpgradeCost);
    this.autoUpgradeCost = Math.ceil(this.autoUpgradeCost * 1.8);
    this.message = "Auto-Baecker aktiviert.";
  };

  casinoSpin = () => {
    const price = 20;

    if (this.gameState.coins < price) {
      this.message = "Casino Spin kostet 20 Coins.";
      return;
    }

    this.addCoins(-price);
    const roll = Math.random();

    if (roll < 0.12) {
      this.addCoins(150);
      this.message = "Jackpot! +150 Coins";
    } else if (roll < 0.45) {
      this.addCoins(40);
      this.message = "Gewonnen! +40 Coins";
    } else {
      this.message = "Leider verloren. Noch eine Runde?";
    }
  };

  drawCookie = () => {
    this.canvas.stroke(95, 55, 26);
    this.canvas.strokeWeight(5);
    this.canvas.fill(179, 112, 48);
    this.canvas.circle(this.cookieX, this.cookieY, this.cookieRadius * 2);

    this.canvas.noStroke();
    this.canvas.fill(90, 52, 32);
    this.canvas.circle(this.cookieX - 42, this.cookieY - 34, 18);
    this.canvas.circle(this.cookieX + 26, this.cookieY - 44, 24);
    this.canvas.circle(this.cookieX - 18, this.cookieY + 32, 22);
    this.canvas.circle(this.cookieX + 52, this.cookieY + 28, 16);
    this.canvas.circle(this.cookieX + 4, this.cookieY - 6, 14);
  };

  drawHud = () => {
    this.canvas.noStroke();
    this.canvas.fill(244, 240, 232);
    this.canvas.textAlign(this.canvas.CENTER, this.canvas.CENTER);
    this.canvas.textSize(22);
    this.canvas.text(
      `Coins: ${Math.floor(this.gameState.coins)}`,
      this.canvas.width / 2,
      112,
    );
  };

  mousePressed = () => {
    let distanceToCookie = this.canvas.dist(
      this.canvas.mouseX,
      this.canvas.mouseY,
      this.cookieX,
      this.cookieY,
    );

    if (distanceToCookie <= this.cookieRadius) {
      this.addCoins(this.coinsPerClick);
      this.message = `+${this.coinsPerClick} Coins`;
    }
  };

  setupUi = () => {
    document
      .getElementById("upgrade-click")!
      .addEventListener("click", this.buyClickUpgrade);
    document
      .getElementById("upgrade-auto")!
      .addEventListener("click", this.buyAutoUpgrade);
    document
      .getElementById("casino-spin")!
      .addEventListener("click", this.casinoSpin);
  };

  updateUi = () => {
    document.getElementById("stats")!.textContent =
      `Coins: ${Math.floor(this.gameState.coins)} | Klick: ${this.coinsPerClick}`;

    document.getElementById("upgrade-click")!.textContent =
      `Upgrade Klick (${this.clickUpgradeCost})`;

    document.getElementById("upgrade-auto")!.textContent =
      `Auto-Baecker (${this.autoUpgradeCost})`;

    document.getElementById("casino-spin")!.textContent = "Casino Spin (20)";
    document.getElementById("message")!.textContent = this.message;
  };
}

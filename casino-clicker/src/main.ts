import GameState from "./GameState";
import { Miner } from "./MiniGames/Miner";
import "./styles.css";
import p5 from "p5";

let cookieX: number;
let cookieY: number;
let cookieRadius: number;
let lastAutoTick = 0;

const runGame = (p: p5): void => {
  p.setup = () => {
    const drawCanvas = p.createCanvas(720, 520);
    drawCanvas.parent("canvas-holder");

    cookieX = p.width / 2;
    cookieY = p.height / 2 + 20;
    cookieRadius = 110;

    setupUi();
    updateUi();
  };

  p.draw = () => {
    p.background(23);
    drawCasinoBackground();


    // gameState.currentGame.displayCanvas();

    drawCookie();
    drawHud();

    if (p.millis() - lastAutoTick >= 1000) {
      gameState.addCoins(gameState.coinsPerSecond);
      lastAutoTick = p.millis();
    }

    updateUi();
  };
};

function setupUi() {
  document
    .getElementById("upgrade-click")
    .addEventListener("click", gameState.buyClickUpgrade);
  document
    .getElementById("upgrade-auto")
    .addEventListener("click", gameState.buyAutoUpgrade);
  document
    .getElementById("casino-spin")
    .addEventListener("click", gameState.casinoSpin);
}

function updateUi() {
  document.getElementById("stats").textContent =
    `Coins: ${Math.floor(gameState.coins)} | Klick: ${gameState.coinsPerClick} | Sek.: ${gameState.coinsPerSecond}`;

  document.getElementById("upgrade-click").textContent =
    `Upgrade Klick (${gameState.clickUpgradeCost})`;

  document.getElementById("upgrade-auto").textContent =
    `Auto-Baecker (${gameState.autoUpgradeCost})`;

  document.getElementById("casino-spin").textContent = "Casino Spin (20)";
  document.getElementById("message").textContent = gameState.message;
}

function mousePressed() {
  const distanceToCookie = canvas.dist(
    canvas.mouseX,
    canvas.mouseY,
    cookieX,
    cookieY,
  );

  if (distanceToCookie <= cookieRadius) {
    gameState.addCoins(gameState.coinsPerClick);
    gameState.message = `+${gameState.coinsPerClick} Coins`;
  }
}

function drawCasinoBackground() {
  canvas.noStroke();
  canvas.fill(245, 196, 81);
  canvas.textAlign(canvas.CENTER, canvas.CENTER);
  canvas.textSize(30);
  canvas.text("777", canvas.width / 2, 58);

  canvas.fill(70, 28, 35);
  canvas.rect(0, canvas.height - 80, canvas.width, 80);
}

function drawCookie() {
  canvas.stroke(95, 55, 26);
  canvas.strokeWeight(5);
  canvas.fill(179, 112, 48);
  canvas.circle(cookieX, cookieY, cookieRadius * 2);

  canvas.noStroke();
  canvas.fill(90, 52, 32);
  canvas.circle(cookieX - 42, cookieY - 34, 18);
  canvas.circle(cookieX + 26, cookieY - 44, 24);
  canvas.circle(cookieX - 18, cookieY + 32, 22);
  canvas.circle(cookieX + 52, cookieY + 28, 16);
  canvas.circle(cookieX + 4, cookieY - 6, 14);
}

function drawHud() {
  canvas.noStroke();
  canvas.fill(244, 240, 232);
  canvas.textAlign(canvas.CENTER, canvas.CENTER);
  canvas.textSize(22);
  canvas.text(`Coins: ${Math.floor(gameState.coins)}`, canvas.width / 2, 112);
}

const gameState = new GameState();
gameState.currentGame = new Miner(gameState);
const canvas = new p5(runGame);

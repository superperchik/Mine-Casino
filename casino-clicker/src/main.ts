import GameState from "./GameState";
import { Blackjack } from "./MiniGames/Blackjack";
import { Miner } from "./MiniGames/Miner";
import Slots from "./MiniGames/Slots";
import Roulette from "./MiniGames/Roulette";
import "./styles.css";
import p5 from "p5";
import type MiniGame from "./MiniGames/MiniGame";

const setGame = (game: MiniGame) => {
  gameState.currentGame!.sidebarView.classList.remove("active");
  gameState.currentGame!.sidebarButton.classList.remove("active");
  game.sidebarView.classList.add("active");
  game.sidebarButton.classList.add("active");
  gameState.currentGame = game;
};

const runGame = (p: p5): void => {
  p.setup = () => {
    const drawCanvas = p.createCanvas(
      gameState.canvasWidth,
      gameState.canvasHeight,
    );
    drawCanvas.parent("canvas-holder");
  };

  p.draw = () => {
    p.background(23);
    drawCasinoBackground();

    if (gameState.currentGame) {
      minerGame.runUpdate();
      gameState.currentGame.displayCanvas();
      gameState.currentGame.displaySidebar();
    }
  };
};

const drawCasinoBackground = () => {
  canvas.noStroke();
  canvas.fill(245, 196, 81);
  canvas.textAlign(canvas.CENTER, canvas.CENTER);
  canvas.textSize(30);

  canvas.fill(70, 28, 35);
  canvas.rect(0, canvas.height - 80, canvas.width, 80);
};

const gameState = new GameState();
const canvas = new p5(runGame);

const minerGame = new Miner(
  gameState,
  canvas,
  document.getElementById("clicker-view")!,
  document.getElementById("tab-clicker")!,
);
document
  .getElementById("tab-clicker")
  ?.addEventListener("click", () => setGame(minerGame));

const slotGame = new Slots(
  gameState,
  canvas,
  document.getElementById("slots-view")!,
  document.getElementById("tab-slots")!,
);
document
  .getElementById("tab-slots")
  ?.addEventListener("click", () => setGame(slotGame));

const bjGame = new Blackjack(
  gameState,
  canvas,
  document.getElementById("bj-view")!,
  document.getElementById("tab-bj")!,
);
document
  .getElementById("tab-bj")
  ?.addEventListener("click", () => setGame(bjGame));

const rouletteGame = new Roulette(
  gameState,
  canvas,
  document.getElementById("roulette-view")!,
  document.getElementById("tab-roulette")!,
);
document
  .getElementById("tab-roulette")
  ?.addEventListener("click", () => setGame(rouletteGame));

gameState.currentGame = minerGame;
gameState.currentGame.displaySidebar();

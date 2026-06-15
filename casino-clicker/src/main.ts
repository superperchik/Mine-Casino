import GameState from "./GameState";
import { Blackjack } from "./MiniGames/Blackjack";
import { Miner } from "./MiniGames/Miner";
import Slots from "./MiniGames/Slots";
import Roulette from "./MiniGames/Roulette";
import "./styles.css";
import p5 from "p5";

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
  canvas.text("777", canvas.width / 2, 58);

  canvas.fill(70, 28, 35);
  canvas.rect(0, canvas.height - 80, canvas.width, 80);
};

const gameState = new GameState();
const canvas = new p5(runGame);

const minerGame = new Miner(gameState, canvas);
const slotGame = new Slots(gameState, canvas);
const bjGame = new Blackjack(gameState, canvas);
const rouletteGame = new Roulette(gameState, canvas);

gameState.currentGame = minerGame;
gameState.currentGame.displaySidebar();

const clickerButton = document.getElementById("tab-clicker");
clickerButton!.addEventListener("click", () => {
  slotsButton!.classList.remove("active");
  bjButton!.classList.remove("active");
  rouletteButton!.classList.remove("active");
  clickerButton!.classList.add("active");
  gameState.currentGame = minerGame;
  document.getElementById("slots-view")!.classList.remove("active");
  document.getElementById("bj-view")!.classList.remove("active");
  document.getElementById("roulette-view")!.classList.remove("active");
  document.getElementById("clicker-view")!.classList.add("active");
});

const slotsButton = document.getElementById("tab-slots");
slotsButton!.addEventListener("click", () => {
  clickerButton!.classList.remove("active");
  bjButton!.classList.remove("active");
  rouletteButton!.classList.remove("active");
  slotsButton!.classList.add("active");
  gameState.currentGame = slotGame;
  document.getElementById("clicker-view")!.classList.remove("active");
  document.getElementById("bj-view")!.classList.remove("active");
  document.getElementById("roulette-view")!.classList.remove("active");
  document.getElementById("slots-view")!.classList.add("active");
});

const bjButton = document.getElementById("tab-bj");
bjButton!.addEventListener("click", () => {
  clickerButton!.classList.remove("active");
  slotsButton!.classList.remove("active");
  rouletteButton!.classList.remove("active");
  bjButton!.classList.add("active");
  gameState.currentGame = bjGame;
  document.getElementById("clicker-view")!.classList.remove("active");
  document.getElementById("slots-view")!.classList.remove("active");
  document.getElementById("roulette-view")!.classList.remove("active");
  document.getElementById("bj-view")!.classList.add("active");
});

const rouletteButton = document.getElementById("tab-roulette");
rouletteButton!.addEventListener("click", () => {
  clickerButton!.classList.remove("active");
  slotsButton!.classList.remove("active");
  bjButton!.classList.remove("active");
  rouletteButton!.classList.add("active");
  gameState.currentGame = rouletteGame;
  document.getElementById("clicker-view")!.classList.remove("active");
  document.getElementById("slots-view")!.classList.remove("active");
  document.getElementById("bj-view")!.classList.remove("active");
  document.getElementById("roulette-view")!.classList.add("active");
});

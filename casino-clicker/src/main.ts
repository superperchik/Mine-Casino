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
);
const slotGame = new Slots(
  gameState,
  canvas,
  document.getElementById("slots-view")!,
);
const bjGame = new Blackjack(
  gameState,
  canvas,
  document.getElementById("bj-view")!,
);
const rouletteGame = new Roulette(
  gameState,
  canvas,
  document.getElementById("roulette-view")!,
);

gameState.currentGame = minerGame;
gameState.currentGame.displaySidebar();

document.getElementById("tab-clicker")?.addEventListener("click", () => {
  gameState.currentGame!.relatedView.classList.remove("active");
  gameState.currentGame = minerGame;
});

document.getElementById("tab-slots")?.addEventListener("click", () => {
  gameState.currentGame!.relatedView.classList.remove("active");
  gameState.currentGame = slotGame;
});

document.getElementById("tab-bj")?.addEventListener("click", () => {
  gameState.currentGame!.relatedView.classList.remove("active");
  gameState.currentGame = bjGame;
});

document.getElementById("tab-roulette")?.addEventListener("click", () => {
  gameState.currentGame!.relatedView.classList.remove("active");
  gameState.currentGame = rouletteGame;
});

// const slotsButton = document.getElementById("tab-slots");
// slotsButton!.addEventListener("click", () => {
//   clickerButton!.classList.remove("active");
//   bjButton!.classList.remove("active");
//   rouletteButton!.classList.remove("active");
//   slotsButton!.classList.add("active");
//   gameState.currentGame = slotGame;
//   document.getElementById("clicker-view")!.classList.remove("active");
//   document.getElementById("bj-view")!.classList.remove("active");
//   document.getElementById("roulette-view")!.classList.remove("active");
//   document.getElementById("slots-view")!.classList.add("active");
// });

// const bjButton = document.getElementById("tab-bj");
// bjButton!.addEventListener("click", () => {
//   clickerButton!.classList.remove("active");
//   slotsButton!.classList.remove("active");
//   rouletteButton!.classList.remove("active");
//   bjButton!.classList.add("active");
//   gameState.currentGame = bjGame;
//   document.getElementById("clicker-view")!.classList.remove("active");
//   document.getElementById("slots-view")!.classList.remove("active");
//   document.getElementById("roulette-view")!.classList.remove("active");
//   document.getElementById("bj-view")!.classList.add("active");
// });

// const rouletteButton = document.getElementById("tab-roulette");
// rouletteButton!.addEventListener("click", () => {
//   clickerButton!.classList.remove("active");
//   slotsButton!.classList.remove("active");
//   bjButton!.classList.remove("active");
//   rouletteButton!.classList.add("active");
//   gameState.currentGame = rouletteGame;
//   document.getElementById("clicker-view")!.classList.remove("active");
//   document.getElementById("slots-view")!.classList.remove("active");
//   document.getElementById("bj-view")!.classList.remove("active");
//   document.getElementById("roulette-view")!.classList.add("active");
// });

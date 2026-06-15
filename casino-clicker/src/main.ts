import GameState from "./GameState";
import { Miner } from "./MiniGames/Miner";
import "./styles.css";
import p5 from "p5";

const runGame = (p: p5): void => {
  p.setup = () => {
    const drawCanvas = p.createCanvas(720, 520);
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
gameState.currentGame = new Miner(gameState, canvas);
gameState.currentGame.displaySidebar();

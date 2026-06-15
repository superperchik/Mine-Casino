import type MiniGame from "./MiniGames/MiniGame";

export default class GameState {
  chips: number;
  canvasHeight: number;
  canvasWidth: number;
  currentGame?: MiniGame;

  constructor() {
    this.chips = 0;
    this.canvasHeight = 520;
    this.canvasWidth = 720;
  }
  addCoins = (amount: number) => {
    this.chips += amount;
  };
}

import type MiniGame from "./MiniGames/MiniGame";

export default class GameState {
  coins: number;
  canvasHeight: number;
  canvasWidth: number;
  currentGame?: MiniGame;

  constructor() {
    this.coins = 0;
    this.canvasHeight = 520;
    this.canvasWidth = 720;
  }
  addCoins = (amount: number) => {
    this.coins += amount;
  };
}

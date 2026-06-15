import type GameState from "../GameState";

export default interface MiniGame {
  // constructor(gameState: GameState): any;

  displayCanvas(): any;
  displaySidebar(): any;
}

import type GameState from "../GameState";
import type MiniGame from "./MiniGame";

export class Miner implements MiniGame {
  constructor(gameState: GameState) {}

  displayCanvas(): any {}
  displaySidebar(): any {}
}

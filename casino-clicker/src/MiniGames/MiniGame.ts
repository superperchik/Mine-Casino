import type p5 from "p5";
import type GameState from "../GameState";

export default interface MiniGame {
  message: string;
  gameState: GameState;
  canvas: p5;
  relatedView: HTMLElement

  displayCanvas(): void;
  displaySidebar(): void;
}

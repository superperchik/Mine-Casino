import type { MinerSave } from "./MiniGames/Miner";
import type MiniGame from "./MiniGames/MiniGame";

export type HighScore = {
  name: string;
  score: number;
  date: string;
};

type SavedGameState = {
  chips: number;
  playerName: string;
  highScores: HighScore[];
  minerSave: MinerSave;
};

export default class GameState {
  chips: number;
  playerName: string;
  highScores: HighScore[];
  canvasHeight: number;
  canvasWidth: number;
  minerSave: MinerSave;
  currentGame?: MiniGame;

  private readonly storageKey = "mineCasinoProgress";

  constructor() {
    const savedState = this.loadProgress();

    this.chips = savedState?.chips ?? 0;
    this.playerName = savedState?.playerName ?? "Player";
    this.highScores = savedState?.highScores ?? [];
    this.minerSave = savedState?.minerSave ?? {
      autoMiners: 0,
      currentPickaxe: "wood",
      nextPickaxe: "stone",
      autoCost: 5,
    };

    this.canvasHeight = 520;
    this.canvasWidth = 720;
  }

  addCoins = (amount: number): void => {
    this.chips = Math.max(0, this.chips + amount);
    this.saveProgress();
  };

  setPlayerName = (name: string): void => {
    const cleanName = name.trim();
    this.playerName = cleanName.length > 0 ? cleanName : "Player";
    this.saveProgress();
  };

  submitHighScore = (): HighScore[] => {
    this.highScores = [
      ...this.highScores,
      {
        name: this.playerName,
        score: Math.floor(this.chips),
        date: new Date().toLocaleDateString(),
      },
    ]
      .sort((left, right) => right.score - left.score)
      .slice(0, 10);

    this.saveProgress();
    return this.highScores;
  };

  private loadProgress = (): SavedGameState | null => {
    if (typeof window === "undefined") {
      return null;
    }

    const rawState = window.localStorage.getItem(this.storageKey);
    if (!rawState) {
      return null;
    }

    try {
      return JSON.parse(rawState) as SavedGameState;
    } catch {
      return null;
    }
  };

  private saveProgress = (): void => {
    if (typeof window === "undefined") {
      return;
    }

    const state: SavedGameState = {
      chips: this.chips,
      playerName: this.playerName,
      highScores: this.highScores,
      minerSave: this.minerSave,
    };

    window.localStorage.setItem(this.storageKey, JSON.stringify(state));
  };

  resetLocalSave = (): void => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.clear();
  };
}

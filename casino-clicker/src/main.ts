import GameState from "./GameState";
import { Blackjack } from "./MiniGames/Blackjack";
import { Miner } from "./MiniGames/Miner";
import Slots from "./MiniGames/Slots";
import Roulette from "./MiniGames/Roulette";
import FortuneWheel from "./MiniGames/FortuneWheel";
import { getLanguage, setLanguage, t, type Language } from "./i18n";
import "./styles.css";
import p5 from "p5";
import type MiniGame from "./MiniGames/MiniGame";

const setGame = (game: MiniGame) => {
  if (
    game.sidebarButton instanceof HTMLButtonElement &&
    game.sidebarButton.disabled
  ) {
    return;
  }

  gameState.currentGame!.sidebarView.classList.remove("active");
  gameState.currentGame!.sidebarButton.classList.remove("active");
  game.sidebarView.classList.add("active");
  game.sidebarButton.classList.add("active");
  gameState.currentGame = game;

  if (game !== minerGame) {
    const holder = document.getElementById("canvas-holder");
    if (holder) holder.style.cursor = "";
  }
};

const runGame = (p: p5): void => {
  p.setup = () => {
    const drawCanvas = p.createCanvas(
      gameState.canvasWidth,
      gameState.canvasHeight,
    );
    drawCanvas.parent("canvas-holder");

    p.noSmooth();
  };

  p.draw = () => {
    p.background(23);
    drawCasinoBackground();

    if (gameState.currentGame) {
      minerGame.runUpdate();
      updateGlobalUi();
      updateUnlocks();
      gameState.currentGame.displayCanvas();
      // gameState.currentGame.initSidebar();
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

const fortuneGame = new FortuneWheel(
  gameState,
  canvas,
  document.getElementById("fortune-view")!,
  document.getElementById("tab-fortune")!,
);
document
  .getElementById("tab-fortune")
  ?.addEventListener("click", () => setGame(fortuneGame));

gameState.currentGame = minerGame;
gameState.currentGame.initSidebar();

const playerNameInput = document.getElementById(
  "player-name",
) as HTMLInputElement | null;
if (playerNameInput) {
  playerNameInput.value = gameState.playerName;
}

document.getElementById("save-player-name")?.addEventListener("click", () => {
  gameState.setPlayerName(playerNameInput?.value ?? t("defaultPlayer"));
  updateGlobalUi();
});

document.getElementById("submit-score")?.addEventListener("click", () => {
  gameState.submitHighScore();
  gameState.currentGame!.message = t("scoreSaved");
  updateGlobalUi();
});

document.getElementById("reset-game")?.addEventListener("click", () => {
  gameState.resetLocalSave();
  gameState.currentGame!.message = t("gameReset");
  window.location.reload();
});

const updateGlobalUi = (): void => {
  updateStaticTexts();
  renderHighScores();
};

const setText = (id: string, text: string): void => {
  const element = document.getElementById(id);
  if (element) element.textContent = text;
};

const updateStaticTexts = (): void => {
  setText("app-title", t("appTitle"));
  setText("language-label", "Language / Sprache");
  setText("player-name-label", t("playerName"));
  setText("save-player-name", t("save"));
  setText("submit-score", t("saveScore"));
  setText("high-scores-title", t("highScores"));
  setText("tab-clicker", t("tabMine"));
  setText("tab-slots", t("tabSlots"));
  setText("tab-bj", t("tabBlackjack"));
  setText("tab-roulette", t("tabRoulette"));
  setText("tab-fortune", t("tabWheel"));
  setText("bj-deal", t("blackjackDeal"));
  setText("bj-hit", t("blackjackHit"));
  setText("bj-stand", t("blackjackStand"));
  setText("roul-red", t("rouletteRed"));
  setText("roul-black", t("rouletteBlack"));
  setText("roul-green", t("rouletteGreen"));
  setText("roul-spin", t("rouletteSpin"));
  setText("slot-bet-label", t("bet"));
  setText("slot-spin", t("slotsSpinButton"));
  setText("fortune-cost", t("fortuneCost"));
  setText("fortune-info", t("fortuneIntro"));
  setText("fortune-spin", t("fortuneSpin"));
};

const renderHighScores = (): void => {
  const list = document.getElementById("high-score-list");
  if (!list) return;

  list.innerHTML = "";
  gameState.highScores.forEach((score) => {
    const item = document.createElement("li");
    item.textContent = `${score.name}: ${score.score}`;
    list.appendChild(item);
  });
};

const updateUnlocks = (): void => {
  setLocked(slotGame.sidebarButton, gameState.chips < 1000, t("lockedSlots"));
  setLocked(bjGame.sidebarButton, gameState.chips < 10000, t("lockedAdvanced"));
  setLocked(
    rouletteGame.sidebarButton,
    gameState.chips < 10000,
    t("lockedAdvanced"),
  );
  setLocked(
    fortuneGame.sidebarButton,
    gameState.chips < 100000,
    t("lockedFortune"),
  );
};

const setLocked = (
  button: HTMLElement,
  locked: boolean,
  title: string,
): void => {
  if (!(button instanceof HTMLButtonElement)) return;

  button.disabled = locked;
  button.title = locked ? title : "";
};

updateGlobalUi();
updateUnlocks();

const languageSelect = document.getElementById(
  "language-select",
) as HTMLSelectElement | null;
if (languageSelect) {
  languageSelect.value = getLanguage();
  languageSelect.addEventListener("change", () => {
    setLanguage(languageSelect.value as Language);
    updateGlobalUi();
    gameState.currentGame?.initSidebar();
  });
}

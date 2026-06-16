import type p5 from "p5";
import type GameState from "../GameState";
import type MiniGame from "./MiniGame";
import { playSound } from "../AudioFeedback";
import { t } from "../i18n";

// Bauplan einer Karte (reine Datenform -> "type", nicht "class").
// Verschwindet beim Kompilieren, hilft nur dem Editor/Compiler.
type Card = {
  color: string; // "red" oder "black"
  value: number; // 1 = Ace, 2..10 = Number, 11 = Bube, 12 = Queen, 13 = King
  symbol: string; // "♠" "♥" "♦" "♣"
  texturePath?: string;
};

// Die Phasen des Spiels (kleiner Zustandsautomat).
type Phase = "betting" | "playing" | "done";

export class Blackjack implements MiniGame {
  gameState: GameState;
  canvas: p5;
  sidebarView: HTMLElement;
  sidebarButton: HTMLElement;

  message: string;
  phase: Phase;
  bet: number;
  playerCards: Card[];
  dealerCards: Card[];
  dealerHidden: boolean; // zweite Dealer-Karte waehrend "playing" verdeckt

  constructor(
    gameState: GameState,
    canvas: p5,
    relatedView: HTMLElement,
    relatedButton: HTMLElement,
  ) {
    this.gameState = gameState;
    this.canvas = canvas;
    this.sidebarView = relatedView;
    this.sidebarButton = relatedButton;

    this.message = t("blackjackStart");
    this.phase = "betting";
    this.bet = 10;
    this.playerCards = [];
    this.dealerCards = [];
    this.dealerHidden = true;

    this.initSidebar();
  }

  // ---- p5-Loop: laeuft jeden Frame ----------------------------------------
  displayCanvas = (): any => {
    this.drawTable();
    this.updateUi();
  };

  initSidebar = (): any => {
    this.setupUi();
    this.updateUi();
  };

  // ---- Karten-Logik --------------------------------------------------------
  drawCard = (): Card => {
    const suits = [
      { symbol: "♠", color: "black" },
      { symbol: "♣", color: "black" },
      { symbol: "♥", color: "red" },
      { symbol: "♦", color: "red" },
    ];

    const value = Math.floor(Math.random() * 13) + 1; // 1..13
    const suit = suits[Math.floor(Math.random() * suits.length)];

    return { value, symbol: suit.symbol, color: suit.color };
  };

  handValue = (cards: Card[]): number => {
    let sum = 0;
    let aces = 0;

    for (const card of cards) {
      if (card.value === 1) {
        sum += 11;
        aces += 1;
      } else {
        sum += Math.min(card.value, 10); // Bube/Dame/Koenig zaehlen 10
      }
    }

    // Asse von 11 auf 1 herabstufen, solange wir ueber 21 liegen.
    while (sum > 21 && aces > 0) {
      sum -= 10;
      aces -= 1;
    }

    return sum;
  };

  // ---- Aktionen (haengen an den Buttons) -----------------------------------
  changeBet = (delta: number) => {
    if (this.phase !== "betting") return; // Einsatz nur vor dem Deal aendern

    const next = this.bet + delta;
    if (next < 10) return; // Mindesteinsatz
    if (next > this.gameState.chips) return; // nicht mehr als man hat
    this.bet = next;
  };

  setBet = (value: number): void => {
    const safeValue = Number.isFinite(value) ? Math.floor(value) : 10;
    const maxBet = Math.floor(this.gameState.chips);

    if (maxBet < 10) {
      this.bet = 0;
      return;
    }

    this.bet = Math.min(Math.max(10, safeValue), maxBet);
  };

  deal = () => {
    if (this.phase !== "betting") return;
    if (this.gameState.chips < this.bet) {
      this.message = t("blackjackNoCoins");
      return;
    }

    this.gameState.addCoins(-this.bet); // Einsatz wird gesetzt
    playSound("click");
    this.playerCards = [this.drawCard(), this.drawCard()];
    this.dealerCards = [this.drawCard(), this.drawCard()];
    this.dealerHidden = true;
    this.phase = "playing";
    this.message = t("blackjackPlay");

    // Direkter Blackjack (21 aus zwei Karten)?
    if (this.handValue(this.playerCards) === 21) {
      this.stand();
    }
  };

  hit = () => {
    if (this.phase !== "playing") return;

    this.playerCards.push(this.drawCard());

    const value = this.handValue(this.playerCards);

    if (value > 21) {
      this.dealerHidden = false;
      this.phase = "done";
      this.message = t("blackjackBust");
      playSound("lose");
    } else if (value === 21) {
      this.stand();
    }
  };

  stand = () => {
    if (this.phase !== "playing") return;

    this.dealerHidden = false;

    // Dealer zieht, bis er mindestens 17 hat.
    while (this.handValue(this.dealerCards) < 17) {
      this.dealerCards.push(this.drawCard());
    }

    this.settle();
    this.phase = "done";
  };

  // Vergleicht beide Haende und zahlt aus.
  settle = () => {
    const player = this.handValue(this.playerCards);
    const dealer = this.handValue(this.dealerCards);

    if (dealer > 21 || player > dealer) {
      this.gameState.addCoins(this.bet * 2); // Einsatz zurueck + gleicher Gewinn
      this.message = t("blackjackWin", {
        amount: this.bet,
        player,
        dealer,
      });
      playSound("win");
    } else if (player === dealer) {
      this.gameState.addCoins(this.bet); // Push: Einsatz zurueck
      this.message = t("blackjackDraw", { score: player });
      playSound("click");
    } else {
      this.message = t("blackjackLose", { player, dealer });
      playSound("lose");
    }
  };

  newRound = () => {
    if (this.phase !== "done") return;
    this.phase = "betting";
    this.playerCards = [];
    this.dealerCards = [];
    this.dealerHidden = true;
    // Einsatz an aktuelles Guthaben anpassen, falls man fast pleite ist.
    if (this.bet > this.gameState.chips) {
      this.bet = Math.max(10, this.gameState.chips);
    }
    this.message = t("blackjackNewRound");
  };

  // ---- Zeichnen ------------------------------------------------------------
  drawTable = () => {
    this.canvas.noStroke();
    this.canvas.fill(244, 240, 232);
    this.canvas.textAlign(this.canvas.CENTER, this.canvas.CENTER);
    this.canvas.textSize(18);

    // Dealer-Bereich (oben)
    const dealerLabel = this.dealerHidden
      ? `${t("blackjackDealer")}: ?`
      : `${t("blackjackDealer")}: ${this.handValue(this.dealerCards)}`;
    this.canvas.text(dealerLabel, this.canvas.width / 2, 110);
    this.drawHand(this.dealerCards, 150, this.dealerHidden);

    // Spieler-Bereich (unten)
    this.canvas.fill(244, 240, 232);
    this.canvas.text(
      `${t("blackjackYou")}: ${this.handValue(this.playerCards)}`,
      this.canvas.width / 2,
      300,
    );
    this.drawHand(this.playerCards, 330, false);
  };

  // Zeichnet eine Hand mittig nebeneinander, optional die zweite Karte verdeckt.
  drawHand = (cards: Card[], y: number, hideSecond: boolean) => {
    const cardW = 60;
    const cardH = 90;
    const gap = 12;
    const totalW = cards.length * cardW + (cards.length - 1) * gap;
    const startX = this.canvas.width / 2 - totalW / 2;

    for (let i = 0; i < cards.length; i++) {
      const x = startX + i * (cardW + gap);
      const hidden = hideSecond && i === 1;

      // Kartenkoerper
      this.canvas.fill(hidden ? 120 : 255);
      this.canvas.stroke(20);
      this.canvas.strokeWeight(2);
      this.canvas.rect(x, y, cardW, cardH, 8);

      if (hidden) continue; // verdeckte Karte: keinen Wert zeichnen

      const card = cards[i];
      this.canvas.noStroke();
      if (card.color === "red") {
        this.canvas.fill(200, 40, 40);
      } else {
        this.canvas.fill(20);
      }
      this.canvas.textSize(22);
      this.canvas.text(
        `${this.valueLabel(card.value)}${card.symbol}`,
        x + cardW / 2,
        y + cardH / 2,
      );
    }
  };

  // 1->A, 11->J, 12->Q, 13->K, sonst die Zahl als Text.
  valueLabel = (value: number): string => {
    if (value === 1) return "A";
    if (value === 11) return "J";
    if (value === 12) return "Q";
    if (value === 13) return "K";
    return String(value);
  };

  // ---- HTML-Sidebar --------------------------------------------------------
  setupUi = () => {
    document.getElementById("bj-bet-down")?.addEventListener("click", () => {
      this.changeBet(-10);
    });

    document.getElementById("bj-bet-up")?.addEventListener("click", () => {
      this.changeBet(10);
    });

    document.getElementById("bj-bet")?.addEventListener("input", (event) => {
      const input = event.currentTarget as HTMLInputElement;
      this.setBet(input.valueAsNumber);
    });

    document.getElementById("bj-deal")!.addEventListener("click", this.deal);
    document.getElementById("bj-hit")!.addEventListener("click", this.hit);
    // Der Stand-Button wird in der "done"-Phase zum "Neue Runde"-Button.
    document.getElementById("bj-stand")!.addEventListener("click", () => {
      if (this.phase === "done") this.newRound();
      else this.stand();
    });
  };

  updateUi = () => {
    document.getElementById("stats")!.textContent = t("statsCoins", {
      coins: Math.floor(this.gameState.chips),
    });
    const betInput = document.getElementById(
      "bj-bet",
    ) as HTMLInputElement | null;
    if (betInput) {
      betInput.max = String(Math.max(0, Math.floor(this.gameState.chips)));
      betInput.value = String(this.bet);
    }
    document.getElementById("message")!.textContent = this.message;

    const deal = document.getElementById("bj-deal") as HTMLButtonElement;
    const hit = document.getElementById("bj-hit") as HTMLButtonElement;
    const stand = document.getElementById("bj-stand") as HTMLButtonElement;
    const betUp = document.getElementById("bj-bet-up") as HTMLButtonElement;
    const betDown = document.getElementById("bj-bet-down") as HTMLButtonElement;

    // Buttons je nach Phase aktivieren/deaktivieren und umbenennen.
    deal.disabled = this.phase !== "betting";
    hit.disabled = this.phase !== "playing";
    betUp.disabled = this.phase !== "betting";
    betDown.disabled = this.phase !== "betting";

    stand.disabled = this.phase === "betting";
    stand.textContent =
      this.phase === "done"
        ? t("blackjackNewRoundButton")
        : t("blackjackStand");
  };
}

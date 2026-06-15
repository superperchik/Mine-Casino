export class GameState {
  coins: number;
  coinsPerClick: number;
  coinsPerSecond: number;
  clickUpgradeCost: number;
  autoUpgradeCost: number;
  message: string;

  constructor() {
    this.coins = 0;
    this.coinsPerClick = 1;
    this.coinsPerSecond = 0;
    this.clickUpgradeCost = 25;
    this.autoUpgradeCost = 75;
    this.message = "Click the Cookie and build your gambling empire!";
  }

  addCoins(amount: number) {
    this.coins = Math.max(0, this.coins + amount);
  }

  buyClickUpgrade() {
    if (this.coins < this.clickUpgradeCost) {
      this.message = "Nicht genug Coins fuer das Klick-Upgrade.";
      return;
    }

    this.addCoins(-this.clickUpgradeCost);
    this.coinsPerClick += 1;
    this.clickUpgradeCost = Math.ceil(this.clickUpgradeCost * 1.6);
    this.message = "Klick-Upgrade gekauft.";
  }

  buyAutoUpgrade() {
    if (this.coins < this.autoUpgradeCost) {
      this.message = "Nicht genug Coins fuer den Auto-Baecker.";
      return;
    }

    this.addCoins(-this.autoUpgradeCost);
    this.coinsPerSecond += 1;
    this.autoUpgradeCost = Math.ceil(this.autoUpgradeCost * 1.8);
    this.message = "Auto-Baecker aktiviert.";
  }

  casinoSpin() {
    const price = 20;

    if (this.coins < price) {
      this.message = "Casino Spin kostet 20 Coins.";
      return;
    }

    this.addCoins(-price);
    const roll = Math.random();

    if (roll < 0.12) {
      this.addCoins(150);
      this.message = "Jackpot! +150 Coins";
    } else if (roll < 0.45) {
      this.addCoins(40);
      this.message = "Gewonnen! +40 Coins";
    } else {
      this.message = "Leider verloren. Noch eine Runde?";
    }
  }
}

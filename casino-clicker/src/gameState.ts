const gameState = {
  coins: 0,
  coinsPerClick: 1,
  coinsPerSecond: 0,
  clickUpgradeCost: 25,
  autoUpgradeCost: 75,
  message: "Klick den Cookie und baue dein Casino-Imperium.",
};

function addCoins(amount) {
  gameState.coins = Math.max(0, gameState.coins + amount);
}

function buyClickUpgrade() {
  if (gameState.coins < gameState.clickUpgradeCost) {
    gameState.message = "Nicht genug Coins fuer das Klick-Upgrade.";
    return;
  }

  addCoins(-gameState.clickUpgradeCost);
  gameState.coinsPerClick += 1;
  gameState.clickUpgradeCost = Math.ceil(gameState.clickUpgradeCost * 1.6);
  gameState.message = "Klick-Upgrade gekauft.";
}

function buyAutoUpgrade() {
  if (gameState.coins < gameState.autoUpgradeCost) {
    gameState.message = "Nicht genug Coins fuer den Auto-Baecker.";
    return;
  }

  addCoins(-gameState.autoUpgradeCost);
  gameState.coinsPerSecond += 1;
  gameState.autoUpgradeCost = Math.ceil(gameState.autoUpgradeCost * 1.8);
  gameState.message = "Auto-Baecker aktiviert.";
}

function casinoSpin() {
  const price = 20;

  if (gameState.coins < price) {
    gameState.message = "Casino Spin kostet 20 Coins.";
    return;
  }

  addCoins(-price);
  const roll = Math.random();

  if (roll < 0.12) {
    addCoins(150);
    gameState.message = "Jackpot! +150 Coins";
  } else if (roll < 0.45) {
    addCoins(40);
    gameState.message = "Gewonnen! +40 Coins";
  } else {
    gameState.message = "Leider verloren. Noch eine Runde?";
  }
}

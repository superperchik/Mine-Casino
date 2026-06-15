function setupUi() {
  document
    .getElementById("upgrade-click")
    .addEventListener("click", buyClickUpgrade);
  document
    .getElementById("upgrade-auto")
    .addEventListener("click", buyAutoUpgrade);
  document.getElementById("casino-spin").addEventListener("click", casinoSpin);
}

function updateUi() {
  document.getElementById("stats").textContent =
    `Coins: ${Math.floor(gameState.coins)} | Klick: ${gameState.coinsPerClick} | Sek.: ${gameState.coinsPerSecond}`;

  document.getElementById("upgrade-click").textContent =
    `Upgrade Klick (${gameState.clickUpgradeCost})`;

  document.getElementById("upgrade-auto").textContent =
    `Auto-Baecker (${gameState.autoUpgradeCost})`;

  document.getElementById("casino-spin").textContent = "Casino Spin (20)";
  document.getElementById("message").textContent = gameState.message;
}

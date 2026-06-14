let cookieX;
let cookieY;
let cookieRadius;
let lastAutoTick = 0;

function setup() {
  const canvas = createCanvas(720, 520);
  canvas.parent('canvas-holder');

  cookieX = width / 2;
  cookieY = height / 2 + 20;
  cookieRadius = 110;

  setupUi();
  updateUi();
}

function draw() {
  background(23);
  drawCasinoBackground();
  drawCookie();
  drawHud();

  if (millis() - lastAutoTick >= 1000) {
    addCoins(gameState.coinsPerSecond);
    lastAutoTick = millis();
  }

  updateUi();
}

function mousePressed() {
  const distanceToCookie = dist(mouseX, mouseY, cookieX, cookieY);

  if (distanceToCookie <= cookieRadius) {
    addCoins(gameState.coinsPerClick);
    gameState.message = `+${gameState.coinsPerClick} Coins`;
  }
}

function drawCasinoBackground() {
  noStroke();
  fill(245, 196, 81);
  textAlign(CENTER, CENTER);
  textSize(30);
  text('777', width / 2, 58);

  fill(70, 28, 35);
  rect(0, height - 80, width, 80);
}

function drawCookie() {
  stroke(95, 55, 26);
  strokeWeight(5);
  fill(179, 112, 48);
  circle(cookieX, cookieY, cookieRadius * 2);

  noStroke();
  fill(90, 52, 32);
  circle(cookieX - 42, cookieY - 34, 18);
  circle(cookieX + 26, cookieY - 44, 24);
  circle(cookieX - 18, cookieY + 32, 22);
  circle(cookieX + 52, cookieY + 28, 16);
  circle(cookieX + 4, cookieY - 6, 14);
}

function drawHud() {
  noStroke();
  fill(244, 240, 232);
  textAlign(CENTER, CENTER);
  textSize(22);
  text(`Coins: ${Math.floor(gameState.coins)}`, width / 2, 112);
}

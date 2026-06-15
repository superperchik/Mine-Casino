import type p5 from "p5";
import type GameState from "../GameState";
import type MiniGame from "./MiniGame";

type Ore = {
  name: string;
  value: number;
  img: p5.Image;
};

type Pickaxe = {
  name: string;
  multiplier: number;
  cost: number;
  img: p5.Image;
};

export class Miner implements MiniGame {
  gameState: GameState;
  canvas: p5;
  sidebarView: HTMLElement;
  sidebarButton: HTMLElement;

  message: string;
  autoUpgradeCost: number;
  autoMiners: number;
  lastAutoTick: number;
  autoCoinsPerSecond: number;

  ores: Map<string, Ore>;
  currentOre!: Ore;
  oresLoaded: boolean;

  pickaxes: Map<string, Pickaxe>;
  currentPickaxe!: Pickaxe;
  nextPickaxe!: Pickaxe;
  pickaxesLoaded: boolean;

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

    this.message = "Miner";
    this.autoUpgradeCost = 5;
    this.lastAutoTick = 0;
    this.autoCoinsPerSecond = 0;
    this.autoMiners = 0;

    this.pickaxes = new Map();
    this.createPickaxes();

    this.ores = new Map();
    this.createOres();

    this.pickaxesLoaded = false;
    this.oresLoaded = false;
  }

  createPickaxes = async () => {
    const pickaxeBasePath = "../../assets/images/pickaxes/";

    this.pickaxes.set("stone", {
      name: "Stone",
      multiplier: 1,
      cost: 0,
      img: await this.canvas.loadImage(pickaxeBasePath + "stone_pickaxe.png"),
    });
    this.pickaxes.set("iron", {
      name: "Iron",
      multiplier: 2,
      cost: 100,
      img: await this.canvas.loadImage(pickaxeBasePath + "iron_pickaxe.png"),
    });
    this.pickaxes.set("gold", {
      name: "Gold",
      multiplier: 5,
      cost: 10000,
      img: await this.canvas.loadImage(pickaxeBasePath + "golden_pickaxe.png"),
    });
    this.pickaxes.set("diamond", {
      name: "Diamond",
      multiplier: 5,
      cost: 1000000,
      img: await this.canvas.loadImage(pickaxeBasePath + "diamond_pickaxe.png"),
    });

    this.currentPickaxe = this.pickaxes.get("stone")!;
    this.nextPickaxe = this.pickaxes.get("iron")!;
    this.pickaxesLoaded = true;
  };

  createOres = async () => {
    const oreBasePath = "../../assets/images/ores/";

    this.ores.set("coal", {
      name: "Coal",
      value: 5,
      img: await this.canvas.loadImage(oreBasePath + "coal/coal_ore.png"),
    });
    this.ores.set("iron", {
      name: "Iron",
      value: 10,
      img: await this.canvas.loadImage(oreBasePath + "iron/iron_ore.png"),
    });
    this.ores.set("gold", {
      name: "Gold",
      value: 20,
      img: await this.canvas.loadImage(oreBasePath + "gold/gold_ore.png"),
    });
    this.ores.set("diamond", {
      name: "Diamond",
      value: 50,
      img: await this.canvas.loadImage(oreBasePath + "diamond/diamond_ore.png"),
    });

    this.currentOre = this.ores.get("coal")!;
    this.oresLoaded = true;
  };

  runUpdate = (): void => {
    if (this.canvas.millis() - this.lastAutoTick >= 1000) {
      this.gameState.addCoins(
        this.autoMiners *
          this.currentPickaxe.multiplier *
          this.ores.get("coal")!.value,
      );
      this.lastAutoTick = this.canvas.millis();
    }

    this.canvas.mousePressed = this.orePressed;
  };

  displayCanvas = (): void => {
    if (this.pickaxesLoaded && this.oresLoaded) {
      this.drawOre();
      this.updateUi();
    }
  };

  displaySidebar = (): void => {
    if (this.pickaxesLoaded && this.oresLoaded) {
      this.setupUi();
    }
  };

  buyNextPickaxe = () => {
    if (this.gameState.chips >= this.nextPickaxe.cost) {
      this.gameState.addCoins(-this.nextPickaxe.cost);
      this.currentPickaxe = this.nextPickaxe;

      switch (this.currentPickaxe.name) {
        case "Iron":
          this.nextPickaxe = this.pickaxes.get("gold")!;
          break;
        case "Gold":
          this.nextPickaxe = this.pickaxes.get("diamond")!;
          break;
        default:
          break;
      }
    } else {
      this.message = "Not enough chips!";
    }
  };

  buyAutoMiner = () => {
    if (this.gameState.chips < this.autoUpgradeCost) {
      this.message = "Not enough chips for another auto-miner!";
      return;
    }

    this.gameState.addCoins(-this.autoUpgradeCost);
    this.autoUpgradeCost = Math.ceil(this.autoUpgradeCost * 1.8);
    this.autoMiners++;
    this.message = "Auto-Miner added!";
  };

  drawOre = () => {
    this.canvas.image(
      this.ores.get("coal")!.img,
      this.gameState.canvasWidth / 2 - 100,
      this.gameState.canvasHeight / 2 - 100,
      200,
      200,
    );
  };

  orePressed = () => {
    const distanceToOre = this.canvas.dist(
      this.canvas.mouseX,
      this.canvas.mouseY,
      this.gameState.canvasWidth / 2 - 100,
      this.gameState.canvasHeight / 2 - 100,
    );

    if (distanceToOre <= 200) {
      this.gameState.addCoins(
        this.currentOre.value * this.currentPickaxe.multiplier,
      );
      this.message = `+${this.currentOre.value * this.currentPickaxe.multiplier} Coins`;
    }
  };

  setupUi = () => {
    document
      .getElementById("upgrade-click")!
      .addEventListener("click", this.buyNextPickaxe);
    document
      .getElementById("upgrade-auto")!
      .addEventListener("click", this.buyAutoMiner);
  };

  updateUi = () => {
    document.getElementById("stats")!.textContent =
      `Coins: ${Math.floor(this.gameState.chips)} | Click: ${this.currentOre.value * this.currentPickaxe.multiplier}`;

    document.getElementById("upgrade-click")!.textContent =
      `Upgrade Pickaxe to ${this.nextPickaxe.name} (${this.nextPickaxe.cost})`;

    document.getElementById("upgrade-auto")!.textContent =
      `Auto-Miner (${this.autoUpgradeCost})`;

    document.getElementById("message")!.textContent = this.message;
  };
}

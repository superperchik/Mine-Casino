import type p5 from "p5";
import type GameState from "../GameState";
import type MiniGame from "./MiniGame";
import { playSound } from "../AudioFeedback";
import { t, type TextKey } from "../i18n";

type Ore = {
  name: string;
  rarityKey: TextKey;
  value: number;
  threshold: number;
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
  uiReady: boolean;
  clickSounds: HTMLAudioElement[];
  levelUpSound: HTMLAudioElement;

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

    this.message = t("minerTitle");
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
    this.uiReady = false;
    this.clickSounds = [
      new Audio("/audio/dig/Stone_hit1.ogg"),
      new Audio("/audio/dig/Stone_hit2.ogg"),
      new Audio("/audio/dig/Stone_hit3.ogg"),
    ];
    this.levelUpSound = new Audio("/audio/levelup.mp3");
  }

  createPickaxes = async () => {
    const pickaxeBasePath = "/images/pickaxes/";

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
    const oreBasePath = "/images/ores/";

    this.ores.set("coal", {
      name: "Coal",
      rarityKey: "rarityCommon",
      value: 5,
      threshold: 1,
      img: await this.canvas.loadImage(oreBasePath + "coal/coal_ore.png"),
    });
    this.ores.set("iron", {
      name: "Iron",
      rarityKey: "rarityUncommon",
      value: 10,
      threshold: 10,
      img: await this.canvas.loadImage(oreBasePath + "iron/iron_ore.png"),
    });
    this.ores.set("gold", {
      name: "Gold",
      rarityKey: "rarityRare",
      value: 20,
      threshold: 1000,
      img: await this.canvas.loadImage(oreBasePath + "gold/gold_ore.png"),
    });
    this.ores.set("diamond", {
      name: "Diamond",
      rarityKey: "rarityEpic",
      value: 50,
      threshold: 100000,
      img: await this.canvas.loadImage(oreBasePath + "diamond/diamond_ore.png"),
    });
    this.ores.set("netherite", {
      name: "Ancient Debris",
      rarityKey: "rarityLegendary",
      value: 100,
      threshold: 1000000,
      img: await this.canvas.loadImage(
        oreBasePath + "netherite/ancient_debris_top.png",
      ),
    });

    this.currentOre = this.ores.get("coal")!;
    this.oresLoaded = true;
  };

  runUpdate = (): void => {
    if (this.canvas.millis() - this.lastAutoTick >= 1000) {
      this.updateCurrentOre();
      this.gameState.addCoins(
        this.autoMiners *
          this.currentPickaxe.multiplier *
          this.currentOre.value,
      );
      this.lastAutoTick = this.canvas.millis();
    }

    this.canvas.mousePressed = this.orePressed;
  };

  displayCanvas = (): void => {
    if (this.pickaxesLoaded && this.oresLoaded) {
      this.updateCurrentOre();
      this.drawOre();
      this.updateUi();
    }
  };

  displaySidebar = (): void => {
    if (this.pickaxesLoaded && this.oresLoaded) {
      this.setupUi();
      this.updateUi();
    }
  };

  buyNextPickaxe = () => {
    if (this.gameState.chips >= this.nextPickaxe.cost) {
      this.gameState.addCoins(-this.nextPickaxe.cost);
      this.currentPickaxe = this.nextPickaxe;
      this.playSound(this.levelUpSound);
      playSound("upgrade");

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
      this.message = t("minerNotEnough");
    }
  };

  buyAutoMiner = () => {
    if (this.gameState.chips < this.autoUpgradeCost) {
      this.message = t("minerNotEnoughAuto");
      return;
    }

    this.gameState.addCoins(-this.autoUpgradeCost);
    this.autoUpgradeCost = Math.ceil(this.autoUpgradeCost * 1.8);
    this.autoMiners++;
    this.message = t("minerAutoAdded");
  };

  drawOre = () => {
    this.canvas.image(
      this.currentOre.img,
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
      this.playSound(
        this.clickSounds[Math.floor(Math.random() * this.clickSounds.length)],
      );
      playSound("click");
      this.message = t("minerClickGain", {
        amount: this.currentOre.value * this.currentPickaxe.multiplier,
      });
    }
  };

  setupUi = () => {
    if (this.uiReady) return;
    this.uiReady = true;

    document
      .getElementById("upgrade-click")!
      .addEventListener("click", this.buyNextPickaxe);
    document
      .getElementById("upgrade-auto")!
      .addEventListener("click", this.buyAutoMiner);
  };

  updateUi = () => {
    document.getElementById("stats")!.textContent =
      t("minerStats", {
        coins: Math.floor(this.gameState.chips),
        block: this.currentOre.name,
        rarity: t(this.currentOre.rarityKey),
        click: this.currentOre.value * this.currentPickaxe.multiplier,
      });

    document.getElementById("upgrade-click")!.textContent =
      t("minerUpgrade", { cost: this.nextPickaxe.cost });

    document.getElementById("upgrade-auto")!.textContent =
      t("minerAuto", { cost: this.autoUpgradeCost });

    document.getElementById("message")!.textContent = this.message;
  };

  private updateCurrentOre = (): void => {
    const previousOre = this.currentOre;
    const unlockedOres = [...this.ores.values()]
      .filter((ore) => this.gameState.chips >= ore.threshold)
      .sort((left, right) => right.threshold - left.threshold);

    this.currentOre = unlockedOres[0] ?? this.ores.get("coal")!;

    if (previousOre && previousOre.name !== this.currentOre.name) {
      this.message = t("minerBlockUnlocked", { block: this.currentOre.name });
      this.playSound(this.levelUpSound);
    }
  };

  private playSound = (audio: HTMLAudioElement): void => {
    audio.currentTime = 0;
    audio.play().catch(() => undefined);
  };
}

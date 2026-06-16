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

export type Pickaxe = {
  name: string;
  multiplier: number;
  cost: number;
  img: p5.Image;
  cursorFrames: string[];
};

const CURSOR_REST_DEG = -90;
const SWING_FRAME_COUNT = 7;
const SWING_DURATION_MS = 180;

const BOUNCE_DURATION_MS = 180;
const BOUNCE_HEIGHT = 16;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: [number, number, number];
};

const PARTICLE_GRAVITY = 700;
const PARTICLE_LIFE = 0.7;
const PARTICLES_PER_CLICK = 8;

export type MinerSave = {
  currentPickaxe: string;
  nextPickaxe: string;
  autoMiners: number;
  autoCost: number;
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

  ores: Map<string, Ore>;
  currentOre!: Ore;
  oresLoaded: boolean;
  clickSounds: HTMLAudioElement[];
  levelUpSound: HTMLAudioElement;
  breakSound: HTMLAudioElement;

  pickaxes: Map<string, Pickaxe>;
  currentPickaxe!: Pickaxe;
  nextPickaxe!: Pickaxe;
  pickaxesLoaded: boolean;
  swinging: boolean;
  swingStart: number;
  particles: Particle[];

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
    this.autoUpgradeCost = this.gameState.minerSave.autoCost;
    this.lastAutoTick = 0;
    this.autoMiners = this.gameState.minerSave.autoMiners;

    this.pickaxes = new Map();
    this.createPickaxes();

    this.ores = new Map();
    this.createOres();

    this.pickaxesLoaded = false;
    this.oresLoaded = false;
    this.swinging = false;
    this.swingStart = -1000;
    this.particles = [];
    this.clickSounds = [
      new Audio("/audio/dig/Stone_hit1.ogg"),
      new Audio("/audio/dig/Stone_hit2.ogg"),
      new Audio("/audio/dig/Stone_hit3.ogg"),
    ];
    this.levelUpSound = new Audio("/audio/levelup.mp3");
    this.levelUpSound.volume = 0.5;
    this.breakSound = new Audio("/audio/break/Stone_dig4.ogg");

    this.initSidebar();
  }

  createPickaxes = async () => {
    const pickaxeBasePath = "/images/pickaxes/";
    const woodPath = pickaxeBasePath + "wooden_pickaxe.png";
    const stonePath = pickaxeBasePath + "stone_pickaxe.png";
    const ironPath = pickaxeBasePath + "iron_pickaxe.png";
    const goldPath = pickaxeBasePath + "golden_pickaxe.png";
    const diamondPath = pickaxeBasePath + "diamond_pickaxe.png";
    const netheritePath = pickaxeBasePath + "netherite_pickaxe.png";

    this.pickaxes.set("wood", {
      name: "Wood",
      multiplier: 1,
      cost: 0,
      img: await this.canvas.loadImage(woodPath),
      cursorFrames: await this.makeCursorFrames(woodPath),
    });
    this.pickaxes.set("stone", {
      name: "Stone",
      multiplier: 5,
      cost: 100,
      img: await this.canvas.loadImage(stonePath),
      cursorFrames: await this.makeCursorFrames(stonePath),
    });
    this.pickaxes.set("iron", {
      name: "Iron",
      multiplier: 10,
      cost: 10000,
      img: await this.canvas.loadImage(ironPath),
      cursorFrames: await this.makeCursorFrames(ironPath),
    });
    this.pickaxes.set("gold", {
      name: "Gold",
      multiplier: 50,
      cost: 1000000,
      img: await this.canvas.loadImage(goldPath),
      cursorFrames: await this.makeCursorFrames(goldPath),
    });
    this.pickaxes.set("diamond", {
      name: "Diamond",
      multiplier: 200,
      cost: 10000000,
      img: await this.canvas.loadImage(diamondPath),
      cursorFrames: await this.makeCursorFrames(diamondPath),
    });
    this.pickaxes.set("netherite", {
      name: "Netherite",
      multiplier: 1000,
      cost: 1000000000,
      img: await this.canvas.loadImage(netheritePath),
      cursorFrames: await this.makeCursorFrames(netheritePath),
    });

    this.currentPickaxe = this.pickaxes.get(
      this.gameState.minerSave.currentPickaxe,
    )!;
    this.nextPickaxe = this.pickaxes.get(this.gameState.minerSave.nextPickaxe)!;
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
      threshold: 100,
      img: await this.canvas.loadImage(oreBasePath + "iron/iron_ore.png"),
    });
    this.ores.set("gold", {
      name: "Gold",
      rarityKey: "rarityRare",
      value: 20,
      threshold: 10000,
      img: await this.canvas.loadImage(oreBasePath + "gold/gold_ore.png"),
    });
    this.ores.set("diamond", {
      name: "Diamond",
      rarityKey: "rarityEpic",
      value: 50,
      threshold: 1000000,
      img: await this.canvas.loadImage(oreBasePath + "diamond/diamond_ore.png"),
    });
    this.ores.set("netherite", {
      name: "Ancient Debris",
      rarityKey: "rarityLegendary",
      value: 100,
      threshold: 10000000,
      img: await this.canvas.loadImage(
        oreBasePath + "netherite/ancient_debris_top.png",
      ),
    });

    this.currentOre = this.ores.get("coal")!;
    this.oresLoaded = true;
  };

  runUpdate = (): void => {
    if (this.pickaxesLoaded && this.oresLoaded) {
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
    }
  };

  displayCanvas = (): void => {
    if (this.pickaxesLoaded && this.oresLoaded) {
      this.updateCurrentOre();
      this.drawOre();
      this.updateParticles();
      this.applyPickaxeCursor();
      this.updateUi();
    }
  };

  spawnParticles = (): void => {
    const cx = this.gameState.canvasWidth / 2;
    const cy = this.gameState.canvasHeight / 2;

    for (let i = 0; i < PARTICLES_PER_CLICK; i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 120,
        y: cy + (Math.random() - 0.5) * 120,
        vx: (Math.random() - 0.5) * 160,
        vy: -Math.random() * 120 - 20,
        size: 3 + Math.random() * 3,
        life: PARTICLE_LIFE,
        maxLife: PARTICLE_LIFE,
        color: this.sampleOreColor(),
      });
    }
  };

  sampleOreColor = (): [number, number, number] => {
    const img = this.currentOre.img;
    for (let attempt = 0; attempt < 6; attempt++) {
      const px = Math.floor(Math.random() * img.width);
      const py = Math.floor(Math.random() * img.height);
      const c = img.get(px, py) as number[];
      if (c[3] > 128) return [c[0], c[1], c[2]];
    }
    return [120, 120, 120];
  };

  updateParticles = (): void => {
    const dt = this.canvas.deltaTime / 1000;
    this.canvas.noStroke();

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vy += PARTICLE_GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      const alpha = 255 * (p.life / p.maxLife);
      this.canvas.fill(p.color[0], p.color[1], p.color[2], alpha);
      this.canvas.rect(p.x, p.y, p.size, p.size);
    }
  };

  applyPickaxeCursor = (): void => {
    const holder = document.getElementById("canvas-holder");
    if (!holder) return;

    const frames = this.currentPickaxe.cursorFrames;
    const lastIndex = frames.length - 1;

    let index = this.isOverBlock() ? lastIndex : 0;

    if (this.swinging) {
      const t = (this.canvas.millis() - this.swingStart) / SWING_DURATION_MS;
      if (t >= 1) {
        this.swinging = false;
      } else {
        const phase = t < 0.5 ? t / 0.5 : 1 - (t - 0.5) / 0.5;
        index = Math.round((1 - phase) * lastIndex);
      }
    }

    holder.style.cursor = `url('${frames[index]}') 8 8, auto`;
  };

  makeCursorFrames = async (path: string): Promise<string[]> => {
    const frames: string[] = [];
    for (let i = 0; i < SWING_FRAME_COUNT; i++) {
      const deg =
        CURSOR_REST_DEG + -CURSOR_REST_DEG * (i / (SWING_FRAME_COUNT - 1));
      frames.push(await this.makeRotatedCursor(path, deg));
    }
    return frames;
  };

  makeRotatedCursor = async (path: string, deg: number): Promise<string> => {
    const size = 16;
    const img = new Image();
    img.src = path;

    try {
      await img.decode();
    } catch {
      return path;
    }

    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const ctx = off.getContext("2d");
    if (!ctx) return path;

    ctx.imageSmoothingEnabled = false;
    ctx.translate(size / 2, size / 2);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);

    return off.toDataURL("image/png");
  };

  saveState = (): void => {
    this.gameState.minerSave = {
      autoMiners: this.autoMiners,
      currentPickaxe: this.currentPickaxe.name.toLowerCase(),
      nextPickaxe: this.nextPickaxe.name.toLowerCase(),
      autoCost: this.autoUpgradeCost,
    };
  };

  buyNextPickaxe = () => {
    if (this.gameState.chips >= this.nextPickaxe.cost) {
      this.gameState.addCoins(-this.nextPickaxe.cost);
      this.currentPickaxe = this.nextPickaxe;
      this.playSound(this.levelUpSound);
      playSound("upgrade");

      switch (this.currentPickaxe.name) {
        case "Stone":
          this.nextPickaxe = this.pickaxes.get("iron")!;
          break;
        case "Iron":
          this.nextPickaxe = this.pickaxes.get("gold")!;
          break;
        case "Gold":
          this.nextPickaxe = this.pickaxes.get("diamond")!;
          break;
        case "Diamond":
          this.nextPickaxe = this.pickaxes.get("netherite")!;
          break;
        default:
          this.message = "Already Maxed!";
          break;
      }
      this.saveState();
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

    this.saveState();
  };

  drawOre = () => {
    const elapsed = this.canvas.millis() - this.swingStart;
    const progress = Math.min(elapsed / BOUNCE_DURATION_MS, 1);
    const yOffset = -Math.sin(progress * Math.PI) * BOUNCE_HEIGHT;

    this.canvas.image(
      this.currentOre.img,
      this.gameState.canvasWidth / 2 - 100,
      this.gameState.canvasHeight / 2 - 100 + yOffset,
      200,
      200,
    );
  };

  isOverBlock = (): boolean => {
    const distanceToOre = this.canvas.dist(
      this.canvas.mouseX,
      this.canvas.mouseY,
      this.gameState.canvasWidth / 2,
      this.gameState.canvasHeight / 2,
    );
    return distanceToOre <= 100;
  };

  orePressed = () => {
    if (this.isOverBlock()) {
      this.swinging = true;
      this.swingStart = this.canvas.millis();
      this.spawnParticles();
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

  initSidebar = () => {
    document
      .getElementById("upgrade-click")!
      .addEventListener("click", this.buyNextPickaxe);
    document
      .getElementById("upgrade-auto")!
      .addEventListener("click", this.buyAutoMiner);
  };

  updateUi = () => {
    document.getElementById("stats")!.textContent = t("minerStats", {
      coins: Math.floor(this.gameState.chips),
      block: this.currentOre.name,
      rarity: t(this.currentOre.rarityKey),
      click: this.currentOre.value * this.currentPickaxe.multiplier,
    });

    document.getElementById("upgrade-click")!.textContent = t("minerUpgrade", {
      cost: this.nextPickaxe.cost,
    });

    document.getElementById("upgrade-auto")!.textContent = t("minerAuto", {
      cost: this.autoUpgradeCost,
    });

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
      this.playSound(this.breakSound);
    }
  };

  private playSound = (audio: HTMLAudioElement): void => {
    audio.currentTime = 0;
    audio.play().catch(() => undefined);
  };
}

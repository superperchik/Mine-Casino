# Bootcamp Team F – Mine Casino
![Mine Casino](logo.png "Mine Casino Logo")

[Play!](https://bootcamp25-team-f.pages.dev/)

![Game Preview Image](preview.png "Mine Casino")

## Introduction

Mine Casino is a browser game built with [p5.js](https://p5js.org/) and TypeScript.
You start by mining a block to earn chips, and as your balance grows you unlock
casino minigames to gamble those chips: Slots, Blackjack, Roulette and a Fortune
Wheel. Progress, player name and a local high-score list are saved in the
browser. The interface is available in English and German.

## Running the game

### Prerequisites

The only thing you need installed is **Node.js 20.19+ (or 22.12+)** – the latest
LTS is the safe choice. `npm` ships with Node, so no separate install is needed.
All other dependencies (Vite, p5.js, TypeScript) are pulled in by `npm install`.

### Start a development server

```bash
cd casino-clicker
npm install        # install dependencies (only needed the first time)
npm run dev        # start the Vite dev server
```

Vite prints a local URL (by default `http://localhost:5173`). Open it in a
browser to play.

> **Note:** opening `index.html` directly from the file system does **not** work.
> The game is TypeScript with module imports and must be served by Vite
> (`npm run dev`) or built first (see below). A blank/black canvas usually means
> the page was opened as a file instead of through the dev server.

### Build a production version

```bash
cd casino-clicker
npm install
npm run build      # type-checks and bundles into casino-clicker/dist
npm run preview    # optional: serve the built dist locally to verify
```

The build output lands in `casino-clicker/dist`. Deploy the contents of that
folder to any static web server. On the `main` branch this happens automatically
via GitLab CI/CD (see `.gitlab-ci.yml`), which builds the project and publishes
it through GitLab Pages.

## Code infrastructure

### Tech stack

- **TypeScript** – all game logic lives in `casino-clicker/src`.
- **Vite** – dev server and bundler. Config in `casino-clicker/vite.config.ts`
  (the `assets/` folder is the public dir, so its files are served from the web
  root, e.g. `assets/images/...` → `/images/...`).
- **p5.js** – rendering and the animation loop on a single `<canvas>`.

### Project layout

```
casino-clicker/
├── index.html              Page shell: canvas holder + sidebar (tabs, buttons, leaderboard)
├── vite.config.ts          Vite config (publicDir = assets)
├── tsconfig.json
├── assets/                 Static files served at the web root
│   ├── images/             Ore and pickaxe sprites (/images/...)
│   ├── audio/              Sound files (/audio/...)
│   └── fonts/
└── src/
    ├── main.ts             Entry point: bootstraps p5, GameState, all minigames, tab navigation
    ├── GameState.ts        Shared state: chips, player name, high scores, localStorage persistence
    ├── styles.css          Layout and theming
    ├── AudioFeedback.ts    Small Web Audio API sound effects (click/win/lose/spin/upgrade)
    ├── i18n/               Translations (en/de) and the t() helper
    └── MiniGames/
        ├── MiniGame.ts     Interface every minigame implements
        ├── Miner.ts        The clicker (mining): pickaxes, ores, particles, custom cursor
        ├── Slots.ts
        ├── Blackjack.ts
        ├── Roulette.ts
        └── FortuneWheel.ts
```

### How it fits together

- `index.html` loads `src/main.ts` as a module.
- `main.ts` creates a `GameState`, a single p5 instance and one object per
  minigame. p5's `draw()` loop clears the canvas each frame and delegates to the
  currently selected game via `gameState.currentGame.displayCanvas()`.
- The sidebar tabs switch `gameState.currentGame`; each game also owns its own
  `*-view` block of buttons in the sidebar.
- Minigames unlock as the chip balance grows (Slots from 1,000, Blackjack and
  Roulette from 10,000, Fortune Wheel from 100,000).

### The MiniGame contract

Every minigame implements the `MiniGame` interface:

```ts
interface MiniGame {
  message: string;
  gameState: GameState;
  canvas: p5;
  sidebarView: HTMLElement;
  sidebarButton: HTMLElement;

  displayCanvas(): void; // called every frame while this game is active
  initSidebar(): void;   // called once to wire up the sidebar buttons
}
```

To add a new minigame: create a class in `src/MiniGames/` implementing this
interface, add its view/tab markup in `index.html`, then instantiate and register
it in `main.ts` (construct it and add a tab click handler that calls `setGame`).

### State and persistence

`GameState` holds `chips` (the currency), the player name and the high-score
list. It is the bridge between minigames – they spend and win chips through
`addCoins(...)`. State is serialized to `localStorage` (key
`mineCasinoProgress`) on every change, so progress survives a reload. The
selected language is stored separately (`mineCasinoLanguage`).

### Internationalization

`src/i18n` contains an English and a German dictionary. UI strings are looked up
with `t("key", { placeholders })`; the language can be switched at runtime via
the dropdown in the sidebar.

## Git workflow

The main version lives on `main`. Each person works in their own branch:

```bash
git checkout -b feature/my-topic
# ... make changes ...
git add .
git commit -m "Briefly describe what was done"
git push -u origin feature/my-topic
```

Before merging, update your branch with `main` and resolve any conflicts
locally, then open a merge request in GitLab targeting `main`.

## Contribution

Lines of code per author (merge commits and the generated `package-lock.json`
excluded):

| Added | Removed | Net  | Author                            |
|-------|---------|------|-----------------------------------|
| 1743  | 119     | 1624 | ivan.poddubnyi@edu.fh-joanneum.at |
| 1416  | 1010    | 406  | stefan.sudy@edu.fh-joanneum.at    |
| 1029  | 148     | 881  | kilian.neumann@edu.fh-joanneum.at |

### Net Summary
* Ivan: **56%**
* Kilian: **30%**
* Stefan: **14%**

Generated with:

```bash
git log --no-merges --numstat --pretty=format:'@%ae' -- . ':(exclude)**/package-lock.json' \
| awk '/^@/{a=substr($0,2);next} NF==3&&$1!="-"{add[a]+=$1;del[a]+=$2} END{for(x in add)printf "%-40s +%d -%d\n",x,add[x],del[x]}'
```


## Team allocation

See [docs/work-plan.md](docs/work-plan.md).

## Documentation

See [docs/requirements.md](docs/requirements.md).

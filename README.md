# Bootcamp Team F - Cookie Casino Clicker

A simple browser game using p5.js for the bootcamp.

## Goal

We are building a cookie clicker with small casino elements:

- Click the cookie and collect coins
- Buy upgrades to get more coins per click or per second
- Casino minigames with risk and chance of winning
- Runnable product and short documentation

## Dependencies

- Node.js
- Vite
- p5.js

## Starting

1. open terminal in ./casion-clicker
2. `npm install` -> install dependencies
3. `npm run dev` -> starts Live Server

## Deploying

1. open terminal in ./casion-clicker
2. `npm install` -> install dependencies
3. `npm run build` -> builds (transpile, package, minimize) project into ./dist
4. deploy ./dist contents to web server of choice

## Git Workflow

The main version lives on `main`.

Each person works in their own branch:

```bash
git checkout -b feature/my-topic
```

Examples:

- `feature/clicker-core`
- `feature/casino-games`
- `feature/ui-docs`

Before pushing:

```bash
# 1. Create and work on your branch
git checkout -b feature/my-topic

# ... make changes ...

# 2. Before merging, update your branch with main and resolve conflicts
git checkout main
git pull origin main
git checkout feature/my-topic
git merge main

# ... resolve conflicts locally if there are any ...

# 3. Push your updated feature branch
git add .
git commit -m "Briefly describe what was done"
git push -u origin feature/my-topic

# 4. Merge your finished branch into main
git checkout main
git merge feature/my-topic
git push origin main
```

## Team Allocation

See [docs/work-plan.md](docs/work-plan.md).

## Documentation

See [docs/requirements.md](docs/requirements.md).

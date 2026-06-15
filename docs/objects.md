
game archtiecture:

above canvas, new div/list of each available game
clicking game will change the currentGame property of the gameState
each game is of interface MiniGame, which defines displayCanvas() and displaySidebar()
insid the draw loop of p5, the displayCanvas() function is called, and inside the function that switches games, the displaySidebar() function is called. the games will get the gamestate in their constructor
these are used to render canvas + sidebar options

# default game: mining

minecraft ore assets
default coal
chance to get better ores
can upgrade pickaxe

click on ore to get coins depending on pickaxe + ore mined



class bla {
  message: string;

  constructor() {
    this.message = "blub";
  }

  blaFunc() {
    console.log(this.message); //undefined
  }

  blaLambda = () => {
    console.log(this.message) //blub
  }
}



# main.ts:
  - const canvas: p5
    - canvas.draw() -> gameState.currentGame.drawCanvas();
                    -> gameState.currentGame.drawUi();
  - const gameState: GameState
    - currentGame: MiniGame:
  - const miner: Miner; (MiniGame)
  - const slots: 
  - const slots: Slots; (MiniGame)
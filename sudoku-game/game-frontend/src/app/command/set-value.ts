import {UndoableCommand} from "interacto";
import {Game} from "../models/game";
import {TileValue} from "../component/grid/grid.component";

export class SetValue extends UndoableCommand {
  private oldValue: TileValue;

  public constructor(private readonly game: Game, private readonly x: number, private readonly y: number, private readonly value: TileValue) {
    super();
  }

  protected override createMemento() {
    this.oldValue = this.game.grid[this.x][this.y].value;
  }

  public override canExecute(): boolean {
    return true; // TODO change this
  }

  protected execution(): void {
    this.game.playMove(this.x, this.y, this.value);
  }

  public redo(): void {
    this.execution();
  }

  public undo(): void {
    this.game.playMove(this.x, this.y, this.oldValue);
  }

  public override getVisualSnapshot(): Promise<HTMLElement> | HTMLElement | undefined {
    return SetValue.getSnapshot(this.game);
  }

  public static getSnapshot(game: Game): HTMLImageElement {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const tileSize = 512/9;
    canvas.width = 512;
    canvas.height = 512;
    ctx.font = '40px Bodo';
    ctx.fillStyle = 'black';

    let risky = false;
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 9; i++) {
        if (game.grid[i][j].suggestionMove.size === 0) {
          risky = true;
        }
      }
    }

    if (risky) {
      ctx.beginPath();
      ctx.fillStyle = 'violet';
      ctx.fillRect(0, 0, 512, 512);
      ctx.stroke();
    }

    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 9; i++) {
        if (game!.grid[i][j].value !== undefined) {

          // tile condition color

          //draw a red square around the tile if it is invalid
          if (game!.grid[i][j].invalidMove){
            ctx.beginPath();
            ctx.fillStyle = 'red';
            ctx.fillRect(i * tileSize, j * tileSize, tileSize, tileSize);
            ctx.stroke();

          }
          // put the last value in green
          if (game!.grid[i][j].lastMove) {
            ctx.fillStyle = 'green';
          }
          else {
            ctx.fillStyle = 'black';
          }

          ctx.fillText(game!.grid[i][j].value!.toString(), i * tileSize+tileSize*0.32, j * tileSize+tileSize*0.7);
        }
      }
    }
    let lineWidth = 1;
    for (let i = 0; i <= 9; i++) {
      ctx.beginPath();
      if (i % 3 === 0) {
        lineWidth = 3;
      } else {
        lineWidth = 1;
      }
      ctx.lineWidth = lineWidth;
      ctx.moveTo(i * tileSize, 0);
      ctx.lineTo(i * tileSize, canvas.height);
      ctx.moveTo(0, i * tileSize);
      ctx.lineTo(canvas.width, i * tileSize);
      ctx.stroke();
    }
    ctx.stroke(); // Draw the content
    const imgCache = new Image();
    imgCache.src = canvas.toDataURL("image/png");
    return imgCache;
  }
}

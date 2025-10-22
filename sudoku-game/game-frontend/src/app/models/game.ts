import {Tile} from "./tile";
import {Score} from "./score";
import {Difficulty, TileValue} from "../service/game-service.service";
import {BehaviorSubject, Observable} from "rxjs";


export class Game {
  private _grid: Tile[][];
  public currentScore: Score = new Score();
  private leaderboard: Score[];
  readonly difficulty: number;
  private HintEnabled: boolean;
  public isValidO: Observable<boolean>
  public isValidB: boolean;

  public isNewGame : boolean;
  public id : number;

  public valueObservable : BehaviorSubject<Tile[][]>;



  constructor(grid: TileValue[][], difficulty: Difficulty, hintEnabled: boolean, name: string,isNewGame : boolean,mapId = 0, leaderboard: Score[] = []) {
    this._grid = new Array(9).fill(undefined).map((_, i) => new Array(9).fill(undefined).map((tile, j) => new Tile(grid[i][j])));
    for (let x = 0; x < 9; x++) {
      for (let y = 0; y < 9; y++) {
        // i do not call playMove because it would increment the score
        this.updateValidity(x,y,this._grid[x][y].value);
        this.computeSuggestion(x,y);
      }
    }
    this._grid[8][8].lastMove = false;
    this.valueObservable = new BehaviorSubject<Tile[][]>(this._grid);
    this.isValidB = this.isValid();
    this.isValidO = new Observable<boolean>(observer => {
      setInterval(() => observer.next(this.isValidB), 500);
    });
    this.difficulty = difficulty;
    this.HintEnabled = hintEnabled;
    this.currentScore = new Score();
    this.setCurrentName(name);
    this.leaderboard = leaderboard;
    this.isNewGame = isNewGame;
    this.id = mapId;

    // for testing we initialize it with a fake leaderboard
    /*
    this.leaderboard.push(new Score("Darth Vader", 100));
    this.leaderboard.push(new Score("Luke Skywalker", 50));
    this.leaderboard.push(new Score("Obi-Wan Kenobi", 25));
    this.leaderboard.push(new Score("Yoda", 10));

     */

  }


  get grid(): Tile[][] {
    return this._grid;
  }

  set grid(value: Tile[][]) {
    this._grid = value;
  }

  isValid() : boolean {
    let isValid : boolean = true;
    this._grid.forEach((row) => { row.forEach((tile) => { isValid = isValid && !tile.invalidMove && tile.value !== undefined})});
    this.isValidB = isValid;
    return isValid;
  }

  hasNoInvalidMove() : boolean {
    let hasNoInvalidMove : boolean = true;
    this._grid.forEach((row) => { row.forEach((tile) => { hasNoInvalidMove &&= !tile.invalidMove})});
    return hasNoInvalidMove;
  }


  updateValidityLine(x:number) : void {
    let counterLine = [0,0,0,0,0,0,0,0,0];

    this._grid[x].forEach((tile) => {
      if (tile.value !== undefined) {
        counterLine[tile.value-1]++;
      }
    });

    this._grid[x].forEach((tile) => {
      if (tile.value === undefined) {
        tile.invalidLine = false;
      } else {
        tile.invalidLine = counterLine[tile.value - 1] > 1;
      }
      tile.invalidMove = tile.invalidLine || tile.invalidColumn || tile.invalidSquare;
    });
  }

  updateValidityColumn(y:number) : void {
    let counterColumn = [0,0,0,0,0,0,0,0,0];
    this._grid.forEach((row) => {
      if (row[y].value !== undefined) {
        counterColumn[(row[y].value!)-1]++;
      }
    });

    this._grid.forEach((row) => {
      if (row[y].value === undefined) {
        row[y].invalidColumn = false;
      } else {
        row[y].invalidColumn = counterColumn[row[y].value! - 1] > 1;
      }
      row[y].invalidMove = row[y].invalidLine || row[y].invalidColumn || row[y].invalidSquare;
    });
  }

  updateValiditySquare(x:number,y:number) : void {
    let counterSquare = [0,0,0,0,0,0,0,0,0];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (this._grid[x - x % 3 + i][y - y % 3 + j].value !== undefined) {
          counterSquare[(this._grid[x - x % 3 + i][y - y % 3 + j].value!)-1]++;
        }
      }
    }

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (this._grid[x - x % 3 + i][y - y % 3 + j].value === undefined) {
          this._grid[x - x % 3 + i][y - y % 3 + j].invalidSquare = false;
        } else {
          this._grid[x - x % 3 + i][y - y % 3 + j].invalidSquare = counterSquare[this._grid[x - x % 3 + i][y - y % 3 + j].value! - 1] > 1;
        }
        this._grid[x - x % 3 + i][y - y % 3 + j].invalidMove = this._grid[x - x % 3 + i][y - y % 3 + j].invalidLine || this._grid[x - x % 3 + i][y - y % 3 + j].invalidColumn || this._grid[x - x % 3 + i][y - y % 3 + j].invalidSquare;
      }
    }


  }

  updateValidity(x:number, y:number,value:TileValue) : void {
    this._grid[x][y].value = value;
    this._grid.forEach((row) => { row.forEach((tile) => tile.lastMove = false)});
    this._grid[x][y].lastMove = true;
    this.updateValidityLine(x);
    this.updateValidityColumn(y);
    this.updateValiditySquare(x,y);
    if (this.isValid()){
      // MEH : do whatever you want when the game is won
    }

  }

  setDifference(A:Set<TileValue>,B:Set<TileValue>) : Set<TileValue> {
    return new Set([...A].filter(x => !B.has(x)));
  }

  setIntersection(A:Set<TileValue>,B:Set<TileValue>) : Set<TileValue> {
    return new Set([...A].filter(x => B.has(x)));
  }

  computeSuggestionsLine(x:number) : void {
    let LineSet = new Set<TileValue>();
    this._grid[x].forEach((tile) => {
      if (tile.value !== undefined) {
        LineSet.add(tile.value);
      }
    });
    this._grid[x].forEach((tile) => {
      if (tile.value === undefined) {
        tile.suggestionLine = this.setDifference(new Set<TileValue>([1,2,3,4,5,6,7,8,9]),LineSet);
      }
      tile.suggestionMove = this.setIntersection(this.setIntersection(tile.suggestionLine,tile.suggestionColumn),tile.suggestionSquare);
    });
  }

  computeSuggestionsColumn(y:number) : void {
    let ColumnSet = new Set<TileValue>();
    this._grid.forEach((row) => {
      if (row[y].value !== undefined) {
        ColumnSet.add(row[y].value);
      }
    });
    this._grid.forEach((row) => {
      if (row[y].value === undefined) {
        row[y].suggestionColumn = this.setDifference(new Set<TileValue>([1,2,3,4,5,6,7,8,9]),ColumnSet);
      }
      row[y].suggestionMove = this.setIntersection(this.setIntersection(row[y].suggestionLine,row[y].suggestionColumn),row[y].suggestionSquare);
    });
  }

  computeSuggestionsSquare(x:number,y:number) : void {
    let SquareSet = new Set<TileValue>();
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (this._grid[x - x % 3 + i][y - y % 3 + j].value !== undefined) {
          SquareSet.add(this._grid[x - x % 3 + i][y - y % 3 + j].value);
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (this._grid[x - x % 3 + i][y - y % 3 + j].value === undefined) {
          this._grid[x - x % 3 + i][y - y % 3 + j].suggestionSquare = this.setDifference(new Set<TileValue>([1,2,3,4,5,6,7,8,9]),SquareSet);
        }
        this._grid[x - x % 3 + i][y - y % 3 + j].suggestionMove = this.setIntersection(this.setIntersection(this._grid[x - x % 3 + i][y - y % 3 + j].suggestionLine,this._grid[x - x % 3 + i][y - y % 3 + j].suggestionColumn),this._grid[x - x % 3 + i][y - y % 3 + j].suggestionSquare);
      }
    }
  }

  computeSuggestion(x:number,y:number){
    this.computeSuggestionsLine(x);
    this.computeSuggestionsColumn(y);
    this.computeSuggestionsSquare(x,y);
  }

  playMove(x:number, y:number,value:TileValue) : void {
    this.updateValidity(x,y,value);
    this.increaseScore(this._grid[x][y]);
    this.computeSuggestion(x,y);
    this.valueObservable.next(this._grid);
  }




  setCurrentName(name: string) {
    this.currentScore.playerName = name;
  }

  getCurrentName() : string {
    return this.currentScore.playerName;
  }

  getCurrentScore() : number {
    return this.currentScore.score;
  }

  getHintEnabled() : boolean {
    return this.HintEnabled;
  }


  increaseScore(tile: Tile) {
    if (!tile.locked) {
      this.currentScore.score++;
    }
  }


  getLeaderboard() : Score[] {
    // return the leaderboard sorted by score : the lowest score is the best
    return this.leaderboard.sort((a,b) => a.score - b.score);
  }





}

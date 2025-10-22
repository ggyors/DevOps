import {TileValue} from "../service/game-service.service";

export class Tile {


  private _value : TileValue;
  lastMove : boolean;
  riskedMove : boolean;
  invalidMove : boolean;
  invalidLine : boolean;
  invalidColumn : boolean;
  invalidSquare : boolean;
  locked : boolean;
  suggestionMove : Set<TileValue>;
  suggestionLine : Set<TileValue>;
  suggestionColumn : Set<TileValue>;
  suggestionSquare : Set<TileValue>;


  constructor(value: number|undefined) {
    this._value = value;
    this.lastMove = false;
    this.riskedMove = false;
    this.invalidMove = false;
    this.invalidLine = false;
    this.invalidColumn = false;
    this.invalidSquare = false;
    this.locked = value !== undefined;
    this.suggestionMove = new Set<TileValue>([1,2,3,4,5,6,7,8,9]);
    this.suggestionLine = new Set<TileValue>([1,2,3,4,5,6,7,8,9]);
    this.suggestionColumn = new Set<TileValue>([1,2,3,4,5,6,7,8,9]);
    this.suggestionSquare = new Set<TileValue>([1,2,3,4,5,6,7,8,9]);
  }


  get value(): TileValue {
    return this._value;
  }

  set value(value: TileValue) {
    this._value = value;
  }




}

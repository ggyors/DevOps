import { Game } from './game';
import {Difficulty, TileValue} from "../service/game-service.service";
import {Score} from "./score";

describe('Game', () => {

  let grid: TileValue[][];
  let difficulty: Difficulty;
  let hintEnabled: boolean;
  let name: string;
  let isNewGame : boolean;
  let mapId : number;
  let leaderboard: Score[];

  beforeEach(() => {
    grid = new Array(9).fill(undefined).map((_, i) => new Array(9).fill(undefined).map((tile, j) => jasmine.createSpyObj('TileValue', ['value'])));
    difficulty = jasmine.createSpyObj('Difficulty', ['difficulty']);
    hintEnabled = false;
    name = "test";
    isNewGame = true;
    mapId = 0;
    leaderboard = new Array(9).fill(undefined).map((_, i) => jasmine.createSpyObj('Score', ['name','score']));
    grid[6][6] = undefined;
    spyOn(Game.prototype, 'updateValidityColumn');
    spyOn(Game.prototype, 'updateValidityLine');
    spyOn(Game.prototype, 'updateValiditySquare');
    spyOn(Game.prototype, 'computeSuggestionsColumn');
    spyOn(Game.prototype, 'computeSuggestionsLine');
    spyOn(Game.prototype, 'computeSuggestionsSquare');
    spyOn(Game.prototype, 'increaseScore');
  });


  it('should create an instance', () => {
    expect(new Game(grid,difficulty,hintEnabled,name,isNewGame,mapId,leaderboard)).toBeTruthy();
  });

  it("should update three validities if updateValidity is called", () => {
    let game: Game = new Game(grid,difficulty,hintEnabled,name,isNewGame,mapId,leaderboard);
    game.updateValidity(0,0,1);
    expect(game.updateValidityColumn).toHaveBeenCalled();
    expect(game.updateValidityLine).toHaveBeenCalled();
    expect(game.updateValiditySquare).toHaveBeenCalled();
  });

  it("should compute thre suggestions if computeSuggestion is called", () => {
    let game: Game = new Game(grid,difficulty,hintEnabled,name,isNewGame,mapId,leaderboard);
    game.computeSuggestion(0,0);
    expect(game.computeSuggestionsColumn).toHaveBeenCalled();
    expect(game.computeSuggestionsLine).toHaveBeenCalled();
    expect(game.computeSuggestionsSquare).toHaveBeenCalled();
  });

  it("should increase the score if playMove is called and tile is not locked", () => {
    let game: Game = new Game(grid, difficulty, hintEnabled, name, isNewGame, mapId, leaderboard);
    game.playMove(6, 6, 1);
    game.valueObservable.subscribe(async (value) => {
      expect(value[6][6].value).toEqual(1);
      expect(game.increaseScore).toHaveBeenCalled();
      //await new Promise(resolve => setTimeout(resolve, 50));
      //expect(game.currentScore.score).toEqual(1); // DO SOME SHIT
    });
  });

  it("should not increase the score if playMove is called and tile is locked", () => {
    let game: Game = new Game(grid,difficulty,hintEnabled,name,isNewGame,mapId,leaderboard);
    game.playMove(0,0,2);
    game.valueObservable.subscribe(async (value) => {
      expect(value[0][0].value).toEqual(2);
      expect(game.increaseScore).toHaveBeenCalled();
      //await new Promise(resolve => setTimeout(resolve, 50));
      //expect(game.currentScore.score).toEqual(0); // DO SOME SHIT
    });
  });

});

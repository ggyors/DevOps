import { SetValue } from './set-value';
import {Game} from "../models/game";
import {TileValue} from "../component/grid/grid.component";




describe('SetValue', () => {

  let game: Game;
  let value: TileValue;
  beforeEach(() => {
    game = jasmine.createSpyObj('Game', ['grid']);
    value = jasmine.createSpyObj('TileValue', ['value']);

  });

  it('should create an instance', () => {
    expect(new SetValue(game,0,0,value)).toBeTruthy();
  });
});

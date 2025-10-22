import { Tile } from './tile';

describe('Tile', () => {
  it('should create an instance', () => {
    expect(new Tile(undefined)).toBeTruthy();
  });

  it('should create an instance with value', () => {
    let tile:Tile = new Tile(1)
    expect(tile).toBeTruthy();
    expect(tile.value).toEqual(1);
  });

  it('should be valid by default and unlocked if undefined', () => {
    let tile:Tile = new Tile(undefined)
    expect(tile).toBeTruthy();
    expect(tile.value).toEqual(undefined);
    expect(tile.lastMove).toEqual(false);
    expect(tile.riskedMove).toEqual(false);
    expect(tile.invalidMove).toEqual(false);
    expect(tile.invalidLine).toEqual(false);
    expect(tile.invalidColumn).toEqual(false);
    expect(tile.invalidSquare).toEqual(false);
    expect(tile.locked).toEqual(false);
    expect(tile.suggestionMove).toEqual(new Set([1,2,3,4,5,6,7,8,9]));
    expect(tile.suggestionLine).toEqual(new Set([1,2,3,4,5,6,7,8,9]));
    expect(tile.suggestionColumn).toEqual(new Set([1,2,3,4,5,6,7,8,9]));
    expect(tile.suggestionSquare).toEqual(new Set([1,2,3,4,5,6,7,8,9]));
  });

  it('should be valid by default and locked if defined', () => {
    let tile:Tile = new Tile(1)
    expect(tile).toBeTruthy();
    expect(tile.value).toEqual(1);
    expect(tile.lastMove).toEqual(false);
    expect(tile.riskedMove).toEqual(false);
    expect(tile.invalidMove).toEqual(false);
    expect(tile.invalidLine).toEqual(false);
    expect(tile.invalidColumn).toEqual(false);
    expect(tile.invalidSquare).toEqual(false);
    expect(tile.locked).toEqual(true);
    expect(tile.suggestionMove).toEqual(new Set([1,2,3,4,5,6,7,8,9]));
    expect(tile.suggestionLine).toEqual(new Set([1,2,3,4,5,6,7,8,9]));
    expect(tile.suggestionColumn).toEqual(new Set([1,2,3,4,5,6,7,8,9]));
    expect(tile.suggestionSquare).toEqual(new Set([1,2,3,4,5,6,7,8,9]));
  });
});

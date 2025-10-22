import { Score } from './score';

describe('Score', () => {
  it('should create an instance', () => {
    expect(new Score()).toBeTruthy();
  });

  it('should create an instance with name and score', () => {
    let player:Score = new Score("test", 0)
    expect(player).toBeTruthy();
    expect(player.playerName).toEqual("test");
    expect(player.score).toEqual(0);
  })
});

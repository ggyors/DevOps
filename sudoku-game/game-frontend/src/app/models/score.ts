export class Score {
  playerName: string;
  score: number;

  constructor(name: string = "", score: number = 0) {
    this.playerName = name;
    this.score = score;
  }
}

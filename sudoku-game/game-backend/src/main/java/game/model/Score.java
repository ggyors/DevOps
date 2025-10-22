package game.model;

public class Score {
    public String playerName;
    public int score;
    public Score(final String playerName, final int score) {
        this.playerName = playerName;
        this.score = score;
    }
    public Score() { }
}

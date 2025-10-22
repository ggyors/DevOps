package game.model;

import java.util.Arrays;
import java.util.Map;
import java.util.stream.Collectors;

public class Grid {

    public static final int MAX_SCORES = 5;
    public int[][] tiles;
    public Score[] leaderboard;
    public int id;
    public String image;

    public Grid() { }

    public Grid(final DTO.SaveGridDTO sgDTO) {
        this.image = sgDTO.image();
        this.tiles = sgDTO.tiles();
        this.leaderboard = new Score[0];
        this.id = -1;
    }

    public Map<String, Integer> leaderboardAsMap() {
        return Arrays.stream(leaderboard).collect(Collectors.toMap(score -> score.playerName, score -> score.score));
    }

    // Return true if the scoreboard have been changed
    public boolean addScore(final Score s) {
        final Map<String, Integer> scoreMap = leaderboardAsMap();
        if (scoreMap.containsKey(s.playerName) && scoreMap.get(s.playerName) < s.score) {
            // We don't change anything since the player already have a better score
            return false;
        }
        // If the leaderboard is already full and the score is worse, we don't add it
        if (leaderboard.length >= MAX_SCORES && scoreMap.values().stream().max(Integer::compareTo).orElse(0) < s.score) {
            return false;
        }
        scoreMap.put(s.playerName, s.score);
        // We sort and keep only MAX_SCORE best scores
        leaderboard = scoreMap.entrySet().stream()
                .sorted(Map.Entry.comparingByValue())
                .limit(MAX_SCORES)
                .map(entry -> new Score(entry.getKey(), entry.getValue()))
                .toArray(Score[]::new);
        return true;
    }

}

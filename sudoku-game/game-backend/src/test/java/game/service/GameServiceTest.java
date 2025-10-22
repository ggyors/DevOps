package game.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import game.model.DTO.SaveGridDTO;
import game.model.Grid;
import game.model.Score;
import org.junit.jupiter.api.*;
import org.mockito.Mockito;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class GameServiceTest {

    private static final Path TEST_STORAGE_PATH = Path.of(".test_storage");
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private GameService gameService;

    @BeforeAll
    void setupClass() throws IOException {
        Files.createDirectories(TEST_STORAGE_PATH);
    }

    @BeforeEach
    void setup() throws IOException {
        gameService = new GameService(TEST_STORAGE_PATH.toString());
    }

    @Test
    void testLoadExistingGrid() {
        int existingId = 1;
        Optional<Grid> result = gameService.loadGrid(existingId);
        assertTrue(result.isPresent());
        assertEquals(existingId, result.get().id);
    }

    @Test
    void testListGrids() {
        var grids = gameService.listGrids();
        assertFalse(grids.isEmpty());
        grids.forEach((id, image) -> {
            assertNotNull(image);
        });
    }

    @Test
    void testSaveGrid() throws IOException {
        SaveGridDTO newGrid = new SaveGridDTO(
                new int[][]{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}},
                "imageString"
        );

        File savedFile = null;
        try {
            int savedGridId = gameService.saveGrid(newGrid);
            savedFile = TEST_STORAGE_PATH.resolve(savedGridId + ".json").toFile();
            assertTrue(savedFile.exists());

            Grid savedGrid = OBJECT_MAPPER.readValue(savedFile, Grid.class);
            assertArrayEquals(newGrid.tiles(), savedGrid.tiles);
            assertEquals(newGrid.image(), savedGrid.image);
        } finally {
            if (savedFile != null && savedFile.exists()) {
                boolean deleted = savedFile.delete();
                assertTrue(deleted);
            }
        }
    }

    @Test
    void testOverwriteGrid() throws IOException {
        Grid originalGrid = OBJECT_MAPPER.readValue(TEST_STORAGE_PATH.resolve("1.json").toFile(), Grid.class);
        originalGrid.tiles = new int[][]{{9, 8, 7}, {6, 5, 4}, {3, 2, 1}};
        gameService.overwriteGrid(originalGrid);
        Grid overwrittenGrid = OBJECT_MAPPER.readValue(TEST_STORAGE_PATH.resolve("1.json").toFile(), Grid.class);
        assertArrayEquals(originalGrid.tiles, overwrittenGrid.tiles);
    }

    @Test
    void testSubmitScore() throws IOException {
        int gridId = 1;
        Score newScore = new Score("NewPlayer", 120);

        boolean updated = gameService.submitScore(newScore, gridId);
        assertTrue(updated);

        Grid updatedGrid = OBJECT_MAPPER.readValue(TEST_STORAGE_PATH.resolve(gridId + ".json").toFile(), Grid.class);

        System.out.println("Leaderboard après soumission :");
        for (Score score : updatedGrid.leaderboard) {
            System.out.println(score.playerName + " : " + score.score);
        }

        boolean newPlayerExists = Arrays.stream(updatedGrid.leaderboard)
                .anyMatch(score -> "NewPlayer".equals(score.playerName) && score.score == 120);
        assertTrue(newPlayerExists);

        for (int i = 0; i < updatedGrid.leaderboard.length - 1; i++) {
            assertTrue(updatedGrid.leaderboard[i].score <= updatedGrid.leaderboard[i + 1].score);
        }
    }
    @Test
    void testSubmitScoreToNonExistentGrid() {
        int nonExistentGridId = 999; // Assurez-vous que cet ID n'existe pas
        Score newScore = new Score("zaknd", 100);

        boolean updated = gameService.submitScore(newScore, nonExistentGridId);
        assertFalse(updated);
    }
    @Test
    void testSubmitScoreToFullLeaderboard() throws IOException {
        int gridId = 4;
        Score newScore = new Score("Zak1", 140);

        boolean updated = gameService.submitScore(newScore, gridId);
        assertTrue(updated);
        Grid updatedGrid = OBJECT_MAPPER.readValue(TEST_STORAGE_PATH.resolve(gridId + ".json").toFile(), Grid.class);
        boolean newPlayerExists = Arrays.stream(updatedGrid.leaderboard)
                .anyMatch(score -> "Zak1".equals(score.playerName) && score.score == 140);
        assertFalse(newPlayerExists);

    }
    @Test
    void testSubmitScoreWhenLeaderboardIsFullAndScoreIsLowerOrEqual() throws IOException {
        int gridId = 4;
        Score newScore = new Score("Zak2", 500);
        boolean updated = gameService.submitScore(newScore, gridId);
        assertTrue(updated);
        Grid updatedGrid = OBJECT_MAPPER.readValue(TEST_STORAGE_PATH.resolve(gridId + ".json").toFile(), Grid.class);
        boolean newPlayerExists = Arrays.stream(updatedGrid.leaderboard)
                .anyMatch(score -> "Zak2".equals(score.playerName) && score.score == 500);
        assertFalse(newPlayerExists);
    }

    @Test
    void testLoadGridIOException() throws Exception {
        ObjectMapper mockObjectMapper = Mockito.mock(ObjectMapper.class);
        GameService mockGameService = new GameService(TEST_STORAGE_PATH.toString());
        ReflectionTestUtils.setField(mockGameService, "objectMapper", mockObjectMapper);

        int invalidId = 99999;
        Mockito.when(mockObjectMapper.readValue(Mockito.any(File.class), Mockito.eq(Grid.class)))
                .thenThrow(new IOException("Simulated exception"));

        Optional<Grid> result = mockGameService.loadGrid(invalidId);

        assertTrue(result.isEmpty());
    }
    @Test
    void testListGridsHandlesNull() throws IOException {
        // Créer un fichier JSON invalide dans le répertoire de test
        Path invalidFilePath = TEST_STORAGE_PATH.resolve("invalid-grid.json");
        Files.write(invalidFilePath, "Invalid JSON content".getBytes());

        // Appeler listGrids et s'assurer qu'il ignore les fichiers non valides
        var grids = gameService.listGrids();

        // Vérifier que la liste est bien générée même avec un fichier invalide
        assertNotNull(grids);
        assertFalse(grids.containsKey(null));
        assertFalse(grids.values().contains(null));

        // Nettoyer après le test
        Files.deleteIfExists(invalidFilePath);
    }


}

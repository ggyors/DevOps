package game.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import game.model.DTO.SaveGridDTO;
import game.model.Grid;
import game.model.Score;
import io.micrometer.core.annotation.Counted;
import io.micrometer.core.annotation.Timed;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class GameService {

    public static final String DEFAULT_BASE_PATH = "back_storage_demo";
    private Path basePath;

    private int maxId;

    // Used to (un)marshall JSON files
    final ObjectMapper objectMapper = new ObjectMapper();

    @Timed(value = "game.loadGrid.timer", description = "Time taken to load a grid")
    @Counted(value = "game.loadGrid.count", description = "Count of grid load operations")
    public Optional<Grid> loadGrid(final int id) {
        try {
            return Optional.of(objectMapper.readValue(fileFromId(id), Grid.class));
        } catch (IOException e) {
            return Optional.empty();
        }
    }

    public GameService(final String basePath) {
        this.basePath = Path.of(basePath);
        maxId = findHighestId();
        System.out.println("Found max ID: " + maxId);
    }

    public GameService() {
        this(DEFAULT_BASE_PATH);
    }

    @Timed(value = "game.saveGrid.timer", description = "Time taken to save a grid")
    @Counted(value = "game.saveGrid.count", description = "Count of grid save operations")
    public int saveGrid(final SaveGridDTO gridToSave) {
        final Grid newGrid = new Grid(gridToSave);
        newGrid.id = maxId;
        try {
            objectMapper.writeValue(fileFromId(maxId), newGrid);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
        return maxId++;
    }

    public void overwriteGrid(final Grid grid) {
        try {
            objectMapper.writeValue(fileFromId(grid.id), grid);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }
    @Timed(value = "game.submitScore.timer", description = "Time taken to submit a score")
    @Counted(value = "game.submitScore.count", description = "Count of score submissions")
    public boolean submitScore(final Score score, final int id) {
        final Optional<Grid> grid = loadGrid(id);
        if (grid.isEmpty()) {
            return false;
        }
        if (grid.get().addScore(score)) {
            // True if the scoreboard has been updated
            overwriteGrid(grid.get());
        }
        return true;
    }

    @Timed(value = "game.listGrids.timer", description = "Time taken to list all grids")
    @Counted(value = "game.listGrids.count", description = "Count of grid list operations")
    public Map<Integer, String> listGrids() {
        try {
            return Files.list(basePath)
                    .filter(file -> !Files.isDirectory(file))
                    .map(Path::toFile)
                    .map(file -> {
                        try {
                            return objectMapper.readValue(file, Grid.class);
                        } catch (IOException e) {
                            return null;
                        }
                    })
                    .filter(Objects::nonNull)
                    .collect(Collectors.toMap(data -> data.id, data -> data.image));
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    private int findHighestId() {
        try {
            return Files.list(basePath)
                    .filter(file -> !Files.isDirectory(file))
                    .filter(file -> file.toString().endsWith(".json")) // WARNING: toString() must be used otherwise, it will use the endsWith from the File class and will ignore the extension!
                    .map(Path::getFileName)
                    .map(Path::toString)
                    .map(name -> Integer.parseInt(name.split("\\.")[0]))
                    .max(Comparator.comparing(Integer::intValue)).orElse(-1) + 1;
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    private File fileFromId(final int id) {
        return new File(basePath + "/" + id + ".json");
    }

}

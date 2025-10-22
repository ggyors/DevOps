package game.controller;

import game.model.DTO.SaveGridDTO;
import game.model.DTO.GridListDTO;
import game.model.Grid;
import game.model.Score;
import game.service.GameService;
import io.micrometer.core.annotation.Counted;
import io.micrometer.core.annotation.Timed;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

@RestController
@RequestMapping("api/v1")
public class GameControllerV1 {

    private final GameService gs;

    public GameControllerV1(final GameService gameService) {
        super();
        this.gs = gameService;
    }
    @Timed(value = "controller.getGrid.timer", description = "Time taken to get a grid by ID")
    @Counted(value = "controller.getGrid.count", description = "Count of getGrid requests")
    @GetMapping(path = "grids/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Grid> getGrid(@PathVariable final int id) {
        final Optional<Grid> grid = gs.loadGrid(id);
        return grid.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @Timed(value = "controller.getGridList.timer", description = "Time taken to get grid list")
    @Counted(value = "controller.getGridList.count", description = "Count of getGridList requests")
    @GetMapping(path = "grids", produces = MediaType.APPLICATION_JSON_VALUE)
    public GridListDTO[] getGridList() {
        return gs.listGrids().entrySet().stream()
                .map(mapEntry -> new GridListDTO(mapEntry.getKey(), mapEntry.getValue()))
                .toArray(GridListDTO[]::new);
    }

    @Timed(value = "controller.addScore.timer", description = "Time taken to add a score")
    @Counted(value = "controller.addScore.count", description = "Count of addScore requests")
    @RequestMapping(path = "submitScore", method = RequestMethod.POST, consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Void> addScore(@RequestParam("id") final int id, @RequestBody final Score score) {
        return (gs.submitScore(score, id)) ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }

    @Timed(value = "controller.addGrid.timer", description = "Time taken to add a grid")
    @Counted(value = "controller.addGrid.count", description = "Count of addGrid requests")
    @PostMapping(path = "saveGrid", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Integer> addGrid(@RequestBody final SaveGridDTO grid) {
        if (grid.tiles() == null || grid.image() == null) {
            return ResponseEntity.badRequest().body(-1);
        }
        return ResponseEntity.ok(gs.saveGrid(grid));
    }

}

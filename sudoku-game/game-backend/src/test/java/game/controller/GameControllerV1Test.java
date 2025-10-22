package game.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import game.controller.GameControllerV1;
import game.model.DTO.SaveGridDTO;
import game.model.Grid;
import game.model.Score;
import game.service.GameService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(GameControllerV1.class)
class GameControllerV1Test {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private GameService gameService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testGetGridFound() throws Exception {
        Grid grid = new Grid();
        grid.id = 1;

        Mockito.when(gameService.loadGrid(1)).thenReturn(Optional.of(grid));

        mockMvc.perform(get("/api/v1/grids/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void testGetGridNotFound() throws Exception {
        Mockito.when(gameService.loadGrid(1)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/v1/grids/1"))
                .andExpect(status().isNotFound());
    }

    @Test
    void testGetGridList() throws Exception {
        Mockito.when(gameService.listGrids()).thenReturn(Map.of(1, "imageString"));

        mockMvc.perform(get("/api/v1/grids"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].image").value("imageString"));
    }

    @Test
    void testSubmitScoreSuccess() throws Exception {
        Score score = new Score("Player1", 100);

        Mockito.when(gameService.submitScore(Mockito.any(Score.class), Mockito.eq(1)))
                .thenReturn(true);

        mockMvc.perform(post("/api/v1/submitScore")
                        .param("id", "1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(score)))
                .andExpect(status().isOk());
    }


    @Test
    void testSubmitScoreNotFound() throws Exception {
        Score score = new Score("Player1", 100);

        Mockito.when(gameService.submitScore(eq(score), eq(1))).thenReturn(false);

        mockMvc.perform(post("/api/v1/submitScore")
                        .param("id", "1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(score)))
                .andExpect(status().isNotFound());
    }

    @Test
    void testAddGridSuccess() throws Exception {
        SaveGridDTO saveGridDTO = new SaveGridDTO(
                new int[][]{{1, 2}, {3, 4}},
                "imageString"
        );

        Mockito.when(gameService.saveGrid(any(SaveGridDTO.class))).thenReturn(1);

        mockMvc.perform(post("/api/v1/saveGrid")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(saveGridDTO)))
                .andExpect(status().isOk())
                .andExpect(content().string("1"));
    }

    @Test
    void testAddGridBadRequest() throws Exception {
        SaveGridDTO saveGridDTO = new SaveGridDTO(
                null,
                "imageString"
        );

        mockMvc.perform(post("/api/v1/saveGrid")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(saveGridDTO)))
                .andExpect(status().isBadRequest());
    }
}

package game.model;

public class DTO {
    public record GridListDTO(
        int id,
        String image
    ) { }

    public record SaveGridDTO(
            int[][] tiles,
            String image
    ) { }
}

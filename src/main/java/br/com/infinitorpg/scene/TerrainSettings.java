package br.com.infinitorpg.scene;

public record TerrainSettings(
        int width,
        int depth,
        Surface surface,
        boolean gridVisible,
        Boolean snapEnabled,
        boolean gridOnTv,
        float cellSize,
        String gridStyle
) {

    public TerrainSettings(int width, int depth, Surface surface, boolean gridVisible) {
        this(width, depth, surface, gridVisible, null, gridVisible, 1f, "Suave");
    }

    public boolean snapping() { return snapEnabled == null ? gridVisible : snapEnabled; }

    public enum Surface {
        CONCRETE,
        WOOD,
        GRASS,
        DARK
    }

    public TerrainSettings {
        if (!Float.isFinite(cellSize) || cellSize < .5f || cellSize > 10f) cellSize = 1f;
        if (gridStyle == null) gridStyle = "Suave";
        if (width < 10 || width > 200 || width % 2 != 0) {
            throw new IllegalArgumentException(
                    "A largura deve ser um número par entre 10 e 200."
            );
        }

        if (depth < 10 || depth > 200 || depth % 2 != 0) {
            throw new IllegalArgumentException(
                    "O comprimento deve ser um número par entre 10 e 200."
            );
        }

        if (surface == null) {
            throw new IllegalArgumentException(
                    "Escolha o tipo de chão."
            );
        }
    }

    public static TerrainSettings defaults() {
        return new TerrainSettings(
                20,
                20,
                Surface.CONCRETE,
                true
        );
    }
}
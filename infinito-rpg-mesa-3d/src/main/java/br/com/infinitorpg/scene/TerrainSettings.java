package br.com.infinitorpg.scene;

public record TerrainSettings(
        int width,
        int depth,
        Surface surface,
        boolean gridVisible
) {

    public enum Surface {
        CONCRETE,
        WOOD,
        GRASS,
        DARK
    }

    public TerrainSettings {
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
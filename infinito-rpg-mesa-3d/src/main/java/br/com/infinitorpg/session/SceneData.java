package br.com.infinitorpg.session;

import br.com.infinitorpg.scene.TerrainSettings;

import java.util.List;

public record SceneData(
        int version,
        String name,
        CameraData camera,
        boolean tokensVisible,
        List<TokenPlacement> tokens,
        List<ObjectPlacement> objects,
        TerrainSettings terrain
) {

    public SceneData {
        if (version != 1) {
            throw new IllegalArgumentException(
                    "Versão de cena não suportada: " + version
            );
        }

        requireText(name);

        if (camera == null || tokens == null) {
            throw new IllegalArgumentException(
                    "Câmera e tokens são obrigatórios."
            );
        }

        tokens = List.copyOf(tokens);
        objects = objects == null ? List.of() : List.copyOf(objects);

        terrain = terrain == null
                ? new TerrainSettings(
                12, 10,
                TerrainSettings.Surface.CONCRETE,
                true
        )
                : terrain;
    }

    public SceneData(
            int version,
            String name,
            CameraData camera,
            boolean tokensVisible,
            List<TokenPlacement> tokens,
            List<ObjectPlacement> objects
    ) {
        this(
                version, name, camera, tokensVisible,
                tokens, objects, null
        );
    }

    public SceneData(
            int version,
            String name,
            CameraData camera,
            boolean tokensVisible,
            List<TokenPlacement> tokens
    ) {
        this(
                version, name, camera, tokensVisible,
                tokens, List.of(), null
        );
    }

    public record CameraData(
            float x,
            float y,
            float z,
            float rotationX,
            float rotationY,
            float rotationZ,
            float rotationW
    ) {
        public CameraData {
            requireFinite(x, y, z);
            requireRotation(
                    rotationX, rotationY, rotationZ, rotationW
            );
        }
    }

    public record TokenPlacement(
            String tokenId,
            float x,
            float y,
            float z,
            float scale,
            boolean hidden
    ) {
        public TokenPlacement {
            requireText(tokenId);
            requireFinite(x, y, z, scale);

            if (scale <= 0f) {
                throw new IllegalArgumentException(
                        "A escala deve ser positiva."
                );
            }
        }

        public TokenPlacement(
                String tokenId,
                float x,
                float y,
                float z,
                float scale
        ) {
            this(tokenId, x, y, z, scale, false);
        }
    }

    public enum ObjectType {
        BLOCK,
        PNG_STANDING,
        PNG_FLOOR,
        GLB,
        WALL
    }

    public record WallDimensions(
            float length,
            float height,
            float thickness
    ) {
        public WallDimensions {
            requireFinite(length, height, thickness);

            if (length <= 0f || height <= 0f || thickness <= 0f) {
                throw new IllegalArgumentException(
                        "Dimensões da parede inválidas."
                );
            }
        }
    }

    public record ObjectPlacement(
            ObjectType type,
            String name,
            String fileName,
            float size,
            float x,
            float y,
            float z,
            float rotationX,
            float rotationY,
            float rotationZ,
            float rotationW,
            float scale,
            boolean hidden,
            WallDimensions wall
    ) {
        public ObjectPlacement {
            if (type == null) {
                throw new IllegalArgumentException(
                        "O tipo do objeto é obrigatório."
                );
            }

            requireText(name);
            requireFinite(size, x, y, z, scale);
            requireRotation(
                    rotationX, rotationY, rotationZ, rotationW
            );

            if (size <= 0f || scale <= 0f) {
                throw new IllegalArgumentException(
                        "Tamanho e escala devem ser positivos."
                );
            }

            if (type == ObjectType.GLB
                    || type == ObjectType.PNG_STANDING
                    || type == ObjectType.PNG_FLOOR) {
                requireText(fileName);
            }

            if (type == ObjectType.WALL && wall == null) {
                throw new IllegalArgumentException(
                        "As dimensões da parede são obrigatórias."
                );
            }
        }

        public ObjectPlacement(
                ObjectType type,
                String name,
                String fileName,
                float size,
                float x,
                float y,
                float z,
                float rotationX,
                float rotationY,
                float rotationZ,
                float rotationW,
                float scale,
                boolean hidden
        ) {
            this(
                    type, name, fileName, size,
                    x, y, z,
                    rotationX, rotationY, rotationZ, rotationW,
                    scale, hidden, null
            );
        }
    }

    private static void requireText(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(
                    "Um campo obrigatório está vazio."
            );
        }
    }

    private static void requireRotation(
            float x, float y, float z, float w
    ) {
        requireFinite(x, y, z, w);

        double lengthSquared =
                (double) x * x
                        + (double) y * y
                        + (double) z * z
                        + (double) w * w;

        if (Math.abs(lengthSquared - 1.0) > 0.01) {
            throw new IllegalArgumentException(
                    "A rotação deve estar normalizada."
            );
        }
    }

    private static void requireFinite(float... values) {
        for (float value : values) {
            if (!Float.isFinite(value)) {
                throw new IllegalArgumentException(
                        "A cena contém um número inválido."
                );
            }
        }
    }
}
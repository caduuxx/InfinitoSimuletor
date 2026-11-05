package br.com.infinitorpg.session;

import java.util.List;

public record SceneData(
        int version,
        String name,
        CameraData camera,
        boolean tokensVisible,
        List<TokenPlacement> tokens,
        List<ObjectPlacement> objects
) {

    public SceneData {
        if (version != 1) {
            throw new IllegalArgumentException(
                    "Versão de cena não suportada: " + version
            );
        }

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "O nome da cena é obrigatório."
            );
        }

        if (camera == null || tokens == null) {
            throw new IllegalArgumentException(
                    "Câmera e lista de tokens são obrigatórias."
            );
        }

        tokens = List.copyOf(tokens);

        // Cenas antigas não possuem esta lista.
        objects = objects == null ? List.of() : List.copyOf(objects);
    }

    public SceneData(
            int version,
            String name,
            CameraData camera,
            boolean tokensVisible,
            List<TokenPlacement> tokens
    ) {
        this(version, name, camera, tokensVisible, tokens, List.of());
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
        GLB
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
            boolean hidden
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

            if (type != ObjectType.BLOCK) {
                requireText(fileName);
            }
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
            float x,
            float y,
            float z,
            float w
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
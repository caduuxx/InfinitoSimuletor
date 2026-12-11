package br.com.infinitorpg.session;

import br.com.infinitorpg.scene.TerrainSettings;
import br.com.infinitorpg.scene.EnvironmentSettings;

import java.util.List;

public record SceneData(
        int version,
        String name,
        CameraData camera,
        boolean tokensVisible,
        List<TokenPlacement> tokens,
        List<ObjectPlacement> objects,
        TerrainSettings terrain,
        EnvironmentSettings environment,
        DirectionData direction
) {

    public record Moment(CameraData camera, EnvironmentSettings environment,
                         br.com.infinitorpg.scene.AtmosphereEffects.Snapshot atmosphere,
                         String revealToken, boolean rift, boolean staged) {
        public Moment(CameraData camera, EnvironmentSettings environment,
                      br.com.infinitorpg.scene.AtmosphereEffects.Snapshot atmosphere) {
            this(camera, environment, atmosphere, null, false, false);
        }
    }

    public record RevealGroup(float x, float z, float width, float depth, boolean hidden, Float coverBase, Float coverHeight) {
        public RevealGroup(float x, float z, float width, float depth, boolean hidden) {
            this(x, z, width, depth, hidden, null, null);
        }
        public boolean contains(float px, float pz) {
            return Math.abs(px - x) <= width / 2 && Math.abs(pz - z) <= depth / 2;
        }
    }

    public record Clue(String title, String text, String image, String objectId, boolean revealed) {}

    public record DirectionData(br.com.infinitorpg.scene.AtmosphereEffects.Snapshot atmosphere,
                                java.util.Map<String, Moment> moments, java.util.Map<String, RevealGroup> groups, List<Clue> clues,
                                java.util.Map<String, EnvironmentSettings> environmentPresets) {
        public DirectionData {
            environmentPresets = environmentPresets == null ? java.util.Map.of()
                    : java.util.Collections.unmodifiableMap(new java.util.LinkedHashMap<>(environmentPresets));
            clues = clues == null ? List.of() : List.copyOf(clues);
            groups = groups == null ? java.util.Map.of()
                    : java.util.Collections.unmodifiableMap(new java.util.LinkedHashMap<>(groups));
            moments = moments == null ? java.util.Map.of()
                    : java.util.Collections.unmodifiableMap(new java.util.LinkedHashMap<>(moments));
        }
    }

    public SceneData(int version, String name, CameraData camera, boolean tokensVisible,
                     List<TokenPlacement> tokens, List<ObjectPlacement> objects,
                     TerrainSettings terrain, EnvironmentSettings environment) {
        this(version, name, camera, tokensVisible, tokens, objects, terrain, environment, null);
    }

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
        if (environment == null) {
            boolean house = objects.stream().anyMatch(object ->
                    object.fileName() != null && object.fileName().startsWith("map01-"));
            environment = house ? EnvironmentSettings.house() : EnvironmentSettings.defaults();
        }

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
                tokens, objects, null, null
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
                tokens, List.of(), null, null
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
            boolean hidden,
            boolean alternate,
            br.com.infinitorpg.token.CharacterToken.NameMode nameMode,
            float baseWidth,
            boolean hiddenFromTv,
            String marker,
            String displayName,
            boolean down,
            String variant,
            float heading
    ) {
        public TokenPlacement {
            requireText(tokenId);
            requireFinite(x, y, z, scale, heading);

            if (scale <= 0f) {
                throw new IllegalArgumentException(
                        "A escala deve ser positiva."
                );
            }
        }

        public TokenPlacement(String tokenId, float x, float y, float z, float scale, boolean hidden) {
            this(tokenId, x, y, z, scale, hidden, false, null, 0, false, null, null, false, null, 0f);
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
        WALL, ROOF, GABLE_ROOF, FLAT_ROOF, DOOR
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

    public record DoorSettings(boolean reverse, br.com.infinitorpg.model.InteractiveDoor.State state) {}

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
            WallDimensions wall,
            String texture,
            String texturePatches,
            String clueObjectId,
            List<Integer> removedComponents,
            List<br.com.infinitorpg.model.SceneObject.ComponentEdit> componentEdits,
            DoorSettings door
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

            if ((type == ObjectType.WALL || type == ObjectType.ROOF || type == ObjectType.GABLE_ROOF
                    || type == ObjectType.FLAT_ROOF || type == ObjectType.DOOR) && wall == null) {
                throw new IllegalArgumentException(
                        "As dimensões da parede são obrigatórias."
                );
            }
        }

        public ObjectPlacement(ObjectType type, String name, String fileName, float size,
                               float x, float y, float z, float rotationX, float rotationY,
                               float rotationZ, float rotationW, float scale, boolean hidden, WallDimensions wall) {
            this(type, name, fileName, size, x, y, z, rotationX, rotationY, rotationZ, rotationW,
                    scale, hidden, wall, null, null, null, null, null, null);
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
                    scale, hidden, null, null, null, null, null, null, null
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
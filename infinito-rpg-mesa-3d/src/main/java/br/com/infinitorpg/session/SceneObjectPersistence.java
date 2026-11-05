package br.com.infinitorpg.session;

import br.com.infinitorpg.model.ImageObject;
import br.com.infinitorpg.model.SceneObject;
import br.com.infinitorpg.model.WallSegment;
import com.jme3.app.SimpleApplication;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Quaternion;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;
import com.jme3.scene.shape.Box;
import com.jme3.scene.shape.Quad;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

public final class SceneObjectPersistence {

    private final SimpleApplication app;

    private final Path modelsDirectory;
    private final Path imagesDirectory;

    public SceneObjectPersistence(SimpleApplication app) {
        this.app = app;

        Path directory = Path.of(
                System.getProperty("user.home"),
                "InfinitoRPG"
        ).toAbsolutePath().normalize();

        modelsDirectory = directory.resolve("models");
        imagesDirectory = directory.resolve("objects-images");
    }

    private Node objectRoot() throws IOException {
        Spatial root = app.getRootNode().getChild(
                "Objetos do cenario"
        );

        if (!(root instanceof Node node)) {
            throw new IOException(
                    "O editor de objetos não está disponível."
            );
        }

        return node;
    }

    public List<SceneData.ObjectPlacement> capture()
            throws IOException {

        List<SceneData.ObjectPlacement> result = new ArrayList<>();

        for (Spatial object : objectRoot().getChildren()) {
            SceneData.ObjectType type;
            SceneData.WallDimensions wallDimensions = null;

            String fileName = null;
            float size = 1f;

            if (object instanceof WallSegment wall) {
                type = SceneData.ObjectType.WALL;

                wallDimensions = new SceneData.WallDimensions(
                        wall.length(),
                        wall.height(),
                        wall.thickness()
                );

            } else if (object instanceof ImageObject image) {
                type = image.orientation() == ImageObject.Orientation.FLOOR
                        ? SceneData.ObjectType.PNG_FLOOR
                        : SceneData.ObjectType.PNG_STANDING;

                Path file = image.imagePath()
                        .toAbsolutePath()
                        .normalize();

                if (!imagesDirectory.equals(file.getParent())) {
                    throw new IOException(
                            "Imagem fora da pasta do aplicativo."
                    );
                }

                fileName = file.getFileName().toString();

                Spatial sprite = image.getChild("Imagem do objeto");

                if (!(sprite instanceof Geometry geometry)
                        || !(geometry.getMesh() instanceof Quad quad)) {
                    throw new IOException(
                            "Não foi possível identificar o PNG."
                    );
                }

                size = quad.getHeight();

            } else if (object instanceof SceneObject model) {
                type = SceneData.ObjectType.GLB;
                fileName = model.modelAsset();
                size = model.objectScale();

            } else if (isBlock(object)) {
                type = SceneData.ObjectType.BLOCK;

            } else {
                throw new IOException(
                        "Objeto sem suporte: " + object.getName()
                );
            }

            var position = object.getLocalTranslation();
            var rotation = object.getLocalRotation();
            var scale = object.getLocalScale();

            if (Math.abs(scale.x - scale.y) > 0.0001f
                    || Math.abs(scale.x - scale.z) > 0.0001f) {
                throw new IOException(
                        "O salvamento aceita apenas escala uniforme."
                );
            }

            result.add(
                    new SceneData.ObjectPlacement(
                            type,
                            object.getName(),
                            fileName,
                            size,
                            position.x,
                            position.y,
                            position.z,
                            rotation.getX(),
                            rotation.getY(),
                            rotation.getZ(),
                            rotation.getW(),
                            scale.x,
                            object.getLocalCullHint()
                                    == Spatial.CullHint.Always,
                            wallDimensions
                    )
            );
        }

        return List.copyOf(result);
    }

    public List<Spatial> prepare(
            List<SceneData.ObjectPlacement> entries
    ) throws IOException {
        for (var entry : entries) {
            switch (entry.type()) {
                case GLB -> resolveFile(
                        modelsDirectory, entry.fileName(), ".glb"
                );

                case PNG_STANDING, PNG_FLOOR -> resolveFile(
                        imagesDirectory, entry.fileName(), ".png"
                );

                case BLOCK, WALL -> {
                }
            }
        }

        List<Spatial> restored = new ArrayList<>();

        for (var entry : entries) {
            Spatial object;

            switch (entry.type()) {
                case BLOCK -> object = createBlock(entry.name());

                case WALL -> object = new WallSegment(
                        app.getAssetManager(),
                        entry.name(),
                        entry.wall().length(),
                        entry.wall().height(),
                        entry.wall().thickness()
                );

                case GLB -> object = new SceneObject(
                        app.getAssetManager(),
                        entry.name(),
                        entry.fileName(),
                        entry.size()
                );

                case PNG_STANDING, PNG_FLOOR -> {
                    ImageObject.Orientation orientation =
                            entry.type() == SceneData.ObjectType.PNG_FLOOR
                                    ? ImageObject.Orientation.FLOOR
                                    : ImageObject.Orientation.STANDING;

                    object = new ImageObject(
                            app.getAssetManager(),
                            entry.name(),
                            resolveFile(
                                    imagesDirectory,
                                    entry.fileName(),
                                    ".png"
                            ),
                            entry.size(),
                            orientation
                    );
                }

                default -> throw new IOException(
                        "Tipo de objeto não reconhecido."
                );
            }

            object.setLocalTranslation(
                    entry.x(), entry.y(), entry.z()
            );

            object.setLocalRotation(
                    new Quaternion(
                            entry.rotationX(),
                            entry.rotationY(),
                            entry.rotationZ(),
                            entry.rotationW()
                    ).normalizeLocal()
            );

            object.setLocalScale(entry.scale());

            object.setCullHint(
                    entry.hidden()
                            ? Spatial.CullHint.Always
                            : Spatial.CullHint.Inherit
            );

            restored.add(object);
        }

        return restored;
    }

    public void replace(List<Spatial> restored) throws IOException {
        Node root = objectRoot();
        root.detachAllChildren();

        for (Spatial object : restored) {
            root.attachChild(object);
        }
    }

    private boolean isBlock(Spatial object) {
        if (object.getClass() != Node.class) {
            return false;
        }

        Node node = (Node) object;

        return node.getQuantity() == 1
                && node.getChild("Geometria") instanceof Geometry geometry
                && geometry.getMesh() instanceof Box;
    }

    private Node createBlock(String name) {
        Node block = new Node(name);

        Geometry geometry = new Geometry(
                "Geometria",
                new Box(0.5f, 0.5f, 0.5f)
        );

        Material material = new Material(
                app.getAssetManager(),
                "Common/MatDefs/Light/Lighting.j3md"
        );

        material.setBoolean("UseMaterialColors", true);

        material.setColor(
                "Diffuse",
                new ColorRGBA(0.45f, 0.32f, 0.20f, 1f)
        );

        material.setColor("Ambient", ColorRGBA.White);

        geometry.setMaterial(material);
        geometry.setLocalTranslation(0f, 0.5f, 0f);

        block.attachChild(geometry);
        return block;
    }

    private Path resolveFile(
            Path directory,
            String fileName,
            String extension
    ) throws IOException {
        if (fileName == null || fileName.isBlank()) {
            throw new IOException("Arquivo não informado.");
        }

        Path file = directory.resolve(fileName).normalize();

        if (!directory.equals(file.getParent())
                || !fileName.endsWith(extension)
                || Files.isSymbolicLink(file)
                || !Files.isRegularFile(file)) {
            throw new IOException(
                    "Arquivo ausente ou inválido: " + fileName
            );
        }

        return file;
    }
}
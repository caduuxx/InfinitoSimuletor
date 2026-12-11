package br.com.infinitorpg.model;

import br.com.infinitorpg.ui.NativeFileDialog;

import br.com.infinitorpg.scene.GroundScene;
import br.com.infinitorpg.scene.Map01Assets;
import br.com.infinitorpg.Main;
import com.jme3.asset.plugins.FileLocator;
import com.jme3.collision.CollisionResults;
import com.jme3.font.BitmapText;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.FastMath;
import com.jme3.math.Ray;
import com.jme3.math.Vector2f;
import com.jme3.math.Vector3f;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;
import com.jme3.scene.shape.Box;

import javax.imageio.ImageIO;

import javax.swing.SwingUtilities;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;

public final class ObjectEditor {

    private final Main app;

    private final Node objects = new Node("Objetos do cenario");
    private final Node interfaceNode = new Node("Interface de objetos");

    private final List<Button> buttons = new ArrayList<>();
    private final AtomicBoolean importing = new AtomicBoolean();

    private final Consumer<Boolean> onImporting;
    private final Runnable onOpen;
    private final Consumer<String> onStatus;

    private final Path modelsDirectory;
    private final Path imagesDirectory;

    private Spatial selected;
    private Geometry selectedComponent;
    private boolean componentMode;
    private boolean placing;
    private String search = "";
    private Geometry outline;

    private List<Spatial> visibleObjects() {
        String query = search.toLowerCase(java.util.Locale.ROOT);
        return objects.getChildren().stream().filter(object ->
                object.getName().toLowerCase(java.util.Locale.ROOT).contains(query)).toList();
    }

    public void cancelMove() {
        if (markingTexture) {
            clearTextureSelection();
            onStatus.accept("Seleção de textura cancelada.");
            return;
        }
        if (!placing) return;
        placing = false;
        onStatus.accept("Movimento cancelado.");
        draw();
    }

    public void showSelection(boolean visible) {
        if (outline != null && !visible) outline.setCullHint(Spatial.CullHint.Always);
        if (visible) updateOutline();
        if (texturePreview != null) texturePreview.setCullHint(visible && previewVisible
                ? Spatial.CullHint.Inherit : Spatial.CullHint.Always);
    }

    private void updateOutline() {
        if (outline != null) outline.setCullHint(Spatial.CullHint.Always);
        if (!open || !interfaceVisible || selected == null) return;
        if (!((selectedComponent == null ? selected : selectedComponent).getWorldBound() instanceof com.jme3.bounding.BoundingBox bounds)) return;
        Vector3f offset = Vector3f.ZERO;
        if (placing) {
            Vector2f cursor = app.getInputManager().getCursorPosition();
            if (cursor.x < 137 || cursor.x >= panelX() || cursor.y <= 27
                    || cursor.y >= app.getCamera().getHeight() - 44) return;
            Vector3f origin = app.getCamera().getWorldCoordinates(cursor, 0);
            Vector3f direction = app.getCamera().getWorldCoordinates(cursor, 1).subtractLocal(origin).normalizeLocal();
            Vector3f target = moveTarget(origin, direction);
            if (target == null) return;
            offset = target.subtract(activePiece().getWorldTranslation());
        }
        if (outline == null) {
        outline = new Geometry("Seleção de objeto", new Box(1, 1, 1));
        var material = new Material(app.getAssetManager(), "Common/MatDefs/Misc/Unshaded.j3md");
        material.setColor("Color", new ColorRGBA(.28f, .85f, 1f, 1f));
        material.getAdditionalRenderState().setWireframe(true);
        outline.setMaterial(material);
        app.getRootNode().attachChild(outline);
        }
        outline.setLocalScale(Math.max(.01f, bounds.getXExtent()), Math.max(.01f, bounds.getYExtent()),
                Math.max(.01f, bounds.getZExtent()));
        outline.setLocalTranslation(bounds.getCenter().add(offset));
        outline.setCullHint(Spatial.CullHint.Inherit);
    }

    private boolean open;
    private boolean interfaceVisible = true;

    private int lastWidth = -1;
    private int lastHeight = -1;
    private int page;

    private record Button(
            float x,
            float y,
            float width,
            Runnable action, Material fill
    ) {
        boolean contains(Vector2f point) {
            return point.x >= x
                    && point.x <= x + width
                    && point.y >= y
                    && point.y <= y + 30f;
        }
    }

    public ObjectEditor(
            Main app,
            Consumer<Boolean> onImporting,
            Runnable onOpen,
            Consumer<String> onStatus
    ) throws IOException {
        this.app = app;
        this.onImporting = onImporting;
        this.onOpen = onOpen;
        this.onStatus = onStatus;

        Path dataDirectory = Path.of(
                System.getProperty("user.home"),
                "InfinitoRPG"
        ).toAbsolutePath().normalize();

        modelsDirectory = dataDirectory.resolve("models");
        imagesDirectory = dataDirectory.resolve("objects-images");

        Files.createDirectories(modelsDirectory);
        Files.createDirectories(imagesDirectory);

        app.getAssetManager().registerLocator(
                modelsDirectory.toString(),
                FileLocator.class
        );

        app.getRootNode().attachChild(objects);
        app.getGuiNode().attachChild(interfaceNode);

        draw();
    }

    public void update() {
        updateTexturePreview();
        updateOutline();
        if (interfaceVisible && !buttons.isEmpty()) {
            Vector2f cursor = app.getInputManager().getCursorPosition();
            for (Button button : buttons) {
                button.fill().setColor("Color", button.contains(cursor)
                        ? new ColorRGBA(.049f, .10f, .155f, 1)
                        : new ColorRGBA(.018f, .031f, .049f, 1));
            }
        }
        if (lastWidth != app.getCamera().getWidth()
                || lastHeight != app.getCamera().getHeight()) {
            draw();
        }
    }

    public void setInterfaceVisible(boolean visible) {
        interfaceVisible = visible;
        draw();
    }

    public boolean isImporting() {
        return importing.get();
    }

    public void resetForScene() {
        open = false;
        selectedComponent = null;
        selected = null;
        clearTextureSelection();
        placing = false;
        page = 0;
        draw();
    }

    public void clearScene() {
        objects.detachAllChildren();
        resetForScene();
    }

    public boolean isOpen() { return open; }

    public void toggle() {
        open = !open;
        selectedComponent = null;
        selected = null;
        clearTextureSelection();
        placing = false;

        if (open) {
            onOpen.run();

            onStatus.accept(
                    "Modo objetos: selecione na lista e clique no chao."
            );
        }

        draw();
    }

    public boolean handleClick() {
        if (importing.get()) {
            return true;
        }

        if (!interfaceVisible) {
            return false;
        }

        Vector2f mouse = app.getInputManager().getCursorPosition();

        if (handlePanelClick()) return true;

        if (!open) {
            return false;
        }

        float x = panelX();
        float top = app.getCamera().getHeight() - 88f;

        if (mouse.x >= x
                && mouse.x <= x + 350f
                && mouse.y >= top - 475f
                && mouse.y <= top) {
            return true;
        }

        // Permite que a Main trate a barra superior.
        if (mouse.y >= top) {
            return false;
        }

        Vector3f origin = app.getCamera()
                .getWorldCoordinates(mouse, 0f);

        Vector3f direction = app.getCamera()
                .getWorldCoordinates(mouse, 1f)
                .subtractLocal(origin)
                .normalizeLocal();

        if (placing) {
            moveSelected(origin, direction);
            return true;
        }

        Ray ray = new Ray(origin, direction);
        if (markingTexture && selected != null) {
            selectTextureArea(ray);
            return true;
        }
        CollisionResults hits = new CollisionResults();

        for (Spatial object : objects.getChildren()) {
            if (object instanceof SceneObject model
                    && !componentMode && Map01Assets.isFloor(model.modelAsset())) {
                continue;
            }

            if (object.getLocalCullHint() != Spatial.CullHint.Always) {
                object.collideWith(ray, hits);
            }
        }

        for (var collision : hits) {
            Geometry geometry = collision.getGeometry();
            if (geometry.getCullHint() == Spatial.CullHint.Always
                    || Boolean.TRUE.equals(geometry.getUserData("removedComponent"))) continue;
            Spatial hit = geometry;
            while (hit != null && hit.getParent() != objects) hit = hit.getParent();
            if (hit == null) continue;
            select(hit);
            if (componentMode && hit instanceof SceneObject model && model.components().contains(geometry)) {
                selectedComponent = geometry;
                draw();
            }
            break;
        }

        return true;
    }

    private void moveSelected(Vector3f origin, Vector3f direction) {
        Vector3f target = moveTarget(origin, direction);
        if (target == null) {
            onStatus.accept("Escolha uma posição válida dentro do terreno.");
            return;
        }
        Spatial piece = editTarget();
        piece.setLocalTranslation(piece.getParent().worldToLocal(target, null));
        placing = false;
        onStatus.accept("Objeto movido: " + selected.getName());
        draw();
    }

    private Vector3f moveTarget(Vector3f origin, Vector3f direction) {
        if (selected == null || Math.abs(direction.y) < .0001f) return null;
        float height = activePiece().getWorldTranslation().y;
        float distance = (height - origin.y) / direction.y;
        if (distance <= 0) return null;
        Vector3f target = origin.add(direction.mult(distance)).setY(height);
        if (!(app.getRootNode().getChild("Terreno da cena") instanceof GroundScene ground)) return null;
        if (ground.settings().snapping()) {
            target.x = ground.snap(target.x, true);
            target.z = ground.snap(target.z, true);
        }
        return ground.contains(target.x, target.z) ? target : null;
    }

    private void select(Spatial object) {
        clearTextureSelection();
        selectedComponent = null;
        selected = object;
        placing = false;

        int index = visibleObjects().indexOf(object);
        if (index < 0) {
            search = "";
            index = visibleObjects().indexOf(object);
        }
        page = Math.max(0, index / 4);

        onStatus.accept("Objeto selecionado: " + object.getName());
        draw();
    }

    private void createBlock() {
        Node block = new Node(
                "Bloco " + (objects.getQuantity() + 1)
        );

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
        block.setLocalTranslation(2.5f, 0f, 1.5f);

        objects.attachChild(block);
        select(block);
    }

    private Spatial activePiece() {
        return selectedComponent == null ? selected : selectedComponent;
    }

    private Spatial editTarget() {
        if (selectedComponent != null) selectedComponent.setUserData("editedComponent", true);
        return activePiece();
    }

    private void rotate(float degrees) {
        if (selected == null) {
            return;
        }

        editTarget().rotate(
                0f,
                degrees * FastMath.DEG_TO_RAD,
                0f
        );
    }

    private void resize(float multiplier) {
        if (selected == null) {
            return;
        }

        Spatial piece = editTarget();
        float current = piece.getLocalScale().x;
        if (Math.abs(current) < .00001f) return;
        float factor = Math.clamp(Math.abs(current) * multiplier, .05f, 20f) / Math.abs(current);
        piece.setLocalScale(piece.getLocalScale().mult(factor));
        draw();
    }

    private void changeHeight(float amount) {
        if (selected == null) {
            return;
        }

        Spatial piece = editTarget();
        Vector3f position = piece.getWorldTranslation();

        piece.setLocalTranslation(piece.getParent().worldToLocal(new Vector3f(
                position.x,
                Math.max(0f, position.y + amount),
                position.z
        ), null));
    }

    private void duplicate() {
        if (selectedComponent != null && selected instanceof SceneObject model) {
            try {
                int index = model.components().indexOf(selectedComponent);
                var copy = new SceneObject(app.getAssetManager(), selected.getName() + " (componente)",
                        model.modelAsset(), model.objectScale());
                copy.setLocalTransform(model.getLocalTransform().clone());
                String texture = model.getUserData("constructionTexture");
                if (texture != null) ConstructionTexture.apply(app.getAssetManager(), copy, texture);
                copy.restoreComponentEdits(app.getAssetManager(), model.componentEdits());
                var parts = copy.components();
                var hidden = new java.util.ArrayList<Integer>();
                for (int i = 0; i < parts.size(); i++) if (i != index) hidden.add(i);
                copy.restoreRemovedComponents(hidden);
                objects.attachChild(copy);
                select(copy);
                selectedComponent = parts.get(index);
                placing = true;
                onStatus.accept("Clique no destino da cópia do componente.");
                draw();
            } catch (IOException | RuntimeException exception) {
                onStatus.accept("Erro ao duplicar componente: " + exception.getMessage());
            }
            return;
        }
        Spatial copy = selected.clone(true);
        copy.setName(selected.getName() + " (cópia)");
        copy.setUserData("clueObjectId", null);
        copy.move(.5f, 0, .5f);
        objects.attachChild(copy);
        select(copy);
        placing = true;
        onStatus.accept("Clique no destino da cópia · Esc mantém a cópia ao lado.");
        draw();
    }

    private void remove() {
        if (selected == null) {
            return;
        }

        if (selectedComponent != null) {
            selectedComponent.setUserData("removedComponent", true);
            selectedComponent.setCullHint(Spatial.CullHint.Always);
            selectedComponent = null;
            onStatus.accept("Componente removido do cenário.");
            draw();
            return;
        }
        selected.removeFromParent();
        selectedComponent = null;
        selected = null;
        clearTextureSelection();
        placing = false;

        onStatus.accept("Objeto removido.");
        draw();
    }

    private boolean beginImport() {
        if (!importing.compareAndSet(false, true)) {
            return false;
        }

        onImporting.accept(true);
        return true;
    }

    private void finishImport() {
        app.enqueue(() -> {
            importing.set(false);
            onImporting.accept(false);
        });
    }

    private void reportError(Exception exception) {
        app.enqueue(() ->
                onStatus.accept(
                        "Erro na importacao: "
                                + exception.getMessage()
                )
        );
    }

    private void editWallDimensions(WallSegment wall) {
        app.promptTextInput("Comprimento; altura; espessura",
                wall.length() + ";" + wall.height() + ";" + wall.thickness(), input -> {
            try {
                String[] values = input.split(";");
                if (values.length != 3) throw new NumberFormatException();
                float[] dimensions = new float[3];
                for (int i = 0; i < values.length; i++) {
                    float value = Float.parseFloat(values[i].strip().replace(',', '.'));
                    if (!Float.isFinite(value) || value < .05f || value > 100f) throw new NumberFormatException();
                    dimensions[i] = value;
                }
                wall.resize(dimensions[0], dimensions[1], dimensions[2]);
                onStatus.accept("Medidas da parede atualizadas.");
            } catch (NumberFormatException exception) {
                onStatus.accept("Informe três medidas entre 0,05 e 100 m.");
            }
        });
    }

    private Geometry texturePreview;
    private boolean previewVisible;
    private float[] confirmedArea;
    private boolean markingTexture;
    private com.jme3.collision.CollisionResult textureCorner;

    private void textureOptions() {
        app.promptOptions("Onde aplicar a textura?", List.of(
                new Main.PromptChoice("Selecionar área", () -> {
                    placing = false;
                    markingTexture = true;
                    textureCorner = null;
                    onStatus.accept("Clique no primeiro canto da área.");
                }),
                new Main.PromptChoice("Peça inteira", () -> importTexture(null))));
    }

    private void selectTextureArea(Ray ray) {
        var hit = textureHit(ray);
        if (hit == null) { onStatus.accept("Clique numa face do objeto selecionado."); return; }
        if (textureCorner == null) {
            textureCorner = hit;
            onStatus.accept("Clique no canto oposto da mesma face · Esc cancela.");
            return;
        }
        float[] corners = textureRectangle(hit, ray);
        if (corners == null) {
            onStatus.accept("Escolha um canto oposto na mesma superfície plana.");
            return;
        }
        confirmedArea = corners;
        showTextureRectangle(corners);
        app.promptOptions("Aplicar textura nesta área?", List.of(
                new Main.PromptChoice("Escolher PNG", () -> {
                    clearTextureSelection();
                    importTexture(corners);
                }),
                new Main.PromptChoice("Redefinir área", () -> {
                    clearTextureSelection();
                    markingTexture = true;
                    onStatus.accept("Clique no primeiro canto da área.");
                })), this::clearTextureSelection);
    }

    private com.jme3.collision.CollisionResult textureHit(Ray ray) {
        var hits = new CollisionResults();
        selected.collideWith(ray, hits);
        com.jme3.collision.CollisionResult hit = null;
        for (var candidate : hits) {
            if (candidate.getGeometry().getUserData("texturePatch") == null) {
                hit = candidate;
                break;
            }
        }
        return hit;
    }

    private float[] textureRectangle(com.jme3.collision.CollisionResult hit, Ray ray) {
        Vector3f normal = textureCorner.getContactNormal().normalize();
        if (normal.dot(ray.getDirection()) > 0) normal.negateLocal();
        Vector3f first = textureCorner.getContactPoint();
        Vector3f delta = hit.getContactPoint().subtract(first);
        if (hit.getGeometry() != textureCorner.getGeometry()
                || Math.abs(delta.dot(normal)) > .025f
                || Math.abs(hit.getContactNormal().normalize().dot(normal)) < .99f) {
            return null;
        }
        Vector3f right = (Math.abs(normal.y) > .95f ? Vector3f.UNIT_Z : Vector3f.UNIT_Y)
                .cross(normal).normalizeLocal();
        Vector3f up = normal.cross(right).normalizeLocal();
        float x = delta.dot(right), y = delta.dot(up);
        if (Math.abs(x) < .02f || Math.abs(y) < .02f) {
            return null;
        }
        float left = Math.min(x, 0), rightEdge = Math.max(x, 0);
        float bottom = Math.min(y, 0), top = Math.max(y, 0);
        float[] corners = new float[12];
        float[][] offsets = {{left,bottom}, {rightEdge,bottom}, {rightEdge,top}, {left,top}};
        for (int i = 0; i < offsets.length; i++) {
            Vector3f point = first.add(right.mult(offsets[i][0])).addLocal(up.mult(offsets[i][1]))
                    .addLocal(normal.mult(.003f));
            Vector3f local = selected.worldToLocal(point, null);
            corners[i * 3] = local.x;
            corners[i * 3 + 1] = local.y;
            corners[i * 3 + 2] = local.z;
        }
        return corners;
    }

    private void clearTextureSelection() {
        confirmedArea = null;
        markingTexture = false;
        textureCorner = null;
        showTextureRectangle(null);
    }

    private void updateTexturePreview() {
        if (!open || !interfaceVisible || selected == null || !markingTexture || textureCorner == null) {
            showTextureRectangle(null);
            return;
        }
        if (confirmedArea != null) return;
        var camera = app.getCamera();
        Vector2f cursor = app.getInputManager().getCursorPosition();
        if (cursor.x < 137 || cursor.x >= panelX() || cursor.y <= 27
                || cursor.y >= camera.getHeight() - 88) {
            showTextureRectangle(null);
            return;
        }
        Vector3f origin = camera.getWorldCoordinates(cursor, 0);
        Ray ray = new Ray(origin, camera.getWorldCoordinates(cursor, 1).subtractLocal(origin).normalizeLocal());
        var hit = textureHit(ray);
        showTextureRectangle(hit == null ? null : textureRectangle(hit, ray));
    }

    private void showTextureRectangle(float[] corners) {
        previewVisible = corners != null;
        if (corners == null) {
            if (texturePreview != null) texturePreview.setCullHint(Spatial.CullHint.Always);
            return;
        }
        if (texturePreview == null) {
            var mesh = new com.jme3.scene.Mesh();
            mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.Index, 3, new int[]{0, 1, 2, 0, 2, 3});
            texturePreview = new Geometry("Prévia da área da textura", mesh);
            var material = new Material(app.getAssetManager(), "Common/MatDefs/Misc/Unshaded.j3md");
            material.setColor("Color", new ColorRGBA(.24f, .84f, 1f, .48f));
            var state = material.getAdditionalRenderState();
            state.setBlendMode(com.jme3.material.RenderState.BlendMode.Alpha);
            state.setFaceCullMode(com.jme3.material.RenderState.FaceCullMode.Off);
            state.setDepthWrite(false);
            texturePreview.setMaterial(material);
            texturePreview.setQueueBucket(com.jme3.renderer.queue.RenderQueue.Bucket.Transparent);
            texturePreview.setShadowMode(com.jme3.renderer.queue.RenderQueue.ShadowMode.Off);
            app.getRootNode().attachChild(texturePreview);
        }
        var mesh = texturePreview.getMesh();
        var points = new float[12];
        for (int i = 0; i < points.length; i += 3) {
            Vector3f point = selected.localToWorld(new Vector3f(corners[i], corners[i + 1], corners[i + 2]), null);
            points[i] = point.x;
            points[i + 1] = point.y;
            points[i + 2] = point.z;
        }
        mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.Position, 3, points);
        mesh.updateBound();
        texturePreview.setCullHint(Spatial.CullHint.Inherit);
    }

    private void importTexture(float[] corners) {
        Spatial piece = activePiece();
        if (!beginImport()) return;
        SwingUtilities.invokeLater(() -> {
            try {
                Path source = NativeFileDialog.open("Importar textura PNG", "png", null);
                if (source == null) return;
                String texture = ConstructionTexture.importPng(source);
                app.enqueue(() -> {
                    try {
                        if (corners == null) ConstructionTexture.apply(app.getAssetManager(), piece, texture);
                        else ConstructionTexture.addPatch(app.getAssetManager(), piece, new ConstructionTexture.Patch(texture, corners));
                        if (piece instanceof Geometry) piece.setUserData("editedComponent", true);
                        onStatus.accept("Textura aplicada a " + piece.getName());
                    } catch (IOException exception) {
                        onStatus.accept(exception.getMessage());
                    }
                });
            } catch (Exception exception) {
                reportError(exception);
            } finally {
                finishImport();
            }
        });
    }

    private void importImage() {
        pickObjectFile("Importar objeto PNG", "png", source -> askObjectName(source, name ->
                app.promptOptions("Orientação da imagem", java.util.List.of(
                        new Main.PromptChoice("Em pé", () -> askImageSize(source, name, ImageObject.Orientation.STANDING, "2,0")),
                        new Main.PromptChoice("Deitado no chão", () -> askImageSize(source, name, ImageObject.Orientation.FLOOR, "2,0"))))));
    }

    private void pickObjectFile(String title, String extension, Consumer<Path> selectedFile) {
        if (!beginImport()) return;
        SwingUtilities.invokeLater(() -> {
            try {
                Path source = NativeFileDialog.open(title, extension, null);
                if (source != null) {
                    if ("png".equals(extension)) validatePng(source);
                    else GlbImport.validate(source);
                    finishImport();
                    app.enqueue(() -> selectedFile.accept(source));
                    return;
                }
            } catch (Exception exception) {
                if ("glb".equals(extension)) app.enqueue(() -> showGlbError(null, exception));
                else reportError(exception);
            }
            finishImport();
        });
    }

    private void askObjectName(Path source, Consumer<String> useName) {
        app.promptTextInput("Nome do objeto", source.getFileName().toString(), name -> {
            if (name.isBlank()) {
                askObjectName(source, useName);
                onStatus.accept("Informe o nome do objeto.");
            } else {
                useName.accept(name.strip());
            }
        });
    }

    private void askImageSize(Path source, String name, ImageObject.Orientation orientation, String initial) {
        app.promptTextInput(orientation == ImageObject.Orientation.STANDING
                ? "Altura em metros" : "Comprimento em metros", initial, value -> {
            try {
                float size = Float.parseFloat(value.strip().replace(',', '.'));
                if (!Float.isFinite(size) || size <= 0 || size > 50) throw new NumberFormatException();
                copyObject(source, imagesDirectory, ".png", destination -> {
                    var object = new ImageObject(app.getAssetManager(), name, destination, size, orientation);
                    object.setLocalTranslation(2.5f, 0f, 1.5f);
                    objects.attachChild(object);
                    select(object);
                });
            } catch (NumberFormatException exception) {
                askImageSize(source, name, orientation, value);
                onStatus.accept("Informe um tamanho maior que zero e de até 50 m.");
            }
        });
    }

    @FunctionalInterface
    private interface MountObject {
        void mount(Path file) throws IOException;
    }

    private void copyObject(Path source, Path directory, String extension, MountObject mount) {
        if (!beginImport()) return;
        SwingUtilities.invokeLater(() -> {
            try {
                Path destination = Files.copy(source, directory.resolve(UUID.randomUUID() + extension));
                app.enqueue(() -> {
                    try {
                        mount.mount(destination);
                    } catch (Exception exception) {
                        try {
                            Files.deleteIfExists(destination);
                        } catch (IOException cleanup) {
                            exception.addSuppressed(cleanup);
                        }
                        if (".glb".equals(extension)) showGlbError(source, exception);
                        else onStatus.accept("Erro ao criar objeto: " + exception.getMessage());
                    }
                });
            } catch (Exception exception) {
                reportError(exception);
            } finally {
                finishImport();
            }
        });
    }

    private void validatePng(Path file) throws IOException {
        if (!Files.isRegularFile(file)
                || Files.size(file) > 25L * 1024 * 1024) {
            throw new IOException(
                    "Escolha um PNG de ate 25 MB."
            );
        }

        try (var input = ImageIO.createImageInputStream(file.toFile())) {
            if (input == null) {
                throw new IOException("Imagem invalida.");
            }

            var readers = ImageIO.getImageReaders(input);

            if (!readers.hasNext()) {
                throw new IOException("Imagem invalida.");
            }

            var reader = readers.next();

            try {
                if (!reader.getFormatName().equalsIgnoreCase("png")) {
                    throw new IOException(
                            "Escolha uma imagem PNG."
                    );
                }

                reader.setInput(input);

                if (reader.getWidth(0) > 4096
                        || reader.getHeight(0) > 4096) {
                    throw new IOException(
                            "Limite de 4096 pixels por lado."
                    );
                }

                reader.read(0);

            } finally {
                reader.dispose();
            }
        }
    }

    private void importModel() {
        pickObjectFile("Importar objeto GLB", "glb", source ->
                askObjectName(source, name -> prepareModel(source, name)));
    }

    private void prepareModel(Path source, String name) {
        if (!beginImport()) return;
        onStatus.accept("Preparando o modelo GLB...");
        Thread.ofVirtual().start(() -> {
            try {
                Path destination = GlbImport.prepare(source, modelsDirectory);
                app.enqueue(() -> {
                    try {
                        var object = new SceneObject(app.getAssetManager(), name, destination.getFileName().toString(), 1f);
                        object.setPosition(2.5f, 0f, 1.5f);
                        objects.attachChild(object);
                        select(object);
                    } catch (Exception exception) {
                        try {
                            Files.deleteIfExists(destination);
                        } catch (IOException cleanup) {
                            exception.addSuppressed(cleanup);
                        }
                        showGlbError(source, exception);
                    } finally {
                        finishImport();
                    }
                });
            } catch (Exception exception) {
                app.enqueue(() -> showGlbError(source, exception));
                finishImport();
            }
        });
    }

    private void showGlbError(Path source, Exception exception) {
        java.util.logging.Logger.getLogger(ObjectEditor.class.getName())
                .log(java.util.logging.Level.WARNING, "Erro ao importar " + (source == null ? "GLB" : source.getFileName()), exception);
        Throwable cause = exception;
        while (!(cause instanceof IOException) && cause.getCause() != null && cause.getCause() != cause) {
            cause = cause.getCause();
        }
        String detail = cause.getMessage();
        onStatus.accept(detail == null ? cause.getClass().getSimpleName() : detail);
        app.promptOptions("Falha ao importar GLB", List.of(
                new Main.PromptChoice("Ver causa no console · fechar", () -> {})));
    }

    private float panelX() {
        return Math.max(
                16f,
                app.getCamera().getWidth() - 366f
        );
    }

    private void text(
            String value,
            float x,
            float y,
            int size
    ) {
        BitmapText label = new BitmapText(
                app.getAssetManager().loadFont(
                        "Interface/Infinito/Editor.fnt"
                )
        );

        label.setText(value);
        label.setSize(size);
        label.setLocalTranslation(x, y, 2f);

        interfaceNode.attachChild(label);
    }

    private void button(
            String label,
            float x,
            float y,
            float width,
            Runnable action
    ) {
        br.com.infinitorpg.ui.EditorTheme.surface(app.getAssetManager(), interfaceNode,
                x, y, width, 30, 0, 5, new ColorRGBA(.085f, .16f, .24f, 1));
        Material fill = br.com.infinitorpg.ui.EditorTheme.surface(app.getAssetManager(), interfaceNode,
                x + 1, y + 1, width - 2, 28, 1, 4, new ColorRGBA(.018f, .031f, .049f, 1));

        text(label, x + 8f, y + 21f, 14);
        buttons.add(new Button(x, y, width, action, fill));
    }

    public boolean handlePanelClick() {
        if (!interfaceVisible) return false;
        Vector2f mouse = app.getInputManager().getCursorPosition();
        for (Button button : List.copyOf(buttons)) {
            if (button.contains(mouse)) {
                button.action().run();
                return true;
            }
        }
        return false;
    }

    private String compact(String value) {
        return value.length() <= 26 ? value : value.substring(0, 23) + "...";
    }

    private void draw() {
        lastWidth = app.getCamera().getWidth();
        lastHeight = app.getCamera().getHeight();

        interfaceNode.detachAllChildren();
        buttons.clear();

        if (!interfaceVisible) {
            return;
        }

        float x = panelX();
        float top = app.getCamera().getHeight() - 88f;

        if (!open) {
            return;
        }





        button(
                "Bloco",
                x + 12f, top - 73f, 95f,
                this::createBlock
        );

        button(
                "PNG",
                x + 117f, top - 73f, 105f,
                this::importImage
        );

        button(
                "GLB",
                x + 232f, top - 73f, 105f,
                this::importModel
        );

        button(search.isBlank() ? "Buscar na cena" : "Busca: " + compact(search),
                x + 12, top - 110, 325, () -> app.promptTextInput("Buscar objeto", search, query -> {
                    search = query.strip();
                    page = 0;
                    draw();
                }));
        List<Spatial> entries = visibleObjects();
        if (entries.isEmpty()) text("Nenhum objeto encontrado", x + 14, top - 120, 14);

        int pages = Math.max(1, (entries.size() + 3) / 4);
        page = Math.min(page, pages - 1);

        for (int i = page * 4;
             i < Math.min(entries.size(), page * 4 + 4);
             i++) {

            Spatial object = entries.get(i);

            String name = (object == selected ? "> " : "")
                    + object.getName();

            if (name.length() > 32) {
                name = name.substring(0, 29) + "...";
            }

            button(
                    name,
                    x + 12f,
                    top - 150f - (i % 4) * 35f,
                    325f,
                    () -> select(object)
            );
        }

        button(
                "<",
                x + 12f,
                top - 295f,
                45f,
                () -> {
                    page = Math.max(0, page - 1);
                    draw();
                }
        );

        text(
                (page + 1) + " / " + pages,
                x + 75f,
                top - 273f,
                15
        );

        button(
                ">",
                x + 292f,
                top - 295f,
                45f,
                () -> {
                    page = Math.min(pages - 1, page + 1);
                    draw();
                }
        );

        button(componentMode ? "Seleção: componentes" : "Seleção: objetos", x + 12, top - 330, 325, () -> {
            componentMode = !componentMode;
            selectedComponent = null;
            placing = false;
            draw();
        });
        if (selected == null) return;

        float row = top - 397f;
        text((selectedComponent == null ? "Selecionado: " : "Componente de: ") + compact(selected.getName()), x + 12, row + 51, 14);
        button("Girar -15", x + 12, row, 155, () -> rotate(-15f));
        button("Girar +15", x + 177, row, 160, () -> rotate(15f));
        row -= 36;
        button("Diminuir", x + 12, row, 155, () -> resize(1f / 1.1f));
        button("Aumentar", x + 177, row, 160, () -> resize(1.1f));
        row -= 36;
        button("Descer", x + 12, row, 155, () -> changeHeight(-0.1f));
        button("Subir", x + 177, row, 160, () -> changeHeight(0.1f));
        row -= 36;
        button(placing ? "Cancelar movimento" : "Mover objeto", x + 12, row, 155, () -> {
            placing = !placing;
            onStatus.accept(placing ? "Clique no destino do objeto no mapa." : "Movimento cancelado.");
            draw();
        });
        button("Enquadrar", x + 177, row, 160, () -> app.focusObject(activePiece()));
        row -= 36;
        if (selected instanceof WallSegment || selected instanceof RoofPanel || selected instanceof SceneObject) {
            button("Importar textura PNG", x + 12, row, 325, () -> {
                if (selectedComponent != null) importTexture(null);
                else textureOptions();
            });
            row -= 36;
        }
        if (selected instanceof WallSegment wall) {
            button("Editar medidas", x + 12, row, 325, () -> editWallDimensions(wall));
            row -= 36;
        }
        button(selectedComponent == null ? "Remover objeto" : "Remover componente", x + 12, row, 155, this::remove);
        button("Duplicar", x + 177, row, 160, this::duplicate);
        if (selectedComponent == null) {
            button("Pistas deste objeto", x + 12, row - 36, 155, () -> app.openObjectClues(selected));
            boolean hidden = selected.getLocalCullHint() == Spatial.CullHint.Always;
            button(hidden ? "Mostrar objeto" : "Ocultar objeto", x + 177, row - 36, 160, () -> {
                selected.setCullHint(hidden ? Spatial.CullHint.Inherit : Spatial.CullHint.Always);
                draw();
            });
        }
    }
}

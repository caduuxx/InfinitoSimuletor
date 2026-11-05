package br.com.infinitorpg.model;

import br.com.infinitorpg.scene.GroundScene;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.jme3.app.SimpleApplication;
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
import com.jme3.scene.shape.Quad;

import javax.imageio.ImageIO;
import javax.swing.JFileChooser;
import javax.swing.JOptionPane;
import javax.swing.SwingUtilities;
import javax.swing.filechooser.FileNameExtensionFilter;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;

public final class ObjectEditor {

    private final SimpleApplication app;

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

    private boolean open;
    private boolean interfaceVisible = true;

    private int lastWidth = -1;
    private int lastHeight = -1;
    private int page;

    private record Button(
            float x,
            float y,
            float width,
            Runnable action
    ) {
        boolean contains(Vector2f point) {
            return point.x >= x
                    && point.x <= x + width
                    && point.y >= y
                    && point.y <= y + 30f;
        }
    }

    public ObjectEditor(
            SimpleApplication app,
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
        selected = null;
        page = 0;
        draw();
    }

    public void clearScene() {
        objects.detachAllChildren();
        resetForScene();
    }

    private void toggle() {
        open = !open;
        selected = null;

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

        for (Button button : List.copyOf(buttons)) {
            if (button.contains(mouse)) {
                button.action().run();
                return true;
            }
        }

        if (!open) {
            return false;
        }

        float x = panelX();
        float top = app.getCamera().getHeight() - 44f;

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

        Ray ray = new Ray(origin, direction);
        CollisionResults hits = new CollisionResults();

        objects.collideWith(ray, hits);

        if (hits.size() > 0) {
            Spatial hit = hits.getClosestCollision().getGeometry();

            while (hit != null && hit.getParent() != objects) {
                hit = hit.getParent();
            }

            if (hit != null) {
                select(hit);
            }

            return true;
        }

        if (selected == null || Math.abs(direction.y) < 0.0001f) {
            return true;
        }

        float distance = -origin.y / direction.y;

        if (distance <= 0f) {
            return true;
        }

        Vector3f target = origin.add(direction.mult(distance));

        float targetX = (float) Math.floor(target.x) + 0.5f;
        float targetZ = (float) Math.floor(target.z) + 0.5f;

        Spatial terrain = app.getRootNode().getChild(
                "Terreno da cena"
        );

        // Usa o tamanho da cena atual, sem limites da sala antiga.
        if (!(terrain instanceof GroundScene ground)
                || !ground.contains(targetX, targetZ)) {
            onStatus.accept(
                    "Escolha uma posicao dentro do terreno."
            );
            return true;
        }

        // Preserva a altura ajustada pelos botões Subir/Descer.
        selected.setLocalTranslation(
                targetX,
                selected.getLocalTranslation().y,
                targetZ
        );

        onStatus.accept("Objeto movido: " + selected.getName());

        return true;
    }

    private void select(Spatial object) {
        selected = object;

        int index = objects.getChildren().indexOf(object);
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

    private void rotate(float degrees) {
        if (selected == null) {
            return;
        }

        selected.rotate(
                0f,
                degrees * FastMath.DEG_TO_RAD,
                0f
        );
    }

    private void resize(float multiplier) {
        if (selected == null) {
            return;
        }

        float scale = selected.getLocalScale().x * multiplier;
        scale = Math.max(0.05f, Math.min(20f, scale));

        selected.setLocalScale(scale);
        draw();
    }

    private void changeHeight(float amount) {
        if (selected == null) {
            return;
        }

        Vector3f position = selected.getLocalTranslation();

        selected.setLocalTranslation(
                position.x,
                Math.max(0f, position.y + amount),
                position.z
        );
    }

    private void remove() {
        if (selected == null) {
            return;
        }

        selected.removeFromParent();
        selected = null;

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

    private JFileChooser chooser(
            String title,
            String extension
    ) {
        JFileChooser chooser = new JFileChooser();

        chooser.setDialogTitle(title);
        chooser.setAcceptAllFileFilterUsed(false);

        chooser.setFileFilter(
                new FileNameExtensionFilter(
                        extension.toUpperCase(),
                        extension
                )
        );

        return chooser;
    }

    private String askName(String suggestion) {
        String name = JOptionPane.showInputDialog(
                null,
                "Nome do objeto:",
                suggestion
        );

        if (name == null) {
            return null;
        }

        if (name.isBlank()) {
            throw new IllegalArgumentException(
                    "Informe o nome do objeto."
            );
        }

        return name.trim();
    }

    private void reportError(Exception exception) {
        app.enqueue(() ->
                onStatus.accept(
                        "Erro na importacao: "
                                + exception.getMessage()
                )
        );
    }

    private void importImage() {
        if (!beginImport()) {
            return;
        }

        SwingUtilities.invokeLater(() -> {
            try {
                JFileChooser chooser = chooser(
                        "Importar objeto PNG",
                        "png"
                );

                if (chooser.showOpenDialog(null)
                        != JFileChooser.APPROVE_OPTION) {
                    return;
                }

                Path source = chooser.getSelectedFile().toPath();
                validatePng(source);

                String name = askName(
                        chooser.getSelectedFile().getName()
                );

                if (name == null) {
                    return;
                }

                String[] options = {
                        "Em pe",
                        "Deitado no chao"
                };

                int choice = JOptionPane.showOptionDialog(
                        null,
                        "Como deseja colocar a imagem?",
                        "Orientacao do objeto",
                        JOptionPane.DEFAULT_OPTION,
                        JOptionPane.QUESTION_MESSAGE,
                        null,
                        options,
                        options[0]
                );

                if (choice < 0) {
                    return;
                }

                ImageObject.Orientation orientation = choice == 0
                        ? ImageObject.Orientation.STANDING
                        : ImageObject.Orientation.FLOOR;

                String sizeText = JOptionPane.showInputDialog(
                        null,
                        choice == 0
                                ? "Altura em metros:"
                                : "Comprimento em metros:",
                        "2,0"
                );

                if (sizeText == null) {
                    return;
                }

                float size;

                try {
                    size = Float.parseFloat(
                            sizeText.trim().replace(',', '.')
                    );
                } catch (NumberFormatException exception) {
                    throw new IllegalArgumentException(
                            "Informe um tamanho valido, como 2,0."
                    );
                }

                if (!Float.isFinite(size)
                        || size <= 0f
                        || size > 50f) {
                    throw new IllegalArgumentException(
                            "O tamanho deve ser maior que zero "
                                    + "e ate 50 metros."
                    );
                }

                Path destination = imagesDirectory.resolve(
                        UUID.randomUUID() + ".png"
                );

                Files.copy(source, destination);

                app.enqueue(() -> {
                    try {
                        ImageObject object = new ImageObject(
                                app.getAssetManager(),
                                name,
                                destination,
                                size,
                                orientation
                        );

                        object.setLocalTranslation(2.5f, 0f, 1.5f);

                        objects.attachChild(object);
                        select(object);

                    } catch (Exception exception) {
                        onStatus.accept(
                                "Erro ao criar PNG: "
                                        + exception.getMessage()
                        );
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
        if (!beginImport()) {
            return;
        }

        SwingUtilities.invokeLater(() -> {
            try {
                JFileChooser chooser = chooser(
                        "Importar objeto GLB",
                        "glb"
                );

                if (chooser.showOpenDialog(null)
                        != JFileChooser.APPROVE_OPTION) {
                    return;
                }

                Path source = chooser.getSelectedFile().toPath();
                validateGlb(source);

                String name = askName(
                        chooser.getSelectedFile().getName()
                );

                if (name == null) {
                    return;
                }

                String assetName = UUID.randomUUID() + ".glb";

                Files.copy(
                        source,
                        modelsDirectory.resolve(assetName)
                );

                app.enqueue(() -> {
                    try {
                        SceneObject object = new SceneObject(
                                app.getAssetManager(),
                                name,
                                assetName,
                                1f
                        );

                        object.setPosition(2.5f, 0f, 1.5f);

                        objects.attachChild(object);
                        select(object);

                    } catch (Exception exception) {
                        onStatus.accept(
                                "Erro ao carregar GLB: "
                                        + exception.getMessage()
                        );
                    }
                });

            } catch (Exception exception) {
                reportError(exception);

            } finally {
                finishImport();
            }
        });
    }

    private void validateGlb(Path file) throws IOException {
        if (!Files.isRegularFile(file)) {
            throw new IOException(
                    "Arquivo GLB nao encontrado."
            );
        }

        long size = Files.size(file);

        if (size < 20 || size > 100L * 1024 * 1024) {
            throw new IOException(
                    "Escolha um GLB valido de ate 100 MB."
            );
        }

        byte[] bytes = Files.readAllBytes(file);

        ByteBuffer buffer = ByteBuffer.wrap(bytes)
                .order(ByteOrder.LITTLE_ENDIAN);

        int magic = buffer.getInt();
        int version = buffer.getInt();
        int declaredSize = buffer.getInt();

        if (magic != 0x46546C67
                || version != 2
                || declaredSize != bytes.length) {
            throw new IOException(
                    "O arquivo deve ser um GLB versao 2."
            );
        }

        int jsonLength = buffer.getInt();
        int chunkType = buffer.getInt();

        if (chunkType != 0x4E4F534A
                || jsonLength <= 0
                || jsonLength > buffer.remaining()) {
            throw new IOException(
                    "Estrutura GLB invalida."
            );
        }

        String json = new String(
                bytes,
                20,
                jsonLength,
                StandardCharsets.UTF_8
        );

        JsonObject document = JsonParser.parseString(json)
                .getAsJsonObject();

        for (String section : List.of("buffers", "images")) {
            if (!document.has(section)) {
                continue;
            }

            for (var element : document.getAsJsonArray(section)) {
                JsonObject entry = element.getAsJsonObject();

                if (entry.has("uri")
                        && !entry.get("uri").getAsString()
                        .startsWith("data:")) {
                    throw new IOException(
                            "Exporte o GLB com os recursos incorporados."
                    );
                }
            }
        }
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
                        "Interface/Fonts/Default.fnt"
                )
        );

        label.setText(value);
        label.setSize(size);
        label.setLocalTranslation(x, y, 2f);

        interfaceNode.attachChild(label);
    }

    private void rectangle(
            float x,
            float y,
            float width,
            float height,
            ColorRGBA color
    ) {
        Geometry geometry = new Geometry(
                "Fundo",
                new Quad(width, height)
        );

        Material material = new Material(
                app.getAssetManager(),
                "Common/MatDefs/Misc/Unshaded.j3md"
        );

        material.setColor("Color", color);

        geometry.setMaterial(material);
        geometry.setLocalTranslation(x, y, 0f);

        interfaceNode.attachChild(geometry);
    }

    private void button(
            String label,
            float x,
            float y,
            float width,
            Runnable action
    ) {
        rectangle(
                x, y, width, 30f,
                new ColorRGBA(0.19f, 0.23f, 0.27f, 1f)
        );

        text(label, x + 8f, y + 21f, 14);
        buttons.add(new Button(x, y, width, action));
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
        float top = app.getCamera().getHeight() - 44f;

        button(
                open ? "Concluir objetos" : "Objetos",
                x, top, 170f,
                this::toggle
        );

        if (!open) {
            return;
        }

        rectangle(
                x, top - 475f, 350f, 467f,
                new ColorRGBA(0.09f, 0.11f, 0.14f, 1f)
        );

        text(
                "EDITOR DE OBJETOS",
                x + 12f,
                top - 30f,
                18
        );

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

        List<Spatial> entries = List.copyOf(
                objects.getChildren()
        );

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
                    top - 113f - (i % 4) * 35f,
                    325f,
                    () -> select(object)
            );
        }

        button(
                "<",
                x + 12f,
                top - 258f,
                45f,
                () -> {
                    page = Math.max(0, page - 1);
                    draw();
                }
        );

        text(
                (page + 1) + " / " + pages,
                x + 75f,
                top - 236f,
                15
        );

        button(
                ">",
                x + 292f,
                top - 258f,
                45f,
                () -> {
                    page = Math.min(pages - 1, page + 1);
                    draw();
                }
        );

        button(
                "Girar -15",
                x + 12f, top - 303f, 155f,
                () -> rotate(-15f)
        );

        button(
                "Girar +15",
                x + 177f, top - 303f, 160f,
                () -> rotate(15f)
        );

        button(
                "Diminuir",
                x + 12f, top - 343f, 155f,
                () -> resize(1f / 1.1f)
        );

        button(
                "Aumentar",
                x + 177f, top - 343f, 160f,
                () -> resize(1.1f)
        );

        button(
                "Descer",
                x + 12f, top - 383f, 155f,
                () -> changeHeight(-0.1f)
        );

        button(
                "Subir",
                x + 177f, top - 383f, 160f,
                () -> changeHeight(0.1f)
        );

        button(
                "Remover objeto",
                x + 12f, top - 423f, 325f,
                this::remove
        );

        text(
                "Selecione um objeto e clique no terreno.",
                x + 12f,
                top - 454f,
                13
        );
    }
}
package br.com.infinitorpg.model;

import br.com.infinitorpg.scene.GroundScene;
import com.jme3.app.SimpleApplication;
import com.jme3.font.BitmapText;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.FastMath;
import com.jme3.math.Vector2f;
import com.jme3.math.Vector3f;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;
import com.jme3.scene.shape.Box;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

public final class WallEditor {

    private final SimpleApplication app;
    private final GroundScene ground;
    private final Consumer<String> onStatus;

    private final Node interfaceNode = new Node("Interface de paredes");
    private final Geometry preview;
    private boolean roofMode;
    private int lastMeasured = -1;
    private boolean orthogonal = true;
    private float roofHeight = 3f;
    private float overhang = .25f;
    private final java.util.ArrayDeque<Spatial> built = new java.util.ArrayDeque<>();

    public boolean undoConstruction() {
        if (!active) return false;
        Spatial piece = built.poll();
        if (piece == null) return false;
        piece.removeFromParent();
        onStatus.accept("Construção desfeita.");
        return true;
    }

    public void resetHistory() { built.clear(); }

    public void showPreview(boolean visible) {
        preview.setCullHint(visible && valid && start != null ? Spatial.CullHint.Inherit : Spatial.CullHint.Always);
    }

    private final Material previewMaterial;
    private final List<Button> buttons = new ArrayList<>();

    private boolean active;
    private boolean interfaceVisible = true;

    private float height = 3f;
    private float thickness = 0.2f;

    private Vector3f start;
    private Vector3f end;

    private boolean valid;

    private int lastWidth = -1;
    private int lastHeight = -1;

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

    public WallEditor(
            SimpleApplication app,
            GroundScene ground,
            Consumer<String> onStatus
    ) {
        this.app = app;
        this.ground = ground;
        this.onStatus = onStatus;

        preview = new Geometry(
                "Previa da parede",
                new Box(0.5f, 0.5f, 0.5f)
        );

        previewMaterial = new Material(
                app.getAssetManager(),
                "Common/MatDefs/Misc/Unshaded.j3md"
        );

        preview.setMaterial(previewMaterial);
        preview.setCullHint(Spatial.CullHint.Always);

        app.getRootNode().attachChild(preview);
        app.getGuiNode().attachChild(interfaceNode);
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
        cancelDrag();
        draw();
    }

    public void setInterfaceVisible(boolean visible) {
        interfaceVisible = visible;

        if (!visible) {
            cancelDrag();
        }

        draw();
    }

    public void update() {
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

        if (active && interfaceVisible && start != null) {
            updatePreview();
        }
    }

    public boolean press() {
        if (!active || !interfaceVisible) {
            return false;
        }

        Vector2f mouse = app.getInputManager().getCursorPosition();

        if (handlePanelClick()) return true;

        if (isOverPanel(mouse)) {
            return true;
        }

        // A barra superior é tratada pela Main.
        if (mouse.y >= app.getCamera().getHeight() - 88f) {
            return false;
        }

        Vector3f point = mouseOnGround();

        if (point == null || !inside(point)) {
            onStatus.accept("Comece a parede dentro do terreno.");
            return true;
        }

        start = point;
        end = point.clone();
        valid = false;

        onStatus.accept(
                "Arraste ate o fim da parede e solte o botao esquerdo."
        );

        return true;
    }

    public void release() {
        if (start == null) {
            return;
        }

        updatePreview();

        Vector2f mouse = app.getInputManager().getCursorPosition();

        if (isOverPanel(mouse)
                || mouse.y >= app.getCamera().getHeight() - 88f) {
            cancelDrag();
            onStatus.accept("Construcao cancelada.");
            return;
        }

        if (valid && end != null) {
            Spatial root = app.getRootNode().getChild(
                    "Objetos do cenario"
            );

            if (root instanceof Node objects) {
                if (roofMode) {
                    var roof = new RoofPanel(app.getAssetManager(), "Telhado " + (objects.getQuantity() + 1),
                            Math.abs(end.x - start.x) + 2 * overhang,
                            Math.abs(end.z - start.z) + 2 * overhang, .18f);
                    roof.setLocalTranslation((start.x + end.x) / 2f, roofHeight, (start.z + end.z) / 2f);
                    objects.attachChild(roof);
                    built.push(roof);
                    cancelDrag();
                    onStatus.accept("Telhado criado.");
                    return;
                }
                float dx = end.x - start.x;
                float dz = end.z - start.z;
                float length = FastMath.sqrt(dx * dx + dz * dz);

                WallSegment wall = new WallSegment(
                        app.getAssetManager(),
                        "Parede " + (objects.getQuantity() + 1),
                        length,
                        height,
                        thickness
                );

                wall.setLocalTranslation(
                        (start.x + end.x) / 2f,
                        0f,
                        (start.z + end.z) / 2f
                );

                wall.rotate(
                        0f,
                        -FastMath.atan2(dz, dx),
                        0f
                );

                objects.attachChild(wall);
                built.push(wall);

                onStatus.accept(
                        "Parede criada: " + Math.round(length)
                                + " m. Desenhe outra ou clique Concluir."
                );
            } else {
                onStatus.accept("Editor de objetos indisponivel.");
            }
        } else {
            onStatus.accept(
                    "Parede cancelada: escolha dois pontos diferentes."
            );
        }

        cancelDrag();
    }

    private void updatePreview() {
        Vector3f point = mouseOnGround();

        if (point == null) {
            valid = false;
            preview.setCullHint(Spatial.CullHint.Always);
            return;
        }

        float dx = point.x - start.x;
        float dz = point.z - start.z;

        // Escolhe o eixo predominante, como uma ferramenta ortogonal.
        if (orthogonal && !roofMode) {
            if (Math.abs(dx) >= Math.abs(dz)) point.z = start.z;
            else point.x = start.x;
        }

        end = point;

        dx = end.x - start.x;
        dz = end.z - start.z;

        float length = FastMath.sqrt(dx * dx + dz * dz);

        int centimeters = Math.round(length * 100);
        if (!roofMode && lastMeasured != centimeters) {
            lastMeasured = centimeters;
            onStatus.accept(String.format(java.util.Locale.forLanguageTag("pt-BR"), "Comprimento: %.2f m", length));
        }
        valid = length >= .25f && inside(start) && inside(end);
        if (roofMode) {
            valid &= Math.abs(dx) >= .25f && Math.abs(dz) >= .25f;
            preview.setLocalScale(Math.abs(dx) + 2 * overhang, .18f, Math.abs(dz) + 2 * overhang);
            preview.setLocalRotation(com.jme3.math.Quaternion.IDENTITY);
            preview.setLocalTranslation((start.x + end.x) / 2, roofHeight + .09f, (start.z + end.z) / 2);
            previewMaterial.setColor("Color", valid ? ColorRGBA.Cyan : ColorRGBA.Red);
            preview.setCullHint(Spatial.CullHint.Inherit);
            return;
        }

        if (length < 0.01f) {
            preview.setCullHint(Spatial.CullHint.Always);
            return;
        }

        previewMaterial.setColor(
                "Color",
                valid
                        ? new ColorRGBA(0.25f, 0.85f, 0.45f, 1f)
                        : new ColorRGBA(0.90f, 0.25f, 0.20f, 1f)
        );

        preview.setLocalScale(length, height, thickness);

        preview.setLocalTranslation(
                (start.x + end.x) / 2f,
                height / 2f,
                (start.z + end.z) / 2f
        );

        preview.setLocalRotation(
                new com.jme3.math.Quaternion().fromAngles(
                        0f,
                        -FastMath.atan2(dz, dx),
                        0f
                )
        );

        preview.setCullHint(Spatial.CullHint.Inherit);
    }

    private Vector3f mouseOnGround() {
        Vector2f mouse = app.getInputManager().getCursorPosition();

        Vector3f origin = app.getCamera()
                .getWorldCoordinates(mouse, 0f);

        Vector3f direction = app.getCamera()
                .getWorldCoordinates(mouse, 1f)
                .subtractLocal(origin)
                .normalizeLocal();

        if (Math.abs(direction.y) < 0.0001f) {
            return null;
        }

        float distance = -origin.y / direction.y;

        if (distance <= 0f) {
            return null;
        }

        Vector3f point = origin.add(direction.mult(distance));

        if (!roofMode && app.getRootNode().getChild("Objetos do cenario") instanceof Node objects) {
            Vector3f closest = null;
            float best = .45f * .45f;
            for (Spatial child : objects.getChildren()) {
                if (!(child instanceof WallSegment wall)) continue;
                for (int side : new int[]{-1, 1}) {
                    Vector3f endpoint = wall.localToWorld(new Vector3f(side * wall.length() / 2, 0, 0), null);
                    endpoint.y = 0;
                    float distanceSquared = point.distanceSquared(endpoint);
                    if (distanceSquared < best) {
                        best = distanceSquared;
                        closest = endpoint;
                    }
                }
            }
            if (closest != null) return closest;
        }
        if (ground.settings().snapping()) {
            point.x = ground.snap(point.x, false);
            point.z = ground.snap(point.z, false);
        }
        return point.setY(0);
    }

    private boolean inside(Vector3f point) {
        return Math.abs(point.x) <= ground.settings().width() / 2f
                && Math.abs(point.z) <= ground.settings().depth() / 2f;
    }

    public void cancelDrag() {
        lastMeasured = -1;
        start = null;
        end = null;
        valid = false;
        preview.setCullHint(Spatial.CullHint.Always);
    }

    private float panelX() {
        return Math.max(16f, app.getCamera().getWidth() - 366f);
    }

    private boolean isOverPanel(Vector2f point) {
        float x = panelX();
        float top = app.getCamera().getHeight() - 88f;

        return point.x >= x
                && point.x <= x + 350f
                && point.y >= top - 265f
                && point.y <= top;
    }

    private void text(String value, float x, float y, int size) {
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

    private void number(String title, float current, float min, float max, Consumer<Float> apply) {
        ((br.com.infinitorpg.Main) app).promptTextInput(title, Float.toString(current), input -> {
            try {
                float value = Float.parseFloat(input.strip().replace(',', '.'));
                if (!Float.isFinite(value) || value < min || value > max) throw new NumberFormatException();
                apply.accept(value);
                draw();
            } catch (NumberFormatException exception) {
                onStatus.accept("Medida inválida.");
            }
        });
    }

    private void draw() {
        lastWidth = app.getCamera().getWidth();
        lastHeight = app.getCamera().getHeight();

        interfaceNode.detachAllChildren();
        buttons.clear();

        if (!active || !interfaceVisible) {
            return;
        }

        float x = panelX();
        float top = app.getCamera().getHeight() - 88f;





        text(
                String.format(
                        java.util.Locale.ROOT,
                        "Altura: %.1f m",
                        height
                ),
                x + 12f, top - 71f, 16
        );

        button(roofMode ? "Ferramenta: Telhado" : "Ferramenta: Parede", x + 12, top - 53, 325, () -> {
            roofMode = !roofMode;
            cancelDrag();
            draw();
        });
        button("Vista de planta / perspectiva", x + 12, top - 325, 325,
                () -> ((br.com.infinitorpg.Main) app).togglePlanView());
        if (roofMode) {
            button(String.format(java.util.Locale.ROOT, "Altura da cobertura: %.2f m", roofHeight),
                    x + 12, top - 105, 325, () -> number("Altura da cobertura", roofHeight, .1f, 50,
                            value -> roofHeight = value));
            button(String.format(java.util.Locale.ROOT, "Beiral: %.2f m", overhang),
                    x + 12, top - 148, 325, () -> number("Beiral em metros", overhang, 0, 5,
                            value -> overhang = value));
            text("Arraste entre dois cantos do telhado.", x + 12, top - 188, 14);
            return;
        }
        button(orthogonal ? "Ângulo: 90°" : "Ângulo: livre", x + 12, top - 290, 325, () -> {
            orthogonal = !orthogonal;
            draw();
        });
        button("- altura", x + 12f, top - 105f, 155f, () -> {
            height = Math.max(1f, height - 0.5f);
            draw();
        });

        button("+ altura", x + 177f, top - 105f, 160f, () -> {
            height = Math.min(10f, height + 0.5f);
            draw();
        });

        text(
                String.format(
                        java.util.Locale.ROOT,
                        "Espessura: %.2f m",
                        thickness
                ),
                x + 12f, top - 140f, 16
        );

        button("- espessura", x + 12f, top - 180f, 155f, () -> {
            thickness = Math.max(0.1f, thickness - 0.05f);
            draw();
        });

        button("+ espessura", x + 177f, top - 180f, 160f, () -> {
            thickness = Math.min(1f, thickness + 0.05f);
            draw();
        });

        button(
                "Concluir paredes",
                x + 12f, top - 225f, 325f,
                () -> setActive(false)
        );

        text(
                "Clique, arraste e solte no terreno.",
                x + 12f, top - 248f, 13
        );
    }
}
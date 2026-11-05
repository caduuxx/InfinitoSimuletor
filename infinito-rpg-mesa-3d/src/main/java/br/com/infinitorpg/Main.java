package br.com.infinitorpg;

import br.com.infinitorpg.camera.CameraController;
import br.com.infinitorpg.model.ObjectEditor;
import br.com.infinitorpg.scene.DemoScene;
import br.com.infinitorpg.session.SceneController;
import br.com.infinitorpg.token.CharacterToken;
import br.com.infinitorpg.token.TokenDefinition;
import br.com.infinitorpg.token.TokenRepository;
import com.jme3.app.SimpleApplication;
import com.jme3.collision.CollisionResults;
import com.jme3.font.BitmapText;
import com.jme3.input.KeyInput;
import com.jme3.input.MouseInput;
import com.jme3.input.controls.ActionListener;
import com.jme3.input.controls.KeyTrigger;
import com.jme3.input.controls.MouseButtonTrigger;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Ray;
import com.jme3.math.Vector2f;
import com.jme3.math.Vector3f;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;
import com.jme3.scene.shape.Quad;
import com.jme3.system.AppSettings;

import javax.swing.JFileChooser;
import javax.swing.JOptionPane;
import javax.swing.SwingUtilities;
import javax.swing.filechooser.FileNameExtensionFilter;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

public final class Main extends SimpleApplication {

    private static final int PAGE_SIZE = 5;

    private final Node overlay = new Node("Interface");
    private final Node tokens = new Node("Tokens em cena");

    private final List<HitButton> buttons = new ArrayList<>();
    private final AtomicBoolean importing = new AtomicBoolean();

    private List<TokenDefinition> library = List.of();

    private TokenRepository repository;
    private SceneController sceneController;
    private CameraController cameraController;
    private ObjectEditor objectEditor;

    private CharacterToken selected;
    private TokenDefinition chosen;

    private boolean tokenPanel = true;
    private boolean scenePanel;
    private boolean interfaceVisible = true;

    private int libraryPage;
    private int scenePage;
    private int lastWidth = -1;
    private int lastHeight = -1;

    private String status = "Importe um PNG ou abra Objetos para comecar.";

    private record HitButton(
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

    public static void main(String[] args) {
        Main app = new Main();

        AppSettings settings = new AppSettings(true);
        settings.setTitle("Infinito RPG - Mesa 3D");
        settings.setResolution(1280, 720);
        settings.setResizable(true);
        settings.setSamples(4);
        settings.setAudioRenderer(null);

        app.setSettings(settings);
        app.setShowSettings(false);
        app.start();
    }

    @Override
    public void simpleInitApp() {
        setDisplayFps(false);
        setDisplayStatView(false);

        viewPort.setBackgroundColor(
                new ColorRGBA(0.06f, 0.07f, 0.10f, 1f)
        );

        Node room = DemoScene.create(assetManager);
        room.detachChildNamed("Agente - corpo");
        room.detachChildNamed("Agente - cabeca");

        rootNode.attachChild(room);
        rootNode.attachChild(tokens);
        guiNode.attachChild(overlay);

        flyCam.setEnabled(false);
        cameraController = new CameraController(cam, inputManager);

        configureInput();
        configureRepositories();

        try {
            objectEditor = new ObjectEditor(
                    this,
                    active -> {
                        cameraController.setEnabled(!active);
                        inputManager.setCursorVisible(true);
                    },
                    () -> {
                        clearSelection();
                        tokenPanel = false;
                        scenePanel = false;
                        draw();
                    },
                    this::setStatus
            );
        } catch (Exception exception) {
            status = "Erro no editor: " + exception.getMessage();
        }

        draw();
    }

    private boolean isImporting() {
        return importing.get()
                || (objectEditor != null && objectEditor.isImporting());
    }

    private void configureInput() {
        inputManager.addMapping(
                "Click",
                new MouseButtonTrigger(MouseInput.BUTTON_LEFT)
        );

        inputManager.addMapping(
                "Import",
                new KeyTrigger(KeyInput.KEY_T)
        );

        inputManager.addMapping(
                "Presentation",
                new KeyTrigger(KeyInput.KEY_F1)
        );

        inputManager.addMapping(
                "Remove",
                new KeyTrigger(KeyInput.KEY_DELETE)
        );

        inputManager.addMapping(
                "FocusToken",
                new KeyTrigger(KeyInput.KEY_F)
        );

        ActionListener listener = (name, pressed, tpf) -> {
            if (!pressed || isImporting()) {
                return;
            }

            switch (name) {
                case "Click" -> click();
                case "Import" -> importImage();
                case "Remove" -> removeSelected();
                case "FocusToken" -> focusSelected();

                case "Presentation" -> {
                    interfaceVisible = !interfaceVisible;

                    if (objectEditor != null) {
                        objectEditor.setInterfaceVisible(interfaceVisible);
                    }

                    draw();
                }
            }
        };

        inputManager.addListener(
                listener,
                "Click", "Import", "Presentation",
                "Remove", "FocusToken"
        );
    }

    private void configureRepositories() {
        try {
            repository = new TokenRepository();
            library = repository.findAll();
        } catch (Exception exception) {
            status = "Erro na biblioteca: " + exception.getMessage();
        }

        if (repository == null) {
            return;
        }

        try {
            sceneController = new SceneController(
                    this,
                    tokens,
                    repository,
                    this::setStatus,
                    () -> {
                        selected = null;
                        scenePage = 0;
                        cameraController.syncFromCamera();
                    }
            );
        } catch (java.io.IOException exception) {
            status = "Erro ao preparar cenas: "
                    + exception.getMessage();
        }
    }

    @Override
    public void simpleUpdate(float tpf) {
        if (cameraController != null) {
            cameraController.update(tpf);
        }

        if (objectEditor != null) {
            objectEditor.update();
        }

        if (lastWidth != cam.getWidth()
                || lastHeight != cam.getHeight()) {
            draw();
        }
    }

    private void setStatus(String message) {
        status = message;
        draw();
    }

    private void text(String value, float x, float y, int size) {
        BitmapText label = new BitmapText(guiFont);
        label.setText(value);
        label.setSize(size);
        label.setLocalTranslation(x, y, 2f);
        overlay.attachChild(label);
    }

    private void rect(
            float x,
            float y,
            float width,
            float height,
            ColorRGBA color
    ) {
        Geometry geometry = new Geometry(
                "Painel",
                new Quad(width, height)
        );

        Material material = new Material(
                assetManager,
                "Common/MatDefs/Misc/Unshaded.j3md"
        );

        material.setColor("Color", color);
        geometry.setMaterial(material);
        geometry.setLocalTranslation(x, y, 0f);
        overlay.attachChild(geometry);
    }

    private void button(
            String label,
            float x,
            float y,
            float width,
            Runnable action
    ) {
        rect(
                x, y, width, 30f,
                new ColorRGBA(0.19f, 0.23f, 0.27f, 1f)
        );

        text(label, x + 8f, y + 21f, 14);
        buttons.add(new HitButton(x, y, width, action));
    }

    private String shorten(String value, int limit) {
        return value.length() > limit
                ? value.substring(0, limit - 3) + "..."
                : value;
    }

    private void draw() {
        lastWidth = cam.getWidth();
        lastHeight = cam.getHeight();

        overlay.detachAllChildren();
        buttons.clear();

        if (!interfaceVisible) {
            return;
        }

        float top = cam.getHeight() - 44f;

        button("Tokens", 16f, top, 110f, () -> {
            tokenPanel = !tokenPanel;
            scenePanel = false;
            draw();
        });

        button("Cena", 134f, top, 110f, () -> {
            scenePanel = !scenePanel;
            tokenPanel = false;
            draw();
        });

        button("Apresentar [F1]", 252f, top, 160f, () -> {
            interfaceVisible = false;

            if (objectEditor != null) {
                objectEditor.setInterfaceVisible(false);
            }

            draw();
        });

        if (sceneController != null) {
            button(
                    "Salvar", 430f, top, 90f,
                    sceneController::save
            );

            button(
                    "Salvar como", 528f, top, 120f,
                    sceneController::saveAs
            );

            button(
                    "Carregar", 656f, top, 100f,
                    sceneController::load
            );
        }

        if (tokenPanel || scenePanel) {
            rect(
                    16f, top - 445f, 350f, 437f,
                    new ColorRGBA(0.09f, 0.11f, 0.14f, 1f)
            );
        }

        if (tokenPanel) {
            drawTokenPanel(top);
        }

        if (scenePanel) {
            drawScenePanel(top);
        }

        text(shorten(status, 120), 16f, 70f, 13);

        text(
                "WASD: navegar | Direito: girar | Meio: arrastar"
                        + " | Rodinha: zoom",
                16f, 48f, 14
        );

        text(
                "F: focar token | V: vista superior | Home: camera"
                        + " | F1: menus | Esc: sair",
                16f, 30f, 14
        );
    }

    private void drawTokenPanel(float top) {
        text("BIBLIOTECA DE TOKENS", 28f, top - 29f, 18);

        button(
                "Importar PNG [T]",
                28f, top - 74f, 320f,
                this::importImage
        );

        int pages = Math.max(
                1,
                (library.size() + PAGE_SIZE - 1) / PAGE_SIZE
        );

        libraryPage = Math.min(libraryPage, pages - 1);

        int first = libraryPage * PAGE_SIZE;
        int end = Math.min(library.size(), first + PAGE_SIZE);

        for (int i = first; i < end; i++) {
            TokenDefinition token = library.get(i);

            String label = (token.equals(chosen) ? "> " : "")
                    + token.name();

            button(
                    shorten(label, 33),
                    28f,
                    top - 114f - (i - first) * 35f,
                    320f,
                    () -> {
                        chosen = token;
                        draw();
                    }
            );
        }

        if (library.isEmpty()) {
            text("Nenhum token cadastrado.", 28f, top - 110f, 15);
        }

        button("<", 28f, top - 304f, 45f, () -> {
            libraryPage = Math.max(0, libraryPage - 1);
            draw();
        });

        text(
                (libraryPage + 1) + " / " + pages,
                87f, top - 282f, 15
        );

        button(">", 303f, top - 304f, 45f, () -> {
            libraryPage = Math.min(pages - 1, libraryPage + 1);
            draw();
        });

        button(
                "Adicionar ao cenario",
                28f, top - 349f, 320f,
                this::addChosen
        );

        button(
                "Remover selecionado da cena",
                28f, top - 389f, 320f,
                this::removeSelected
        );
    }

    private List<CharacterToken> sceneTokens() {
        return tokens.getChildren().stream()
                .filter(CharacterToken.class::isInstance)
                .map(CharacterToken.class::cast)
                .toList();
    }

    private void drawScenePanel(float top) {
        List<CharacterToken> entries = sceneTokens();

        text("CONTROLE DE CENA", 28f, top - 29f, 18);

        boolean allHidden = tokens.getLocalCullHint()
                == Spatial.CullHint.Always;

        button(
                allHidden ? "Mostrar grupo de tokens" : "Ocultar grupo de tokens",
                28f, top - 74f, 320f,
                () -> {
                    tokens.setCullHint(
                            allHidden
                                    ? Spatial.CullHint.Inherit
                                    : Spatial.CullHint.Always
                    );
                    draw();
                }
        );

        int pages = Math.max(
                1,
                (entries.size() + PAGE_SIZE - 1) / PAGE_SIZE
        );

        scenePage = Math.min(scenePage, pages - 1);

        int first = scenePage * PAGE_SIZE;
        int end = Math.min(entries.size(), first + PAGE_SIZE);

        for (int i = first; i < end; i++) {
            CharacterToken token = entries.get(i);

            boolean hidden = token.getLocalCullHint()
                    == Spatial.CullHint.Always;

            String label = (selected == token ? "> " : "")
                    + token.definition().name();

            float y = top - 114f - (i - first) * 35f;

            button(
                    shorten(label, 20),
                    28f, y, 205f,
                    () -> selectToken(token)
            );

            button(
                    hidden ? "Mostrar" : "Ocultar",
                    241f, y, 107f,
                    () -> toggleToken(token)
            );
        }

        if (entries.isEmpty()) {
            text("Nenhum personagem na cena.", 28f, top - 110f, 15);
        }

        button("<", 28f, top - 304f, 45f, () -> {
            scenePage = Math.max(0, scenePage - 1);
            draw();
        });

        text(
                (scenePage + 1) + " / " + pages,
                87f, top - 282f, 14
        );

        button(">", 303f, top - 304f, 45f, () -> {
            scenePage = Math.min(pages - 1, scenePage + 1);
            draw();
        });

        button(
                "Focar selecionado [F]",
                28f, top - 349f, 320f,
                this::focusSelected
        );

        button(
                "Remover selecionado [Delete]",
                28f, top - 389f, 320f,
                this::removeSelected
        );
    }

    private void toggleToken(CharacterToken token) {
        boolean hidden = token.getLocalCullHint()
                == Spatial.CullHint.Always;

        token.setCullHint(
                hidden
                        ? Spatial.CullHint.Inherit
                        : Spatial.CullHint.Always
        );

        setStatus(
                token.definition().name()
                        + (hidden ? " revelado." : " ocultado.")
        );
    }

    private void focusSelected() {
        if (selected == null) {
            setStatus("Selecione um personagem primeiro.");
            return;
        }

        cameraController.focus(selected.getWorldTranslation());
    }

    private void click() {
        Vector2f mouse = inputManager.getCursorPosition();

        // A interface da Main tem prioridade sobre cliques no mapa.
        if (interfaceVisible) {
            for (HitButton button : List.copyOf(buttons)) {
                if (button.contains(mouse)) {
                    button.action().run();
                    return;
                }
            }

            float top = cam.getHeight() - 44f;

            if ((tokenPanel || scenePanel)
                    && mouse.x >= 16f
                    && mouse.x <= 366f
                    && mouse.y >= top - 445f
                    && mouse.y <= top) {
                return;
            }
        }

        if (objectEditor != null && objectEditor.handleClick()) {
            return;
        }

        if (interfaceVisible
                && mouse.y > cam.getHeight() - 44f) {
            return;
        }

        Vector3f origin = cam.getWorldCoordinates(mouse, 0f);

        Vector3f direction = cam.getWorldCoordinates(mouse, 1f)
                .subtractLocal(origin)
                .normalizeLocal();

        Ray ray = new Ray(origin, direction);
        CollisionResults hits = new CollisionResults();

        if (tokens.getLocalCullHint() != Spatial.CullHint.Always) {
            for (CharacterToken token : sceneTokens()) {
                if (token.getLocalCullHint() != Spatial.CullHint.Always) {
                    token.collideWith(ray, hits);
                }
            }
        }

        if (hits.size() > 0) {
            Spatial spatial = hits.getClosestCollision().getGeometry();

            while (spatial != null
                    && !(spatial instanceof CharacterToken)) {
                spatial = spatial.getParent();
            }

            if (spatial instanceof CharacterToken token) {
                selectToken(token);
                return;
            }
        }

        if (selected == null || Math.abs(direction.y) < 0.0001f) {
            return;
        }

        if (tokens.getLocalCullHint() == Spatial.CullHint.Always
                || selected.getLocalCullHint() == Spatial.CullHint.Always) {
            setStatus("Revele o personagem antes de move-lo.");
            return;
        }

        float distance = (0.02f - origin.y) / direction.y;

        if (distance <= 0f) {
            return;
        }

        Vector3f target = origin.add(direction.mult(distance));

        float x = (float) Math.floor(target.x) + 0.5f;
        float z = (float) Math.floor(target.z) + 0.5f;

        boolean outsideRoom = x <= -5.8f
                || x >= 5.8f
                || z <= -4.8f
                || z >= 4.8f;

        boolean insideTable = Math.abs(x) < 1.6f
                && z > -2f
                && z < 0f;

        if (outsideRoom || insideTable) {
            setStatus("Destino bloqueado ou fora da sala.");
            return;
        }

        selected.setLocalTranslation(x, 0.02f, z);
        setStatus("Token movido.");
    }

    private void clearSelection() {
        if (selected != null) {
            selected.selected(false);
            selected = null;
        }
    }

    private void selectToken(CharacterToken token) {
        clearSelection();

        selected = token;
        selected.selected(true);

        setStatus("Selecionado: " + token.definition().name());
    }

    private void addChosen() {
        if (chosen == null || repository == null) {
            setStatus("Escolha um token na biblioteca.");
            return;
        }

        try {
            CharacterToken token = new CharacterToken(
                    assetManager,
                    chosen,
                    repository.getImagePath(chosen)
            );

            int slot = tokens.getQuantity() % 8;

            token.setLocalTranslation(
                    -3.5f + (slot % 4) * 2f,
                    0.02f,
                    1.5f + (slot / 4) * 2f
            );

            tokens.attachChild(token);
            selectToken(token);

        } catch (Exception exception) {
            setStatus("Erro: " + exception.getMessage());
        }
    }

    private void removeSelected() {
        if (selected == null) {
            return;
        }

        selected.removeFromParent();
        selected = null;
        setStatus("Token removido; cadastro preservado.");
    }

    private void importImage() {
        if (repository == null || isImporting()) {
            return;
        }

        if (!importing.compareAndSet(false, true)) {
            return;
        }

        cameraController.setEnabled(false);
        inputManager.setCursorVisible(true);

        SwingUtilities.invokeLater(() -> {
            try {
                JFileChooser chooser = new JFileChooser();
                chooser.setDialogTitle("Importar token PNG");
                chooser.setAcceptAllFileFilterUsed(false);

                chooser.setFileFilter(
                        new FileNameExtensionFilter("Imagem PNG", "png")
                );

                if (chooser.showOpenDialog(null)
                        != JFileChooser.APPROVE_OPTION) {
                    return;
                }

                String name = JOptionPane.showInputDialog(
                        null,
                        "Nome do personagem:"
                );

                if (name == null) {
                    return;
                }

                String heightText = JOptionPane.showInputDialog(
                        null,
                        "Altura em metros:",
                        "1,80"
                );

                if (heightText == null) {
                    return;
                }

                float height = Float.parseFloat(
                        heightText.trim().replace(',', '.')
                );

                TokenDefinition token = repository.importToken(
                        chooser.getSelectedFile().toPath(),
                        name,
                        height
                );

                List<TokenDefinition> updated = repository.findAll();

                enqueue(() -> {
                    library = updated;
                    chosen = token;
                    libraryPage = library.indexOf(token) / PAGE_SIZE;
                    setStatus("Importado: " + token.name());
                });

            } catch (Exception exception) {
                enqueue(() ->
                        setStatus(
                                "Erro na importacao: "
                                        + exception.getMessage()
                        )
                );

            } finally {
                enqueue(() -> {
                    cameraController.setEnabled(true);
                    inputManager.setCursorVisible(true);
                    importing.set(false);
                });
            }
        });
    }
}
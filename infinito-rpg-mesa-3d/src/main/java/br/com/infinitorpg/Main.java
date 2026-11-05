package br.com.infinitorpg;

import br.com.infinitorpg.camera.CameraController;
import br.com.infinitorpg.model.ObjectEditor;
import br.com.infinitorpg.model.WallEditor;
import br.com.infinitorpg.scene.GroundScene;
import br.com.infinitorpg.scene.TerrainSettings;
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

    private enum Screen {
        HOME, CREATE, EDITOR
    }

    private static final int PAGE_SIZE = 5;

    private final Node overlay = new Node("Interface");
    private final Node tokens = new Node("Tokens em cena");
    private final List<HitButton> buttons = new ArrayList<>();

    private final AtomicBoolean dialogOpen = new AtomicBoolean();

    private List<TokenDefinition> library = List.of();

    private GroundScene ground;
    private CameraController cameraController;
    private TokenRepository repository;
    private SceneController sceneController;
    private ObjectEditor objectEditor;
    private WallEditor wallEditor;

    private CharacterToken selected;
    private TokenDefinition chosen;

    private Screen screen = Screen.HOME;

    private boolean tokenPanel;
    private boolean scenePanel;
    private boolean interfaceVisible = true;

    private int libraryPage;
    private int scenePage;
    private int lastWidth = -1;
    private int lastHeight = -1;

    private String status = "Crie ou abra uma cena.";
    private String newSceneName = "Minha cena";

    private int newWidth = 20;
    private int newDepth = 20;
    private boolean newGrid = true;

    private TerrainSettings.Surface newSurface =
            TerrainSettings.Surface.CONCRETE;

    private record HitButton(
            float x, float y, float width, Runnable action
    ) {
        boolean contains(Vector2f point) {
            return point.x >= x && point.x <= x + width
                    && point.y >= y && point.y <= y + 30f;
        }
    }

    public static void main(String[] args) {
        Main app = new Main();

        AppSettings settings = new AppSettings(true);
        settings.setTitle("Infinito RPG - Editor de cenas");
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
                new ColorRGBA(0.05f, 0.06f, 0.08f, 1f)
        );

        ground = new GroundScene(
                assetManager,
                TerrainSettings.defaults()
        );

        rootNode.attachChild(ground);
        rootNode.attachChild(tokens);
        guiNode.attachChild(overlay);

        var ambient = new com.jme3.light.AmbientLight();
        ambient.setColor(ColorRGBA.White.mult(0.55f));
        rootNode.addLight(ambient);

        var sun = new com.jme3.light.DirectionalLight();
        sun.setDirection(
                new Vector3f(-1f, -2f, -1f).normalizeLocal()
        );
        sun.setColor(ColorRGBA.White.mult(0.8f));
        rootNode.addLight(sun);

        flyCam.setEnabled(false);
        cameraController = new CameraController(cam, inputManager);

        configureInput();

        try {
            repository = new TokenRepository();
            library = repository.findAll();
        } catch (Exception exception) {
            status = "Erro na biblioteca: " + exception.getMessage();
        }

        try {
            objectEditor = new ObjectEditor(
                    this,
                    active -> {
                        cameraController.setEnabled(
                                !active && screen == Screen.EDITOR
                        );
                        inputManager.setCursorVisible(true);
                    },
                    () -> {
                        clearSelection();
                        tokenPanel = false;
                        scenePanel = false;
                        wallEditor.setActive(false);
                        draw();
                    },
                    this::setStatus
            );
        } catch (Exception exception) {
            status = "Erro no editor: " + exception.getMessage();
        }

        wallEditor = new WallEditor(this, ground, this::setStatus);

        if (repository != null) {
            try {
                sceneController = new SceneController(
                        this, tokens, ground, repository,
                        this::setStatus,
                        () -> {
                            selected = null;
                            scenePage = 0;
                            wallEditor.setActive(false);

                            if (objectEditor != null) {
                                objectEditor.resetForScene();
                            }

                            cameraController.syncFromCamera();
                            enterEditor();
                        }
                );
            } catch (Exception exception) {
                status = "Erro nas cenas: " + exception.getMessage();
            }
        }

        showHome();
    }

    private boolean isBusy() {
        return dialogOpen.get()
                || (objectEditor != null && objectEditor.isImporting());
    }

    private void configureInput() {
        inputManager.addMapping(
                "Click",
                new MouseButtonTrigger(MouseInput.BUTTON_LEFT)
        );

        inputManager.addMapping("Import", new KeyTrigger(KeyInput.KEY_T));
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
            if (isBusy()) {
                return;
            }

            if ("Click".equals(name)) {
                if (pressed) {
                    click();
                } else if (wallEditor != null) {
                    wallEditor.release();
                }
                return;
            }

            if (!pressed || screen != Screen.EDITOR) {
                return;
            }

            switch (name) {
                case "Import" -> importImage();
                case "Remove" -> removeSelected();
                case "FocusToken" -> focusSelected();

                case "Presentation" -> {
                    interfaceVisible = !interfaceVisible;
                    updateEditorInterfaces();
                    draw();
                }
            }
        };

        inputManager.addListener(
                listener,
                "Click", "Import", "Presentation", "Remove", "FocusToken"
        );
    }

    @Override
    public void simpleUpdate(float tpf) {
        if (cameraController != null) {
            cameraController.update(tpf);
        }
        if (objectEditor != null) {
            objectEditor.update();
        }
        if (wallEditor != null) {
            wallEditor.update();
        }

        if (lastWidth != cam.getWidth()
                || lastHeight != cam.getHeight()) {
            draw();
        }
    }

    private void stopWallTool() {
        if (wallEditor != null) {
            wallEditor.setActive(false);
        }
    }

    private void toggleWalls() {
        boolean enable = !wallEditor.isActive();

        clearSelection();
        tokenPanel = false;
        scenePanel = false;

        if (objectEditor != null) {
            objectEditor.resetForScene();
        }

        wallEditor.setActive(enable);

        setStatus(
                enable
                        ? "Paredes: clique, arraste e solte."
                        : "Ferramenta de paredes encerrada."
        );
    }

    private void showHome() {
        stopWallTool();

        if (objectEditor != null) {
            objectEditor.resetForScene();
        }

        screen = Screen.HOME;
        interfaceVisible = true;

        rootNode.setCullHint(Spatial.CullHint.Always);
        cameraController.setEnabled(false);

        updateEditorInterfaces();
        draw();
    }

    private void enterEditor() {
        screen = Screen.EDITOR;
        interfaceVisible = true;

        rootNode.setCullHint(Spatial.CullHint.Inherit);
        cameraController.setEnabled(true);

        updateEditorInterfaces();
        draw();
    }

    private void updateEditorInterfaces() {
        boolean visible = screen == Screen.EDITOR && interfaceVisible;

        if (objectEditor != null) {
            objectEditor.setInterfaceVisible(visible);
        }

        if (wallEditor != null) {
            wallEditor.setInterfaceVisible(visible);
        }
    }

    private void createScene() {
        if (objectEditor == null || sceneController == null) {
            setStatus("Componentes indisponiveis.");
            return;
        }

        try {
            ground.configure(
                    new TerrainSettings(
                            newWidth, newDepth, newSurface, newGrid
                    )
            );

            stopWallTool();
            clearSelection();

            tokens.detachAllChildren();
            tokens.setCullHint(Spatial.CullHint.Inherit);

            objectEditor.clearScene();
            sceneController.startNewScene(newSceneName);

            libraryPage = 0;
            scenePage = 0;
            tokenPanel = false;
            scenePanel = false;

            cameraController.reset();
            enterEditor();

            setStatus("Cena criada: " + newSceneName);

        } catch (Exception exception) {
            setStatus("Erro ao criar: " + exception.getMessage());
        }
    }

    private void requestHome() {
        if (!dialogOpen.compareAndSet(false, true)) {
            return;
        }

        stopWallTool();
        cameraController.setEnabled(false);

        SwingUtilities.invokeLater(() -> {
            int answer = JOptionPane.showConfirmDialog(
                    null,
                    "Voltar ao inicio?\nSalve antes para preservar alteracoes.",
                    "Voltar ao inicio",
                    JOptionPane.YES_NO_OPTION
            );

            enqueue(() -> {
                dialogOpen.set(false);

                if (answer == JOptionPane.YES_OPTION) {
                    showHome();
                } else {
                    cameraController.setEnabled(true);
                }
            });
        });
    }

    private void renameNewScene() {
        if (!dialogOpen.compareAndSet(false, true)) {
            return;
        }

        String previous = newSceneName;

        SwingUtilities.invokeLater(() -> {
            String name = JOptionPane.showInputDialog(
                    null, "Nome da cena:", previous
            );

            enqueue(() -> {
                dialogOpen.set(false);

                if (name != null && !name.isBlank()) {
                    newSceneName = name.trim();
                }

                draw();
            });
        });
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

    private void rectangle(
            float x, float y, float width, float height, ColorRGBA color
    ) {
        Geometry geometry = new Geometry(
                "Painel", new Quad(width, height)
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
            String label, float x, float y, float width, Runnable action
    ) {
        rectangle(
                x, y, width, 30f,
                new ColorRGBA(0.18f, 0.22f, 0.27f, 1f)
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

        if (screen == Screen.HOME) {
            drawHome();
        } else if (screen == Screen.CREATE) {
            drawCreate();
        } else if (interfaceVisible) {
            drawEditor();
        }
    }

    private void drawHome() {
        float x = cam.getWidth() / 2f - 180f;
        float y = cam.getHeight() / 2f + 90f;

        text("INFINITO RPG", x, y + 55f, 32);
        text("Editor de cenas", x, y + 20f, 18);

        button("Criar cena", x, y - 40f, 360f, () -> {
            screen = Screen.CREATE;
            draw();
        });

        button("Abrir cena", x, y - 85f, 360f, () -> {
            if (sceneController != null) {
                sceneController.load();
            } else {
                setStatus("Carregamento indisponivel.");
            }
        });

        text(shorten(status, 85), 24f, 35f, 14);
    }

    private void drawCreate() {
        float x = cam.getWidth() / 2f - 220f;
        float top = cam.getHeight() / 2f + 200f;

        text("CRIAR CENA", x, top, 28);

        button(
                "Nome: " + shorten(newSceneName, 36),
                x, top - 60f, 440f,
                this::renameNewScene
        );

        text("Largura: " + newWidth + " metros", x, top - 95f, 17);

        button("- 2", x, top - 135f, 100f, () -> {
            newWidth = Math.max(10, newWidth - 2);
            draw();
        });

        button("+ 2", x + 110f, top - 135f, 100f, () -> {
            newWidth = Math.min(200, newWidth + 2);
            draw();
        });

        text(
                "Comprimento: " + newDepth + " metros",
                x, top - 170f, 17
        );

        button("- 2", x, top - 210f, 100f, () -> {
            newDepth = Math.max(10, newDepth - 2);
            draw();
        });

        button("+ 2", x + 110f, top - 210f, 100f, () -> {
            newDepth = Math.min(200, newDepth + 2);
            draw();
        });

        button(
                "Chao: " + surfaceName(newSurface),
                x, top - 260f, 440f,
                () -> {
                    var values = TerrainSettings.Surface.values();
                    newSurface = values[
                            (newSurface.ordinal() + 1) % values.length
                            ];
                    draw();
                }
        );

        button(
                "Grade: " + (newGrid ? "visivel" : "escondida"),
                x, top - 305f, 440f,
                () -> {
                    newGrid = !newGrid;
                    draw();
                }
        );

        button("Voltar", x, top - 365f, 210f, this::showHome);
        button("Criar", x + 230f, top - 365f, 210f, this::createScene);

        text(shorten(status, 90), 24f, 35f, 14);
    }

    private String surfaceName(TerrainSettings.Surface surface) {
        return switch (surface) {
            case CONCRETE -> "Concreto";
            case WOOD -> "Madeira";
            case GRASS -> "Grama";
            case DARK -> "Escuro";
        };
    }

    private void drawEditor() {
        float top = cam.getHeight() - 44f;

        button("Tokens", 16f, top, 95f, () -> {
            stopWallTool();
            tokenPanel = !tokenPanel;
            scenePanel = false;
            draw();
        });

        button("Cena", 119f, top, 80f, () -> {
            stopWallTool();
            scenePanel = !scenePanel;
            tokenPanel = false;
            draw();
        });

        button("Grade", 207f, top, 80f, () -> {
            ground.toggleGrid();
            draw();
        });

        button("Inicio", 295f, top, 80f, this::requestHome);

        if (sceneController != null) {
            button("Salvar", 383f, top, 85f, sceneController::save);

            button(
                    "Salvar como", 476f, top, 120f,
                    sceneController::saveAs
            );

            button(
                    "Carregar", 604f, top, 100f,
                    () -> {
                        stopWallTool();
                        sceneController.load();
                    }
            );
        }

        button("Paredes", 712f, top, 100f, this::toggleWalls);

        if (tokenPanel || scenePanel) {
            rectangle(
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
                "Importar PNG [T]", 28f, top - 74f, 320f,
                this::importImage
        );

        int pages = Math.max(
                1, (library.size() + PAGE_SIZE - 1) / PAGE_SIZE
        );

        libraryPage = Math.min(libraryPage, pages - 1);
        int first = libraryPage * PAGE_SIZE;

        for (int i = first;
             i < Math.min(library.size(), first + PAGE_SIZE);
             i++) {
            TokenDefinition token = library.get(i);

            button(
                    shorten(
                            (token.equals(chosen) ? "> " : "") + token.name(),
                            33
                    ),
                    28f, top - 114f - (i - first) * 35f, 320f,
                    () -> {
                        chosen = token;
                        draw();
                    }
            );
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
                "Adicionar ao cenario", 28f, top - 349f, 320f,
                this::addChosen
        );

        button(
                "Remover selecionado", 28f, top - 389f, 320f,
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
                allHidden ? "Mostrar tokens" : "Ocultar tokens",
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
                1, (entries.size() + PAGE_SIZE - 1) / PAGE_SIZE
        );

        scenePage = Math.min(scenePage, pages - 1);
        int first = scenePage * PAGE_SIZE;

        for (int i = first;
             i < Math.min(entries.size(), first + PAGE_SIZE);
             i++) {
            CharacterToken token = entries.get(i);

            boolean hidden = token.getLocalCullHint()
                    == Spatial.CullHint.Always;

            float y = top - 114f - (i - first) * 35f;

            button(
                    shorten(
                            (selected == token ? "> " : "")
                                    + token.definition().name(),
                            20
                    ),
                    28f, y, 205f,
                    () -> selectToken(token)
            );

            button(
                    hidden ? "Mostrar" : "Ocultar",
                    241f, y, 107f,
                    () -> {
                        token.setCullHint(
                                hidden
                                        ? Spatial.CullHint.Inherit
                                        : Spatial.CullHint.Always
                        );
                        draw();
                    }
            );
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
                "Focar selecionado [F]", 28f, top - 349f, 320f,
                this::focusSelected
        );

        button(
                "Remover selecionado [Delete]", 28f, top - 389f, 320f,
                this::removeSelected
        );
    }

    private void click() {
        Vector2f mouse = inputManager.getCursorPosition();

        if (screen != Screen.EDITOR || interfaceVisible) {
            for (HitButton button : List.copyOf(buttons)) {
                if (button.contains(mouse)) {
                    button.action().run();
                    return;
                }
            }
        }

        if (screen != Screen.EDITOR) {
            return;
        }

        float top = cam.getHeight() - 44f;

        if (interfaceVisible
                && (tokenPanel || scenePanel)
                && mouse.x >= 16f && mouse.x <= 366f
                && mouse.y >= top - 445f && mouse.y <= top) {
            return;
        }

        if (wallEditor.press()) {
            return;
        }

        if (objectEditor != null && objectEditor.handleClick()) {
            return;
        }

        if (interfaceVisible && mouse.y > top) {
            return;
        }

        Vector3f origin = cam.getWorldCoordinates(mouse, 0f);

        Vector3f direction = cam.getWorldCoordinates(mouse, 1f)
                .subtractLocal(origin)
                .normalizeLocal();

        CollisionResults hits = new CollisionResults();
        Ray ray = new Ray(origin, direction);

        if (tokens.getLocalCullHint() != Spatial.CullHint.Always) {
            for (CharacterToken token : sceneTokens()) {
                if (token.getLocalCullHint() != Spatial.CullHint.Always) {
                    token.collideWith(ray, hits);
                }
            }
        }

        if (hits.size() > 0) {
            Spatial hit = hits.getClosestCollision().getGeometry();

            while (hit != null && !(hit instanceof CharacterToken)) {
                hit = hit.getParent();
            }

            if (hit instanceof CharacterToken token) {
                selectToken(token);
                return;
            }
        }

        if (selected == null || Math.abs(direction.y) < 0.0001f) {
            return;
        }

        if (tokens.getLocalCullHint() == Spatial.CullHint.Always
                || selected.getLocalCullHint() == Spatial.CullHint.Always) {
            setStatus("Revele o personagem antes de mover.");
            return;
        }

        float distance = (0.02f - origin.y) / direction.y;
        if (distance <= 0f) {
            return;
        }

        Vector3f target = origin.add(direction.mult(distance));

        float x = (float) Math.floor(target.x) + 0.5f;
        float z = (float) Math.floor(target.z) + 0.5f;

        if (!ground.contains(x, z)) {
            setStatus("Escolha uma posicao dentro do terreno.");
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
        token.selected(true);
        setStatus("Selecionado: " + token.definition().name());
    }

    private void focusSelected() {
        if (selected != null) {
            cameraController.focus(selected.getWorldTranslation());
        }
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

            token.setLocalTranslation(0.5f, 0.02f, 0.5f);
            tokens.attachChild(token);
            selectToken(token);

        } catch (Exception exception) {
            setStatus("Erro: " + exception.getMessage());
        }
    }

    private void removeSelected() {
        if (selected != null) {
            selected.removeFromParent();
            selected = null;
            setStatus("Token removido; cadastro preservado.");
        }
    }

    private void importImage() {
        if (repository == null || isBusy()) {
            return;
        }

        if (!dialogOpen.compareAndSet(false, true)) {
            return;
        }

        stopWallTool();
        cameraController.setEnabled(false);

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
                        null, "Nome do personagem:"
                );

                if (name == null) {
                    return;
                }

                String size = JOptionPane.showInputDialog(
                        null, "Altura em metros:", "1,80"
                );

                if (size == null) {
                    return;
                }

                TokenDefinition token = repository.importToken(
                        chooser.getSelectedFile().toPath(),
                        name,
                        Float.parseFloat(size.trim().replace(',', '.'))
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
                        setStatus("Erro: " + exception.getMessage())
                );
            } finally {
                enqueue(() -> {
                    dialogOpen.set(false);
                    cameraController.setEnabled(screen == Screen.EDITOR);
                    inputManager.setCursorVisible(true);
                });
            }
        });
    }
}
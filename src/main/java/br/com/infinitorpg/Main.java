package br.com.infinitorpg;

import br.com.infinitorpg.ui.NativeFileDialog;
import br.com.infinitorpg.session.SceneData;
import java.nio.file.Path;

import br.com.infinitorpg.camera.CameraController;
import br.com.infinitorpg.ui.EditorTheme;
import br.com.infinitorpg.model.ObjectEditor;
import br.com.infinitorpg.model.InteractiveDoor;
import br.com.infinitorpg.model.WallEditor;
import br.com.infinitorpg.scene.GroundScene;
import br.com.infinitorpg.scene.EnvironmentSettings;
import br.com.infinitorpg.scene.MapCatalog;
import br.com.infinitorpg.scene.ImportedMap;
import br.com.infinitorpg.scene.MapPackage;
import java.nio.file.Files;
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


import javax.swing.SwingUtilities;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

public final class Main extends SimpleApplication {

    private enum Screen {
        HOME, CREATE, MAPS, EDITOR
    }

    private static final int PAGE_SIZE = 5;

    private final Node overlay = new Node("Interface");
    private final Node tokens = new Node("Tokens em cena");
    private final List<HitButton> buttons = new ArrayList<>();
    private final List<MenuButton> menuButtons = new ArrayList<>();

    private int homeFocus;
    private String selectedMap;
    private boolean mapTrash;
    private final java.util.Map<String, br.com.infinitorpg.ui.ScenePreview> mapPreviews = new java.util.HashMap<>();
    private br.com.infinitorpg.ui.ScenePreview terrainPreview;
    private boolean reverseHomeFocus;

    private record MenuButton(HitButton bounds, Material material,
                              ColorRGBA normal, ColorRGBA hover) {}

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
    private boolean environmentPanel;
    private boolean tvPanel;
    private boolean cameraPanel;
    private boolean pickOrbitPoint;
    private br.com.infinitorpg.camera.TokenPossession possession;
    private com.jme3.texture.Texture2D tvPreviewTexture;
    private java.awt.image.BufferedImage lastTvPreview;
    private float tvPreviewTimer;
    private List<MapCatalog.Entry> maps = List.of();
    private boolean interfaceVisible = true;
    private br.com.infinitorpg.scene.DepthMist masterMist;
    private boolean sessionMenu;
    private com.jme3.light.PointLight cueRift;
    private com.jme3.audio.AudioNode cueSound;
    private boolean gridPanel;
    private int sessionGroup;
    private br.com.infinitorpg.ui.PlayerDisplay playerDisplay;
    private final java.util.Map<String, SceneData.Moment> cues = new java.util.LinkedHashMap<>();

    public SceneData.DirectionData captureDirection() {
        return new SceneData.DirectionData(atmosphere == null ? null : atmosphere.snapshot(), cues, revealGroups, clues, environmentPresets);
    }

    public void restoreDirection(SceneData.DirectionData direction) {
        if (direction == null) return;
        environmentPresets.putAll(direction.environmentPresets());
        cues.putAll(direction.moments());
        revealGroups.putAll(direction.groups());
        clues.addAll(direction.clues());
        restoreAtmosphere(direction.atmosphere());
    }

    private void restoreAtmosphere(br.com.infinitorpg.scene.AtmosphereEffects.Snapshot snapshot) {
        if (snapshot == null) {
            mistDensity = .55f;
            mistHeight = .65f;
            mistWind = .35f;
            if (atmosphere != null) atmosphere.reset();
            return;
        }
        atmosphere().restore(snapshot);
        mistDensity = snapshot.density();
        mistHeight = snapshot.height();
        mistWind = snapshot.wind();
    }
    private final java.util.Map<Spatial, Spatial.CullHint> hiddenUpper = new java.util.IdentityHashMap<>();
    private final java.util.Map<String, SceneData.RevealGroup> revealGroups = new java.util.LinkedHashMap<>();
    private final java.util.List<com.jme3.light.PointLight> localLights = new java.util.ArrayList<>();
    private final java.util.List<com.jme3.audio.AudioNode> localSounds = new java.util.ArrayList<>();
    private Spatial.CullHint recordingTokenVisibility;
    private boolean recordingPreviousFlight;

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
            float x, float y, float width, float height, Runnable action
    ) {
        boolean contains(Vector2f point) {
            return point.x >= x && point.x <= x + width
                    && point.y >= y && point.y <= y + height;
        }
    }

    public static void main(String[] args) {
        Main app = new Main();

        AppSettings settings = new AppSettings(true);
        settings.setTitle("Infinito RPG - Editor de cenas");
        settings.setIcons(br.com.infinitorpg.ui.WindowIcons.images().toArray());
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
        masterMist = new br.com.infinitorpg.scene.DepthMist(assetManager, viewPort);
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

        flyCam.setEnabled(false);
        cameraController = new CameraController(cam, inputManager);

        guiFont = assetManager.loadFont("Interface/Infinito/Editor.fnt");
        cameraController.setInterfaceGuard(() -> overEditorUi(inputManager.getCursorPosition()));
        configureInput();

        try {
            repository = new TokenRepository();
            library = repository.activeTokens();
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
                        cancelTokenPreview();
                        clearSelection();
                        tokenPanel = false;
                        scenePanel = false;
                        environmentPanel = false;
                        tvPanel = false;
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
                            cancelTokenPreview();
                            tokenUndo.clear();
                            clearSelection();
                            lastClickedToken = null;
                            updateTokenNames();
                            wallEditor.resetHistory();
                            planLocation = null;
                            gridElevation = 0;
                            measuring = false;
                            measureStart = null;
                            resetLiveTools();
                            scenePage = 0;
                            environmentPanel = false;
                            tvPanel = false;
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

        try {
            maps = MapCatalog.entries();
        } catch (Exception exception) {
            status = "Erro no catalogo: " + exception.getMessage();
        }

        showHome();
    }

    private boolean isBusy() {
        return dialogOpen.get() || (sceneController != null && sceneController.isBusy())
                || (objectEditor != null && objectEditor.isImporting());
    }

    private boolean tokenCtrl;

    private void configureInput() {
        inputManager.addRawInputListener(new com.jme3.input.RawInputListener() {
            public void beginInput() {}
            public void endInput() {}
            public void onJoyAxisEvent(com.jme3.input.event.JoyAxisEvent event) {}
            public void onJoyButtonEvent(com.jme3.input.event.JoyButtonEvent event) {}
            public void onMouseMotionEvent(com.jme3.input.event.MouseMotionEvent event) {
                if (possession == null) return;
                possession.look(event.getDX(), event.getDY());
                event.setConsumed();
            }
            public void onMouseButtonEvent(com.jme3.input.event.MouseButtonEvent event) {
                if (possession != null) event.setConsumed();
            }
            public void onTouchEvent(com.jme3.input.event.TouchEvent event) {}
            public void onKeyEvent(com.jme3.input.event.KeyInputEvent event) {
                int keyCode = event.getKeyCode();
                if (possession != null) {
                    event.setConsumed();
                    if (keyCode == KeyInput.KEY_ESCAPE && event.isPressed()) enqueue(() -> exitPossession(true));
                    else possession.key(keyCode, event.isPressed());
                    return;
                }
                if (keyCode == KeyInput.KEY_LSHIFT) promptLeftShift = event.isPressed();
                if (keyCode == KeyInput.KEY_RSHIFT) promptRightShift = event.isPressed();
                if (cluePreview != null) {
                    event.setConsumed();
                    if (event.isPressed() && keyCode == KeyInput.KEY_ESCAPE) enqueue(Main.this::closeCluePreview);
                    return;
                }
                if (editorPrompt == null) return;
                event.setConsumed();
                if (!event.isPressed()) return;
                int key = event.getKeyCode();
                char character = event.getKeyChar() == 0 ? promptKeyCharacter(key) : event.getKeyChar();
                enqueue(() -> handleEditorPromptKey(key, character));
            }
        });
        inputManager.addMapping(
                "Click",
                new MouseButtonTrigger(MouseInput.BUTTON_LEFT)
        );

        if (inputManager.hasMapping(INPUT_MAPPING_EXIT)) inputManager.deleteMapping(INPUT_MAPPING_EXIT);
        inputManager.addMapping("TokenScrollUp", new com.jme3.input.controls.MouseAxisTrigger(MouseInput.AXIS_WHEEL, false));
        inputManager.addMapping("TokenScrollDown", new com.jme3.input.controls.MouseAxisTrigger(MouseInput.AXIS_WHEEL, true));
        inputManager.addListener((com.jme3.input.controls.AnalogListener) (name, value, tpf) -> {
            Vector2f mouse = inputManager.getCursorPosition();
            if (editorPrompt == null && screen == Screen.EDITOR && interfaceVisible && tokenPanel && !isBusy()
                    && mouse.x >= editorPanelX() && mouse.y < cam.getHeight() - 155
                    && mouse.y > cam.getHeight() - 230 - tokenRows() * 58) {
                libraryPage += "TokenScrollUp".equals(name) ? -1 : 1;
                draw();
            }
        }, "TokenScrollUp", "TokenScrollDown");
        inputManager.addMapping("CancelToken", new KeyTrigger(KeyInput.KEY_ESCAPE));
        inputManager.addMapping("TokenUndo", new KeyTrigger(KeyInput.KEY_Z));
        inputManager.addMapping("TokenCtrl", new KeyTrigger(KeyInput.KEY_LCONTROL), new KeyTrigger(KeyInput.KEY_RCONTROL));
        inputManager.addMapping("FreeFlight", new KeyTrigger(KeyInput.KEY_F2));
        inputManager.addMapping("RecordingView", new KeyTrigger(KeyInput.KEY_F3));
        inputManager.addMapping("Import", new KeyTrigger(KeyInput.KEY_T));
        inputManager.addMapping(
                "Presentation",
                new KeyTrigger(KeyInput.KEY_F1)
        );
        inputManager.addMapping(
                "Remove",
                new KeyTrigger(KeyInput.KEY_DELETE)
        );
        inputManager.addMapping("OrbitPoint", new KeyTrigger(KeyInput.KEY_O));
        inputManager.addMapping(
                "FocusToken",
                new KeyTrigger(KeyInput.KEY_F)
        );

        inputManager.addMapping("HomeNext", new KeyTrigger(KeyInput.KEY_TAB), new KeyTrigger(KeyInput.KEY_DOWN));
        inputManager.addMapping("HomePrevious", new KeyTrigger(KeyInput.KEY_UP));
        inputManager.addMapping("HomeActivate", new KeyTrigger(KeyInput.KEY_RETURN), new KeyTrigger(KeyInput.KEY_SPACE));
        inputManager.addMapping("HomeShift", new KeyTrigger(KeyInput.KEY_LSHIFT), new KeyTrigger(KeyInput.KEY_RSHIFT));
        inputManager.addListener((ActionListener) (name, pressed, tpf) -> {
            if ("HomeShift".equals(name)) {
                reverseHomeFocus = pressed;
                return;
            }
            if (!pressed || screen != Screen.HOME || isBusy() || menuButtons.isEmpty()) return;
            if ("HomeActivate".equals(name)) {
                menuButtons.get(homeFocus).bounds().action().run();
            } else {
                int step = "HomePrevious".equals(name) || reverseHomeFocus ? -1 : 1;
                homeFocus = Math.floorMod(homeFocus + step, menuButtons.size());
                draw();
            }
        }, "HomeNext", "HomePrevious", "HomeActivate", "HomeShift");

        ActionListener listener = (name, pressed, tpf) -> {
            if ("TokenCtrl".equals(name)) { tokenCtrl = pressed; return; }
            if (isBusy()) {
                return;
            }

            if (pressed && screen == Screen.EDITOR && "RecordingView".equals(name)) {
                cancelTokenPreview();
                toggleRecordingView();
                return;
            }

            if (cameraController.isFreeFlight()) {
                if (pressed && "FreeFlight".equals(name) && recordingTokenVisibility == null) {
                    cameraController.setFreeFlight(false);
                }
                return;
            }

            if ("Click".equals(name)) {
                if (pressed) {
                    click();
                } else if (editorPrompt != null) {
                    return;
                } else if (draggingToken != null) {
                    updateTokenPreview();
                    if (tokenPreview != null && tokenDestination != null) {
                        lastClickedToken = null;
                        commitTokenPreview();
                    } else {
                        CharacterToken clicked = draggingToken;
                        Vector2f mouse = inputManager.getCursorPosition();
                        boolean click = mouse.distanceSquared(dragStart) <= 16 && !overEditorUi(mouse);
                        cancelTokenPreview();
                        if (click) registerTokenClick(clicked);
                        else lastClickedToken = null;
                    }
                } else if (wallEditor != null) {
                    if (overEditorUi(inputManager.getCursorPosition())) wallEditor.cancelDrag();
                    else wallEditor.release();
                }
                return;
            }

            if (!pressed || screen != Screen.EDITOR) {
                return;
            }

            switch (name) {
                case "CancelToken" -> {
                    if (pickOrbitPoint) { pickOrbitPoint = false; setStatus("Órbita cancelada."); return; }
                    if (placingDoor || placingRoom) {
                        placingDoor = false;
                        placingRoom = false;
                        doorHinge = null;
                        roomCorner = null;
                        setStatus("Marcação cancelada.");
                        return;
                    }
                    if (tokenWalk != null && tokenWalk.token() != null) {
                        tokenWalk.cancel();
                        setStatus("Caminhada cancelada.");
                        draw();
                        return;
                    }
                    if (pendingInfinityLevel != null || pendingMistRadius != null) {
                        pendingInfinityLevel = null;
                        pendingMistRadius = null;
                        setStatus("Marcação cancelada.");
                        return;
                    }
                    if (measuring) { measuring = false; measureStart = null; setStatus("Régua encerrada."); }
                    if (tokenPreview != null || draggingToken != null) {
                        cancelTokenPreview();
                        setStatus("Posicionamento encerrado.");
                    } else if (objectEditor != null && objectEditor.isOpen()) objectEditor.cancelMove();
                    else wallEditor.cancelDrag();
                }
                case "TokenUndo" -> {
                    if (tokenCtrl && wallEditor.undoConstruction()) return;
                    if (tokenCtrl && tokenPanel && !tokenUndo.isEmpty()) {
                        cancelTokenPreview();
                        tokenUndo.pop().run();
                        updateTokenNames();
                        setStatus("Alteração de token desfeita.");
                    }
                }
                case "FreeFlight" -> {
                    cancelTokenPreview();
                    stopWallTool();
                    cameraController.setFreeFlight(true);
                }
                case "Import" -> importImage();
                case "Remove" -> removeSelected();
                case "OrbitPoint" -> {
                    var mouse = inputManager.getCursorPosition();
                    if (!overEditorUi(mouse)) {
                        Vector3f point = cursorFloorPoint(mouse);
                        if (point != null) cameraController.orbit(point);
                    }
                }
                case "FocusToken" -> focusSelected();

                case "Presentation" -> {
                    cancelTokenPreview();
                    interfaceVisible = !interfaceVisible;
                    updateEditorInterfaces();
                    draw();
                }
            }
        };

        inputManager.addListener(
                listener,
                "Click", "Import", "Presentation", "Remove", "FocusToken", "OrbitPoint", "FreeFlight", "RecordingView", "CancelToken", "TokenUndo", "TokenCtrl"
        );
    }

    @Override
    public void simpleUpdate(float tpf) {
        if (possession != null) possession.update(cam, tpf, ground, sceneObjects());
        if (screen == Screen.EDITOR && tokenWalk != null && !isBusy() && editorPrompt == null) {
            tokenWalk.update(tpf, sceneObjects(), message -> {
                setStatus(message);
                draw();
            });
        }
        if (screen == Screen.EDITOR && interfaceVisible && tvPanel) {
            tvPreviewTimer -= tpf;
            if (tvPreviewTimer <= 0) {
                updateTvPreview();
                tvPreviewTimer = .15f;
            }
        }
        if (screen == Screen.EDITOR && (atmosphere != null
                || sceneController.environment().influence() != EnvironmentSettings.Influence.NORMAL)) {
            atmosphere().update(tpf, cam.getLocation(), ground.settings().width(), ground.settings().depth(),
                    sceneController.environment().influence());
        }
        if (sceneController != null) {
            var environment = sceneController.environment();
            sceneController.setWind(mistWind);
            sceneController.updateLighting(tpf);
            var fixtures = sceneController.mistFixtures();
            masterMist.configure(environment, mistWind, fixtures);
            if (playerDisplay != null) playerDisplay.configureMist(environment, mistWind, fixtures);
            boolean depthMist = masterMist.isEnabled();
            for (CharacterToken token : sceneTokens()) token.useDepthMist(depthMist);
            if (tokenPreview != null) tokenPreview.useDepthMist(depthMist);
        }
        if (cluePreview == null && editorPrompt == null && cameraController != null && draggingToken == null && tokenPreview == null) {
            cameraController.update(tpf);
        }
        if (!tokenPanel && (tokenPreview != null || draggingToken != null)) cancelTokenPreview();
        updateTokenPreview();
        if (screen == Screen.EDITOR) {
            for (CharacterToken token : sceneTokens()) token.faceCamera(cam.getLocation());
            if (tokenPreview != null) tokenPreview.faceCamera(cam.getLocation());
        }
        if (objectEditor != null) {
            objectEditor.update();
        }
        if (wallEditor != null) {
            wallEditor.update();
        }

        if (screen == Screen.EDITOR && sceneController != null && draggingToken == null) {
            sceneController.updateMapSave(tpf);
        }

        if (visualWheel) updateVisualWheelHover();
        if (!menuButtons.isEmpty()) {
            Vector2f cursor = inputManager.getCursorPosition();
            for (MenuButton button : menuButtons) {
                button.material().setColor("Color", button.bounds().contains(cursor)
                        ? button.hover() : button.normal());
            }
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

    private void toggleRecordingView() {
        if (recordingTokenVisibility == null) {
            stopWallTool();
            recordingTokenVisibility = tokens.getLocalCullHint();
            recordingPreviousFlight = cameraController.isFreeFlight();
            tokens.setCullHint(Spatial.CullHint.Always);
            guiNode.setCullHint(Spatial.CullHint.Always);
            cameraController.setFreeFlight(true);
        } else {
            tokens.setCullHint(recordingTokenVisibility);
            recordingTokenVisibility = null;
            guiNode.setCullHint(Spatial.CullHint.Inherit);
            cameraController.setFreeFlight(recordingPreviousFlight);
        }
    }

    private void resetLiveTools() {
        exitPossession(false);
        pickOrbitPoint = false;
        cameraPanel = false;
        if (tokenWalk != null) tokenWalk.cancel();
        pendingInfinityLevel = null;
        pendingMistRadius = null;
        if (atmosphere != null) atmosphere.reset();
        hiddenUpper.clear();
        revealGroups.clear();
        doorHinge = null;
        placingDoor = false;
        placingRoom = false;
        roomCorner = null;
        clues.clear();
        if (playerDisplay != null) playerDisplay.showClue(null);
        cues.clear();
        clearCueRift();
        environmentPresets.clear();
        localLights.forEach(rootNode::removeLight);
        localLights.clear();
        for (var audio : localSounds) {
            audio.stop();
            audio.removeFromParent();
        }
        localSounds.clear();
    }

    private void showHome() {
        exitPossession(false);
        if (tokenWalk != null) tokenWalk.cancel();
        syncEnvironmentSound(EnvironmentSettings.defaults());
        cancelTokenPreview();
        tokenUndo.clear();
        hidePlayerSceneForChange();
        if (recordingTokenVisibility != null) toggleRecordingView();
        cameraController.setFreeFlight(false);
        stopWallTool();

        if (objectEditor != null) {
            objectEditor.resetForScene();
        }

        screen = Screen.HOME;
        sessionMenu = false;
        interfaceVisible = true;

        rootNode.setCullHint(Spatial.CullHint.Always);
        cameraController.setEnabled(false);

        updateEditorInterfaces();
        draw();
    }

    private void enterEditor() {
        syncEnvironmentSound(sceneController.environment());
        screen = Screen.EDITOR;
        sessionMenu = false;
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

            wallEditor.resetHistory();
            planLocation = null;
            gridElevation = 0;
            resetLiveTools();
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
        stopWallTool();
        if (sceneController.hasLibraryMap()) {
            if (sceneController.saveMapChanges()) showHome();
            return;
        }
        promptOptions("Voltar ao início?",
                List.of(new PromptChoice("Voltar sem salvar", this::showHome)));
    }

    private void renameNewScene() {
        promptTextInput("Nome da cena", newSceneName, name -> {
            if (!name.isBlank()) newSceneName = name.strip();
            draw();
        });
    }

    private void setStatus(String message) {
        status = message;
        draw();
    }

    private void text(String value, float x, float y, int size) {
        coloredText(value, x, y, size, ColorRGBA.White);
    }

    private void coloredText(String value, float x, float y, float size, ColorRGBA color) {
        BitmapText label = new BitmapText(guiFont);
        label.setColor(color);
        label.setText(value);
        label.setSize(size);
        label.setLocalTranslation(x, y, 2f);
        overlay.attachChild(label);
    }

    private Material panel(float x, float y, float width, float height, float layer,
                           ColorRGBA color) {
        Geometry geometry = new Geometry("Painel", new Quad(width, height));

        Material material = new Material(
                assetManager,
                "Common/MatDefs/Misc/Unshaded.j3md"
        );

        material.setColor("Color", color);
        geometry.setMaterial(material);
        geometry.setLocalTranslation(x, y, layer);
        overlay.attachChild(geometry);
        return material;
    }

    private void button(
            String label, float x, float y, float width, Runnable action
    ) {
        if (screen != Screen.EDITOR) {
            menuButton(label, x, y, width, 30f, false, action);
            return;
        }

        libraryButton(label, x, y, width, 30, .82f, false, false, action);
    }

    private String shorten(String value, int limit) {
        return value.length() > limit
                ? value.substring(0, limit - 3) + "..."
                : value;
    }

    private void draw() {
        lastWidth = cam.getWidth();
        lastHeight = cam.getHeight();

        mapPreviews.values().forEach(preview -> preview.show(screen == Screen.MAPS));
        if (terrainPreview != null) terrainPreview.show(screen == Screen.CREATE);
        overlay.detachAllChildren();
        buttons.clear();
        menuButtons.clear();

        if (screen != Screen.EDITOR) {
            panel(0, 0, cam.getWidth(), cam.getHeight(), -9f,
                    new ColorRGBA(.029f, .045f, .075f, 1f));
        }

        if (screen == Screen.HOME) {
            drawHome();
        } else if (screen == Screen.CREATE) {
            drawCreate();
        } else if (screen == Screen.MAPS) {
            drawMaps();
        } else if (interfaceVisible) {
            drawEditor();
        }
        if (editorPrompt != null) drawEditorPrompt();
        if (cluePreview != null && screen == Screen.EDITOR) drawCluePreview();
    }

    private void menuButton(String label, float x, float y, float width, float height,
                            boolean primary, Runnable action) {
        ColorRGBA border = primary ? new ColorRGBA(.45f, .67f, .94f, 1f)
                : new ColorRGBA(.23f, .34f, .50f, 1f);
        ColorRGBA normal = primary ? new ColorRGBA(.20f, .36f, .57f, 1f)
                : new ColorRGBA(.095f, .15f, .25f, 1f);
        ColorRGBA hover = primary ? new ColorRGBA(.27f, .46f, .70f, 1f)
                : new ColorRGBA(.15f, .24f, .39f, 1f);

        panel(x, y, width, height, -1f, border);
        Material fill = panel(x + 1f, y + 1f, width - 2f, height - 2f, 0f, normal);

        float size = Math.min(19f, height * .44f);
        coloredText(label, x + Math.min(17f, height * .36f),
                y + height * .5f + size * .55f, size, ColorRGBA.White);
        if (height > 38f && width > 180f) {
            coloredText(">", x + width - 33f, y + height * .5f + size * .55f,
                    size, new ColorRGBA(.70f, .82f, 1f, 1f));
        }

        HitButton bounds = new HitButton(x, y, width, height, action);
        buttons.add(bounds);
        menuButtons.add(new MenuButton(bounds, fill, normal, hover));
    }

    private void drawHome() {
        float width = cam.getWidth();
        float height = cam.getHeight();
        float scale = Math.min(width / 1280f, height / 720f);
        float buttonWidth = 360f * scale;
        float x = 57f * scale;
        float ratio = 1672f / 941f;
        float u = Math.min(1f, width / height / ratio);
        float v = Math.min(1f, height * ratio / width);
        menuArt("Lantern Hollow", "lantern-background.jpg", 0, 0, width, height, -8,
                (1-u)*.65f, (1-v)/2, (1-u)*.65f+u, (1+v)/2, false);
        float logoWidth = 330f * scale;
        float logoHeight = logoWidth * 324f / 439f;
        float logoY = height * .60f;
        menuArt("Marca", "lantern-logo.png", x + (buttonWidth-logoWidth)/2, logoY,
                logoWidth, logoHeight, -3, 0, 0, 1, 1, true);
        float buttonHeight = 54f * scale;
        float y = logoY - 28f * scale - buttonHeight;
        homeButton("Biblioteca de mapas", x, y, buttonWidth, buttonHeight, () -> {
            showMapLibrary(false);
        });
        homeButton("Criar cena", x, y - 68f * scale, buttonWidth, buttonHeight, () -> {
            screen = Screen.CREATE;
            draw();
        });
        homeButton("Abrir cena salva", x, y - 136f * scale, buttonWidth, buttonHeight, () -> {
            if (sceneController != null) sceneController.load();
            else setStatus("Carregamento indisponível.");
        });

        homeButton("Importar mapa", x, y - 204f * scale, buttonWidth, buttonHeight, this::confirmMapImport);

        if (!status.equals("Crie ou abra uma cena.")) {
            coloredText(shorten(status, 49), x, y - 216f * scale, 13f * scale, ColorRGBA.White);
        }
    }

    private void confirmMapImport() {
        if (sceneController == null || objectEditor == null) {
            setStatus("Importação indisponível.");
            return;
        }
        openEditorPrompt(new EditorPrompt("Importar mapa", List.of(
                new PromptChoice("Entendi, escolher GLB", this::pickMapFile),
                new PromptChoice("Entendi, escolher pacote", this::pickMapPackage)), null, () -> {},
                List.of("Escolha um mapa 3D em .glb (glTF 2.0).",
                        "Use um arquivo de até 100 MB, com texturas",
                        "embutidas, ou um pacote .infinito de cenário.")));
    }

    private void pickMapFile() {
        if (!dialogOpen.compareAndSet(false, true)) return;
        SwingUtilities.invokeLater(() -> {
            try {
                Path source = NativeFileDialog.open("Importar mapa 3D (.glb)", "glb", null);
                if (source == null) {
                    enqueue(() -> dialogOpen.set(false));
                    return;
                }
                enqueue(() -> setStatus("Preparando mapa 3D..."));
                Thread.ofVirtual().start(() -> {
                    try {
                        Path model = ImportedMap.prepare(source);
                        enqueue(() -> registerImportedMap(source, model));
                    } catch (Exception exception) {
                        enqueue(() -> showMapImportError(exception));
                    }
                });
            } catch (Exception exception) {
                enqueue(() -> showMapImportError(exception));
            }
        });
    }

    private void pickMapPackage() {
        if (!dialogOpen.compareAndSet(false, true)) return;
        SwingUtilities.invokeLater(() -> {
            try {
                Path source = NativeFileDialog.open("Importar pacote de mapa", "infinito", null);
                if (source == null) {
                    enqueue(() -> dialogOpen.set(false));
                    return;
                }
                enqueue(() -> setStatus("Preparando pacote de mapa..."));
                Thread.ofVirtual().start(() -> {
                    try {
                        var prepared = MapPackage.prepare(source);
                        enqueue(() -> {
                            MapCatalog.Entry entry;
                            try {
                                entry = prepared.register(this);
                            } catch (Exception exception) {
                                prepared.discard();
                                showMapImportError(exception);
                                return;
                            }
                            selectImportedMap(entry);
                        });
                    } catch (Exception exception) {
                        enqueue(() -> showMapImportError(exception));
                    }
                });
            } catch (Exception exception) {
                enqueue(() -> showMapImportError(exception));
            }
        });
    }

    private void exportMapPackage(MapCatalog.Entry entry) {
        if (!dialogOpen.compareAndSet(false, true)) return;
        SwingUtilities.invokeLater(() -> {
            try {
                Path target = NativeFileDialog.save("Exportar pacote de mapa", "infinito", "mapa");
                if (target == null) {
                    enqueue(() -> dialogOpen.set(false));
                    return;
                }
                Thread.ofVirtual().start(() -> {
                    try {
                        MapPackage.exportMap(entry, target);
                        enqueue(() -> {
                            dialogOpen.set(false);
                            promptOptions("Pacote exportado", List.of(new PromptChoice("OK", () -> {})));
                        });
                    } catch (Exception exception) {
                        enqueue(() -> showMapLibraryError("Falha ao exportar pacote", exception));
                    }
                });
            } catch (Exception exception) {
                enqueue(() -> showMapLibraryError("Falha ao exportar pacote", exception));
            }
        });
    }

    private void registerImportedMap(Path source, Path model) {
        String title = source.getFileName().toString().replaceFirst("(?i)[.]glb$", "").strip();
        if (title.isBlank()) title = "Mapa importado";
        MapCatalog.Entry entry;
        try {
            entry = ImportedMap.register(assetManager, model, title);
        } catch (Exception exception) {
            try {
                Files.deleteIfExists(model);
            } catch (java.io.IOException cleanup) {
                exception.addSuppressed(cleanup);
            }
            showMapImportError(exception);
            return;
        }
        selectImportedMap(entry);
    }

    private void selectImportedMap(MapCatalog.Entry entry) {
        var updated = new ArrayList<>(maps);
        updated.add(entry);
        maps = List.copyOf(updated);
        selectedMap = entry.folder();
        mapTrash = false;
        dialogOpen.set(false);
        screen = Screen.MAPS;
        setStatus("Mapa importado.");
    }

    private void showMapImportError(Exception exception) {
        showMapLibraryError("Não foi possível importar", exception);
    }

    private void showMapLibraryError(String title, Exception exception) {
        dialogOpen.set(false);
        java.util.logging.Logger.getLogger(Main.class.getName()).log(
                java.util.logging.Level.WARNING, title, exception);
        String message = exception.getMessage();
        if (message == null || message.isBlank()) message = "Confira se o GLB contém um mapa 3D válido.";
        var lines = java.util.Arrays.asList(message.replaceAll("\\s+", " ")
                .replaceAll("(.{1,40})( +|$)|(.{40})", "$1$3\n").split("\n"));
        openEditorPrompt(new EditorPrompt(title, List.of(), null, () -> {},
                lines.stream().limit(5).toList()));
    }

    private void homeButton(String label, float x, float y, float width, float height, Runnable action) {
        int index = menuButtons.size();
        boolean focused = index == homeFocus;
        ColorRGBA edge = focused ? new ColorRGBA(.38f,.80f,.94f,1) : new ColorRGBA(.29f,.38f,.47f,.85f);
        ColorRGBA normal = focused ? new ColorRGBA(.045f,.13f,.20f,.92f) : new ColorRGBA(.018f,.032f,.055f,.88f);
        ColorRGBA hover = new ColorRGBA(.08f,.19f,.27f,.95f);
        panel(x, y, width, 1, 1, edge);
        panel(x, y + height - 1, width, 1, 1, edge);
        panel(x, y, 1, height, 1, edge);
        panel(x + width - 1, y, 1, height, 1, edge);
        Material fill = panel(x+1,y+1,width-2,height-2,0,normal);
        fill.getAdditionalRenderState().setBlendMode(com.jme3.material.RenderState.BlendMode.Alpha);
        fill.getAdditionalRenderState().setDepthWrite(false);
        if (focused) panel(x+1,y+1,3,height-2,1,edge);
        float unit = height / 54;
        panel(x + 67*unit,y+12*unit,1,30*unit,1,edge);
        coloredText(label,x+84*unit,y+40*unit,20*unit,ColorRGBA.White);
        lineIcon(x + 20*unit, y + 15*unit, unit, switch(index) {
            case 0 -> new float[]{0,17,13,23,26,17,13,11,0,17, 0,11,13,5,26,11, 0,5,13,-1,26,5};
            case 1 -> new float[]{1,15,25,15,25,0,1,0,1,15, 1,15,0,21,23,26,25,20,1,15, 7,17,6,22, 15,19,14,24};
            case 3 -> new float[]{1,13,1,1,25,1,25,13,13,24,13,8,7,14,13,8,19,14};
            default -> new float[]{0,2,0,22,9,22,12,18,25,18,23,2,0,2, 0,16,25,16};
        }, index);
        lineIcon(x + width - 26*unit,y+19*unit,unit,new float[]{0,0,7,7,0,14},4);
        HitButton bounds = new HitButton(x,y,width,height,action);
        buttons.add(bounds);
        menuButtons.add(new MenuButton(bounds,fill,normal,hover));
    }

    private void lineIcon(float x,float y,float scale,float[] points,int icon) {
        int[] segments = switch(icon) {
            case 0 -> new int[]{0,1,1,2,2,3,3,4,5,6,6,7,8,9,9,10};
            case 1 -> new int[]{0,1,1,2,2,3,3,4,5,6,6,7,7,8,8,9,10,11,12,13};
            case 2 -> new int[]{0,1,1,2,2,3,3,4,4,5,5,6,7,8};
            case 3 -> new int[]{0,1,1,2,2,3,4,5,6,7,7,8};
            default -> new int[]{0,1,1,2};
        };
        float[] vertices = new float[segments.length*3];
        for (int i=0;i<segments.length;i++) {
            vertices[3*i] = points[2*segments[i]] * scale;
            vertices[3*i+1] = points[2*segments[i]+1] * scale;
        }
        var mesh = new com.jme3.scene.Mesh();
        mesh.setMode(com.jme3.scene.Mesh.Mode.Lines);
        mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.Position,3,vertices);
        mesh.updateBound();
        var geometry = new Geometry("Ícone do menu",mesh);
        var material = new Material(assetManager,"Common/MatDefs/Misc/Unshaded.j3md");
        material.setColor("Color",new ColorRGBA(.77f,.88f,.96f,1));
        geometry.setMaterial(material);
        geometry.setLocalTranslation(x,y,2);
        overlay.attachChild(geometry);
    }

    private void menuArt(String name, String asset, float x, float y, float width, float height,
                         float layer, float u0, float v0, float u1, float v1, boolean alpha) {
        var picture = new com.jme3.ui.Picture(name);
        picture.setImage(assetManager, "Interface/Infinito/" + asset, alpha);
        picture.getMesh().setBuffer(com.jme3.scene.VertexBuffer.Type.TexCoord, 2,
                new float[]{u0, v0, u1, v0, u1, v1, u0, v1});
        picture.setPosition(x, y);
        picture.setWidth(width);
        picture.setHeight(height);
        picture.move(0, 0, layer);
        overlay.attachChild(picture);
    }

    private float screenScale() {
        return Math.min(1.4f, Math.min(cam.getWidth() / 900f, cam.getHeight() / 540f));
    }

    private void previewPicture(String name, br.com.infinitorpg.ui.ScenePreview preview,
                                float x, float y, float width, float height) {
        float fittedWidth = Math.min(width, height * 16 / 9);
        float fittedHeight = fittedWidth * 9 / 16;
        var picture = new com.jme3.ui.Picture(name);
        picture.setTexture(assetManager, preview.image(), preview == terrainPreview);
        picture.setWidth(fittedWidth);
        picture.setHeight(fittedHeight);
        picture.setPosition(x + (width - fittedWidth) / 2, y + (height - fittedHeight) / 2);
        picture.move(0, 0, 1);
        overlay.attachChild(picture);
    }

    private br.com.infinitorpg.ui.ScenePreview loadMapPreview(MapCatalog.Entry entry) {
        try {
            var data = MapCatalog.load(entry);
            var preview = new br.com.infinitorpg.ui.ScenePreview(this, "Prévia " + entry.folder());
            if (entry.imported()) {
                var objects = new br.com.infinitorpg.session.SceneObjectPersistence(this)
                        .prepare(data.objects());
                objects.forEach(preview.world()::attachChild);
            } else for (var item : data.objects()) {
                if (item.hidden() || item.type() != SceneData.ObjectType.GLB
                        || !br.com.infinitorpg.scene.Map01Assets.isModel(item.fileName())) continue;
                Spatial model = br.com.infinitorpg.scene.Map01Assets.loadModel(assetManager, item.fileName());
                model.setLocalTranslation(item.x(), item.y(), item.z());
                model.setLocalRotation(new com.jme3.math.Quaternion(item.rotationX(), item.rotationY(),
                        item.rotationZ(), item.rotationW()));
                model.setLocalScale(item.scale());
                preview.world().attachChild(model);
            }
            var view = data.camera();
            preview.camera().setLocation(new Vector3f(view.x(), view.y(), view.z()));
            preview.camera().setRotation(new com.jme3.math.Quaternion(view.rotationX(), view.rotationY(),
                    view.rotationZ(), view.rotationW()));
            preview.update();
            return preview;
        } catch (Exception exception) {
            java.util.logging.Logger.getLogger(Main.class.getName()).log(
                    java.util.logging.Level.WARNING, "Prévia indisponível", exception);
            return null;
        }
    }

    private void showMapLibrary(boolean trash) {
        try {
            maps = MapCatalog.entries(trash);
            mapTrash = trash;
            screen = Screen.MAPS;
            draw();
        } catch (java.io.IOException exception) {
            showMapLibraryError("Falha ao abrir biblioteca", exception);
        }
    }

    private void changeMapTrash(MapCatalog.Entry entry, boolean trashed) {
        try {
            MapCatalog.setTrashed(entry, trashed);
            showMapLibrary(mapTrash);
        } catch (java.io.IOException exception) {
            showMapLibraryError("Falha ao atualizar lixeira", exception);
        }
    }

    private void mapOptions(List<MapCatalog.Entry> entries) {
        var first = entries.getFirst();
        var choices = new ArrayList<PromptChoice>();
        if (first.imported()) choices.add(new PromptChoice("Exportar pacote", () -> exportMapPackage(first)));
        choices.add(new PromptChoice("Excluir mapa", () -> confirmMapRemoval(first)));
        promptOptions("Opções do mapa", choices);
    }

    private void confirmMapRemoval(MapCatalog.Entry entry) {
        openEditorPrompt(new EditorPrompt("Excluir mapa?", List.of(
                new PromptChoice("Mover para a lixeira", () -> changeMapTrash(entry, true))),
                null, () -> {}, List.of(shorten(entry.title(), 47),
                        "Você pode restaurar o mapa e seus salvamentos.")));
    }

    private void drawMaps() {
        float scale = screenScale();
        menuArt("Fundo da Biblioteca", "library-background.jpg", 0, 0, cam.getWidth(),
                cam.getHeight(), -8, 0, 0, 1, 1, false);
        float header = cam.getHeight() - 66 * scale;
        panel(0, header, cam.getWidth(), 66 * scale, -5, new ColorRGBA(.006f, .011f, .019f, 1));
        panel(0, header, cam.getWidth(), scale, -4, new ColorRGBA(.065f, .13f, .19f, 1));
        menuArt("Infinito", "infinity-mark.png", 25 * scale, header + 22 * scale,
                55 * scale, 22 * scale, -2, 0, 0, 1, 1, true);
        coloredText("Infinito RPG", 93 * scale, header + 48 * scale, 23 * scale, ColorRGBA.White);
        panel(255 * scale, header + 15 * scale, scale, 36 * scale, -3,
                new ColorRGBA(.19f, .31f, .40f, 1));
        coloredText(mapTrash ? "Lixeira de mapas" : "Biblioteca de mapas", 279 * scale, header + 51 * scale, 29 * scale, ColorRGBA.White);
        libraryButton("←  Voltar", cam.getWidth() - 136 * scale, header + 13 * scale,
                119 * scale, 40 * scale, scale, false, false, this::showHome);
        libraryButton(mapTrash ? "Biblioteca" : "Lixeira", cam.getWidth() - 252 * scale,
                header + 13 * scale, 105 * scale, 40 * scale, scale, false, false,
                () -> showMapLibrary(!mapTrash));
        mapPreviews.values().forEach(preview -> preview.show(false));
        var groups = new java.util.LinkedHashMap<String, List<MapCatalog.Entry>>();
        for (var entry : maps) groups.computeIfAbsent(entry.folder(), key -> new ArrayList<>()).add(entry);
        if (groups.isEmpty()) {
            text(mapTrash ? "A lixeira está vazia." : "Nenhum mapa cadastrado.", 24, cam.getHeight() - 90 * scale, 16);
            return;
        }
        if (!groups.containsKey(selectedMap)) selectedMap = groups.keySet().iterator().next();

        float margin = 14 * scale;
        float rail = cam.getWidth() * .29f;
        float top = cam.getHeight() - 89 * scale;
        float listBottom = 60 * scale;
        var folders = new ArrayList<>(groups.keySet());
        int pageSize = Math.max(1, Math.min(6, (int) ((top - listBottom) / (70 * scale))));
        int page = folders.indexOf(selectedMap) / pageSize;
        int pageCount = (folders.size() - 1) / pageSize + 1;
        int start = page * pageSize;
        var visibleFolders = folders.subList(start, Math.min(start + pageSize, folders.size()));
        mapPreviews.forEach((folder, preview) -> preview.show(visibleFolders.contains(folder)));

        float row = 70 * scale;
        for (String folder : visibleFolders) {
            var first = groups.get(folder).getFirst();
            var preview = mapPreviews.computeIfAbsent(first.folder(), key -> loadMapPreview(first));
            float y = top - row;
            libraryButton("", margin, y, rail - margin, row - 8 * scale, scale, first.folder().equals(selectedMap), false, () -> {
                selectedMap = first.folder();
                draw();
            });
            float imageWidth = rail * .35f;
            if (preview != null) previewPicture(first.title(), preview, margin + 4 * scale,
                    y + 4 * scale, imageWidth, row - 15 * scale);
            String title = first.title().replaceFirst("^Mapa [0-9]+ - ", "");
            String cardTitle = title.replace(" de Lantern Hollow", " de\nLantern Hollow").replace("Universidade Whitlock", "Universidade\nWhitlock")
                            .replace("Posto de Controle da Quarentena", "Posto de Controle\nda Quarentena")
                            .replace("Casa de Bombas e Primeiro Patamar", "Casa de Bombas e\nPrimeiro Patamar")
                            .replace("Casarão da Saída Norte", "Casarão da\nSaída Norte");
            BitmapText label = new BitmapText(guiFont);
            label.setSize(18 * scale);
            label.setText(cardTitle);
            float labelX = margin + imageWidth + 10 * scale;
            float availableWidth = rail - labelX - 8 * scale;
            if (label.getLineWidth() > availableWidth) {
                label.setSize(18 * scale * availableWidth / label.getLineWidth());
            }
            label.setLocalTranslation(labelX, y + (row - 8 * scale + label.getHeight()) / 2, 2f);
            overlay.attachChild(label);
            top -= row;
        }

        if (pageCount > 1) {
            float navWidth = 40 * scale;
            if (page > 0) {
                libraryButton("←", margin, margin, navWidth, 33 * scale, scale, false, false, () -> {
                    selectedMap = folders.get(start - pageSize);
                    draw();
                });
            }
            coloredText("Página " + (page + 1) + " / " + pageCount, margin + navWidth + 10 * scale,
                    margin + 25 * scale, 16 * scale, ColorRGBA.White);
            if (page + 1 < pageCount) {
                libraryButton("→", rail - navWidth, margin, navWidth, 33 * scale, scale, false, false, () -> {
                    selectedMap = folders.get(start + pageSize);
                    draw();
                });
            }
        }

        var entries = groups.get(selectedMap);
        var first = entries.getFirst();
        float x = rail + 2 * margin;
        float width = cam.getWidth() - x - margin;
        float base = 22 * scale;
        float previewBottom = 113 * scale;
        float previewHeight = cam.getHeight() - 89 * scale - previewBottom;
        roundedPanel(x, previewBottom, width, previewHeight, -4, 7 * scale, new ColorRGBA(.01f, .023f, .039f, 1));
        var preview = mapPreviews.get(selectedMap);
        if (preview != null) previewPicture(first.title(), preview, x, previewBottom, width, previewHeight);
        coloredText(first.title().replaceFirst("^Mapa [0-9]+ - ", ""), x, 101 * scale,
                28 * scale, ColorRGBA.White);
        if (mapTrash) {
            libraryButton("Restaurar mapa", x, base, 200 * scale, 48 * scale, scale, true, true,
                    () -> changeMapTrash(first, false));
            return;
        }
        libraryButton("Opções", x + width - 102 * scale, base, 102 * scale,
                48 * scale, scale, false, false, () -> mapOptions(entries));
        width -= 110 * scale;
        float gap = 8 * scale;
        float actionWidth = entries.size() == 1 ? Math.min(width, 242 * scale)
                : (width - (entries.size() - 1) * gap) / entries.size();
        for (int i = 0; i < entries.size(); i++) {
            var entry = entries.get(i);
            libraryButton(entry.subtitle() == null ? "Abrir mapa" : entry.subtitle(),
                    x + i * (actionWidth + gap), base, actionWidth, 48 * scale, scale, i == 0, i == 0,
                    () -> sceneController.openMap(entry));
        }
    }


    private void libraryButton(String label, float x, float y, float width, float height,
                               float scale, boolean selected, boolean primary, Runnable action) {
        float edge = selected ? 1.8f * scale : scale;
        roundedPanel(x, y, width, height, -1, 6 * scale, selected
                ? new ColorRGBA(.39f, .83f, 1f, 1f) : new ColorRGBA(.085f, .16f, .24f, 1f));
        ColorRGBA normal = primary ? new ColorRGBA(.34f, .67f, .83f, 1f)
                : selected ? new ColorRGBA(.045f, .10f, .16f, 1f)
                : new ColorRGBA(.009f, .018f, .03f, 1f);
        ColorRGBA hover = primary ? new ColorRGBA(.55f, .82f, .93f, 1f)
                : new ColorRGBA(.049f, .10f, .155f, 1f);
        Material fill = roundedPanel(x + edge, y + edge, width - 2 * edge, height - 2 * edge,
                0, 5 * scale, normal);
        BitmapText text = new BitmapText(guiFont);
        text.setText(label);
        text.setSize(18 * scale);
        if (text.getLineWidth() > width - 14 * scale) {
            text.setSize(text.getSize() * (width - 14 * scale) / text.getLineWidth());
        }
        text.setColor(primary ? new ColorRGBA(.004f, .013f, .02f, 1) : ColorRGBA.White);
        text.setLocalTranslation(x + (width - text.getLineWidth()) / 2,
                y + (height + text.getLineHeight()) / 2, 2);
        overlay.attachChild(text);
        HitButton bounds = new HitButton(x, y, width, height, action);
        buttons.add(bounds);
        menuButtons.add(new MenuButton(bounds, fill, normal, hover));
    }

    private Material roundedPanel(float x, float y, float width, float height, float layer,
                                  float radius, ColorRGBA color) {
        return EditorTheme.surface(assetManager, overlay, x, y, width, height, layer, radius, color);
    }

    private void drawCreate() {
        float scale = screenScale();
        menuArt("Névoa", "library-background.jpg", 0, 0, cam.getWidth(), cam.getHeight(),
                -8, 0, 0, 1, 1, false);
        float header = cam.getHeight() - 56 * scale;
        menuArt("Infinito", "infinity-mark.png", 24 * scale, header + 15 * scale, 55 * scale,
                22 * scale, -2, 0, 0, 1, 1, true);
        coloredText("INFINITO RPG", 92 * scale, header + 43 * scale, 24 * scale, ColorRGBA.White);
        float x = 39 * scale;
        float top = header - 101 * scale;
        float width = Math.min(278 * scale, cam.getWidth() * .30f);
        float margin = 10 * scale;
        float split = x + width + 23 * scale;
        float panelHeight = header - 2 * margin;
        createFrame(margin, margin, split - margin, panelHeight, scale);
        createFrame(split, margin, cam.getWidth() - split - margin, panelHeight, scale);
        coloredText("Criar cena", x, header - 24 * scale, 38 * scale, ColorRGBA.White);
        panel(x, header - 77 * scale, 49 * scale, 2 * scale, 0,
                new ColorRGBA(.3f, .76f, .94f, 1));
        float h = 37 * scale;

        coloredText("Nome da cena", x, top, 16 * scale, ColorRGBA.White);
        libraryButton(shorten(newSceneName, 28), x, top - 58 * scale, width, h, scale, false, false, this::renameNewScene);

        dimensionControl("Largura", newWidth, x, top - 77 * scale, width, scale,
                () -> { newWidth = Math.max(10, newWidth - 2); draw(); },
                () -> { newWidth = Math.min(200, newWidth + 2); draw(); });
        dimensionControl("Comprimento", newDepth, x, top - 148 * scale, width, scale,
                () -> { newDepth = Math.max(10, newDepth - 2); draw(); },
                () -> { newDepth = Math.min(200, newDepth + 2); draw(); });

        coloredText("Chão", x, top - 220 * scale, 16 * scale, ColorRGBA.White);
        libraryButton(surfaceName(newSurface), x, top - 277 * scale, width, h, scale, false, false, () -> {
            var values = TerrainSettings.Surface.values();
            newSurface = values[(newSurface.ordinal() + 1) % values.length];
            draw();
        });
        coloredText("Grade visível", x, top - 296 * scale, 16 * scale, ColorRGBA.White);
        float toggleX = x + width - 49 * scale;
        float toggleY = top - 316 * scale;
        libraryButton("", toggleX, toggleY, 49 * scale, 24 * scale, scale,
                newGrid, newGrid, () -> { newGrid = !newGrid; draw(); });
        roundedPanel(toggleX + (newGrid ? 27 : 4) * scale, toggleY + 3 * scale,
                18 * scale, 18 * scale, 1, 9 * scale, ColorRGBA.White);
        panel(x, top - 333 * scale, width, scale, 0, new ColorRGBA(.065f, .13f, .19f, 1));
        libraryButton("Voltar", x, top - 385 * scale, width * .43f, 39 * scale,
                scale, false, false, this::showHome);
        libraryButton("Criar cena", x + width * .47f, top - 385 * scale, width * .53f, 39 * scale,
                scale, true, true, this::createScene);

        if (terrainPreview == null) {
            terrainPreview = new br.com.infinitorpg.ui.ScenePreview(this, "Prévia do terreno");
            terrainPreview.transparentBackground();
        }
        var settings = new TerrainSettings(newWidth, newDepth, newSurface, newGrid);
        terrainPreview.world().detachAllChildren();
        var previewGround = new GroundScene(assetManager, settings);
        var slab = (Geometry) ((Node) previewGround.getChild("Conteudo do terreno")).getChild("Chao");
        slab.setLocalScale(1, 5, 1);
        slab.setLocalTranslation(0, -.5f, 0);
        previewGround.depthFirstTraversal(spatial -> {
            if (spatial instanceof Geometry geometry && spatial != slab) {
                geometry.getMaterial().setColor("Color", new ColorRGBA(.12f, .35f, .53f, 1));
            }
        });
        terrainPreview.world().attachChild(previewGround);
        float extent = Math.max(newWidth, newDepth);
        terrainPreview.camera().setLocation(new Vector3f(extent * .77f, extent * .68f, extent * .77f));
        terrainPreview.camera().lookAt(Vector3f.ZERO, Vector3f.UNIT_Y);
        terrainPreview.update();
        float inset = 7 * scale;
        previewPicture("Prévia da cena", terrainPreview, split + inset, margin + inset,
                cam.getWidth() - split - margin - 2 * inset, panelHeight - 2 * inset);
    }

    private void createFrame(float x, float y, float width, float height, float scale) {
        ColorRGBA edge = new ColorRGBA(.045f, .12f, .19f, 1);
        panel(x, y, width, scale, -4, edge);
        panel(x, y + height - scale, width, scale, -4, edge);
        panel(x, y, scale, height, -4, edge);
        panel(x + width - scale, y, scale, height, -4, edge);
    }

    private void dimensionControl(String label, int value, float x, float y, float width, float scale,
                                  Runnable subtract, Runnable add) {
        coloredText(label, x, y, 16 * scale, ColorRGBA.White);
        float bottom = y - 55 * scale;
        float side = 57 * scale;
        roundedPanel(x, bottom, width, 37 * scale, -3, 6 * scale, new ColorRGBA(.016f, .034f, .054f, 1));
        libraryButton("-2", x, bottom, side, 37 * scale, scale, false, false, subtract);
        libraryButton("+2", x + width - side, bottom, side, 37 * scale, scale, false, false, add);
        coloredText(value + " m", x + width * .43f, bottom + 26 * scale, 17 * scale, ColorRGBA.White);
    }

    private String surfaceName(TerrainSettings.Surface surface) {
        return switch (surface) {
            case CONCRETE -> "Concreto";
            case WOOD -> "Madeira";
            case GRASS -> "Grama";
            case DARK -> "Escuro";
        };
    }

    private static final float EDITOR_RAIL = 137f;

    private boolean contextualPanel() {
        return cluePanel || tokenPanel || scenePanel || environmentPanel || tvPanel || sessionMenu || gridPanel || cameraPanel
                || (wallEditor != null && wallEditor.isActive())
                || (objectEditor != null && objectEditor.isOpen());
    }

    private boolean overEditorUi(Vector2f mouse) {
        return cluePreview != null || editorPrompt != null || screen == Screen.EDITOR && interfaceVisible
                && (mouse.x <= EDITOR_RAIL || mouse.y >= cam.getHeight() - 44f || mouse.y <= 27f
                || (contextualPanel() && mouse.x >= editorPanelX()));
    }

    private float editorPanelX() {
        return Math.max(16f, cam.getWidth() - 366f);
    }

    private void openEditorTool(String tool) {
        boolean wasOpen = switch (tool) {
            case "Pistas" -> cluePanel;
            case "Tokens" -> tokenPanel;
            case "Cena" -> scenePanel;
            case "Ambiente" -> environmentPanel;
            case "TV" -> tvPanel;
            case "Câmera" -> cameraPanel;
            case "Grade" -> gridPanel;
            case "Sessão" -> sessionMenu;
            case "Paredes" -> wallEditor.isActive();
            case "Objetos" -> objectEditor != null && objectEditor.isOpen();
            default -> false;
        };
        cancelTokenPreview();
        measuring = false;
        measureStart = null;
        pendingInfinityLevel = null;
        pendingMistRadius = null;
        cluePanel = false;
        clueObject = null;
        tokenPanel = scenePanel = environmentPanel = tvPanel = sessionMenu = gridPanel = cameraPanel = false;
        pickOrbitPoint = false;
        stopWallTool();
        if (objectEditor != null) objectEditor.resetForScene();
        if (!wasOpen) {
            switch (tool) {
                case "Pistas" -> cluePanel = true;
                case "Tokens" -> tokenPanel = true;
                case "Cena" -> scenePanel = true;
                case "Ambiente" -> environmentPanel = true;
                case "TV" -> tvPanel = true;
                case "Câmera" -> cameraPanel = true;
                case "Grade" -> gridPanel = true;
                case "Sessão" -> sessionMenu = true;
                case "Paredes" -> toggleWalls();
                case "Objetos" -> { if (objectEditor != null) objectEditor.toggle(); }
            }
        }
        draw();
    }

    private boolean cluePanel;
    private Spatial clueObject;
    private final List<SceneData.Clue> clues = new ArrayList<>();
    private SceneData.Clue cluePreview;
    private java.awt.image.BufferedImage clueImage;
    private com.jme3.texture.Texture2D clueTexture;

    public void openObjectClues(Spatial piece) {
        openEditorTool("Pistas");
        clueObject = piece;
        draw();
    }

    private void drawCluePanel(float x, float top) {
        button("Nova pista de texto", x, top - 55, 155, () -> createClue(false));
        button("Nova pista PNG", x + 165, top - 55, 155, () -> createClue(true));
        button("Consultar pistas", x, top - 92, 320, () -> {
            String objectId = clueObject == null ? null : clueObject.getUserData("clueObjectId");
            var options = clues.stream()
                    .filter(clue -> clueObject == null || objectId != null && objectId.equals(clue.objectId()))
                    .map(clue -> new PromptChoice(
                            (clue.revealed() ? "Revelada · " : "Oculta · ") + clue.title(),
                            () -> previewClue(clue))).toList();
            if (options.isEmpty()) setStatus("Nenhuma pista cadastrada aqui.");
            else promptOptions("Consultar pistas", options);
        });
        button("Fechar pista na TV", x, top - 129, 320, () -> {
            if (playerDisplay != null) playerDisplay.showClue(null);
        });
        if (clueObject != null) {
            text("Vínculo: " + shorten(clueObject.getName(), 30), x, top - 149, 14);
            button("Ver todas as pistas", x, top - 198, 320, () -> { clueObject = null; draw(); });
        }
    }

    private void createClue(boolean image) {
        Spatial piece = clueObject;
        promptTextInput("Título da pista", "", title -> {
            if (title.isBlank()) { setStatus("Informe o título da pista."); return; }
            if (!image) {
                promptTextInput("Texto da pista", "", value -> {
                    if (!value.isBlank()) addClue(piece, title, value, null);
                });
                return;
            }
            tokenDialog(() -> {
                try {
                    Path source = NativeFileDialog.open("Importar pista PNG", "png", null);
                    if (source == null) return;
                    CharacterToken.validateTexture(source);
                    Path directory = clueDirectory();
                    java.nio.file.Files.createDirectories(directory);
                    String file = java.util.UUID.randomUUID() + ".png";
                    java.nio.file.Files.copy(source, directory.resolve(file));
                    enqueue(() -> addClue(piece, title, null, file));
                } catch (java.io.IOException exception) {
                    enqueue(() -> setStatus("Erro na pista: " + exception.getMessage()));
                }
            });
        });
    }

    private Path clueDirectory() {
        return Path.of(System.getProperty("user.home"), "InfinitoRPG", "clues");
    }

    private void addClue(Spatial piece, String title, String value, String image) {
        String objectId = null;
        if (piece != null) {
            objectId = piece.getUserData("clueObjectId");
            if (objectId == null) {
                objectId = java.util.UUID.randomUUID().toString();
                piece.setUserData("clueObjectId", objectId);
            }
        }
        clues.add(new SceneData.Clue(title.strip(), value, image, objectId, false));
        setStatus("Pista cadastrada: " + title.strip());
    }

    private void previewClue(SceneData.Clue clue) {
        try {
            if (clue.image() != null) {
                Path directory = clueDirectory();
                Path path = directory.resolve(clue.image()).normalize();
                if (!directory.equals(path.getParent())) throw new java.io.IOException("Imagem inválida.");
                CharacterToken.validateTexture(path);
                clueImage = javax.imageio.ImageIO.read(path.toFile());
                if (clueImage == null) throw new java.io.IOException("PNG inválido.");
            } else {
                clueImage = new java.awt.image.BufferedImage(960, 400, java.awt.image.BufferedImage.TYPE_INT_RGB);
                var graphics = clueImage.createGraphics();
                try {
                    graphics.setColor(new java.awt.Color(18, 28, 42));
                    graphics.fillRect(0, 0, 960, 400);
                    graphics.setColor(java.awt.Color.WHITE);
                    graphics.setFont(new java.awt.Font("SansSerif", java.awt.Font.PLAIN, 34));
                    var attributed = new java.text.AttributedString(clue.text());
                    attributed.addAttribute(java.awt.font.TextAttribute.FONT, graphics.getFont());
                    var iterator = attributed.getIterator();
                    var lines = new java.awt.font.LineBreakMeasurer(iterator, graphics.getFontRenderContext());
                    float y = 70;
                    while (lines.getPosition() < iterator.getEndIndex()) {
                        var line = lines.nextLayout(840);
                        y += line.getAscent();
                        line.draw(graphics, 60, y);
                        y += line.getDescent() + line.getLeading() + 9;
                    }
                } finally {
                    graphics.dispose();
                }
            }
            clueTexture = CharacterToken.createTexture(clueImage);
            cluePreview = clue;
            cameraController.setEnabled(false);
            draw();
        } catch (java.io.IOException exception) {
            setStatus("Erro ao abrir pista: " + exception.getMessage());
        }
    }

    private void drawCluePreview() {
        buttons.clear();
        menuButtons.clear();
        float scale = Math.min((cam.getWidth() - 60f) / clueImage.getWidth(),
                (cam.getHeight() - 130f) / clueImage.getHeight());
        float width = clueImage.getWidth() * scale;
        float height = clueImage.getHeight() * scale;
        panel(0, 0, cam.getWidth(), cam.getHeight(), 11, new ColorRGBA(.025f, .04f, .06f, 1));
        var picture = new com.jme3.ui.Picture("Prévia privada da pista");
        picture.setTexture(assetManager, clueTexture, true);
        picture.setWidth(width);
        picture.setHeight(height);
        picture.setPosition((cam.getWidth() - width) / 2, 65);
        picture.move(0, 0, 14);
        overlay.attachChild(picture);
        promptText(shorten(cluePreview.title(), 60), 26, cam.getHeight() - 18, 20);
        promptButton("Fechar prévia", 26, 16, 150, 33, this::closeCluePreview);
        promptButton("Mostrar na TV", 186, 16, 165, 33, () -> {
            int index = clues.indexOf(cluePreview);
            if (index >= 0) {
                var clue = clues.get(index);
                cluePreview = new SceneData.Clue(clue.title(), clue.text(), clue.image(), clue.objectId(), true);
                clues.set(index, cluePreview);
                playerDisplay().showClue(clueImage);
            }
        });
        promptButton("Fechar na TV", 361, 16, 155, 33, () -> {
            if (playerDisplay != null) playerDisplay.showClue(null);
        });
    }

    private void closeCluePreview() {
        cluePreview = null;
        clueTexture = null;
        clueImage = null;
        cameraController.setEnabled(screen == Screen.EDITOR);
        draw();
    }

    private void drawEditor() {
        float height = cam.getHeight();
        float width = cam.getWidth();
        if (possession != null) {
            text(possession.token().displayName() + "  ·  WASD mover  ·  Mouse olhar  ·  Esc sair",
                    20, height - 18, 17);
            return;
        }
        float x = editorPanelX();
        float top = height - 88f;
        var chrome = new ColorRGBA(.008f, .013f, .022f, 1f);
        panel(0, 27f, EDITOR_RAIL, Math.max(0, height - 71f), -5, chrome);
        panel(0, height - 44f, width, 44f, -5, chrome);
        panel(0, 0, width, 27f, -5, chrome);
        menuArt("Marca do Infinito", "infinity-mark.png", 19, height - 30, 37, 15, -2, 0, 0, 1, 1, true);
        var divider = new ColorRGBA(.09f, .15f, .21f, 1);
        panel(0, height - 45, width, 1, -3, divider);
        panel(0, 27, width, 1, -3, divider);
        panel(EDITOR_RAIL - 1, 28, 1, Math.max(0, height - 73), -3, divider);
        text(shorten(sceneController == null ? "Minha cena" : sceneController.currentName(), 40),
                72, height - 10, 18);
        if (sceneObjects() != null && sceneObjects().getChildren().stream()
                .anyMatch(br.com.infinitorpg.model.RoofPanel.class::isInstance)) {
            editorButton("Telhados", width - 414, height - 38, 90, 32, false, this::toggleRoofs);
        }
        editorButton("Câmera", width - 317, height - 38, 90, 32, cameraPanel,
                () -> openEditorTool("Câmera"));
        editorButton("Sessão", width - 220, height - 38, 90, 32, sessionMenu,
                () -> openEditorTool("Sessão"));
        boolean tvHidden = playerDisplay != null && playerDisplay.isHidden();
        boolean tvLive = playerDisplay != null && playerDisplay.isLive();
        editorButton(tvHidden ? "Mostrar TV" : tvLive ? "Pausar TV" : "TV ao vivo",
                width - 123, height - 38, 113, 32, tvLive && !tvHidden,
                this::togglePlayerLive);
        text("F1 · Ocultar interface   |   F2 · Voo livre   |   F3 · Gravação", 12, 20, 13);
        if (width > 870) text(shorten(status, 53), width - 392, 20, 13);

        editorGroup("CONTEÚDO", height - 58);
        editorTool("◎  Tokens", "Tokens", height - 112, tokenPanel);
        editorTool("□  Objetos", "Objetos", height - 149, objectEditor != null && objectEditor.isOpen());
        editorTool("▤  Pistas", "Pistas", height - 186, cluePanel);
        editorGroup("CONSTRUÇÃO", height - 204);
        editorTool("▦  Paredes", "Paredes", height - 258, wallEditor.isActive());
        editorTool("◇  Cena", "Cena", height - 295, scenePanel);
        editorGroup("VISUALIZAÇÃO", height - 313);
        editorTool("⊞  Grade", "Grade", height - 367, gridPanel);
        editorTool("☀  Ambiente", "Ambiente", height - 404, environmentPanel);

        editorTool("▣  TV", "TV", height - 447, tvPanel);


        if (!contextualPanel()) return;
        panel(x, 27, width - x, Math.max(0, height - 71), -5, chrome);
        String title = cluePanel ? "Pistas" : tokenPanel ? "Tokens" : scenePanel ? "Cena" : environmentPanel ? "Ambiente"
                : tvPanel ? "TV" : cameraPanel ? "Câmera" : sessionMenu ? "Sessão" : gridPanel ? "Grade" : wallEditor.isActive() ? "Paredes" : "Objetos";
        panel(x, 28, 1, Math.max(0, height - 73), -3, divider);
        text(title, x + 15, height - 54, 20);
        editorButton("×", width - 47, height - 81, 33, 28, false, () -> openEditorTool(title));

        if (cluePanel) drawCluePanel(x + 12, top);
        if (environmentPanel) drawEnvironment(top);
        if (tvPanel) drawTvPanel(x + 15, top);
        if (cameraPanel) drawMasterCamera(x + 15, top);
        if (tokenPanel) drawTokenPanel(top);
        if (scenePanel) drawScenePanel(top);
        if (sessionMenu && sceneController != null) drawSession(x + 12, top);
        if (gridPanel) drawGridPanel(x + 15, top);
    }

    private void editorGroup(String label, float top) {
        text(label, 12, top, 12);
        panel(12, top - 19, EDITOR_RAIL - 24, 1, -3, new ColorRGBA(.24f, .32f, .41f, 1));
    }

    private void editorTool(String label, String tool, float y, boolean active) {
        editorButton(label, 8, y, EDITOR_RAIL - 16, 33, active, () -> openEditorTool(tool));
    }

    public void hidePlayerSceneForChange() {
        if (playerDisplay != null) playerDisplay.hideSceneIfOpen();
    }

    private void togglePlayerLive() {
        var display = playerDisplay();
        if (display.isHidden()) display.startLive();
        else if (display.isLive()) display.pause();
        else display.startLive();
        draw();
    }

    private void drawTvPanel(float x, float top) {
        var display = playerDisplay();
        String status = display.hasPrivatePreview() ? "Prévia privada do POV" : !display.isOpened() ? "Janela fechada" : display.isHidden() ? "Tela de espera"
                : display.isLive() ? "Ao vivo" : "Congelada";
        coloredText(status, x, top - 12, 15, new ColorRGBA(.57f, .83f, .96f, 1f));
        float previewHeight = Math.min(180f, Math.max(40f, top - 348f));
        float previewBottom = top - 41f - previewHeight;
        panel(x, previewBottom, 320, previewHeight, -3, new ColorRGBA(.023f, .040f, .064f, 1f));
        if (display.isOpened() || display.hasPrivatePreview()) {
            if (tvPreviewTexture == null) {
                var data = com.jme3.util.BufferUtils.createByteBuffer(320 * 180 * 3);
                tvPreviewTexture = new com.jme3.texture.Texture2D(new com.jme3.texture.Image(
                        com.jme3.texture.Image.Format.RGB8, 320, 180, data,
                        com.jme3.texture.image.ColorSpace.sRGB));
            }
            var picture = new com.jme3.ui.Picture("Prévia da TV");
            picture.setTexture(assetManager, tvPreviewTexture, false);
            float previewWidth = previewHeight * 16f / 9f;
            picture.setWidth(previewWidth);
            picture.setHeight(previewHeight);
            picture.setLocalTranslation(x + (320 - previewWidth) / 2, previewBottom, 1f);
            overlay.attachChild(picture);
            updateTvPreview();
        }
        float y = previewBottom - 41;
        editorButton("Ao vivo", x, y, 104, 32, display.isLive() && !display.isHidden(), () -> {
            display.startLive();
            draw();
        });
        editorButton("Congelar", x + 108, y, 104, 32,
                display.isOpened() && !display.isLive() && !display.isHidden(), () -> {
                    display.freeze();
                    draw();
                });
        editorButton("Esconder", x + 216, y, 104, 32, display.isHidden(), () -> {
            display.hideScene();
            draw();
        });
        text("Borda do Infinito", x, y - 12, 15);
        String[] labels = {"Desligada", "Sutil", "Intensa"};
        for (var border : br.com.infinitorpg.ui.PlayerDisplay.Border.values()) {
            int column = border.ordinal();
            editorButton(labels[column], x + column * 108, y - 63, 104, 32,
                    display.border() == border, () -> {
                        display.setBorder(border);
                        draw();
                    });
        }
        editorButton(display.isCameraFixed() ? "Soltar câmera" : "Fixar câmera",
                x, y - 109, 155, 32, display.isCameraFixed(), () -> {
                    display.toggleCameraLock();
                    draw();
                });
        editorButton("Alternar tela cheia", x + 165, y - 109, 155, 32, false, () -> {
            display.toggleFullscreen();
            draw();
        });
        editorButton("Prévia fixa de token", x, y - 149, 320, 32,
                display.viewpoint() != null, this::configureTvPov);
    }

    private void drawMasterCamera(float x, float top) {
        editorButton(cameraController.isFreeFlight() ? "Sair do voo livre" : "Voo livre",
                x, top - 45, 320, 33, cameraController.isFreeFlight(), () -> {
                    cameraController.setFreeFlight(!cameraController.isFreeFlight());
                    setStatus(cameraController.isFreeFlight() ? "WASD e mouse · F2 sai do voo." : "Voo livre desativado.");
                });
        editorButton("Orbitar token", x, top - 85, 155, 33, false, () -> {
            if (selected == null) setStatus("Selecione um token para orbitar.");
            else focusSelected();
        });
        editorButton("Orbitar ponto", x + 165, top - 85, 155, 33, pickOrbitPoint, () -> {
            pickOrbitPoint = !pickOrbitPoint;
            setStatus(pickOrbitPoint ? "Clique em um ponto do mapa." : "Órbita por ponto cancelada.");
        });
        editorButton("Girar câmera ‹", x, top - 125, 155, 33, false, () -> cameraController.rollBy(-15));
        editorButton("Girar câmera ›", x + 165, top - 125, 155, 33, false, () -> cameraController.rollBy(15));
        editorButton("Nivelar horizonte", x, top - 165, 320, 33, false, cameraController::level);
        editorButton("Entrar no personagem", x, top - 205, 320, 33, false, this::enterPossession);
        editorButton("Enquadramento da TV", x, top - 245, 320, 33, false, () -> {
            var display = playerDisplay();
            promptOptions("Enquadramento da TV", List.of(
                    new PromptChoice("Acompanhar câmera do mestre", () -> { display.followMaster(); display.startLive(); draw(); }),
                    new PromptChoice("Segurar plano na TV", () -> { display.holdShot(); draw(); }),
                    new PromptChoice("Enviar novo plano · corte", () -> { display.publishShot(false); draw(); }),
                    new PromptChoice("Enviar novo plano · suave", () -> { display.publishShot(true); draw(); })));
        });
    }

    private void enterPossession() {
        if (selected == null || selected.down()) {
            setStatus("Selecione um token em pé para entrar no personagem.");
            return;
        }
        if (tokenWalk != null) tokenWalk.cancel();
        cancelTokenPreview();
        pickOrbitPoint = false;
        cameraController.setFreeFlight(false);
        cameraController.setEnabled(false);
        if (playerDisplay != null) playerDisplay.followMaster();
        possession = new br.com.infinitorpg.camera.TokenPossession(selected, cam, assetManager, rootNode);
        inputManager.setCursorVisible(false);
        draw();
    }

    private void exitPossession(boolean restoreView) {
        if (possession == null) return;
        possession.finish(restoreView ? cam : null);
        possession = null;
        if (restoreView) {
            cameraController.syncFromCamera();
            cameraController.setEnabled(true);
            draw();
        }
    }

    public com.jme3.renderer.Camera cameraForSave() {
        return possession == null ? cam : possession.originalCamera();
    }

    public boolean tokenHiddenForSave(CharacterToken token) {
        return possession != null && possession.token() == token ? possession.hiddenBeforeEntering()
                : token.getLocalCullHint() == Spatial.CullHint.Always;
    }

    private void rotateSelectedToken(float degrees) {
        if (selected == null) return;
        var token = selected;
        var previous = token.getLocalRotation().clone();
        var angle = CharacterToken.heading(token) + degrees * com.jme3.math.FastMath.DEG_TO_RAD;
        token.setLocalRotation(new com.jme3.math.Quaternion().fromAngleAxis(angle, Vector3f.UNIT_Y));
        tokenUndo.push(() -> token.setLocalRotation(previous));
        setStatus("Direção do token atualizada.");
    }

    private void configureTvPov() {
        var display = playerDisplay();
        var choices = new ArrayList<PromptChoice>();
        choices.add(new PromptChoice("Escolher token", () -> {
            var tokens = sceneTokens().stream()
                    .filter(token -> !token.hiddenFromTv() && token.getLocalCullHint() != Spatial.CullHint.Always)
                    .toList();
            if (tokens.isEmpty()) {
                setStatus("Coloque um token visível no mapa para usar o POV.");
                return;
            }
            promptOptions("Escolher token para o POV", tokens.stream()
                    .map(token -> new PromptChoice(token.displayName(), () -> {
                        display.selectViewpoint(token);
                        refreshTvPov();
                    })).toList());
        }));
        if (display.viewpoint() != null) {
            choices.add(new PromptChoice("Ajustar olhar", () -> promptTextInput(
                    "Direção e inclinação em graus (ex.: 90, -10)",
                    Math.round(display.yaw()) + ", " + Math.round(display.pitch()), input -> {
                        try {
                            String[] values = input.split(",", -1);
                            if (values.length != 2) throw new NumberFormatException();
                            float yaw = Float.parseFloat(values[0].strip());
                            float pitch = Float.parseFloat(values[1].strip());
                            if (!Float.isFinite(yaw) || !Float.isFinite(pitch)) throw new NumberFormatException();
                            display.setLook(yaw, pitch);
                            refreshTvPov();
                        } catch (NumberFormatException failure) {
                            setStatus("Informe dois ângulos separados por vírgula.");
                        }
                    })));
            choices.add(new PromptChoice("Visão · " + display.vision().label(), () ->
                    promptOptions("Visão do token", java.util.Arrays.stream(br.com.infinitorpg.ui.PlayerDisplay.Vision.values())
                            .map(vision -> new PromptChoice(vision.label(), () -> {
                                display.setVision(vision, display.intensity());
                                refreshTvPov();
                            })).toList())));
            choices.add(new PromptChoice("Intensidade · " + Math.round(display.intensity() * 100) + "%",
                    () -> promptOptions("Intensidade da visão", java.util.stream.IntStream.of(25, 50, 75, 100)
                            .mapToObj(level -> new PromptChoice(level + "%", () -> {
                                display.setVision(display.vision(), level / 100f);
                                refreshTvPov();
                            })).toList())));
            choices.add(new PromptChoice("Prévia privada do POV", () -> {
                display.previewViewpoint();
                draw();
            }));
            choices.add(new PromptChoice("Voltar à câmera livre", () -> {
                display.clearViewpoint();
                draw();
            }));
        }
        promptOptions("Prévia fixa de token", choices);
    }

    private void refreshTvPov() {
        if (playerDisplay.isHidden() || !playerDisplay.isOpened()) playerDisplay.previewViewpoint();
        draw();
    }

    private void updateTvPreview() {
        if (tvPreviewTexture == null || playerDisplay == null) return;
        java.awt.image.BufferedImage image = playerDisplay.previewImage();
        if (image == null || image == lastTvPreview) return;
        lastTvPreview = image;
        var textureImage = tvPreviewTexture.getImage();
        var data = textureImage.getData(0);
        data.clear();
        int[] pixels = ((java.awt.image.DataBufferInt) image.getRaster().getDataBuffer()).getData();
        for (int y = 179; y >= 0; y--) {
            for (int x = 0; x < 320; x++) {
                int rgb = pixels[y * 320 + x];
                data.put((byte) (rgb >> 16)).put((byte) (rgb >> 8)).put((byte) rgb);
            }
        }
        data.flip();
        textureImage.setUpdateNeeded();
    }

    private void drawSession(float x, float top) {
        String[] groups = {"Arquivo", "Apresentação", "Efeitos"};
        for (int i = 0; i < groups.length; i++) {
            int group = i;
            editorButton(groups[i], x + i * 108f, top - 39, 104, 33, sessionGroup == i, () -> {
                sessionGroup = group;
                draw();
            });
        }
        switch (sessionGroup) {
            case 0 -> {
                editorButton("Salvar", x, top - 82, 320, 33, false, sceneController::save);
                editorButton("Salvar como", x, top - 122, 320, 33, false, sceneController::saveAs);
                editorButton("Carregar", x, top - 162, 320, 33, false, sceneController::load);
                editorButton("Início", x, top - 202, 320, 33, false, this::requestHome);
                if (sceneController.hasLibraryMap()) {
                    editorButton("Restaurar mapa original", x, top - 242, 320, 33, false,
                            sceneController::resetLibraryMap);
                }
                if (sceneController.isPumpHouse()) {
                    editorButton("Entrar na Câmara das Três Tigelas", x, top - 282, 320, 33, false, () ->
                            promptOptions("Por onde o grupo entra?", List.of(
                                    new PromptChoice("Passarela", () -> sceneController.enterChamber(
                                            SceneController.ChamberEntrance.BRIDGE)),
                                    new PromptChoice("Porta baixa", () -> sceneController.enterChamber(
                                            SceneController.ChamberEntrance.LOW_DOOR)))));
                }
            }
            case 1 -> {
                editorButton("Revelar na TV", x, top - 82, 155, 33, false, () -> {
                    playerDisplay().publish();
                    draw();
                });
                editorButton("Esconder na TV", x + 165, top - 82, 155, 33,
                        playerDisplay != null && playerDisplay.isHidden(), () -> {
                            playerDisplay().hideScene();
                            draw();
                        });
                editorButton(hiddenUpper.isEmpty() ? "Ocultar andar superior" : "Mostrar andar superior",
                        x, top - 122, 320, 33, false, this::toggleUpperFloor);
                editorButton("Criar grupo de revelação", x, top - 162, 320, 33, false, this::stageRegion);
                editorButton("Gerenciar grupos na TV", x, top - 202, 320, 33, false, this::revealRegion);
                editorButton("Portas interativas", x, top - 242, 155, 33, false, this::listDoors);
                editorButton(placingDoor ? "Cancelar porta" : "Criar porta", x + 165, top - 242, 155, 33,
                        placingDoor, () -> {
                            placingDoor = !placingDoor;
                            placingRoom = false;
                            roomCorner = null;
                            doorHinge = null;
                            setStatus(placingDoor ? "Clique na dobradiça da porta." : "Criação cancelada.");
                        });
                editorButton(placingRoom ? "Cancelar cômodo" : "Cobrir cômodo na TV",
                        x, top - 282, 320, 33, placingRoom, () -> {
                            placingRoom = !placingRoom;
                            placingDoor = false;
                            doorHinge = null;
                            roomCorner = null;
                            setStatus(placingRoom ? "Clique no primeiro canto do cômodo." : "Marcação cancelada.");
                        });
            }
            case 2 -> {
                editorButton("Guardar momento", x, top - 82, 320, 33, false, this::saveCue);
                editorButton("Reproduzir momento", x, top - 122, 320, 33, false, this::playCue);
                editorButton("Prévia de câmera do momento", x, top - 162, 320, 33, false, () -> chooseCue(true));
                editorButton("Luz e som locais", x, top - 202, 320, 33, false, this::configureLocalEffects);
            }
        }
    }

    private br.com.infinitorpg.ui.PlayerDisplay playerDisplay() {
        if (playerDisplay == null) {
            playerDisplay = new br.com.infinitorpg.ui.PlayerDisplay(this, tvRoomCovers, this::preparePlayerTokens,
                    this::restorePlayerTokens, this::draw,
                    () -> setStatus("Falha ao renderizar a TV. A cena continua aberta."));
        }
        return playerDisplay;
    }

    private final java.util.Map<Spatial, Spatial.CullHint> playerTokenVisibility = new java.util.IdentityHashMap<>();

    private final Node tvRoomCovers = new Node("Coberturas de cômodos na TV");
    private java.util.Map<String, SceneData.RevealGroup> appliedRoomCovers = java.util.Map.of();
    private Vector3f doorHinge;
    private Vector3f roomCorner;
    private boolean placingRoom;

    private Vector3f planLocation;
    private com.jme3.math.Quaternion planRotation;

    public void togglePlanView() {
        if (planLocation == null) {
            planLocation = cam.getLocation().clone();
            planRotation = cam.getRotation().clone();
            float extent = Math.max(ground.settings().width(), ground.settings().depth());
            cam.setLocation(new Vector3f(0, extent * 1.1f, 0));
            cam.lookAtDirection(Vector3f.UNIT_Y.negate(), Vector3f.UNIT_Z.negate());
        } else {
            cam.setLocation(planLocation);
            cam.setRotation(planRotation);
            planLocation = null;
        }
        cameraController.syncFromCamera();
        draw();
    }

    public void focusObject(Spatial object) {
        cameraController.focus(object.getWorldBound() == null ? object.getWorldTranslation() : object.getWorldBound().getCenter());
    }

    private void preparePlayerTokens(com.jme3.renderer.Camera playerCamera) {
        updateRoomCovers();
        if (tokenWalk != null) hideForPlayerRender(tokenWalk.guide());
        ground.renderGrid(true);
        if (objectEditor != null) objectEditor.showSelection(false);
        wallEditor.showPreview(false);
        for (CharacterToken token : sceneTokens()) {
            token.faceCamera(playerCamera.getLocation());
            if (token == playerDisplay.viewpoint() || token.hiddenFromTv()) hideForPlayerRender(token);
        }
        if (revealGroups.values().stream().anyMatch(SceneData.RevealGroup::hidden)) {
            for (CharacterToken token : sceneTokens()) hideIfInRevealGroup(token);
            Node objects = sceneObjects();
            if (objects != null) {
                for (Spatial piece : objects.getChildren()) {
                    if (piece instanceof br.com.infinitorpg.model.SceneObject model
                            && br.com.infinitorpg.scene.Map01Assets.isModel(model.modelAsset())) continue;
                    hideIfInRevealGroup(piece);
                }
            }
        }
        if (selected != null) selected.selected(false);
        if (tokenPreview != null) hideForPlayerRender(tokenPreview);
    }

    private void hideIfInRevealGroup(Spatial item) {
        var position = item.getLocalTranslation();
        if (revealGroups.values().stream().anyMatch(group -> group.hidden() && group.contains(position.x, position.z)
                && (group.coverHeight() == null || (item instanceof CharacterToken && group.coverBase() != null
                && position.y >= group.coverBase() - .05f && position.y < group.coverBase() + group.coverHeight())))) {
            hideForPlayerRender(item);
        }
    }

    private void hideForPlayerRender(Spatial spatial) {
        playerTokenVisibility.putIfAbsent(spatial, spatial.getLocalCullHint());
        spatial.setCullHint(Spatial.CullHint.Always);
    }

    private void restorePlayerTokens() {
        ground.renderGrid(false);
        if (objectEditor != null) objectEditor.showSelection(true);
        wallEditor.showPreview(true);
        playerTokenVisibility.forEach(Spatial::setCullHint);
        playerTokenVisibility.clear();
        for (CharacterToken token : sceneTokens()) token.faceCamera(cam.getLocation());
        if (selected != null) selected.selected(true);
    }

    @Override
    public void simpleRender(com.jme3.renderer.RenderManager manager) {
        if (playerDisplay != null) playerDisplay.render(manager, 0f);
    }

    @Override public void destroy() {
        if (screen == Screen.EDITOR && sceneController != null) sceneController.saveMapChanges();
        if (playerDisplay != null) playerDisplay.close();
        super.destroy();
    }

    private Node sceneObjects() {
        return (Node) rootNode.getChild("Objetos do cenario");
    }

    private void toggleUpperFloor() {
        if (!hiddenUpper.isEmpty()) {
            hiddenUpper.forEach(Spatial::setCullHint);
            hiddenUpper.clear();
        } else {
            for (Spatial child : sceneObjects().getChildren()) {
                if (child instanceof br.com.infinitorpg.model.SceneObject model
                        && model.modelAsset().matches("map0[23]-5[0-9]{2}[.]glb")
                        && child.getLocalTranslation().y > 1f) {
                    hiddenUpper.put(child, child.getLocalCullHint());
                    child.setCullHint(Spatial.CullHint.Always);
                }
            }
            if (hiddenUpper.isEmpty()) {
                setStatus("Abra a opção Prédio inteiro na Biblioteca de mapas.");
                return;
            }
        }
        draw();
    }

    private boolean placingDoor;

    private void listDoors() {
        var choices = sceneObjects().getChildren().stream()
                .filter(InteractiveDoor.class::isInstance).map(InteractiveDoor.class::cast)
                .map(door -> new PromptChoice(door.getName(), () -> doorActions(door))).toList();
        if (choices.isEmpty()) setStatus("Use Criar porta para marcar um vão.");
        else promptOptions("Portas interativas", choices);
    }

    private void doorActions(InteractiveDoor door) {
        switch (door.state()) {
            case CLOSED -> promptOptions(door.getName(), List.of(
                    new PromptChoice("Abrir", () -> moveDoor(door, InteractiveDoor.State.OPEN)),
                    new PromptChoice("Trancar", () -> moveDoor(door, InteractiveDoor.State.LOCKED))));
            case OPEN -> promptOptions(door.getName(), List.of(
                    new PromptChoice("Fechar", () -> moveDoor(door, InteractiveDoor.State.CLOSED))));
            case LOCKED -> promptOptions(door.getName(), List.of(
                    new PromptChoice("Destrancar", () -> moveDoor(door, InteractiveDoor.State.CLOSED))));
        }
    }

    private void moveDoor(InteractiveDoor door, InteractiveDoor.State state) {
        if ((door.state() == InteractiveDoor.State.OPEN || state == InteractiveDoor.State.OPEN)
                && sceneTokens().stream().anyMatch(token ->
                door.occupiesSwing(token.getWorldTranslation(), token.baseWidth() / 2f))) {
            setStatus("Há um token no movimento da porta.");
            return;
        }
        door.state(state);
        door.updateGeometricState();
        setStatus(switch (state) {
            case OPEN -> "Porta aberta.";
            case CLOSED -> "Porta fechada.";
            case LOCKED -> "Porta trancada.";
        });
    }

    private Vector3f cursorFloorPoint(Vector2f mouse) {
        Vector3f origin = cam.getWorldCoordinates(mouse, 0);
        Vector3f direction = cam.getWorldCoordinates(mouse, 1).subtractLocal(origin).normalizeLocal();
        float floor = selected == null ? 0f : selected.getLocalTranslation().y;
        if (Math.abs(direction.y) < .0001f) return null;
        float distance = (floor - origin.y) / direction.y;
        return distance > 0 ? origin.add(direction.mult(distance)) : null;
    }

    private void markDoor(Vector2f mouse) {
        Vector3f point = cursorFloorPoint(mouse);
        if (point == null) return;
        if (doorHinge == null) {
            doorHinge = point;
            setStatus("Clique na outra extremidade do vão.");
            return;
        }
        Vector3f hinge = doorHinge;
        float width = point.distance(hinge);
        if (width < .5f || width > 5f) {
            setStatus("Marque um vão entre 0,5 e 5 m.");
            return;
        }
        placingDoor = false;
        doorHinge = null;
        float angle = com.jme3.math.FastMath.atan2(hinge.z - point.z, point.x - hinge.x);
        promptOptions("Sentido de abertura", List.of(
                new PromptChoice("Horário na planta", () -> addDoor(hinge, width, angle, true)),
                new PromptChoice("Anti-horário na planta", () -> addDoor(hinge, width, angle, false))));
    }

    private void addDoor(Vector3f hinge, float width, float angle, boolean reverse) {
        promptTextInput("Nome da porta", "Porta", name -> {
            var door = new InteractiveDoor(assetManager, name.isBlank() ? "Porta" : name.strip(),
                    width, 2.1f, .06f, reverse, InteractiveDoor.State.CLOSED);
            door.setLocalTranslation(hinge);
            door.setLocalRotation(new com.jme3.math.Quaternion().fromAngleAxis(angle, Vector3f.UNIT_Y));
            sceneObjects().attachChild(door);
            setStatus("Porta criada.");
        });
    }

    private void markRoom(Vector2f mouse) {
        Vector3f point = cursorFloorPoint(mouse);
        if (point == null) return;
        if (roomCorner == null) {
            roomCorner = point;
            setStatus("Clique no canto oposto do cômodo.");
            return;
        }
        Vector3f start = roomCorner;
        float width = Math.abs(point.x - start.x);
        float depth = Math.abs(point.z - start.z);
        if (width < .2f || depth < .2f) {
            setStatus("O cômodo precisa ter largura e fundo.");
            return;
        }
        placingRoom = false;
        roomCorner = null;
        Vector3f center = start.add(point).multLocal(.5f);
        String dimensions = String.format(java.util.Locale.ROOT, "%.2f;%.2f;%.2f;%.2f;%.2f;3.4",
                center.x, center.z, width, depth, start.y);
        coverRoom(dimensions);
    }

    private void coverRoom(String dimensions) {
        promptTextInput("X; Z; largura; fundo; Y; altura",
                dimensions, value -> {
            try {
                String[] fields = value.split(";");
                if (fields.length != 6) throw new IllegalArgumentException();
                float[] values = new float[6];
                for (int i = 0; i < fields.length; i++) {
                    values[i] = Float.parseFloat(fields[i].strip().replace(',', '.'));
                    if (!Float.isFinite(values[i])) throw new IllegalArgumentException();
                }
                if (values[2] <= 0 || values[3] <= 0 || values[5] <= 0) throw new IllegalArgumentException();
                promptTextInput("Nome do cômodo", "", name -> {
                    if (name.isBlank()) return;
                    revealGroups.put(name.strip(), new SceneData.RevealGroup(values[0], values[1],
                            values[2], values[3], true, values[4], values[5]));
                    setStatus("Cômodo coberto na TV.");
                });
            } catch (IllegalArgumentException invalid) {
                setStatus("Informe seis números e dimensões positivas.");
            }
        });
    }

    private void updateRoomCovers() {
        if (appliedRoomCovers.equals(revealGroups)) {
            tvRoomCovers.updateGeometricState();
            return;
        }
        tvRoomCovers.detachAllChildren();
        for (var zone : revealGroups.values()) {
            if (!zone.hidden() || zone.coverHeight() == null || zone.coverBase() == null
                    || !Float.isFinite(zone.coverHeight()) || zone.coverHeight() <= 0
                    || !Float.isFinite(zone.width()) || zone.width() <= 0
                    || !Float.isFinite(zone.depth()) || zone.depth() <= 0
                    || !Float.isFinite(zone.x()) || !Float.isFinite(zone.z()) || !Float.isFinite(zone.coverBase())) continue;
            var cover = new Geometry("Cômodo oculto", new com.jme3.scene.shape.Box(
                    zone.width() / 2, zone.coverHeight() / 2, zone.depth() / 2));
            var material = new Material(assetManager, "Common/MatDefs/Misc/Unshaded.j3md");
            material.setColor("Color", new ColorRGBA(.02f, .025f, .035f, 1));
            material.getAdditionalRenderState().setFaceCullMode(com.jme3.material.RenderState.FaceCullMode.Off);
            cover.setMaterial(material);
            cover.setLocalTranslation(zone.x(), zone.coverBase() + zone.coverHeight() / 2, zone.z());
            tvRoomCovers.attachChild(cover);
        }
        // A cobertura é uma raiz independente, renderizada só na saída dos jogadores.
        tvRoomCovers.updateGeometricState();
        appliedRoomCovers = java.util.Map.copyOf(revealGroups);
    }

    private void stageRegion() {
        var center = selected == null ? cam.getLocation().clone() : selected.getLocalTranslation().clone();
        promptTextInput("Região · X; Z; largura; profundidade",
                Math.round(center.x) + ";" + Math.round(center.z) + ";5;5", value -> {
            try {
                String[] fields = value.split(";");
                if (fields.length != 4) throw new IllegalArgumentException("Informe quatro números.");
                float x = Float.parseFloat(fields[0].trim().replace(',', '.'));
                float z = Float.parseFloat(fields[1].trim().replace(',', '.'));
                float width = Float.parseFloat(fields[2].trim().replace(',', '.'));
                float depth = Float.parseFloat(fields[3].trim().replace(',', '.'));
                if (!Float.isFinite(x) || !Float.isFinite(z) || !Float.isFinite(width)
                        || !Float.isFinite(depth) || width <= 0 || depth <= 0) {
                    throw new IllegalArgumentException("Dimensões inválidas.");
                }
                promptTextInput("Nome do grupo", "", name -> {
                    if (name.isBlank()) return;
                    revealGroups.put(name.strip(), new SceneData.RevealGroup(x, z, width, depth, true));
                    setStatus("Grupo oculto na TV: " + name.strip());
                });
            } catch (IllegalArgumentException exception) {
                setStatus("Informe X; Z; largura; profundidade em metros.");
            }
        });
    }

    private void revealRegion() {
        if (revealGroups.isEmpty()) {
            setStatus("Crie um grupo de revelação primeiro.");
            return;
        }
        promptOptions("Grupos na TV", revealGroups.entrySet().stream().map(entry ->
                new PromptChoice((entry.getValue().hidden() ? "Revelar: " : "Ocultar: ") + entry.getKey(), () -> {
                    var group = entry.getValue();
                    revealGroups.put(entry.getKey(), new SceneData.RevealGroup(
                            group.x(), group.z(), group.width(), group.depth(), !group.hidden(), group.coverBase(), group.coverHeight()));
                    setStatus(group.hidden() ? "Grupo revelado na TV." : "Grupo ocultado na TV.");
                })).toList());
    }

    private void saveCue() {
        var position = cam.getLocation();
        var rotation = cam.getRotation();
        var cue = new SceneData.Moment(new SceneData.CameraData(position.x, position.y, position.z,
                rotation.getX(), rotation.getY(), rotation.getZ(), rotation.getW()),
                sceneController.environment(), atmosphere == null ? null : atmosphere.snapshot());
        String token = selected == null ? null : selected.displayName();
        promptTextInput("Nome do momento", "", name -> {
            if (name.isBlank()) return;
            var options = new ArrayList<PromptChoice>();
            options.add(new PromptChoice("Guardar câmera e ambiente", () -> storeCue(name, cue)));
            if (token != null) {
                options.add(new PromptChoice("Também revelar token selecionado", () ->
                        storeCue(name, new SceneData.Moment(cue.camera(), cue.environment(),
                                cue.atmosphere(), token, false, true))));
            }
            promptOptions("Ações do momento", options);
        });
    }

    private void storeCue(String name, SceneData.Moment cue) {
        cues.put(name.strip(), cue);
        setStatus("Momento guardado: " + name.strip());
    }

    private void playCue() {
        chooseCue(false);
    }

    private void chooseCue(boolean preview) {
        if (cues.isEmpty()) {
            setStatus("Guarde um momento primeiro.");
            return;
        }
        promptOptions(preview ? "Prévia de câmera" : "Disparar momento", cues.keySet().stream().map(name ->
                new PromptChoice(name, () -> applyCue(name, cues.get(name), preview))).toList());
    }

    private void applyCue(String name, SceneData.Moment cue, boolean preview) {
        if (preview && playerDisplay != null) playerDisplay.pause();
        var camera = cue.camera();
        cam.setLocation(new Vector3f(camera.x(), camera.y(), camera.z()));
        cam.setRotation(new com.jme3.math.Quaternion(camera.rotationX(), camera.rotationY(),
                camera.rotationZ(), camera.rotationW()).normalizeLocal());
        cameraController.syncFromCamera();
        if (preview) {
            setStatus("Prévia de câmera: " + name);
            return;
        }
        if (cue.environment() != null) applyEnvironment(cue.environment());
        restoreAtmosphere(cue.atmosphere());
        boolean found = cue.revealToken() == null;
        if (cue.revealToken() != null) {
            for (var token : sceneTokens()) {
                if (!cue.revealToken().equalsIgnoreCase(token.displayName())) continue;
                token.setCullHint(Spatial.CullHint.Inherit);
                token.configure(token.nameMode(), token.baseWidth(), false, token.marker());
                found = true;
            }
        }
        if (cue.rift()) activateCueRift();
        else if (cue.staged()) clearCueRift();
        if (cue.staged()) playerDisplay().publishShot(false);
        else if (playerDisplay != null) playerDisplay.publish();
        setStatus(found ? "Momento: " + name : "Momento disparado. Adicione o token " + cue.revealToken() + ".");
    }

    private void clearCueRift() {
        if (cueRift != null) {
            rootNode.removeLight(cueRift);
            cueRift = null;
        }
        if (cueSound != null) {
            cueSound.stop();
            cueSound = null;
        }
    }

    private void activateCueRift() {
        clearCueRift();
        cueRift = new com.jme3.light.PointLight(new Vector3f(.03f, 1.05f, -6.3f),
                new ColorRGBA(.24f, .71f, 1.25f, 1), 6f);
        rootNode.addLight(cueRift);
        if (getAudioRenderer() != null) {
            try {
                cueSound = new com.jme3.audio.AudioNode(assetManager, "Sounds/camara-fenda.wav",
                        com.jme3.audio.AudioData.DataType.Buffer);
                cueSound.setPositional(false);
                cueSound.setVolume(.62f);
                cueSound.play();
            } catch (RuntimeException failure) {
                java.util.logging.Logger.getLogger(Main.class.getName()).log(
                        java.util.logging.Level.WARNING, "Som do momento indisponível", failure);
            }
        }
    }

    private void configureLocalEffects() {
        var position = selected == null ? cam.getLocation().clone() : selected.getLocalTranslation().add(0, 1.5f, 0);
        promptOptions("Luz e som locais", List.of(
                new PromptChoice("Adicionar luz quente", () -> {
                    var light = new com.jme3.light.PointLight();
                    light.setPosition(position);
                    light.setRadius(7f);
                    light.setColor(new ColorRGBA(1f, .58f, .29f, 1f));
                    rootNode.addLight(light);
                    localLights.add(light);
                    setStatus("Luz local adicionada.");
                }),
                new PromptChoice("Adicionar som WAV", () -> runLiveDialog(() -> {
                    Path sound = NativeFileDialog.open("Selecionar áudio WAV mono", "wav", null);
                    if (sound != null) enqueue(() -> addLocalSound(sound, position));
                })),
                new PromptChoice("Limpar efeitos", () -> {
                    localLights.forEach(rootNode::removeLight);
                    localLights.clear();
                    for (var audio : localSounds) {
                        audio.stop();
                        audio.removeFromParent();
                    }
                    localSounds.clear();
                    setStatus("Efeitos locais removidos.");
                })));
    }

    private void addLocalSound(Path path, Vector3f position) {
        String directory = path.toAbsolutePath().getParent().toString();
        assetManager.registerLocator(directory, com.jme3.asset.plugins.FileLocator.class);
        try {
            var audio = new com.jme3.audio.AudioNode(assetManager, path.getFileName().toString(),
                    com.jme3.audio.AudioData.DataType.Buffer);
            audio.setPositional(true);
            audio.setLooping(true);
            audio.setRefDistance(2f);
            audio.setMaxDistance(18f);
            audio.setLocalTranslation(position);
            rootNode.attachChild(audio);
            audio.play();
            localSounds.add(audio);
            setStatus("Som local adicionado.");
        } catch (RuntimeException exception) {
            setStatus("Erro ao tocar WAV mono: " + exception.getMessage());
        } finally {
            assetManager.unregisterLocator(directory, com.jme3.asset.plugins.FileLocator.class);
        }
    }

    @FunctionalInterface
    private interface LiveDialog {
        void run() throws Exception;
    }

    private void runLiveDialog(LiveDialog task) {
        if (!dialogOpen.compareAndSet(false, true)) return;
        cameraController.setEnabled(false);
        SwingUtilities.invokeLater(() -> {
            try {
                task.run();
            } catch (Exception exception) {
                enqueue(() -> setStatus("Erro: " + exception.getMessage()));
            } finally {
                enqueue(() -> {
                    dialogOpen.set(false);
                    cameraController.setEnabled(screen == Screen.EDITOR && editorPrompt == null);
                });
            }
        });
    }

    private void editorButton(String label, float x, float y, float width, float height,
                              boolean active, Runnable action) {
        libraryButton(label, x, y, width, height, .86f, active, false, action);
    }

    private void editorSwitch(String label, float x, float y, boolean active, Runnable action) {
        text(label, x, y + 22, 15);
        float left = x + 272;
        libraryButton("", left, y, 48, 23, 1, active, active, action);
        roundedPanel(left + (active ? 27 : 4), y + 3, 17, 17, 1, 8.5f, ColorRGBA.White);
    }

    private boolean measuring;
    private Vector3f measureStart;
    private float gridElevation;

    private void drawGridPanel(float x, float top) {
        var grid = ground.settings();
        editorSwitch("Grade no editor", x, top - 40, grid.gridVisible(), () ->
                updateGrid(!grid.gridVisible(), grid.snapping(), grid.gridOnTv(), grid.cellSize(), grid.gridStyle()));
        editorSwitch("Grade na TV", x, top - 76, grid.gridOnTv(), () ->
                updateGrid(grid.gridVisible(), grid.snapping(), !grid.gridOnTv(), grid.cellSize(), grid.gridStyle()));
        editorSwitch("Encaixar na grade", x, top - 112, grid.snapping(), () ->
                updateGrid(grid.gridVisible(), !grid.snapping(), grid.gridOnTv(), grid.cellSize(), grid.gridStyle()));
        button("Célula: " + grid.cellSize() + " m", x, top - 154, 155,
                () -> promptTextInput("Tamanho da célula (m)", Float.toString(grid.cellSize()), input -> {
                    try {
                        float size = Float.parseFloat(input.strip().replace(',', '.'));
                        if (!(size >= .5f && size <= 10f)) throw new NumberFormatException();
                        updateGrid(grid.gridVisible(), grid.snapping(), grid.gridOnTv(), size, grid.gridStyle());
                    } catch (NumberFormatException exception) {
                        setStatus("Informe um tamanho entre 0,5 e 10 m.");
                    }
                }));
        button(grid.gridStyle(), x + 165, top - 154, 155, () -> promptOptions("Aparência da grade",
                List.of("Suave", "Clara", "Ciano").stream().map(style -> new PromptChoice(style,
                        () -> updateGrid(grid.gridVisible(), grid.snapping(), grid.gridOnTv(), grid.cellSize(), style))).toList()));
        button("Elevação da grade: " + gridElevation + " m", x, top - 191, 320,
                () -> promptTextInput("Elevação da grade (m)", Float.toString(gridElevation), input -> {
                    try {
                        float value = Float.parseFloat(input.strip().replace(',', '.'));
                        if (!Float.isFinite(value) || Math.abs(value) > 100) throw new NumberFormatException();
                        gridElevation = value;
                        ground.gridElevation(value);
                        draw();
                    } catch (NumberFormatException exception) {
                        setStatus("Elevação inválida.");
                    }
                }));
        button(measuring ? "Cancelar régua" : "Medir distância", x, top - 229, 320, () -> {
            measuring = !measuring;
            measureStart = null;
            setStatus(measuring ? "Régua: clique no ponto inicial." : "Régua encerrada.");
        });
    }

    private void updateGrid(boolean visible, boolean snap, boolean tv, float size, String style) {
        ground.configureGrid(visible, snap, tv, size, style);
        draw();
    }

    private void measureAt(Vector2f mouse) {
        Vector3f origin = cam.getWorldCoordinates(mouse, 0);
        Vector3f direction = cam.getWorldCoordinates(mouse, 1).subtractLocal(origin);
        if (Math.abs(direction.y) < .0001f) return;
        float factor = (gridElevation - origin.y) / direction.y;
        if (factor <= 0) return;
        Vector3f point = origin.add(direction.mult(factor));
        if (!ground.contains(point.x, point.z)) return;
        if (measureStart == null) {
            measureStart = point;
            setStatus("Régua: clique no ponto final.");
        } else {
            float distance = measureStart.distance(point);
            measureStart = null;
            measuring = false;
            setStatus(String.format(java.util.Locale.forLanguageTag("pt-BR"),
                    "Distância: %.2f m · %.2f células", distance, distance / ground.settings().cellSize()));
        }
    }

    private br.com.infinitorpg.scene.AtmosphereEffects atmosphere;
    private Boolean pendingInfinityLevel;
    private Float pendingMistRadius;
    private float mistDensity = .55f, mistHeight = .65f, mistWind = .35f;

    private br.com.infinitorpg.scene.AtmosphereEffects atmosphere() {
        if (atmosphere == null) atmosphere = new br.com.infinitorpg.scene.AtmosphereEffects(assetManager, rootNode);
        return atmosphere;
    }

    private void configureAtmosphere() {
        promptOptions("Névoa rasteira e Infinito", List.of(
                new PromptChoice(atmosphere().fogVisible() ? "Desligar névoa rasteira" : "Ligar névoa rasteira",
                        () -> atmosphere().toggleFog()),
                new PromptChoice("Ajustar densidade, altura e vento", () -> promptTextInput(
                        "Densidade; altura; vento", mistDensity + ";" + mistHeight + ";" + mistWind,
                        this::applyMistSettings)),
                new PromptChoice("Marcar área de névoa", () -> promptOptions("Raio da névoa", List.of(
                        new PromptChoice("3 m", () -> beginMistPlacement(3)),
                        new PromptChoice("6 m", () -> beginMistPlacement(6)),
                        new PromptChoice("10 m", () -> beginMistPlacement(10))))),
                new PromptChoice("Limpar áreas de névoa", () -> atmosphere().clearMistAreas()),
                new PromptChoice("Marcar área afetada", () -> beginInfinityPlacement(false)),
                new PromptChoice("Marcar área dominada", () -> beginInfinityPlacement(true)),
                new PromptChoice("Limpar áreas do Infinito", () -> atmosphere().clearZones())));
    }

    private void applyMistSettings(String input) {
        try {
            String[] values = input.replace(',', '.').split(";");
            if (values.length != 3) throw new NumberFormatException();
            float density = Float.parseFloat(values[0].strip());
            float height = Float.parseFloat(values[1].strip());
            float wind = Float.parseFloat(values[2].strip());
            if (!(density >= 0 && density <= 1 && height >= .2f && height <= 2 && wind >= -3 && wind <= 3)) {
                throw new NumberFormatException();
            }
            mistDensity = density;
            mistHeight = height;
            mistWind = wind;
            atmosphere().configureFog(density, height, wind);
            setStatus("Névoa ajustada.");
        } catch (NumberFormatException exception) {
            setStatus("Use densidade 0–1, altura 0,2–2 m e vento −3 a 3 m/s.");
        }
    }

    private void beginInfinityPlacement(boolean dominated) {
        pendingMistRadius = null;
        pendingInfinityLevel = dominated;
        setStatus("Clique no mapa para marcar a área · Esc cancela.");
    }

    private void beginMistPlacement(float radius) {
        pendingInfinityLevel = null;
        pendingMistRadius = radius;
        setStatus("Clique no centro da área de névoa · Esc cancela.");
    }

    private void placeInfinity(Vector2f mouse) {
        Vector3f origin = cam.getWorldCoordinates(mouse, 0);
        Vector3f direction = cam.getWorldCoordinates(mouse, 1).subtractLocal(origin).normalizeLocal();
        var ray = new Ray(origin, direction);
        var hits = new CollisionResults();
        for (Spatial piece : sceneObjects().getChildren()) {
            if (piece.getCullHint() != Spatial.CullHint.Always) piece.collideWith(ray, hits);
        }
        Vector3f point;
        if (hits.size() > 0) point = hits.getClosestCollision().getContactPoint();
        else {
            if (Math.abs(direction.y) < .0001f || -origin.y / direction.y <= 0) return;
            point = origin.add(direction.mult(-origin.y / direction.y));
        }
        if (!ground.contains(point.x, point.z)) return;
        if (pendingMistRadius != null) {
            setStatus(atmosphere().markMist(point, pendingMistRadius));
            pendingMistRadius = null;
            return;
        }
        boolean dominated = pendingInfinityLevel;
        pendingInfinityLevel = null;
        pendingMistRadius = null;
        setStatus(atmosphere().mark(point, dominated));
    }

    private int environmentTab;
    private int transitionSeconds = 3;
    private com.jme3.audio.AudioNode climateLoop, localLoop;
    private EnvironmentSettings.Sound playingClimate = EnvironmentSettings.Sound.OFF;
    private EnvironmentSettings.Sound playingLocal = EnvironmentSettings.Sound.OFF;

    private void syncEnvironmentSound(EnvironmentSettings settings) {
        if (settings.climateSound() != playingClimate) {
            climateLoop = replaceEnvironmentLoop(climateLoop, settings.climateSound(), settings.volume());
            playingClimate = settings.climateSound();
        }
        if (settings.localSound() != playingLocal) {
            localLoop = replaceEnvironmentLoop(localLoop, settings.localSound(), settings.volume());
            playingLocal = settings.localSound();
        }
        if (climateLoop != null) climateLoop.setVolume(settings.volume() * .65f);
        if (localLoop != null) localLoop.setVolume(settings.volume() * .65f);
    }

    private com.jme3.audio.AudioNode replaceEnvironmentLoop(com.jme3.audio.AudioNode previous,
                                                           EnvironmentSettings.Sound sound, float volume) {
        if (previous != null) previous.stop();
        if (sound == EnvironmentSettings.Sound.OFF || getAudioRenderer() == null) return null;
        var next = new com.jme3.audio.AudioNode(assetManager,
                "Ambience/" + sound.name().toLowerCase(java.util.Locale.ROOT) + ".wav",
                com.jme3.audio.AudioData.DataType.Buffer);
        next.setPositional(false);
        next.setLooping(true);
        next.setVolume(volume * .65f);
        next.play();
        return next;
    }
    private final java.util.Map<String, EnvironmentSettings> environmentPresets = new java.util.LinkedHashMap<>();

    private void drawEnvironment(float top) {
        EnvironmentSettings settings = sceneController.environment();
        float x = editorPanelX() + 15;
        String[] tabs = {"Céu", "Luz e névoa", "Som", "Ao vivo"};
        for (int i = 0; i < tabs.length; i++) {
            int tab = i;
            editorButton(tabs[i], x + i * 81f, top - 44, 77, 31, environmentTab == i, () -> {
                environmentTab = tab;
                draw();
            });
        }
        panel(x, top - 54, 320, 1, 0, new ColorRGBA(.09f, .15f, .21f, 1));
        switch (environmentTab) {
            case 0 -> drawSkyControls(x, top, settings);
            case 1 -> drawLightControls(x, top, settings);
            case 2 -> drawSoundControls(x, top, settings);
            case 3 -> drawLiveEnvironment(x, top, settings);
        }
    }

    private void drawSkyControls(float x, float top, EnvironmentSettings settings) {
        var skies = EnvironmentSettings.Sky.values();
        for (int i = 0; i < skies.length; i++) {
            var sky = skies[i];
            boolean active = sky == settings.sky();
            boolean rupture = sky == EnvironmentSettings.Sky.RIFT;
            float column = rupture ? 0 : (i < 3 ? i * 108 : (i - 3) * 165);
            float row = i < 3 ? 100 : rupture ? 176 : 138;
            float width = i < 3 ? 104 : rupture ? 320 : 155;
            libraryButton(sky.label(), x + column, top - row, width, 33, .86f,
                    active, active, () -> applyEnvironment(settings.withSky(sky)));
        }
        String duration = transitionSeconds == 0 ? "Instantânea" : transitionSeconds + " s";
        text("Transição", x, top - 206, 15);
        editorButton(duration + "  >", x + 115, top - 229, 205, 32, false,
                () -> promptOptions("Duração da transição", List.of(
                        new PromptChoice("Instantânea", () -> setTransitionDuration(0)),
                        new PromptChoice("3 segundos", () -> setTransitionDuration(3)),
                        new PromptChoice("10 segundos", () -> setTransitionDuration(10)))));
        editorButton("Vento  ·  " + mistWind + " m/s", x, top - 269, 320, 32, false,
                () -> promptOptions("Vento da chuva e da névoa", List.of(
                        new PromptChoice("Calmo", () -> setEnvironmentWind(0)),
                        new PromptChoice("Brisa", () -> setEnvironmentWind(.35f)),
                        new PromptChoice("Forte", () -> setEnvironmentWind(3)))));
    }

    private void setEnvironmentWind(float wind) {
        mistWind = wind;
        atmosphere().configureFog(mistDensity, mistHeight, wind);
        draw();
    }

    private void setTransitionDuration(int seconds) {
        transitionSeconds = seconds;
        draw();
    }

    private void drawLightControls(float x, float top, EnvironmentSettings settings) {
        editorSwitch("Luzes internas", x, top - 100, settings.indoorLights(),
                () -> applyEnvironment(settings.withLighting(!settings.indoorLights(), settings.shadows(), settings.fog())));
        editorSwitch("Sombras", x, top - 136, settings.shadows(),
                () -> applyEnvironment(settings.withLighting(settings.indoorLights(), !settings.shadows(), settings.fog())));
        String[] fogNames = {"Automática", "Desligada", "Bruma", "Neblina densa", "Sem visibilidade"};
        var fog = EnvironmentSettings.Fog.values();
        text("Neblina", x, top - 157, 15);
        editorButton(fogNames[settings.fog().ordinal()] + "  >", x + 115, top - 181, 205, 32,
                false, () -> promptOptions("Intensidade da neblina", java.util.Arrays.stream(fog).map(mode ->
                        new PromptChoice(fogNames[mode.ordinal()], () -> applyEnvironment(
                                settings.withLighting(settings.indoorLights(), settings.shadows(), mode)))).toList()));
        editorButton("Névoa rasteira e efeitos por área", x, top - 223, 320, 32, false, this::configureAtmosphere);
    }

    private void drawSoundControls(float x, float top, EnvironmentSettings settings) {
        drawSoundChoice("Clima", x, top - 104, settings.climateSound(), List.of(
                EnvironmentSettings.Sound.OFF, EnvironmentSettings.Sound.RAIN, EnvironmentSettings.Sound.WIND),
                sound -> applyEnvironment(settings.withSound(sound, settings.localSound(), settings.volume())));
        drawSoundChoice("Som do local", x, top - 145, settings.localSound(), List.of(
                EnvironmentSettings.Sound.OFF, EnvironmentSettings.Sound.PUMP, EnvironmentSettings.Sound.HUM),
                sound -> applyEnvironment(settings.withSound(settings.climateSound(), sound, settings.volume())));
        text("Volume  ·  " + Math.round(settings.volume() * 100) + "%", x, top - 168, 15);
        for (int i = 0; i <= 4; i++) {
            float level = i / 4f;
            editorButton((i * 25) + "%", x + i * 65, top - 216, 60, 31,
                    settings.volume() == level,
                    () -> applyEnvironment(settings.withSound(settings.climateSound(), settings.localSound(), level)));
        }
        editorButton("Luz e áudio posicional", x, top - 264, 320, 32, false, this::configureLocalEffects);
    }

    private void drawSoundChoice(String label, float x, float y, EnvironmentSettings.Sound selected,
                                 List<EnvironmentSettings.Sound> sounds,
                                 java.util.function.Consumer<EnvironmentSettings.Sound> apply) {
        text(label, x, y + 24, 15);
        editorButton(soundLabel(selected) + "  >", x + 115, y, 205, 32, false,
                () -> promptOptions(label, sounds.stream().map(sound ->
                        new PromptChoice(soundLabel(sound), () -> apply.accept(sound))).toList()));
    }

    private String soundLabel(EnvironmentSettings.Sound sound) {
        return switch (sound) {
            case OFF -> "Desligado";
            case RAIN -> "Chuva";
            case WIND -> "Vento";
            case PUMP -> "Casa de bombas";
            case HUM -> "Zumbido do Infinito";
        };
    }

    private void drawLiveEnvironment(float x, float top, EnvironmentSettings settings) {
        text("Influência do Infinito", x, top - 72, 16);
        String[] levels = {"Normal", "Afetado", "Dominado"};
        var influences = EnvironmentSettings.Influence.values();
        for (int i = 0; i < influences.length; i++) {
            var influence = influences[i];
            editorButton(levels[i], x + i * 108, top - 115, 104, 32,
                    settings.influence() == influence, () -> applyEnvironment(settings.withInfluence(influence)));
        }
        editorButton("Relâmpago", x, top - 154, 155, 32, false, sceneController::flashLightning);
        editorButton("Apagão", x + 165, top - 154, 155, 32, false,
                () -> sceneController.environmentEvent(br.com.infinitorpg.scene.Map01Assets.Lighting.Event.BLACKOUT));
        editorButton("Luzes falhando", x, top - 191, 155, 32, false,
                () -> sceneController.environmentEvent(br.com.infinitorpg.scene.Map01Assets.Lighting.Event.FLICKER));
        editorButton("Pulso do Infinito", x + 165, top - 191, 155, 32, false,
                () -> sceneController.environmentEvent(br.com.infinitorpg.scene.Map01Assets.Lighting.Event.PULSE));
        button("Guardar ambiente", x, top - 222, 155, () -> promptTextInput("Nome da predefinição", "", name -> {
            if (name.isBlank()) return;
            environmentPresets.put(name.strip(), sceneController.environment());
            setStatus("Ambiente guardado: " + name.strip());
        }));
        button("Abrir ambiente", x + 165, top - 222, 155, () -> {
            var savedPresets = environmentPresets;
            if (savedPresets.isEmpty()) {
                setStatus("Guarde um ambiente primeiro.");
                return;
            }
            promptOptions("Predefinições do mapa", savedPresets.entrySet().stream().map(entry ->
                    new PromptChoice(entry.getKey(), () -> applyEnvironment(entry.getValue()))).toList());
        });
    }

    private void applyEnvironment(EnvironmentSettings settings) {
        if (transitionSeconds > 0) sceneController.transitionEnvironment(settings, transitionSeconds);
        else sceneController.setEnvironment(settings);
        syncEnvironmentSound(settings);
        draw();
    }

    private final java.util.Map<String, com.jme3.texture.Texture2D> tokenThumbnails =
            new java.util.HashMap<>();

    private boolean showTokenNames = true;
    private CharacterToken lastClickedToken;
    private long lastTokenClick;


    private String tokenSearch = "";
    private String tokenFilter = "Todos";
    private boolean tokenOptions;
    private CharacterToken tokenPreview;
    private br.com.infinitorpg.token.TokenWalk tokenWalk;
    private CharacterToken draggingToken;
    private Vector2f dragStart;
    private Vector3f dragOrigin;
    private Vector3f tokenDestination;
    private final java.util.ArrayDeque<Runnable> tokenUndo = new java.util.ArrayDeque<>();

    private List<TokenDefinition> filteredTokens() {
        return library.stream().filter(token -> ("Todos".equals(tokenFilter)
                || tokenFilter.equals(repository.category(token)))
                && token.name().toLowerCase(java.util.Locale.ROOT)
                .contains(tokenSearch.toLowerCase(java.util.Locale.ROOT))).toList();
    }

    private int tokenRows() {
        return Math.max(1, Math.min(4, (cam.getHeight() - 555) / 58));
    }

    private void drawTokenPanel(float top) {
        float x = editorPanelX() + 12;
        button(showTokenNames ? "Ocultar nomes" : "Mostrar nomes", x, top - 45, 154, () -> {
            showTokenNames = !showTokenNames;
            updateTokenNames();
            draw();
        });
        button("Importar PNG [T]", x + 166, top - 45, 154, this::importImage);
        button(tokenSearch.isBlank() ? "Buscar por nome" : shorten(tokenSearch, 16),
                x, top - 80, 155, () -> promptTextInput("Buscar token", tokenSearch, query -> {
                    tokenSearch = query.strip(); libraryPage = 0; draw();
                }));
        button(tokenFilter, x + 165, top - 80, 155, () -> {
            var filters = List.of("Todos", "Jogadores", "NPCs", "Criaturas");
            tokenFilter = filters.get((filters.indexOf(tokenFilter) + 1) % filters.size());
            libraryPage = 0;
            draw();
        });

        var entries = filteredTokens();
        int rows = tokenRows();
        int pages = Math.max(1, (entries.size() + rows - 1) / rows);
        libraryPage = Math.clamp(libraryPage, 0, pages - 1);
        int first = libraryPage * rows;
        for (int i = first; i < Math.min(entries.size(), first + rows); i++) {
            TokenDefinition token = entries.get(i);
            float y = top - 141 - (i - first) * 58;
            editorButton("", x, y, 320, 54, token.equals(chosen), () -> {
                chosen = token;
                tokenOptions = false;
                draw();
            });
            drawTokenThumbnail(token, y);
            text(shorten(token.name(), 27), x + 72, y + 35, 16);
            text(repository.category(token), x + 72, y + 17, 12);
        }
        float controls = top - 147 - (entries.isEmpty() ? 0 : Math.min(rows, entries.size() - first)) * 58;
        if (entries.isEmpty()) text("Nenhum token encontrado", x + 5, top - 100, 14);
        if (pages > 1) {
            button("<", x, controls, 45, () -> { libraryPage--; draw(); });
            text((libraryPage + 1) + " / " + pages, x + 61, controls + 21, 14);
            button(">", x + 275, controls, 45, () -> { libraryPage++; draw(); });
            controls -= 34;
        }
        if (chosen != null && entries.contains(chosen)) {
            editorButton("Colocar no mapa", x, controls, 256, 31, true, this::addChosen);
            button("...", x + 266, controls, 54, () -> { tokenOptions = !tokenOptions; draw(); });
            controls -= 36;
            if (tokenOptions) {
                button("Editar cadastro", x, controls, 151, this::editChosenCategory);
                button("Excluir da biblioteca", x + 161, controls, 159, this::archiveChosen);
                controls -= 34;
                if (!java.nio.file.Files.isRegularFile(repository.alternatePath(chosen))) {
                    button("Visual alternativo", x, controls, 155, this::importAlternate);
                }
                button("PNG traseiro", x + 165, controls, 155, this::rearVisualOptions);
                return;
            }
        }

        if (selected == null) return;
        text("Selecionado no mapa", x, controls + 23, 14);
        text(shorten(selected.displayName(), 30), x, controls + 6, 16);
        button(String.format(java.util.Locale.forLanguageTag("pt-BR"), "Altura · %.2f m",
                selected.definition().height() * selected.getLocalScale().x),
                x, controls - 42, 155, () -> editTokenSize(true));
        button(String.format(java.util.Locale.forLanguageTag("pt-BR"), "Base · %.2f m", selected.baseWidth()),
                x + 165, controls - 42, 155, () -> editTokenSize(false));
        button("Nome: " + switch (selected.nameMode()) {
            case ALWAYS -> "Sempre";
            case SELECTED -> "Ao selecionar";
            case HIDDEN -> "Oculto";
        }, x, controls - 71, 155, this::cycleTokenName);
        button(selected.hiddenFromTv() ? "Revelar na TV" : "Ocultar da TV",
                x + 165, controls - 71, 155, () -> configureSelected(selected.nameMode(),
                        selected.baseWidth(), !selected.hiddenFromTv(), selected.marker()));
        button(selected.marker().isEmpty() ? "Estado" : selected.marker(), x, controls - 105, 155, this::editTokenMarker);
        button("Duplicar", x + 165, controls - 105, 155, this::duplicateToken);
        button("Remover do mapa", x, controls - 139, 155, this::removeSelected);
        button("Visual / pose", x + 165, controls - 139, 155, this::chooseTokenVisual);
        button(tokenWalk != null && tokenWalk.token() != null ? "Controlar caminhada" : "Traçar caminhada",
                x, controls - 173, 155, this::configureTokenWalk);
        button("Entrar · POV", x + 165, controls - 173, 155, this::enterPossession);
        button("Girar token", x, controls - 207, 320, () -> promptOptions("Girar token no lugar", List.of(
                new PromptChoice("90° à esquerda", () -> rotateSelectedToken(90f)),
                new PromptChoice("90° à direita", () -> rotateSelectedToken(-90f)),
                new PromptChoice("Virar 180°", () -> rotateSelectedToken(180f)))));
    }

    private void configureTokenWalk() {
        if (tokenWalk == null) {
            tokenWalk = new br.com.infinitorpg.token.TokenWalk(assetManager);
            rootNode.attachChild(tokenWalk.guide());
        }
        if (tokenWalk.token() == null) {
            tokenWalk.begin(selected);
            setStatus("Clique para marcar os pontos da caminhada.");
            draw();
            return;
        }
        var choices = new ArrayList<PromptChoice>();
        if (tokenWalk.drafting()) {
            choices.add(new PromptChoice("Andar", () -> startTokenWalk(1.4f)));
            choices.add(new PromptChoice("Correr", () -> startTokenWalk(3.5f)));
            choices.add(new PromptChoice("Desfazer último ponto", () -> tokenWalk.undo(sceneObjects())));
        } else {
            choices.add(new PromptChoice(tokenWalk.paused() ? "Continuar" : "Pausar", tokenWalk::togglePause));
        }
        choices.add(new PromptChoice("Cancelar rota", () -> {
            tokenWalk.cancel();
            setStatus("Caminhada cancelada.");
            draw();
        }));
        promptOptions("Caminhada · " + tokenWalk.token().displayName(), choices);
    }

    private void startTokenWalk(float speed) {
        if (tokenWalk.start(speed, sceneObjects())) setStatus("Token em movimento.");
        else setStatus("Marque um destino ou ajuste os trechos vermelhos.");
        draw();
    }

    private void markWalkPoint(Vector2f mouse) {
        Vector3f origin = cam.getWorldCoordinates(mouse, 0f);
        Vector3f direction = cam.getWorldCoordinates(mouse, 1f).subtractLocal(origin).normalizeLocal();
        if (Math.abs(direction.y) < .0001f) return;
        float floor = tokenWalk.token().getLocalTranslation().y;
        float distance = (floor - origin.y) / direction.y;
        if (distance <= 0) return;
        Vector3f point = origin.add(direction.mult(distance));
        if (ground.settings().snapping()) {
            point.x = ground.snap(point.x, true);
            point.z = ground.snap(point.z, true);
        }
        if (ground.contains(point.x, point.z)) tokenWalk.add(point.setY(floor), sceneObjects());
    }

    private void tokenDialog(Runnable action) {
        if (!dialogOpen.compareAndSet(false, true)) return;
        cameraController.setEnabled(false);
        SwingUtilities.invokeLater(() -> {
            try {
                action.run();
            } finally {
                enqueue(() -> {
                    dialogOpen.set(false);
                    cameraController.setEnabled(screen == Screen.EDITOR && editorPrompt == null);
                });
            }
        });
    }

    public record PromptChoice(String label, Runnable action, com.jme3.texture.Texture2D image) {
        public PromptChoice(String label, Runnable action) { this(label, action, null); }
    }

    private record EditorPrompt(String title, List<PromptChoice> choices,
                               java.util.function.Consumer<String> submit, Runnable onCancel, List<String> details) {
        private EditorPrompt(String title, List<PromptChoice> choices,
                             java.util.function.Consumer<String> submit, Runnable onCancel) {
            this(title, choices, submit, onCancel, List.of());
        }
    }
    private EditorPrompt editorPrompt;
    private int promptPage;
    private static final int VISUALS_PER_PAGE = 7;
    private static final int VISUAL_SECTORS = 8;
    private static final double SECTOR_STEP = Math.PI * 2 / VISUAL_SECTORS;
    private boolean visualWheel;
    private int activeVisual;
    private PromptChoice addVisualChoice;
    private final List<Material> visualSectors = new ArrayList<>();
    private String promptInput;
    private boolean replacePromptInput;

    public void promptTextInput(String title, String initial, java.util.function.Consumer<String> submit) {
        promptInput = initial;
        replacePromptInput = true;
        openEditorPrompt(new EditorPrompt(title, List.of(), submit, () -> {}));
    }

    public void promptOptions(String title, List<PromptChoice> choices) {
        promptOptions(title, choices, () -> {});
    }

    public void promptOptions(String title, List<PromptChoice> choices, Runnable onCancel) {
        openEditorPrompt(new EditorPrompt(title, choices, null, onCancel));
    }

    private void openEditorPrompt(EditorPrompt prompt) {
        cancelTokenPreview();
        editorPrompt = prompt;
        promptPage = 0;
        cameraController.setEnabled(false);
        draw();
    }

    private void finishEditorPrompt(Runnable action) {
        editorPrompt = null;
        visualWheel = false;
        addVisualChoice = null;
        visualSectors.clear();
        cameraController.setEnabled(screen == Screen.EDITOR);
        draw();
        action.run();
    }

    private void submitEditorPrompt() {
        var submit = editorPrompt.submit();
        String value = promptInput;
        finishEditorPrompt(() -> submit.accept(value));
    }

    private boolean promptLeftShift;
    private boolean promptRightShift;

    private char promptKeyCharacter(int key) {
        String name = inputManager.getKeyName(key);
        if (name != null && name.length() == 1) {
            char value = name.charAt(0);
            return promptLeftShift || promptRightShift ? Character.toUpperCase(value)
                    : Character.toLowerCase(value);
        }
        return switch (key) {
            case KeyInput.KEY_SPACE -> ' ';
            case KeyInput.KEY_COMMA -> ',';
            case KeyInput.KEY_PERIOD, KeyInput.KEY_DECIMAL -> '.';
            case KeyInput.KEY_MINUS, KeyInput.KEY_SUBTRACT -> '-';
            case KeyInput.KEY_SEMICOLON -> ';';
            case KeyInput.KEY_NUMPAD0 -> '0';
            case KeyInput.KEY_NUMPAD1 -> '1';
            case KeyInput.KEY_NUMPAD2 -> '2';
            case KeyInput.KEY_NUMPAD3 -> '3';
            case KeyInput.KEY_NUMPAD4 -> '4';
            case KeyInput.KEY_NUMPAD5 -> '5';
            case KeyInput.KEY_NUMPAD6 -> '6';
            case KeyInput.KEY_NUMPAD7 -> '7';
            case KeyInput.KEY_NUMPAD8 -> '8';
            case KeyInput.KEY_NUMPAD9 -> '9';
            default -> 0;
        };
    }

    private void handleEditorPromptKey(int key, char character) {
        if (editorPrompt == null) return;
        if (key == KeyInput.KEY_ESCAPE) {
            finishEditorPrompt(editorPrompt.onCancel());
        } else if (editorPrompt.submit() != null) {
            if (key == KeyInput.KEY_RETURN || key == KeyInput.KEY_NUMPADENTER) {
                submitEditorPrompt();
                return;
            }
            if (key == KeyInput.KEY_BACK || key == KeyInput.KEY_DELETE) {
                promptInput = replacePromptInput || promptInput.isEmpty() ? ""
                        : promptInput.substring(0, promptInput.length() - 1);
            } else if (character >= 32 && character != 127 && promptInput.length() < 96) {
                promptInput = replacePromptInput ? String.valueOf(character) : promptInput + character;
            } else {
                return;
            }
            replacePromptInput = false;
            draw();
        }
    }

    private void drawEditorPrompt() {
        buttons.clear();
        menuButtons.clear();
        if (visualWheel) {
            drawVisualWheel();
            return;
        }
        float width = Math.min(410f, cam.getWidth() - 28f);
        float x = (cam.getWidth() - width) / 2f;
        float row = editorPrompt.choices().stream().anyMatch(choice -> choice.image() != null) ? 55 : 38;
        int pageSize = Math.max(1, (int) ((cam.getHeight() - 132) / row));
        int count = editorPrompt.choices().size();
        int pages = Math.max(1, (count + pageSize - 1) / pageSize);
        promptPage = Math.min(promptPage, pages - 1);
        int first = promptPage * pageSize;
        int end = Math.min(count, first + pageSize);
        float detailsHeight = editorPrompt.details().size() * 20f;
        float height = editorPrompt.submit() == null ? 104 + detailsHeight + (end - first) * row : 148;
        float y = (cam.getHeight() - height) / 2f;
        panel(0, 0, cam.getWidth(), cam.getHeight(), 10, new ColorRGBA(0, 0, 0, .62f))
                .getAdditionalRenderState().setBlendMode(com.jme3.material.RenderState.BlendMode.Alpha);
        panel(x, y, width, height, 11, new ColorRGBA(.06f, .10f, .15f, 1));
        float contentX = x + 15;
        float contentWidth = width - 30;
        promptText(shorten(editorPrompt.title(), 36), contentX, y + height - 15, 18);
        if (editorPrompt.submit() != null) {
            panel(contentX, y + 57, contentWidth, 35, 12, new ColorRGBA(.02f, .04f, .07f, 1));
            promptText(shorten(promptInput, 42) + (replacePromptInput ? "" : " |"),
                    contentX + 8, y + 83, 16);
            promptButton("Confirmar", contentX + 116, y + 13, contentWidth - 116, 32, this::submitEditorPrompt);
        } else {
            float detailY = y + height - 45;
            for (String line : editorPrompt.details()) {
                promptText(line, contentX, detailY, Math.min(14f, contentWidth / 26f));
                detailY -= 20;
            }
            float itemY = y + height - 49 - detailsHeight - row;
            for (PromptChoice choice : editorPrompt.choices().subList(first, end)) {
                promptButton(shorten(choice.label(), 34), contentX, itemY, contentWidth, row - 5,
                        () -> finishEditorPrompt(choice.action()));
                if (choice.image() != null) {
                    var picture = new com.jme3.ui.Picture("Prévia do visual");
                    picture.setTexture(assetManager, choice.image(), true);
                    float factor = (row - 12) / 96f;
                    picture.setWidth(choice.image().getImage().getWidth() * factor);
                    picture.setHeight(choice.image().getImage().getHeight() * factor);
                    picture.setPosition(contentX + 10, itemY + 4);
                    picture.move(0, 0, 14);
                    overlay.attachChild(picture);
                }
                itemY -= row;
            }
        }
        if (pages > 1) {
            promptText((promptPage + 1) + " / " + pages, contentX + 115, y + 34, 14);
            promptButton("<", contentX + 175, y + 13, 45, 32,
                    () -> { promptPage = Math.max(0, promptPage - 1); draw(); });
            promptButton(">", contentX + 228, y + 13, 45, 32,
                    () -> { promptPage = Math.min(pages - 1, promptPage + 1); draw(); });
        }
        promptButton("Cancelar", contentX, y + 13, 105, 32, () -> finishEditorPrompt(editorPrompt.onCancel()));
    }

    private void promptButton(String label, float x, float y, float width, float height, Runnable action) {
        panel(x, y, width, height, 12, new ColorRGBA(.17f, .30f, .40f, 1));
        panel(x + 1, y + 1, width - 2, height - 2, 13, new ColorRGBA(.08f, .15f, .22f, 1));
        promptText(label, x + (width > 250 ? 56 : 12), y + (height + 14) / 2, 14);
        buttons.add(new HitButton(x, y, width, height, action));
    }

    private void promptText(String label, float x, float y, float size) {
        var line = new com.jme3.font.BitmapText(guiFont);
        line.setText(label);
        line.setSize(size);
        line.setLocalTranslation(x, y, 15);
        overlay.attachChild(line);
    }

    private void editChosenCategory() {
        TokenDefinition token = chosen;
        promptOptions("Categoria de " + token.name(),
                List.of("Jogadores", "NPCs", "Criaturas").stream().map(category ->
                        new PromptChoice(category, () -> {
                            try {
                                repository.setCategory(token, category);
                                draw();
                            } catch (java.io.IOException exception) {
                                setStatus(exception.getMessage());
                            }
                        })).toList());
    }

    private void editTokenSize(boolean height) {
        CharacterToken token = selected;
        float value = height ? token.definition().height() * token.getLocalScale().x : token.baseWidth();
        promptTextInput(height ? "Altura em metros" : "Largura da base em metros",
                String.format(java.util.Locale.forLanguageTag("pt-BR"), "%.2f", value), input -> {
                try {
                    float size = Float.parseFloat(input.strip().replace(',', '.'));
                    if (!Float.isFinite(size) || size < .1f || size > 20f) throw new NumberFormatException();
                    float oldScale = token.getLocalScale().x;
                    float oldWidth = token.baseWidth();
                    tokenUndo.push(() -> {
                        token.setLocalScale(oldScale);
                        token.configure(token.nameMode(), oldWidth, token.hiddenFromTv(), token.marker());
                    });
                    if (height) token.setLocalScale(size / token.definition().height());
                    token.configure(token.nameMode(), height ? oldWidth : size, token.hiddenFromTv(), token.marker());
                    draw();
                } catch (NumberFormatException exception) {
                    editTokenSize(height);
                    setStatus("Informe um tamanho entre 0,10 e 20 m.");
                }
        });
    }

    private void configureSelected(CharacterToken.NameMode mode, float width, boolean hidden, String marker) {
        CharacterToken token = selected;
        var oldMode = token.nameMode();
        boolean oldHidden = token.hiddenFromTv();
        String oldMarker = token.marker();
        float oldWidth = token.baseWidth();
        tokenUndo.push(() -> token.configure(oldMode, oldWidth, oldHidden, oldMarker));
        token.configure(mode, width, hidden, marker);
        draw();
    }

    private void cycleTokenName() {
        var modes = CharacterToken.NameMode.values();
        configureSelected(modes[(selected.nameMode().ordinal() + 1) % modes.length],
                selected.baseWidth(), selected.hiddenFromTv(), selected.marker());
    }

    private void editTokenMarker() {
        CharacterToken token = selected;
        promptOptions("Estado do personagem",
                List.of("Sem marcador", "Ferido", "Caído", "Inconsciente").stream().map(marker ->
                        new PromptChoice(marker, () -> configureSelected(token.nameMode(), token.baseWidth(),
                                token.hiddenFromTv(), "Sem marcador".equals(marker) ? "" : marker))).toList());
    }

    private void drawTokenThumbnail(TokenDefinition token, float y) {
        try {
            var texture = tokenThumbnails.get(token.id());
            if (texture == null) {
                texture = CharacterToken.thumbnail(repository.getImagePath(token));
                tokenThumbnails.put(token.id(), texture);
            }
            var preview = new com.jme3.ui.Picture("Miniatura de " + token.name());
            preview.setTexture(assetManager, texture, true);
            float width = 48f * texture.getImage().getWidth() / 96f;
            float height = 48f * texture.getImage().getHeight() / 96f;
            preview.setWidth(width);
            preview.setHeight(height);
            preview.setPosition(editorPanelX() + 39f - width / 2f, y + 27f - height / 2f);
            preview.move(0, 0, 1f);
            overlay.attachChild(preview);
        } catch (java.io.IOException ignored) {
            // The name remains usable if a preview cannot be read.
        }
    }

    private void archiveChosen() {
        TokenDefinition token = chosen;
        promptOptions("Retirar " + token.name() + " da biblioteca?",
                List.of(new PromptChoice("Retirar da biblioteca", this::confirmArchiveChosen)));
    }

    private void confirmArchiveChosen() {
        try {
            repository.archive(chosen);
            tokenThumbnails.remove(chosen.id());
            chosen = null;
            library = repository.activeTokens();
            setStatus("Token retirado da biblioteca. Cenas existentes preservadas.");
        } catch (java.io.IOException exception) {
            setStatus(exception.getMessage());
        }
    }

    private void rearVisualOptions() {
        TokenDefinition token = chosen;
        var choices = new ArrayList<PromptChoice>();
        choices.add(new PromptChoice("Selecionar PNG traseiro", () -> runLiveDialog(() -> {
            Path path = NativeFileDialog.open("Selecionar PNG traseiro", "png", null);
            if (path == null) return;
            repository.setRear(token, path);
            enqueue(() -> refreshRearVisual(token, repository.rearPath(token)));
        })));
        if (Files.isRegularFile(repository.rearPath(token))) {
            choices.add(new PromptChoice("Remover PNG traseiro", () -> {
                try {
                    repository.removeRear(token);
                    refreshRearVisual(token, null);
                } catch (java.io.IOException exception) {
                    setStatus(exception.getMessage());
                }
            }));
        }
        promptOptions("Visual traseiro", choices);
    }

    private void refreshRearVisual(TokenDefinition definition, Path path) {
        try {
            for (CharacterToken token : sceneTokens()) {
                if (token.definition().id().equals(definition.id())) token.rearVisual(assetManager, path);
            }
            setStatus(path == null ? "PNG traseiro removido." : "PNG traseiro atualizado.");
        } catch (java.io.IOException exception) {
            setStatus(exception.getMessage());
        }
    }

    private void importAlternate() {
        if (!dialogOpen.compareAndSet(false, true)) return;
        TokenDefinition token = chosen;
        cameraController.setEnabled(false);
        SwingUtilities.invokeLater(() -> {
            try {
                Path path = NativeFileDialog.open("Adicionar visual PNG", "png", null);
                if (path != null) {
                    repository.addAlternate(token, path);
                    enqueue(() -> setStatus("Visual alternativo adicionado."));
                }
            } catch (Exception exception) {
                enqueue(() -> setStatus("Erro: " + exception.getMessage()));
            } finally {
                enqueue(() -> {
                    dialogOpen.set(false);
                    cameraController.setEnabled(screen == Screen.EDITOR);
                });
            }
        });
    }

    private void updateTokenNames() {
        for (CharacterToken token : sceneTokens()) token.namesVisible(showTokenNames);
        if (tokenPreview != null) tokenPreview.namesVisible(showTokenNames);
    }

    private final java.util.Map<Path, com.jme3.texture.Texture2D> visualPreviews = new java.util.HashMap<>();

    private void chooseTokenVisual() {
        CharacterToken token = selected;
        if (token == null) return;
        var choices = new ArrayList<PromptChoice>();
        activeVisual = 0;
        try {
            addVisualEntry(choices, token, "Original", false, false, null);
            Path alternate = repository.alternatePath(token.definition());
            if (Files.isRegularFile(alternate)) addVisualEntry(choices, token, "Alternativo", true, false, null);
            for (String variant : repository.variants(token.definition())) {
                addVisualEntry(choices, token, variant, false, false, variant);
            }
            if (Files.isRegularFile(repository.downPath(token.definition()))) {
                addVisualEntry(choices, token, "Deitado", false, true, null);
            } else {
                choices.add(new PromptChoice("Importar deitado", () -> importWheelVisual(token, true)));
            }
            addVisualChoice = new PromptChoice("+ Visual", () -> importWheelVisual(token, false));
            visualWheel = true;
            openEditorPrompt(new EditorPrompt(token.displayName(), choices, null, () -> {}));
            promptPage = activeVisual / VISUALS_PER_PAGE;
            draw();
        } catch (java.io.IOException exception) {
            setStatus(exception.getMessage());
        }
    }

    private void addVisualEntry(List<PromptChoice> choices, CharacterToken token, String label,
                                boolean alternate, boolean down, String variant) throws java.io.IOException {
        Path path = repository.visualPath(token.definition(), alternate, down, variant);
        var thumbnail = visualPreviews.get(path);
        if (thumbnail == null) {
            thumbnail = CharacterToken.thumbnail(path);
            visualPreviews.put(path, thumbnail);
        }
        if (alternate == token.alternate() && down == token.down()
                && java.util.Objects.equals(variant, token.variant())) activeVisual = choices.size();
        choices.add(new PromptChoice(label, () -> {
            if (alternate != token.alternate() || down != token.down()
                    || !java.util.Objects.equals(variant, token.variant())) {
                switchTokenVisual(token, path, alternate, down, variant);
            }
        }, thumbnail));
    }

    private void importWheelVisual(CharacterToken token, boolean down) {
        tokenDialog(() -> {
            try {
                Path source = NativeFileDialog.open(down ? "Importar pose deitada PNG" : "Adicionar visual PNG", "png", null);
                if (source == null) return;
                String variant = null;
                if (down) repository.addDown(token.definition(), source);
                else variant = repository.addVariant(token.definition(), source);
                String imported = variant;
                Path path = repository.visualPath(token.definition(), false, down, imported);
                enqueue(() -> switchTokenVisual(token, path, false, down, imported));
            } catch (java.io.IOException exception) {
                enqueue(() -> setStatus(exception.getMessage()));
            }
        });
    }

    private void switchTokenVisual(CharacterToken token, Path image, boolean alternate, boolean down, String variant) {
        if (selected != token || token.getParent() != tokens) return;
        try {
            var replacement = new CharacterToken(assetManager, token.definition(), image, alternate, down, variant);
            replacement.setLocalTransform(token.getLocalTransform());
            replacement.setCullHint(token.getLocalCullHint());
            replacement.displayName(token.displayName());
            replacement.configure(token.nameMode(), token.baseWidth(), token.hiddenFromTv(), token.marker());
            replacement.namesVisible(showTokenNames);
            tokenUndo.push(() -> {
                replacement.removeFromParent();
                tokens.attachChild(token);
                selectToken(token);
            });
            token.removeFromParent();
            tokens.attachChild(replacement);
            selectToken(replacement);
        } catch (java.io.IOException exception) {
            setStatus("Erro: " + exception.getMessage());
        }
    }

    private float visualWheelRadius() {
        return Math.min(235f, Math.min(cam.getWidth() * .42f, (cam.getHeight() - 84f) * .48f));
    }

    private int visualSector(Vector2f mouse) {
        float dx = mouse.x - cam.getWidth() / 2f;
        float dy = mouse.y - cam.getHeight() / 2f;
        float radius = visualWheelRadius();
        float distance = dx * dx + dy * dy;
        if (distance > radius * radius || distance < radius * radius * .39f * .39f) return -1;
        return Math.floorMod((int) Math.round(Math.atan2(dx, dy) / SECTOR_STEP), VISUAL_SECTORS);
    }

    private PromptChoice visualChoice(int sector) {
        if (sector == VISUAL_SECTORS - 1) return addVisualChoice;
        int index = promptPage * VISUALS_PER_PAGE + sector;
        return index < editorPrompt.choices().size() ? editorPrompt.choices().get(index) : null;
    }

    private void drawVisualWheel() {
        panel(0, 0, cam.getWidth(), cam.getHeight(), 10, new ColorRGBA(0f, 0f, 0f, .52f))
                .getAdditionalRenderState().setBlendMode(com.jme3.material.RenderState.BlendMode.Alpha);
        float x = cam.getWidth() / 2f, y = cam.getHeight() / 2f, radius = visualWheelRadius();
        visualSectors.clear();
        for (int sector = 0; sector < VISUAL_SECTORS; sector++) {
            double middle = Math.PI / 2 - sector * SECTOR_STEP;
            float[] points = new float[16 * 18];
            int cursor = 0;
            for (int part = 0; part < 16; part++) {
                double a = middle - SECTOR_STEP * .48 + part * SECTOR_STEP * .96 / 16;
                double b = a + SECTOR_STEP * .96 / 16;
                for (int corner : new int[]{0, 1, 2, 0, 2, 3}) {
                    double angle = corner == 0 || corner == 1 ? a : b;
                    float r = corner == 1 || corner == 2 ? radius : radius * .39f;
                    points[cursor++] = (float) Math.cos(angle) * r;
                    points[cursor++] = (float) Math.sin(angle) * r;
                    points[cursor++] = 0f;
                }
            }
            var mesh = new com.jme3.scene.Mesh();
            mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.Position, 3, points);
            mesh.updateBound();
            var wedge = new Geometry("Opção de visual", mesh);
            var material = new Material(assetManager, "Common/MatDefs/Misc/Unshaded.j3md");
            material.getAdditionalRenderState().setFaceCullMode(com.jme3.material.RenderState.FaceCullMode.Off);
            wedge.setMaterial(material);
            wedge.setLocalTranslation(x, y, 12f);
            overlay.attachChild(wedge);
            visualSectors.add(material);

            var choice = visualChoice(sector);
            if (choice == null) continue;
            float px = x + (float) Math.cos(middle) * radius * .72f;
            float py = y + (float) Math.sin(middle) * radius * .72f;
            if (choice.image() != null) {
                var image = choice.image();
                float factor = radius * .24f / 96f;
                float width = image.getImage().getWidth() * factor;
                float height = image.getImage().getHeight() * factor;
                var picture = new com.jme3.ui.Picture("Miniatura da pose");
                picture.setTexture(assetManager, image, true);
                picture.setWidth(width);
                picture.setHeight(height);
                picture.setPosition(px - width / 2, py - height / 2 + 7);
                picture.move(0, 0, 14);
                overlay.attachChild(picture);
            }
            wheelText(shorten(choice.label(), 14), px, py - radius * .155f, Math.min(14f, radius * .079f));
        }
        updateVisualWheelHover();
        wheelText(shorten(editorPrompt.title(), 20), x, y + 29f, 15f);
        promptButton("Cancelar", x - 50, y - 15, 100, 28, () -> finishEditorPrompt(editorPrompt.onCancel()));
        int pages = (editorPrompt.choices().size() + VISUALS_PER_PAGE - 1) / VISUALS_PER_PAGE;
        if (pages > 1) {
            float bottom = y - radius - 36;
            promptButton("<", x - 95, bottom, 44, 30, () -> { promptPage = Math.floorMod(promptPage - 1, pages); draw(); });
            wheelText((promptPage + 1) + " / " + pages, x, bottom + 23, 15f);
            promptButton(">", x + 51, bottom, 44, 30, () -> { promptPage = (promptPage + 1) % pages; draw(); });
        }
    }

    private void wheelText(String value, float x, float y, float size) {
        var text = new BitmapText(guiFont);
        text.setText(value);
        text.setSize(size);
        text.setLocalTranslation(x - text.getLineWidth() / 2f, y, 15);
        overlay.attachChild(text);
    }

    private void updateVisualWheelHover() {
        int hover = visualSector(inputManager.getCursorPosition());
        for (int sector = 0; sector < visualSectors.size(); sector++) {
            int index = promptPage * VISUALS_PER_PAGE + sector;
            ColorRGBA color = visualChoice(sector) == null ? new ColorRGBA(.055f, .07f, .09f, 1f)
                    : hover == sector ? new ColorRGBA(.19f, .44f, .56f, 1f)
                    : sector < VISUALS_PER_PAGE && index == activeVisual ? new ColorRGBA(.10f, .31f, .40f, 1f)
                    : new ColorRGBA(.09f, .15f, .22f, 1f);
            var material = visualSectors.get(sector);
            if (!color.equals(material.getParamValue("Color"))) material.setColor("Color", color);
        }
    }

    private List<CharacterToken> sceneTokens() {
        return tokens.getChildren().stream()
                .filter(CharacterToken.class::isInstance)
                .map(CharacterToken.class::cast)
                .toList();
    }

    private void toggleRoofs() {
        var roofs = sceneObjects().getChildren().stream()
                .filter(br.com.infinitorpg.model.RoofPanel.class::isInstance).toList();
        boolean hide = roofs.stream().anyMatch(roof -> roof.getLocalCullHint() != Spatial.CullHint.Always);
        roofs.forEach(roof -> roof.setCullHint(hide ? Spatial.CullHint.Always : Spatial.CullHint.Inherit));
        setStatus(roofs.isEmpty() ? "Nenhum telhado na cena." : hide ? "Telhados ocultos." : "Telhados visíveis.");
    }

    private void drawScenePanel(float top) {
        button("Vista de planta / perspectiva", editorPanelX() + 12, top - 425, 320, this::togglePlanView);
        button("Mostrar / ocultar telhados", editorPanelX() + 12, top - 460, 320, this::toggleRoofs);
        List<CharacterToken> entries = sceneTokens();


        boolean allHidden = tokens.getLocalCullHint()
                == Spatial.CullHint.Always;

        button(
                allHidden ? "Mostrar tokens" : "Ocultar tokens",
                (editorPanelX() + 12f), top - 74f, 320f,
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
                                    + token.displayName(),
                            20
                    ),
                    (editorPanelX() + 12f), y, 205f,
                    () -> selectToken(token)
            );

            button(
                    hidden ? "Mostrar" : "Ocultar",
                    editorPanelX() + 225f, y, 107f,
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

        button("<", (editorPanelX() + 12f), top - 304f, 45f, () -> {
            scenePage = Math.max(0, scenePage - 1);
            draw();
        });

        text(
                (scenePage + 1) + " / " + pages,
                (editorPanelX() + 71f), top - 282f, 14
        );

        button(">", (editorPanelX() + 287f), top - 304f, 45f, () -> {
            scenePage = Math.min(pages - 1, scenePage + 1);
            draw();
        });

        button(
                "Focar selecionado [F]", (editorPanelX() + 12f), top - 349f, 320f,
                this::focusSelected
        );

        button(
                "Remover selecionado [Delete]", (editorPanelX() + 12f), top - 389f, 320f,
                this::removeSelected
        );
    }

    private void click() {
        Vector2f mouse = inputManager.getCursorPosition();

        if (editorPrompt != null || screen != Screen.EDITOR || interfaceVisible) {
            for (HitButton button : List.copyOf(buttons)) {
                if (button.contains(mouse)) {
                    lastClickedToken = null;
                    if (screen == Screen.HOME) homeFocus = buttons.indexOf(button);
                    button.action().run();
                    return;
                }
            }
        }

        if (screen != Screen.EDITOR) {
            return;
        }

        if (visualWheel) {
            int sector = visualSector(mouse);
            var choice = sector < 0 ? null : visualChoice(sector);
            if (choice != null) finishEditorPrompt(choice.action());
            return;
        }
        if (cluePreview != null || editorPrompt != null) return;
        if (overEditorUi(mouse)) {
            if (mouse.x >= editorPanelX() && mouse.y < cam.getHeight() - 88f && mouse.y > 27f) {
                if (wallEditor.isActive()) wallEditor.handlePanelClick();
                else if (objectEditor != null && objectEditor.isOpen()) objectEditor.handlePanelClick();
            }
            return;
        }
        if (tokenPanel && tokenWalk != null && tokenWalk.drafting()) {
            markWalkPoint(mouse);
            return;
        }
        if (tokenPreview != null && draggingToken == null) {
            updateTokenPreview();
            if (tokenDestination != null) commitTokenPreview();
            return;
        }
        if (environmentPanel && (pendingInfinityLevel != null || pendingMistRadius != null)) { placeInfinity(mouse); return; }
        if (gridPanel && measuring) { measureAt(mouse); return; }
        if (pickOrbitPoint) {
            var point = cursorFloorPoint(mouse);
            if (point != null) {
                pickOrbitPoint = false;
                cameraController.orbit(point);
                setStatus("Arraste com o botão direito para orbitar.");
            }
            return;
        }
        if (placingDoor) {
            markDoor(mouse);
            return;
        }
        if (placingRoom) {
            markRoom(mouse);
            return;
        }
        if (wallEditor.press()) return;
        if (objectEditor != null && objectEditor.handleClick()) return;

        Vector3f origin = cam.getWorldCoordinates(mouse, 0f);

        Vector3f direction = cam.getWorldCoordinates(mouse, 1f)
                .subtractLocal(origin)
                .normalizeLocal();

        CollisionResults hits = new CollisionResults();
        Ray ray = new Ray(origin, direction);

        if (sessionMenu && sessionGroup == 1) {
            var doorHits = new CollisionResults();
            for (Spatial object : sceneObjects().getChildren()) {
                if (object instanceof InteractiveDoor && object.getCullHint() != Spatial.CullHint.Always) {
                    object.collideWith(ray, doorHits);
                }
            }
            if (doorHits.size() > 0) {
                Spatial part = doorHits.getClosestCollision().getGeometry();
                while (!(part instanceof InteractiveDoor) && part != null) part = part.getParent();
                if (part instanceof InteractiveDoor door) {
                    doorActions(door);
                    return;
                }
            }
        }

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
                if (tokenPanel && interfaceVisible) {
                    if (tokenWalk != null && tokenWalk.token() == token) tokenWalk.cancel();
                    draggingToken = token;
                    dragStart = mouse.clone();
                    dragOrigin = token.getLocalTranslation().clone();
                }
                return;
            }
        }

        if (tokenPanel && interfaceVisible) {
            lastClickedToken = null;
            clearSelection();
            draw();
        }
    }

    private void registerTokenClick(CharacterToken token) {
        long now = System.nanoTime();
        if (token == lastClickedToken && now - lastTokenClick <= 450_000_000L) {
            lastClickedToken = null;
            chooseTokenVisual();
        } else {
            lastClickedToken = token;
            lastTokenClick = now;
        }
    }

    private Vector3f tokenTarget(Vector2f mouse) {
        if (overEditorUi(mouse)) return null;
        Vector3f origin = cam.getWorldCoordinates(mouse, 0f);
        Vector3f direction = cam.getWorldCoordinates(mouse, 1f).subtractLocal(origin).normalizeLocal();
        if (Math.abs(direction.y) < .0001f) return null;
        float floor = dragOrigin == null ? .02f : dragOrigin.y;
        float distance = (floor - origin.y) / direction.y;
        Node objects = sceneObjects();
        if (dragOrigin == null && objects != null) {
            var floors = new CollisionResults();
            var ray = new Ray(origin, direction);
            for (Spatial object : objects.getChildren()) {
                if (object instanceof br.com.infinitorpg.model.SceneObject model
                        && object.getCullHint() != Spatial.CullHint.Always
                        && model.modelAsset() != null
                        && br.com.infinitorpg.scene.Map01Assets.isFloor(model.modelAsset())) {
                    object.collideWith(ray, floors);
                }
            }
            if (floors.size() > 0) {
                distance = floors.getClosestCollision().getDistance();
                floor = floors.getClosestCollision().getContactPoint().y + .02f;
            }
        }
        if (distance <= 0f) return null;
        Vector3f target = origin.add(direction.mult(distance));
        if (ground.settings().snapping()) {
            target.x = ground.snap(target.x, true);
            target.z = ground.snap(target.z, true);
        }
        return ground.contains(target.x, target.z) ? target.setY(floor) : null;
    }

    private void updateTokenPreview() {
        if (screen != Screen.EDITOR || isBusy()) return;
        Vector2f mouse = inputManager.getCursorPosition();
        if (draggingToken != null && tokenPreview == null && mouse.distanceSquared(dragStart) > 16) {
            try {
                tokenPreview = copyToken(draggingToken);
                tokenPreview.preview(true);
                rootNode.attachChild(tokenPreview);
                tokenPreview.selected(true);
            } catch (java.io.IOException exception) {
                cancelTokenPreview();
                setStatus(exception.getMessage());
            }
        }
        if (tokenPreview == null) return;
        tokenDestination = tokenTarget(mouse);
        tokenPreview.setCullHint(tokenDestination == null ? Spatial.CullHint.Always : Spatial.CullHint.Inherit);
        if (tokenDestination != null) tokenPreview.setLocalTranslation(tokenDestination);
        if (dragOrigin != null) {
            String message = tokenDestination == null ? "Aponte para o piso · Esc cancela"
                    : String.format(java.util.Locale.forLanguageTag("pt-BR"),
                            "Mover %.2f m · Esc cancela", dragOrigin.distance(tokenDestination));
            if (!message.equals(status)) setStatus(message);
        }
    }

    private void cancelTokenPreview() {
        if (tokenPreview != null) tokenPreview.removeFromParent();
        tokenPreview = null;
        draggingToken = null;
        dragOrigin = null;
        tokenDestination = null;
    }

    private void commitTokenPreview() {
        if (draggingToken != null) {
            CharacterToken token = draggingToken;
            Vector3f previous = dragOrigin;
            token.setLocalTranslation(tokenDestination);
            tokenUndo.push(() -> token.setLocalTranslation(previous));
            cancelTokenPreview();
            setStatus("Token movido.");
        } else {
            CharacterToken token = tokenPreview;
            token.preview(false);
            tokens.attachChild(token);
            tokenUndo.push(() -> { clearSelection(); token.removeFromParent(); });
            tokenPreview = null;
            cancelTokenPreview();
            selectToken(token);
        }
    }

    private CharacterToken copyToken(CharacterToken token) throws java.io.IOException {
        var definition = token.definition();
        var copy = new CharacterToken(assetManager, definition,
                repository.visualPath(definition, token.alternate(), token.down(), token.variant()),
                token.alternate(), token.down(), token.variant());
        copy.namesVisible(showTokenNames);
        copy.setLocalTransform(token.getLocalTransform());
        copy.displayName(token.displayName());
        copy.configure(token.nameMode(), token.baseWidth(), token.hiddenFromTv(), token.marker());
        return copy;
    }

    private void duplicateToken() {
        try {
            cancelTokenPreview();
            tokenPreview = copyToken(selected);
            String name = selected.definition().name();
            var names = sceneTokens().stream().map(CharacterToken::displayName).collect(java.util.stream.Collectors.toSet());
            int suffix = 2;
            while (names.contains(name + " " + suffix)) suffix++;
            tokenPreview.displayName(name + " " + suffix);
            tokenPreview.preview(true);
            rootNode.attachChild(tokenPreview);
            updateTokenPreview();
            setStatus("Clique no destino da cópia · Esc cancela.");
        } catch (java.io.IOException exception) {
            setStatus(exception.getMessage());
        }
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
        token.namesVisible(showTokenNames);
        token.selected(true);
        if (interfaceVisible) {
            gridPanel = false;
            tokenPanel = true;
            scenePanel = false;
            environmentPanel = false;
            tvPanel = false;
            cameraPanel = false;
            sessionMenu = false;
        }
        int index = filteredTokens().indexOf(token.definition());
        if (index >= 0) {
            chosen = token.definition();
            libraryPage = index / tokenRows();
        }
        setStatus("Selecionado: " + token.displayName());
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

            cancelTokenPreview();
            tokenPreview = token;
            rootNode.attachChild(token);
            updateTokenPreview();
            setStatus("Clique no mapa para colocar o token · Esc cancela.");

        } catch (Exception exception) {
            setStatus("Erro: " + exception.getMessage());
        }
    }

    private void removeSelected() {
        cancelTokenPreview();
        if (selected != null) {
            CharacterToken removed = selected;
            tokenUndo.push(() -> { tokens.attachChild(removed); selectToken(removed); });
            clearSelection();
            removed.removeFromParent();
            setStatus("Token removido; cadastro preservado.");
        }
    }

    private void importImage() {
        if (repository == null || isBusy()) {
            return;
        }

        stopWallTool();
        tokenDialog(() -> {
            try {
                Path source = NativeFileDialog.open("Importar token PNG", "png", null);
                if (source != null) enqueue(() -> promptTextInput("Nome do personagem",
                        source.getFileName().toString().replaceFirst("(?i)[.]png$", ""),
                        name -> promptImportedTokenHeight(source, name, "1,80")));
            } catch (java.io.IOException exception) {
                enqueue(() -> setStatus(exception.getMessage()));
            }
        });
    }

    private void promptImportedTokenHeight(Path source, String name, String initial) {
        promptTextInput("Altura em metros", initial, input -> {
            float height;
            try {
                height = Float.parseFloat(input.strip().replace(',', '.'));
                if (!Float.isFinite(height) || height <= 0 || height > 20) throw new NumberFormatException();
            } catch (NumberFormatException exception) {
                promptImportedTokenHeight(source, name, input);
                setStatus("Informe uma altura maior que zero e de até 20 m.");
                return;
            }
            registerImportedToken(source, name, height);
        });
    }

    private void registerImportedToken(Path source, String name, float height) {
        tokenDialog(() -> {
            try {
                TokenDefinition token = repository.importToken(source, name, height);
                var updated = repository.activeTokens();
                enqueue(() -> {
                    library = updated;
                    tokenSearch = "";
                    tokenFilter = "Todos";
                    chosen = token;
                    libraryPage = library.indexOf(token) / tokenRows();
                    setStatus("Importado: " + token.name());
                });
            } catch (Exception exception) {
                enqueue(() -> setStatus("Erro: " + exception.getMessage()));
            }
        });
    }
}

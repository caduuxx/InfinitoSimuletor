package br.com.infinitorpg.session;

import br.com.infinitorpg.ui.NativeFileDialog;

import br.com.infinitorpg.scene.GroundScene;
import br.com.infinitorpg.scene.Map01Assets;
import br.com.infinitorpg.scene.MapCatalog;
import br.com.infinitorpg.scene.EnvironmentSettings;
import br.com.infinitorpg.token.CharacterToken;
import br.com.infinitorpg.token.TokenDefinition;
import br.com.infinitorpg.token.TokenRepository;
import br.com.infinitorpg.Main;
import com.jme3.math.Quaternion;
import com.jme3.math.Vector3f;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;


import javax.swing.SwingUtilities;
import java.io.IOException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;

public final class SceneController {

    private final Main app;
    private final br.com.infinitorpg.scene.TexturedSky texturedSky;
    private final Node tokens;
    private final GroundScene ground;

    private final TokenRepository tokenRepository;
    private final SceneRepository sceneRepository;
    private final SceneObjectPersistence objectPersistence;
    private final Map01Assets.Lighting mapLighting;

    private final Consumer<String> onStatus;
    private final Runnable onSceneLoaded;

    private final AtomicBoolean busy = new AtomicBoolean();

    private static final float MAP_SAVE_INTERVAL = 5f;

    private SceneData savedMapState;
    private float mapSaveElapsed;
    private Path currentFile;
    private MapCatalog.Entry currentMap;
    private String currentName = "Minha cena";
    private EnvironmentSettings environment = EnvironmentSettings.defaults();
    private boolean house;
    private String importedModel;

    public SceneController(
            Main app,
            Node tokens,
            GroundScene ground,
            TokenRepository tokenRepository,
            Consumer<String> onStatus,
            Runnable onSceneLoaded
    ) throws IOException {
        this.app = app;
        this.tokens = tokens;
        this.ground = ground;
        this.tokenRepository = tokenRepository;
        this.onStatus = onStatus;
        this.onSceneLoaded = onSceneLoaded;

        sceneRepository = new SceneRepository();
        objectPersistence = new SceneObjectPersistence(app);
        mapLighting = new Map01Assets.Lighting(app);
        texturedSky = new br.com.infinitorpg.scene.TexturedSky(app.getAssetManager());
    }

    public void startNewScene(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "Informe o nome da cena."
            );
        }

        house = false;
        importedModel = null;
        setEnvironment(EnvironmentSettings.defaults());
        currentName = name.trim();
        currentFile = null;
        currentMap = null;
    }

    public void save() {
        save(false);
    }

    public void saveAs() {
        save(true);
    }

    private void save(boolean asNew) {
        if (busy.get()) return;
        if (!asNew && currentMap != null) {
            saveTo(currentFile, currentName);
            return;
        }
        Path destination = asNew ? null : currentFile;
        if (destination == null) {
            app.promptTextInput("Nome da cena", currentName, name -> saveTo(null, name.strip()));
        } else {
            saveTo(destination, currentName);
        }
    }

    private void saveTo(Path destination, String name) {
        if (!busy.compareAndSet(false, true)) return;
        final SceneData snapshot;
        var map = currentMap;

        try {
            snapshot = capture();
        } catch (Exception exception) {
            busy.set(false);
            onStatus.accept("Erro ao capturar: " + exception.getMessage());
            return;
        }

        SwingUtilities.invokeLater(() -> {
            try {
                SceneData data = new SceneData(
                        1,
                        name,
                        snapshot.camera(),
                        snapshot.tokensVisible(),
                        snapshot.tokens(),
                        snapshot.objects(),
                        snapshot.terrain(),
                        snapshot.environment(), snapshot.direction()
                );

                Path savedFile;

                if (destination == null) {
                    savedFile = sceneRepository.create(data);
                } else {
                    sceneRepository.save(destination, data);
                    savedFile = destination;
                }

                if (map != null) sceneRepository.rememberMapSave(map, savedFile);

                app.enqueue(() -> {
                    currentFile = savedFile;
                    currentName = data.name();
                    if (map != null) rememberMapState(data);
                    onStatus.accept("Cena salva: " + currentName);
                });

            } catch (Exception exception) {
                reportError("Não foi possível salvar", exception);
            } finally {
                releaseBusy();
            }
        });
    }

    public void updateMapSave(float tpf) {
        if (currentMap == null || busy.get()) return;
        mapSaveElapsed += tpf;
        if (mapSaveElapsed >= MAP_SAVE_INTERVAL) {
            mapSaveElapsed = 0f;
            saveMapChanges();
        }
    }

    public boolean saveMapChanges() {
        if (currentMap == null) return true;
        if (busy.get()) return false;
        try {
            SceneData snapshot = capture();
            if (mapContent(snapshot).equals(savedMapState)) return true;
            if (currentFile == null) {
                Path created = sceneRepository.create(snapshot);
                sceneRepository.rememberMapSave(currentMap, created);
                currentFile = created;
            } else {
                sceneRepository.save(currentFile, snapshot);
            }
            rememberMapState(snapshot);
            return true;
        } catch (Exception exception) {
            onStatus.accept("Não foi possível salvar o mapa: " + exception.getMessage());
            return false;
        }
    }

    private void rememberMapState(SceneData data) {
        savedMapState = mapContent(data);
        mapSaveElapsed = 0f;
    }

    private SceneData mapContent(SceneData data) {
        return new SceneData(data.version(), data.name(), new SceneData.CameraData(0, 0, 0, 0, 0, 0, 1),
                data.tokensVisible(), data.tokens(), data.objects(), data.terrain(),
                data.environment(), data.direction());
    }

    public boolean isBusy() { return busy.get(); }

    public String currentName() { return currentName; }

    public EnvironmentSettings environment() {
        return environment;
    }

    public java.util.List<com.jme3.light.PointLight> mistFixtures() { return mapLighting.mistFixtures(); }

    public void setWind(float wind) { mapLighting.setWind(wind); }

    public void updateLighting(float tpf) {
        mapLighting.update(tpf);
        texturedSky.update(tpf);
    }

    public void environmentEvent(Map01Assets.Lighting.Event event) {
        mapLighting.playEvent(event);
    }

    public void flashLightning() {
        mapLighting.flash();
        texturedSky.flash();
    }

    public void transitionEnvironment(EnvironmentSettings settings, float seconds) {
        var ambient = mapLighting.ambientColor();
        var sun = mapLighting.sunColor();
        var sky = app.getViewPort().getBackgroundColor().clone();
        setEnvironment(settings, seconds);
        mapLighting.beginTransition(ambient, sun, sky, seconds);
    }

    public void setEnvironment(EnvironmentSettings settings) {
        setEnvironment(settings, 0f);
    }

    private void setEnvironment(EnvironmentSettings settings, float seconds) {
        mapLighting.apply(house, importedModel, ground, settings);
        texturedSky.show(settings.sky(), seconds);
        if (importedModel != null && importedModel.startsWith("map12-5")) {
            texturedSky.geometry().removeFromParent();
        } else {
            app.getRootNode().attachChild(texturedSky.geometry());
        }
        environment = settings;
    }

    public void openMap(MapCatalog.Entry entry) {
        openMap(entry, false);
    }

    public boolean isPumpHouse() {
        return currentMap != null && "Mapa12".equals(currentMap.folder());
    }

    public enum ChamberEntrance {
        BRIDGE(-6.10f), LOW_DOOR(6.85f);

        private final float x;

        ChamberEntrance(float x) {
            this.x = x;
        }
    }

    public void enterChamber(ChamberEntrance entrance) {
        if (!isPumpHouse() || busy.get()) return;
        try {
            var source = capture();
            var party = source.tokens().stream().filter(token -> !token.hidden() && !token.hiddenFromTv()).toList();
            var destination = MapCatalog.entries().stream().filter(entry -> "Mapa13".equals(entry.folder()))
                    .findFirst().orElseThrow(() -> new IOException("A Câmara das Três Tigelas não está disponível na biblioteca."));
            Path file = sceneRepository.latestMapSave(destination);
            var original = file == null ? MapCatalog.load(destination) : sceneRepository.load(file);
            var merged = new SceneData(original.version(), original.name(), original.camera(),
                    party.isEmpty() ? original.tokensVisible() : true, placeParty(original.tokens(), party, entrance),
                    original.objects(), original.terrain(), original.environment(), original.direction());
            var definitions = new HashMap<String, TokenDefinition>();
            var images = new HashMap<String, Path>();
            resolveTokens(merged, definitions, images);
            if (!saveMapChanges()) return;

            busy.set(true);
            try {
                restore(merged, file, definitions, images);
                currentMap = destination;
                rememberMapState(original);
            } finally {
                busy.set(false);
            }
            if (saveMapChanges()) onStatus.accept(entrance == ChamberEntrance.BRIDGE
                    ? "Chegada pela passarela." : "Chegada pela porta baixa.");
        } catch (Exception exception) {
            onStatus.accept("Não foi possível entrar na câmara: " + exception.getMessage());
        }
    }

    static java.util.List<SceneData.TokenPlacement> placeParty(java.util.List<SceneData.TokenPlacement> destination,
                                                               java.util.List<SceneData.TokenPlacement> party,
                                                               ChamberEntrance entrance) {
        var result = new ArrayList<>(destination);
        var incoming = new ArrayList<SceneData.TokenPlacement>();
        float z = 7.75f;
        float spacing = 0f;
        for (var token : party) {
            int previous = -1;
            for (int i = 0; i < result.size(); i++) {
                var candidate = result.get(i);
                if (candidate.tokenId().equals(token.tokenId())
                        && java.util.Objects.equals(candidate.displayName(), token.displayName())) {
                    previous = i;
                    break;
                }
            }
            if (previous >= 0) result.remove(previous);
            float radius = Math.max(.35f, token.baseWidth() / 2f);
            if (!incoming.isEmpty()) z -= spacing + radius + .12f;
            spacing = radius;
            if (z < 2.4f) throw new IllegalArgumentException("O grupo não cabe na entrada. Leve menos tokens por vez.");
            incoming.add(new SceneData.TokenPlacement(token.tokenId(), entrance.x, .02f, z, token.scale(),
                    token.hidden(), token.alternate(), token.nameMode(), token.baseWidth(), token.hiddenFromTv(),
                    token.marker(), token.displayName(), token.down(), token.variant(), com.jme3.math.FastMath.PI));
        }
        result.addAll(incoming);
        return java.util.List.copyOf(result);
    }

    public boolean hasLibraryMap() { return currentMap != null; }

    public void resetLibraryMap() {
        var entry = currentMap;
        if (entry == null || busy.get()) return;
        app.promptOptions("Restaurar mapa original?", java.util.List.of(
                new Main.PromptChoice("Restaurar original (manter arquivo salvo)", () -> {
                    if (saveMapChanges()) openMap(entry, true);
                })));
    }

    private void openMap(MapCatalog.Entry entry, boolean reset) {
        if (!busy.compareAndSet(false, true)) return;
        try {
            Path file = reset ? null : sceneRepository.latestMapSave(entry);
            if (file == null) {
                restore(MapCatalog.load(entry), null, new HashMap<>(), new HashMap<>());
                currentMap = entry;
                if (reset) {
                    sceneRepository.resetMapSave(entry);
                    onStatus.accept("Mapa original restaurado. O arquivo salvo continua disponível em Carregar.");
                }
            } else {
                SceneData data = sceneRepository.load(file);
                var definitions = new HashMap<String, TokenDefinition>();
                var images = new HashMap<String, Path>();
                resolveTokens(data, definitions, images);
                restore(data, file, definitions, images);
                currentMap = entry;
                onStatus.accept("Última versão salva: " + data.name());
            }
            rememberMapState(capture());
        } catch (Exception exception) {
            onStatus.accept("Erro ao abrir mapa: " + exception.getMessage());
        } finally {
            busy.set(false);
        }
    }

    private void resolveTokens(SceneData data, HashMap<String, TokenDefinition> definitions,
                               HashMap<String, Path> images) throws IOException {
        if (data.tokens().isEmpty()) return;
        for (TokenDefinition token : tokenRepository.findAll()) {
            definitions.put(token.id(), token);
            images.put(token.id(), tokenRepository.getImagePath(token));
        }
        for (var placement : data.tokens()) {
            if (!definitions.containsKey(placement.tokenId())) {
                throw new IOException("Token ausente: " + placement.tokenId());
            }
        }
    }

    public void load() {
        if (currentMap != null) {
            if (saveMapChanges()) pickScene();
            return;
        }
        if (!busy.get()) app.promptOptions("Carregar outra cena?",
                java.util.List.of(new Main.PromptChoice("Carregar sem salvar", this::pickScene)));
    }

    private MapCatalog.Entry libraryMapFor(Path file) throws IOException {
        for (var entry : MapCatalog.entries()) {
            if (file.toAbsolutePath().normalize().equals(sceneRepository.latestMapSave(entry))) return entry;
        }
        return null;
    }

    private void pickScene() {
        if (!busy.compareAndSet(false, true)) {
            return;
        }

        SwingUtilities.invokeLater(() -> {
            try {
                Path scenesDirectory = Path.of(System.getProperty("user.home"), "InfinitoRPG", "scenes");
                Path file = NativeFileDialog.open("Carregar cena", "json", scenesDirectory);
                if (file == null) return;
                SceneData data = sceneRepository.load(file);

                var definitions = new HashMap<String, TokenDefinition>();
                var images = new HashMap<String, Path>();

                resolveTokens(data, definitions, images);
                var linkedMap = libraryMapFor(file);
                app.enqueue(() -> {
                    try {
                        restore(data, file, definitions, images);
                        currentMap = linkedMap;
                        if (linkedMap != null) rememberMapState(capture());
                    } catch (Exception exception) {
                        onStatus.accept(
                                "Erro ao montar cena: "
                                        + exception.getMessage()
                        );
                    }
                });

            } catch (Exception exception) {
                reportError("Não foi possível carregar", exception);
            } finally {
                releaseBusy();
            }
        });
    }

    private SceneData capture() throws IOException {
        var placements = new ArrayList<SceneData.TokenPlacement>();

        for (Spatial child : tokens.getChildren()) {
            if (child instanceof CharacterToken token) {
                Vector3f position = token.getLocalTranslation();

                placements.add(
                        new SceneData.TokenPlacement(
                                token.definition().id(),
                                position.x,
                                position.y,
                                position.z,
                                token.getLocalScale().x,
                                app.tokenHiddenForSave(token),
                                token.alternate(), token.nameMode(), token.baseWidth(), token.hiddenFromTv(), token.marker(), token.displayName(), token.down(), token.variant(), br.com.infinitorpg.token.CharacterToken.heading(token)
                        )
                );
            }
        }

        Vector3f position = app.cameraForSave().getLocation();
        Quaternion rotation = app.cameraForSave().getRotation();

        return new SceneData(
                1,
                currentName,
                new SceneData.CameraData(
                        position.x,
                        position.y,
                        position.z,
                        rotation.getX(),
                        rotation.getY(),
                        rotation.getZ(),
                        rotation.getW()
                ),
                tokens.getLocalCullHint() != Spatial.CullHint.Always,
                placements,
                objectPersistence.capture(),
                ground.settings(),
                environment, app.captureDirection()
        );
    }

    private void restore(
            SceneData data,
            Path file,
            HashMap<String, TokenDefinition> definitions,
            HashMap<String, Path> images
    ) throws IOException {
        var restoredTokens = new ArrayList<CharacterToken>();

        for (var placement : data.tokens()) {
            CharacterToken token = new CharacterToken(
                    app.getAssetManager(),
                    definitions.get(placement.tokenId()),
                    placement.down() || placement.alternate() || placement.variant() != null
                            ? tokenRepository.visualPath(definitions.get(placement.tokenId()),
                                    placement.alternate(), placement.down(), placement.variant())
                            : images.get(placement.tokenId()),
                    placement.alternate(), placement.down(), placement.variant()
            );

            token.setLocalTranslation(
                    placement.x(), placement.y(), placement.z()
            );

            token.setLocalScale(placement.scale());
            token.setLocalRotation(new Quaternion().fromAngleAxis(placement.heading(), Vector3f.UNIT_Y));
            token.displayName(placement.displayName());
            token.configure(placement.nameMode(), placement.baseWidth(), placement.hiddenFromTv(), placement.marker());

            token.setCullHint(
                    placement.hidden()
                            ? Spatial.CullHint.Always
                            : Spatial.CullHint.Inherit
            );

            restoredTokens.add(token);
        }

        var restoredObjects = objectPersistence.prepare(data.objects());

        app.hidePlayerSceneForChange();
        ground.configure(data.terrain());
        objectPersistence.replace(restoredObjects);
        house = data.objects().stream()
                .anyMatch(object -> Map01Assets.isHouseModel(object.fileName()));
        importedModel = data.objects().stream()
                .map(object -> object.fileName())
                .filter(Map01Assets::hasImportedLighting)
                .findFirst()
                .orElse(null);
        setEnvironment(data.environment());

        tokens.detachAllChildren();

        for (CharacterToken token : restoredTokens) {
            tokens.attachChild(token);
        }

        tokens.setCullHint(
                data.tokensVisible()
                        ? Spatial.CullHint.Inherit
                        : Spatial.CullHint.Always
        );

        var camera = data.camera();

        app.getCamera().setLocation(
                new Vector3f(camera.x(), camera.y(), camera.z())
        );

        app.getCamera().setRotation(
                new Quaternion(
                        camera.rotationX(),
                        camera.rotationY(),
                        camera.rotationZ(),
                        camera.rotationW()
                ).normalizeLocal()
        );

        currentFile = file;
        currentName = data.name();

        onSceneLoaded.run();
        app.restoreDirection(data.direction());
        onStatus.accept("Cena carregada: " + currentName);
    }

    private void releaseBusy() {
        app.enqueue(() -> {
            busy.set(false);
        });
    }

    private void reportError(String title, Exception exception) {
        String message = exception.getMessage();

        if (message == null || message.isBlank()) {
            message = "Ocorreu um erro inesperado.";
        }

        String finalMessage = message;

        app.enqueue(() ->
                onStatus.accept(title + ": " + finalMessage)
        );

    }
}
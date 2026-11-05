package br.com.infinitorpg.session;

import br.com.infinitorpg.scene.GroundScene;
import br.com.infinitorpg.token.CharacterToken;
import br.com.infinitorpg.token.TokenDefinition;
import br.com.infinitorpg.token.TokenRepository;
import com.jme3.app.SimpleApplication;
import com.jme3.math.Quaternion;
import com.jme3.math.Vector3f;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;

import javax.swing.JFileChooser;
import javax.swing.JOptionPane;
import javax.swing.SwingUtilities;
import javax.swing.filechooser.FileNameExtensionFilter;
import java.io.IOException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;

public final class SceneController {

    private final SimpleApplication app;
    private final Node tokens;
    private final GroundScene ground;

    private final TokenRepository tokenRepository;
    private final SceneRepository sceneRepository;
    private final SceneObjectPersistence objectPersistence;

    private final Consumer<String> onStatus;
    private final Runnable onSceneLoaded;

    private final AtomicBoolean busy = new AtomicBoolean();

    private Path currentFile;
    private String currentName = "Minha cena";

    public SceneController(
            SimpleApplication app,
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
    }

    public void startNewScene(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "Informe o nome da cena."
            );
        }

        currentName = name.trim();
        currentFile = null;
    }

    public void save() {
        save(false);
    }

    public void saveAs() {
        save(true);
    }

    private void save(boolean asNew) {
        if (!busy.compareAndSet(false, true)) {
            return;
        }

        final SceneData snapshot;

        try {
            snapshot = capture();
        } catch (Exception exception) {
            busy.set(false);
            onStatus.accept("Erro ao capturar: " + exception.getMessage());
            return;
        }

        Path destination = asNew ? null : currentFile;

        SwingUtilities.invokeLater(() -> {
            try {
                String name = snapshot.name();

                if (destination == null) {
                    name = JOptionPane.showInputDialog(
                            null,
                            "Nome da cena:",
                            snapshot.name()
                    );

                    if (name == null) {
                        return;
                    }

                    name = name.trim();
                }

                SceneData data = new SceneData(
                        1,
                        name,
                        snapshot.camera(),
                        snapshot.tokensVisible(),
                        snapshot.tokens(),
                        snapshot.objects(),
                        snapshot.terrain()
                );

                Path savedFile;

                if (destination == null) {
                    savedFile = sceneRepository.create(data);
                } else {
                    sceneRepository.save(destination, data);
                    savedFile = destination;
                }

                app.enqueue(() -> {
                    currentFile = savedFile;
                    currentName = data.name();
                    onStatus.accept("Cena salva: " + currentName);
                });

            } catch (Exception exception) {
                reportError("Não foi possível salvar", exception);
            } finally {
                releaseBusy();
            }
        });
    }

    public void load() {
        if (!busy.compareAndSet(false, true)) {
            return;
        }

        SwingUtilities.invokeLater(() -> {
            try {
                int answer = JOptionPane.showConfirmDialog(
                        null,
                        "Carregar substitui a cena atual.\n"
                                + "Salve antes para preservar alterações.\n"
                                + "Deseja continuar?",
                        "Carregar cena",
                        JOptionPane.YES_NO_OPTION
                );

                if (answer != JOptionPane.YES_OPTION) {
                    return;
                }

                JFileChooser chooser = new JFileChooser(
                        Path.of(
                                System.getProperty("user.home"),
                                "InfinitoRPG",
                                "scenes"
                        ).toFile()
                );

                chooser.setDialogTitle("Carregar cena");
                chooser.setAcceptAllFileFilterUsed(false);
                chooser.setFileFilter(
                        new FileNameExtensionFilter("Cena JSON", "json")
                );

                if (chooser.showOpenDialog(null)
                        != JFileChooser.APPROVE_OPTION) {
                    return;
                }

                Path file = chooser.getSelectedFile().toPath();
                SceneData data = sceneRepository.load(file);

                var definitions = new HashMap<String, TokenDefinition>();
                var images = new HashMap<String, Path>();

                for (TokenDefinition token : tokenRepository.findAll()) {
                    definitions.put(token.id(), token);
                    images.put(
                            token.id(),
                            tokenRepository.getImagePath(token)
                    );
                }

                for (var placement : data.tokens()) {
                    if (!definitions.containsKey(placement.tokenId())) {
                        throw new IOException(
                                "Token ausente: " + placement.tokenId()
                        );
                    }
                }

                app.enqueue(() -> {
                    try {
                        restore(data, file, definitions, images);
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
                                token.getLocalCullHint()
                                        == Spatial.CullHint.Always
                        )
                );
            }
        }

        Vector3f position = app.getCamera().getLocation();
        Quaternion rotation = app.getCamera().getRotation();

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
                ground.settings()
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
                    images.get(placement.tokenId())
            );

            token.setLocalTranslation(
                    placement.x(), placement.y(), placement.z()
            );

            token.setLocalScale(placement.scale());

            token.setCullHint(
                    placement.hidden()
                            ? Spatial.CullHint.Always
                            : Spatial.CullHint.Inherit
            );

            restoredTokens.add(token);
        }

        var restoredObjects = objectPersistence.prepare(data.objects());

        ground.configure(data.terrain());
        objectPersistence.replace(restoredObjects);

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

        JOptionPane.showMessageDialog(
                null,
                finalMessage,
                title,
                JOptionPane.ERROR_MESSAGE
        );
    }
}
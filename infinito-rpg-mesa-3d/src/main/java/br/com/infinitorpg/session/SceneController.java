package br.com.infinitorpg.session;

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
            TokenRepository tokenRepository,
            Consumer<String> onStatus,
            Runnable onSceneLoaded
    ) throws IOException {
        this.app = app;
        this.tokens = tokens;
        this.tokenRepository = tokenRepository;
        this.onStatus = onStatus;
        this.onSceneLoaded = onSceneLoaded;

        sceneRepository = new SceneRepository();
        objectPersistence = new SceneObjectPersistence(app);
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

            onStatus.accept(
                    "Erro ao capturar cena: " + exception.getMessage()
            );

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
                        snapshot.objects()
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

                    onStatus.accept(
                            "Cena salva com "
                                    + data.tokens().size() + " tokens e "
                                    + data.objects().size() + " objetos."
                    );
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
                        "Carregar substitui os tokens e objetos atuais.\n"
                                + "Salve antes para preservar as alterações.\n"
                                + "Deseja continuar?",
                        "Carregar cena",
                        JOptionPane.YES_NO_OPTION
                );

                if (answer != JOptionPane.YES_OPTION) {
                    return;
                }

                Path directory = Path.of(
                        System.getProperty("user.home"),
                        "InfinitoRPG",
                        "scenes"
                );

                JFileChooser chooser = new JFileChooser(
                        directory.toFile()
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

                var definitions =
                        new HashMap<String, TokenDefinition>();

                var images = new HashMap<String, Path>();

                for (TokenDefinition token : tokenRepository.findAll()) {
                    definitions.put(token.id(), token);

                    images.put(
                            token.id(),
                            tokenRepository.getImagePath(token)
                    );
                }

                for (SceneData.TokenPlacement placement : data.tokens()) {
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
        var placements =
                new ArrayList<SceneData.TokenPlacement>();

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

        var camera = new SceneData.CameraData(
                position.x,
                position.y,
                position.z,
                rotation.getX(),
                rotation.getY(),
                rotation.getZ(),
                rotation.getW()
        );

        return new SceneData(
                1,
                currentName,
                camera,
                tokens.getLocalCullHint() != Spatial.CullHint.Always,
                placements,
                objectPersistence.capture()
        );
    }

    private void restore(
            SceneData data,
            Path file,
            HashMap<String, TokenDefinition> definitions,
            HashMap<String, Path> images
    ) throws IOException {
        var restoredTokens = new ArrayList<CharacterToken>();

        for (SceneData.TokenPlacement placement : data.tokens()) {
            CharacterToken token = new CharacterToken(
                    app.getAssetManager(),
                    definitions.get(placement.tokenId()),
                    images.get(placement.tokenId())
            );

            token.setLocalTranslation(
                    placement.x(),
                    placement.y(),
                    placement.z()
            );

            token.setLocalScale(placement.scale());

            token.setCullHint(
                    placement.hidden()
                            ? Spatial.CullHint.Always
                            : Spatial.CullHint.Inherit
            );

            restoredTokens.add(token);
        }

        // Todos os modelos são preparados antes de substituir a cena.
        var restoredObjects = objectPersistence.prepare(
                data.objects()
        );

        SceneData.CameraData camera = data.camera();

        Quaternion rotation = new Quaternion(
                camera.rotationX(),
                camera.rotationY(),
                camera.rotationZ(),
                camera.rotationW()
        ).normalizeLocal();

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

        app.getCamera().setLocation(
                new Vector3f(camera.x(), camera.y(), camera.z())
        );

        app.getCamera().setRotation(rotation);

        currentFile = file;
        currentName = data.name();

        onSceneLoaded.run();

        onStatus.accept(
                "Cena carregada: " + currentName
                        + " | Objetos: " + restoredObjects.size()
        );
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
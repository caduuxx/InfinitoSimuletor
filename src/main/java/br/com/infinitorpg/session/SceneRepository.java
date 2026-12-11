package br.com.infinitorpg.session;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonParseException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

public final class SceneRepository {

    private final Path directory;

    private final Gson gson = new GsonBuilder()
            .setPrettyPrinting()
            .create();

    public SceneRepository() throws IOException {
        this(Path.of(
                System.getProperty("user.home"),
                "InfinitoRPG",
                "scenes"
        ));
    }

    public SceneRepository(Path directory) throws IOException {
        this.directory = directory.toAbsolutePath().normalize();
        Files.createDirectories(this.directory);
    }

    /**
     * Cria uma nova cena e retorna o caminho do arquivo salvo.
     */
    public Path create(SceneData scene) throws IOException {
        requireScene(scene);

        Path destination = directory.resolve(
                UUID.randomUUID() + ".json"
        );

        writeSafely(destination, scene);
        return destination;
    }

    /**
     * Atualiza o arquivo de uma cena existente.
     */
    public void save(Path file, SceneData scene) throws IOException {
        requireScene(scene);

        Path destination = resolveSceneFile(file);

        if (!Files.isRegularFile(destination)) {
            throw new IOException(
                    "A cena não existe mais. Use Salvar como."
            );
        }

        writeSafely(destination, scene);
    }

    public SceneData load(Path file) throws IOException {
        Path source = resolveSceneFile(file);

        if (!Files.isRegularFile(source)) {
            throw new IOException(
                    "Arquivo de cena não encontrado: " + source
            );
        }

        try {
            String json = Files.readString(
                    source,
                    StandardCharsets.UTF_8
            );

            SceneData scene = gson.fromJson(
                    json,
                    SceneData.class
            );

            if (scene == null) {
                throw new IOException(
                        "O arquivo de cena está vazio."
                );
            }

            return scene;

        } catch (JsonParseException | IllegalArgumentException exception) {
            throw new IOException(
                    "A cena contém dados inválidos: "
                            + source.getFileName(),
                    exception
            );
        }
    }

    /**
     * Lista os arquivos disponíveis.
     * O nome exibido no menu virá de SceneData.name().
     */
    public List<Path> listFiles() throws IOException {
        try (var files = Files.list(directory)) {
            return files
                    .filter(Files::isRegularFile)
                    .filter(path -> !Files.isSymbolicLink(path))
                    .filter(path -> path.getFileName()
                            .toString()
                            .endsWith(".json"))
                    .sorted()
                    .toList();
        }
    }

    public Path latestMapSave(br.com.infinitorpg.scene.MapCatalog.Entry entry) throws IOException {
        Path pointer = mapPointer(entry);
        if (!Files.exists(pointer)) return null;
        return resolveSceneFile(Path.of(Files.readString(pointer, StandardCharsets.UTF_8).strip()));
    }

    public void rememberMapSave(br.com.infinitorpg.scene.MapCatalog.Entry entry, Path file) throws IOException {
        writeAtomically(mapPointer(entry), resolveSceneFile(file).getFileName().toString());
    }

    public void resetMapSave(br.com.infinitorpg.scene.MapCatalog.Entry entry) throws IOException {
        Files.deleteIfExists(mapPointer(entry));
    }

    private Path mapPointer(br.com.infinitorpg.scene.MapCatalog.Entry entry) {
        return directory.resolve(entry.folder() + "-" + entry.sceneFile() + ".latest");
    }

    private void writeSafely(
            Path destination,
            SceneData scene
    ) throws IOException {

        writeAtomically(destination, gson.toJson(scene));
    }

    private void writeAtomically(Path destination, String content) throws IOException {

        Path temporary = Files.createTempFile(
                directory,
                "scene-",
                ".tmp"
        );

        try {
            Files.writeString(
                    temporary,
                    content,
                    StandardCharsets.UTF_8
            );

            try {
                Files.move(
                        temporary,
                        destination,
                        StandardCopyOption.REPLACE_EXISTING,
                        StandardCopyOption.ATOMIC_MOVE
                );

            } catch (AtomicMoveNotSupportedException exception) {
                // Alguns sistemas de arquivos não permitem troca atômica.
                Files.move(
                        temporary,
                        destination,
                        StandardCopyOption.REPLACE_EXISTING
                );
            }

        } finally {
            Files.deleteIfExists(temporary);
        }
    }

    private Path resolveSceneFile(Path file) throws IOException {
        if (file == null) {
            throw new IOException(
                    "Selecione um arquivo de cena."
            );
        }

        Path resolved = file.isAbsolute()
                ? file.normalize()
                : directory.resolve(file).normalize();

        if (!directory.equals(resolved.getParent())) {
            throw new IOException(
                    "A cena deve estar na pasta de cenas do aplicativo."
            );
        }

        if (!resolved.getFileName().toString().endsWith(".json")) {
            throw new IOException(
                    "O arquivo da cena deve ser JSON."
            );
        }

        if (Files.isSymbolicLink(resolved)) {
            throw new IOException(
                    "Links simbólicos não são aceitos como cenas."
            );
        }

        return resolved;
    }

    private void requireScene(SceneData scene) {
        if (scene == null) {
            throw new IllegalArgumentException(
                    "Informe os dados da cena."
            );
        }
    }
}
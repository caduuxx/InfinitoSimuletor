package br.com.infinitorpg.scene;

import br.com.infinitorpg.session.SceneData;
import com.google.gson.Gson;

import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public final class MapCatalog {
    private static final Gson GSON = new Gson();

    private MapCatalog() {}

    public record Entry(String folder, String title, boolean thumbnail, String sceneFile, String subtitle) {
        public Entry {
            if (sceneFile == null) sceneFile = "scene.json";
            if (folder == null || !folder.matches("Mapa[0-9]{2}|importado-[0-9a-f-]{36}")
                    || !sceneFile.matches("[a-z]+[.]json")
                    || title == null || title.isBlank()) {
                throw new IllegalArgumentException("Entrada inválida no catálogo de mapas.");
            }
        }

        public boolean imported() {
            return folder.startsWith("importado-");
        }

        public String thumbnailAsset() {
            return "Maps/" + folder + "/thumbnail.png";
        }
    }

    public static List<Entry> entries() throws IOException {
        return entries(false);
    }

    public static List<Entry> entries(boolean trash) throws IOException {
        return allEntries().stream().filter(entry -> isTrashed(entry) == trash).toList();
    }

    private static boolean isTrashed(Entry entry) {
        return Files.isRegularFile(importedDirectory().resolve("trash").resolve(entry.folder()));
    }

    public static void setTrashed(Entry entry, boolean trashed) throws IOException {
        Path directory = Files.createDirectories(importedDirectory().resolve("trash"));
        Path marker = directory.resolve(entry.folder());
        if (trashed) Files.write(marker, new byte[0]);
        else Files.deleteIfExists(marker);
    }

    private static List<Entry> allEntries() throws IOException {
        var entries = new ArrayList<>(List.of(read("/Maps/catalog.json", Entry[].class)));
        Path directory = importedDirectory();
        if (Files.isDirectory(directory)) {
            try (var files = Files.list(directory)) {
                for (Path file : files.filter(p -> p.getFileName().toString()
                        .matches("importado-[0-9a-f-]{36}[.]json")).sorted().toList()) {
                    try (var reader = Files.newBufferedReader(file)) {
                        var scene = GSON.fromJson(reader, SceneData.class);
                        entries.add(new Entry(file.getFileName().toString().replaceFirst("[.]json$", ""),
                                scene.name(), false, "scene.json", null));
                    } catch (IOException | RuntimeException exception) {
                        java.util.logging.Logger.getLogger(MapCatalog.class.getName()).log(
                                java.util.logging.Level.WARNING, "Mapa importado indisponível: " + file, exception);
                    }
                }
            }
        }
        return List.copyOf(entries);
    }

    public static SceneData load(Entry entry) throws IOException {
        if (entry.imported()) {
            try (var reader = Files.newBufferedReader(importedDirectory().resolve(entry.folder() + ".json"))) {
                return GSON.fromJson(reader, SceneData.class);
            }
        }
        return read("/Maps/" + entry.folder() + "/" + entry.sceneFile(), SceneData.class);
    }

    public static Entry addImported(SceneData scene) throws IOException {
        Path directory = Files.createDirectories(importedDirectory());
        var entry = new Entry("importado-" + UUID.randomUUID(), scene.name(), false, "scene.json", null);
        Path temporary = Files.createTempFile(directory, ".importando-", ".tmp");
        try {
            try (var writer = Files.newBufferedWriter(temporary)) {
                GSON.toJson(scene, writer);
            }
            Files.move(temporary, directory.resolve(entry.folder() + ".json"), StandardCopyOption.ATOMIC_MOVE);
        } finally {
            Files.deleteIfExists(temporary);
        }
        return entry;
    }

    private static Path importedDirectory() {
        return Path.of(System.getProperty("user.home"), "InfinitoRPG", "imported-maps");
    }

    private static <T> T read(String resource, Class<T> type) throws IOException {
        try (var stream = MapCatalog.class.getResourceAsStream(resource)) {
            if (stream == null) {
                throw new IOException("Recurso ausente: " + resource);
            }

            var reader = new InputStreamReader(stream, StandardCharsets.UTF_8);
            T data = GSON.fromJson(reader, type);
            if (data == null) {
                throw new IOException("Recurso vazio: " + resource);
            }
            return data;
        }
    }
}

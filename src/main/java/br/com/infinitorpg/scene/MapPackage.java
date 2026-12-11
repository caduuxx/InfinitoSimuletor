package br.com.infinitorpg.scene;

import br.com.infinitorpg.session.SceneData;
import br.com.infinitorpg.session.SceneObjectPersistence;
import br.com.infinitorpg.session.SceneRepository;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.jme3.app.SimpleApplication;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipOutputStream;

public final class MapPackage {
    private static final Gson GSON = new Gson();
    private static final int MIB = 1024 * 1024;
    private static final int MAX_ASSETS = 128;
    private static final long MAX_MODELS = 512L * MIB;

    private MapPackage() {}

    public static void exportMap(MapCatalog.Entry entry, Path target) throws IOException {
        var repository = new SceneRepository();
        Path saved = repository.latestMapSave(entry);
        SceneData scene = saved == null ? MapCatalog.load(entry) : repository.load(saved);
        Set<String> models = modelNames(scene);
        Path directory = Path.of(System.getProperty("user.home"), "InfinitoRPG", "models");
        long total = 0;
        for (String file : models) {
            Path path = directory.resolve(file);
            if (!Files.isRegularFile(path) || Files.isSymbolicLink(path)) {
                throw new IOException("Modelo local ausente: " + file);
            }
            total += Files.size(path);
            if (Files.size(path) > 100L * MIB || total > MAX_MODELS) {
                throw new IOException("O pacote excede o limite de tamanho dos modelos.");
            }
        }

        byte[] sceneJson = GSON.toJson(scene).getBytes(StandardCharsets.UTF_8);
        if (sceneJson.length > MIB) throw new IOException("O scene.json excede 1 MB.");
        Path temporary = Files.createTempFile(target.toAbsolutePath().getParent(), ".mapa-", ".tmp");
        try {
            try (var zip = new ZipOutputStream(Files.newOutputStream(temporary))) {
                zip.putNextEntry(new ZipEntry("scene.json"));
                zip.write(sceneJson);
                zip.closeEntry();
                for (String file : models) {
                    zip.putNextEntry(new ZipEntry("models/" + file));
                    Files.copy(directory.resolve(file), zip);
                    zip.closeEntry();
                }
            }
            Files.move(temporary, target);
        } finally {
            Files.deleteIfExists(temporary);
        }
    }

    public record Prepared(SceneData scene, List<Path> models) {
        public MapCatalog.Entry register(SimpleApplication app) throws IOException {
            new SceneObjectPersistence(app).prepare(scene.objects());
            return MapCatalog.addImported(scene);
        }

        public void discard() {
            for (Path file : models) {
                try {
                    Files.deleteIfExists(file);
                } catch (IOException exception) {
                    java.util.logging.Logger.getLogger(MapPackage.class.getName()).log(
                            java.util.logging.Level.WARNING, "Não foi possível remover " + file, exception);
                }
            }
        }
    }

    public static Prepared prepare(Path source) throws IOException {
        var retained = new ArrayList<Path>();
        try (var zip = new ZipFile(source.toFile())) {
            if (zip.size() > MAX_ASSETS + 1) throw new IOException("Pacote com muitos arquivos.");
            var sceneFile = zip.getEntry("scene.json");
            if (sceneFile == null) throw new IOException("O pacote precisa conter scene.json.");
            JsonObject json;
            try (var stream = zip.getInputStream(sceneFile)) {
                byte[] bytes = stream.readNBytes(MIB + 1);
                if (bytes.length > MIB) throw new IOException("O scene.json excede 1 MB.");
                json = GSON.fromJson(new String(bytes, StandardCharsets.UTF_8), JsonObject.class);
            }
            SceneData scene = GSON.fromJson(json, SceneData.class);
            Set<String> names = modelNames(scene);
            if (zip.size() != names.size() + 1) throw new IOException("Arquivos inesperados no pacote.");
            var files = new HashMap<String, String>();
            long total = 0;
            long preparedTotal = 0;
            for (String name : names) {
                var asset = zip.getEntry("models/" + name);
                if (asset == null || asset.getSize() < 0 || asset.getSize() > 100L * MIB
                        || (total += asset.getSize()) > MAX_MODELS) {
                    throw new IOException("Modelo ausente ou acima do limite: " + name);
                }
                Path temporary = Files.createTempFile("infinito-map-", ".glb");
                try {
                    try (var input = zip.getInputStream(asset); var output = Files.newOutputStream(temporary)) {
                        byte[] buffer = new byte[64 * 1024];
                        long remaining = asset.getSize();
                        for (int count; (count = input.read(buffer)) != -1; ) {
                            if (count > remaining) throw new IOException("Tamanho inválido no pacote.");
                            output.write(buffer, 0, count);
                            remaining -= count;
                        }
                        if (remaining != 0) throw new IOException("Modelo incompleto: " + name);
                    }
                    Path model = ImportedMap.prepare(temporary);
                    retained.add(model);
                    preparedTotal += Files.size(model);
                    if (preparedTotal > MAX_MODELS) throw new IOException("Modelos preparados excedem 512 MB.");
                    files.put(name, model.getFileName().toString());
                } finally {
                    Files.deleteIfExists(temporary);
                }
            }
            for (var element : json.getAsJsonArray("objects")) {
                var object = element.getAsJsonObject();
                if ("GLB".equals(object.get("type").getAsString())) {
                    object.addProperty("fileName", files.get(object.get("fileName").getAsString()));
                }
            }
            return new Prepared(GSON.fromJson(json, SceneData.class), List.copyOf(retained));
        } catch (IOException | RuntimeException exception) {
            new Prepared(null, retained).discard();
            throw exception;
        }
    }

    private static Set<String> modelNames(SceneData scene) throws IOException {
        if (scene == null || !scene.tokens().isEmpty()
                || (scene.direction() != null && !scene.direction().clues().isEmpty())) {
            throw new IOException("O pacote aceita cenários sem tokens e sem pistas.");
        }
        Set<String> names = new LinkedHashSet<>();
        for (var item : scene.objects()) {
            if (item.type() == SceneData.ObjectType.GLB) {
                String name = item.fileName();
                if (!name.matches("[a-zA-Z0-9_-]{1,100}[.]glb") || Map01Assets.isModel(name)) {
                    throw new IOException("Use modelos GLB locais no pacote.");
                }
                names.add(name);
            }
            if (item.texture() != null || item.texturePatches() != null
                    || (item.componentEdits() != null && item.componentEdits().stream().anyMatch(edit -> edit.texture() != null))
                    || item.type() == SceneData.ObjectType.PNG_FLOOR || item.type() == SceneData.ObjectType.PNG_STANDING) {
                throw new IOException("Use texturas embutidas nos GLBs do pacote.");
            }
        }
        if (names.isEmpty() || names.size() > MAX_ASSETS) throw new IOException("Inclua de 1 a 128 modelos GLB.");
        return names;
    }

}

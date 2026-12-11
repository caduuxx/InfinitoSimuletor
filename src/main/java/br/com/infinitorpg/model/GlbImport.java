package br.com.infinitorpg.model;

import com.google.gson.JsonObject;
import com.google.gson.JsonParseException;
import com.google.gson.JsonParser;

import java.io.IOException;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

/** Prepares a self-contained GLB for the desktop loader. */
public final class GlbImport {
    private static final long MIB = 1024L * 1024;
    private static final long SOURCE_LIMIT = 100 * MIB;
    private static final long OUTPUT_LIMIT = 512 * MIB;
    private static final String RESOURCES = "/GlbConverter/";
    private static final Set<String> CONVERTED = Set.of(
            "KHR_draco_mesh_compression", "EXT_meshopt_compression", "EXT_texture_webp",
            "KHR_mesh_quantization");
    private static final Set<String> ENGINE_EXTENSIONS = Set.of(
            "KHR_lights_punctual", "KHR_materials_unlit", "KHR_materials_pbrSpecularGlossiness",
            "KHR_materials_emissive_strength", "KHR_texture_transform");

    private GlbImport() {}

    static void validate(Path source) throws IOException {
        needsConversion(source, SOURCE_LIMIT);
    }

    public static Path prepare(Path source, Path directory) throws IOException {
        Path temporary = Files.createTempDirectory(directory, ".glb-import-");
        Path destination = directory.resolve(UUID.randomUUID() + ".glb");
        try {
            Path input = temporary.resolve("source.glb");
            Files.copy(source, input);
            if (!needsConversion(input, SOURCE_LIMIT)) {
                return Files.move(input, destination);
            }
            Path compatible = temporary.resolve("compatible.glb");
            convert(temporary, input, compatible);
            if (needsConversion(compatible, OUTPUT_LIMIT)) {
                throw new IOException("A conversão não removeu as extensões incompatíveis do GLB.");
            }
            return Files.move(compatible, destination);
        } finally {
            clean(temporary);
        }
    }

    private static boolean needsConversion(Path file, long limit) throws IOException {
        if (!Files.isRegularFile(file) || Files.size(file) < 20 || Files.size(file) > limit) {
            throw new IOException("Escolha um GLB válido de até " + limit / MIB + " MB.");
        }
        try (var input = Files.newInputStream(file)) {
            byte[] header = input.readNBytes(20);
            if (header.length != 20) throw invalid();
            var binary = ByteBuffer.wrap(header).order(ByteOrder.LITTLE_ENDIAN);
            if (binary.getInt() != 0x46546C67 || binary.getInt() != 2
                    || Integer.toUnsignedLong(binary.getInt()) != Files.size(file)) {
                throw new IOException("O arquivo deve ser um GLB versão 2.");
            }
            int jsonLength = binary.getInt();
            int chunkType = binary.getInt();
            if (chunkType != 0x4E4F534A || jsonLength <= 0 || jsonLength > Files.size(file) - 20) {
                throw invalid();
            }
            byte[] content = input.readNBytes(jsonLength);
            if (content.length != jsonLength) throw invalid();
            JsonObject document = JsonParser.parseString(new String(content, StandardCharsets.UTF_8)).getAsJsonObject();

            boolean convert = false;
            for (String section : List.of("extensionsRequired", "extensionsUsed")) {
                if (!document.has(section)) continue;
                for (var extension : document.getAsJsonArray(section)) {
                    String name = extension.getAsString();
                    if (CONVERTED.contains(name)) {
                        convert = true;
                    } else if (section.equals("extensionsRequired") && !ENGINE_EXTENSIONS.contains(name)) {
                        throw new IOException("Extensão obrigatória incompatível: " + name
                                + ". Reexporte o modelo sem essa extensão.");
                    }
                }
            }
            for (String section : List.of("buffers", "images")) {
                if (!document.has(section)) continue;
                for (var element : document.getAsJsonArray(section)) {
                    JsonObject resource = element.getAsJsonObject();
                    if (resource.has("uri") && !resource.get("uri").getAsString().startsWith("data:")) {
                        throw new IOException("Exporte o GLB com os recursos incorporados.");
                    }
                    if (section.equals("images") && resource.has("mimeType")
                            && "image/webp".equals(resource.get("mimeType").getAsString())) {
                        convert = true;
                    }
                }
            }
            return convert;
        } catch (JsonParseException | IllegalStateException | UnsupportedOperationException exception) {
            throw invalid();
        }
    }

    private static IOException invalid() {
        return new IOException("Estrutura GLB inválida.");
    }

    private static void convert(Path temporary, Path input, Path output) throws IOException {
        Path script = extract("converter.cjs", temporary);
        extract("draco_decoder_gltf.wasm", temporary);
        extract("webp_dec.wasm", temporary);
        String platform = System.getProperty("os.name", "").toLowerCase(Locale.ROOT);
        String architecture = System.getProperty("os.arch", "").toLowerCase(Locale.ROOT);
        boolean portable = platform.startsWith("windows") && Set.of("amd64", "x86_64").contains(architecture);
        String executable = portable ? extract("node-windows-x64.exe", temporary).toString() : "node";
        Path log = temporary.resolve("converter.log");
        Process process;
        try {
            process = new ProcessBuilder(executable, "--max-old-space-size=1024",
                    script.toString(), input.toString(), output.toString())
                    .directory(temporary.toFile())
                    .redirectErrorStream(true)
                    .redirectOutput(log.toFile())
                    .start();
        } catch (IOException exception) {
            if (portable) throw new IOException("O conversor GLB não conseguiu iniciar.", exception);
            throw new IOException("Instale o Node.js 22 ou posterior no PATH para converter este GLB.", exception);
        }
        try {
            if (!process.waitFor(2, TimeUnit.MINUTES)) {
                throw new IOException("A conversão do GLB excedeu dois minutos.");
            }
            if (process.exitValue() != 0 || !Files.isRegularFile(output)) {
                String detail;
                try (var stream = Files.newInputStream(log)) {
                    detail = new String(stream.readNBytes(2048), StandardCharsets.UTF_8).strip();
                }
                throw new IOException("Falha ao converter o GLB." + (detail.isEmpty() ? "" : " " + detail));
            }
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IOException("Conversão do GLB interrompida.", exception);
        } finally {
            if (process.isAlive()) {
                process.destroyForcibly();
                try {
                    process.waitFor(2, TimeUnit.SECONDS);
                } catch (InterruptedException exception) {
                    Thread.currentThread().interrupt();
                }
            }
        }
    }

    private static Path extract(String name, Path directory) throws IOException {
        try (InputStream resource = GlbImport.class.getResourceAsStream(RESOURCES + name)) {
            if (resource == null) throw new IOException("Componente do conversor GLB ausente: " + name);
            Path destination = directory.resolve(name);
            Files.copy(resource, destination);
            return destination;
        }
    }

    private static void clean(Path directory) {
        try (Stream<Path> paths = Files.walk(directory)) {
            for (Path path : paths.sorted(Comparator.reverseOrder()).toList()) {
                try {
                    Files.deleteIfExists(path);
                } catch (IOException ignored) {
                    path.toFile().deleteOnExit();
                }
            }
        } catch (IOException ignored) {
            directory.toFile().deleteOnExit();
        }
    }
}

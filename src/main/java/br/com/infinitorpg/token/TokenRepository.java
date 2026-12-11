package br.com.infinitorpg.token;
import com.google.gson.*;
import javax.imageio.ImageIO;
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
public final class TokenRepository {
    private final Path directory;
    private final Gson gson = new GsonBuilder().setPrettyPrinting().create();
    public TokenRepository() throws IOException { this(Path.of(System.getProperty("user.home"),"InfinitoRPG","tokens")); }
    public TokenRepository(Path directory) throws IOException {
        this.directory=directory.toAbsolutePath().normalize(); Files.createDirectories(this.directory);
    }
    public TokenDefinition importToken(Path source, String name, float height) throws IOException {
        validatePng(source);
        String id=UUID.randomUUID().toString();
        TokenDefinition token=new TokenDefinition(id,name==null?null:name.trim(),id+".png",height);
        Path image=directory.resolve(token.imageFileName());
        Files.copy(source,image);
        try { Files.writeString(directory.resolve(id+".json"),gson.toJson(token),StandardOpenOption.CREATE_NEW); }
        catch(IOException e) { try {Files.deleteIfExists(image);} catch(IOException cleanup){e.addSuppressed(cleanup);} throw e; }
        return token;
    }
    private void validatePng(Path source) throws IOException {
        if(source == null || !Files.isRegularFile(source)) throw new IOException("Imagem nao encontrada.");
        if(Files.size(source)>25*1024*1024) throw new IOException("Limite de 25 MB por imagem.");
        try(var input=ImageIO.createImageInputStream(source.toFile())) {
            if(input==null) throw new IOException("Imagem invalida.");
            var readers=ImageIO.getImageReaders(input);
            if(!readers.hasNext()) throw new IOException("Imagem invalida.");
            var reader=readers.next();
            try {
                if(!reader.getFormatName().equalsIgnoreCase("png")) throw new IOException("Escolha um PNG.");
                reader.setInput(input);
                if(reader.getWidth(0)>4096 || reader.getHeight(0)>4096) throw new IOException("Limite de 4096 pixels por lado.");
                reader.read(0);
            } finally { reader.dispose(); }
        }
    }

    public List<TokenDefinition> activeTokens() throws IOException {
        return findAll().stream()
                .filter(token -> !Files.exists(companion(token, ".archived")))
                .toList();
    }

    public void archive(TokenDefinition token) throws IOException {
        Files.writeString(companion(token, ".archived"), "");
    }

    public String category(TokenDefinition token) {
        return categories.computeIfAbsent(token.id(), id -> {
            try {
                return Files.readString(companion(token, ".category"));
            } catch (IOException ignored) {
                return "NPCs";
            }
        });
    }

    private final Map<String, String> categories = new HashMap<>();

    public void setCategory(TokenDefinition token, String category) throws IOException {
        Files.writeString(companion(token, ".category"), category);
        categories.put(token.id(), category);
    }

    public Path alternatePath(TokenDefinition token) {
        return companion(token, "-alternate.png");
    }

    public void addAlternate(TokenDefinition token, Path source) throws IOException {
        validatePng(source);
        Files.copy(source, alternatePath(token));
    }

    static Path rearPath(Path front, TokenDefinition token) {
        return front.resolveSibling(Path.of(token.id() + "-rear.png").getFileName());
    }

    public Path rearPath(TokenDefinition token) {
        return companion(token, "-rear.png");
    }

    public void setRear(TokenDefinition token, Path source) throws IOException {
        validatePng(source);
        Path target = rearPath(token);
        Path staged = Files.createTempFile(directory, ".rear-", ".png");
        try {
            Files.copy(source, staged, StandardCopyOption.REPLACE_EXISTING);
            Files.move(staged, target, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(staged);
        }
    }

    public void removeRear(TokenDefinition token) throws IOException {
        Files.deleteIfExists(rearPath(token));
    }

    public Path downPath(TokenDefinition token) {
        return companion(token, "-down.png");
    }

    public void addDown(TokenDefinition token, Path source) throws IOException {
        validatePng(source);
        CharacterToken.thumbnail(source);
        Files.copy(source, downPath(token));
    }

    private static final String VARIANT_PREFIX = "-visual-";

    public List<String> variants(TokenDefinition token) throws IOException {
        String prefix = token.id() + VARIANT_PREFIX;
        companion(token, VARIANT_PREFIX);
        try (var files = Files.list(directory)) {
            return files.filter(Files::isRegularFile).map(path -> path.getFileName().toString())
                    .filter(name -> name.startsWith(prefix) && name.endsWith(".png"))
                    .map(name -> name.substring(prefix.length(), name.length() - 4))
                    .filter(TokenRepository::validVariant).sorted(String.CASE_INSENSITIVE_ORDER).toList();
        }
    }

    private static boolean validVariant(String name) {
        return name != null && name.matches("[\\p{L}\\p{N} _-]{1,64}") && !name.isBlank();
    }

    public String addVariant(TokenDefinition token, Path source) throws IOException {
        validatePng(source);
        String stem = source.getFileName().toString().replaceFirst("(?i)[.]png$", "")
                .replaceAll("[^\\p{L}\\p{N} _-]", " ").strip();
        if (stem.isEmpty()) stem = "Visual";
        if (stem.length() > 48) stem = stem.substring(0, 48);
        Path staged = Files.createTempFile(directory, ".visual-", ".tmp");
        try {
            Files.copy(source, staged, StandardCopyOption.REPLACE_EXISTING);
            String name = stem;
            for (int number = 2; ; number++) {
                try {
                    Files.move(staged, companion(token, VARIANT_PREFIX + name + ".png"));
                    return name;
                } catch (FileAlreadyExistsException exists) {
                    name = stem + " " + number;
                }
            }
        } finally {
            Files.deleteIfExists(staged);
        }
    }

    public Path visualPath(TokenDefinition token, boolean alternate, boolean down, String variant) throws IOException {
        if (!down && validVariant(variant)) {
            var file = companion(token, VARIANT_PREFIX + variant + ".png");
            if (Files.isRegularFile(file)) return file;
        }
        return visualPath(token, alternate, down);
    }

    public Path visualPath(TokenDefinition token, boolean alternate, boolean down) throws IOException {
        if (down) return downPath(token);
        return alternate ? alternatePath(token) : getImagePath(token);
    }

    private Path companion(TokenDefinition token, String suffix) {
        Path file = directory.resolve(token.id() + suffix).normalize();
        if (!directory.equals(file.getParent())) {
            throw new IllegalArgumentException("Identificador de token inválido.");
        }
        return file;
    }

    public List<TokenDefinition> findAll() throws IOException {
        List<TokenDefinition> result=new ArrayList<>();
        try(var files=Files.list(directory)) {
            for(Path f:files.filter(Files::isRegularFile).filter(x->x.toString().endsWith(".json")).sorted().toList()) {
                try {
                    TokenDefinition t=gson.fromJson(Files.readString(f),TokenDefinition.class);
                    if(t==null) throw new IOException("Cadastro vazio: "+f);
                    getImagePath(t); result.add(t);
                } catch(RuntimeException e) { throw new IOException("Cadastro invalido: "+f,e); }
            }
        }
        result.sort(Comparator.comparing(TokenDefinition::name,String.CASE_INSENSITIVE_ORDER));
        return List.copyOf(result);
    }
    public Path getImagePath(TokenDefinition t) throws IOException {
        Path image=directory.resolve(t.imageFileName()).normalize();
        if(!directory.equals(image.getParent()) || !Files.isRegularFile(image)) throw new IOException("Imagem ausente ou caminho invalido.");
        return image;
    }
}

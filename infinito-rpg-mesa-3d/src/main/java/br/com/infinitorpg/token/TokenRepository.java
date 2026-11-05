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
        String id=UUID.randomUUID().toString();
        TokenDefinition token=new TokenDefinition(id,name==null?null:name.trim(),id+".png",height);
        Path image=directory.resolve(token.imageFileName());
        Files.copy(source,image);
        try { Files.writeString(directory.resolve(id+".json"),gson.toJson(token),StandardOpenOption.CREATE_NEW); }
        catch(IOException e) { try {Files.deleteIfExists(image);} catch(IOException cleanup){e.addSuppressed(cleanup);} throw e; }
        return token;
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

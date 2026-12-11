import br.com.infinitorpg.token.*;
import java.nio.file.*;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
public class RepositoryCheck {
 public static void main(String[] args) throws Exception {
  Path folder=Files.createTempDirectory("token-check");
  Path png=folder.resolve("input.png");
  ImageIO.write(new BufferedImage(2,3,BufferedImage.TYPE_INT_ARGB),"png",png.toFile());
  TokenRepository repo=new TokenRepository(folder.resolve("data"));
  TokenDefinition token=repo.importToken(png,"Teste",1.8f);
  Files.delete(png);
  if(!Files.exists(repo.getImagePath(token)))throw new AssertionError("Copia ausente");
  if(!new TokenRepository(folder.resolve("data")).findAll().equals(java.util.List.of(token)))throw new AssertionError("Persistencia");
  try {new TokenDefinition("a","x","x.png",Float.NaN);throw new AssertionError("Altura");}catch(IllegalArgumentException expected){}
  try {repo.getImagePath(new TokenDefinition("a","x","../input.png",1));throw new AssertionError("Caminho");}catch(java.io.IOException expected){}
  System.out.println("PASS: importacao, copia independente, recarga JSON, altura e caminho.");
 }
}

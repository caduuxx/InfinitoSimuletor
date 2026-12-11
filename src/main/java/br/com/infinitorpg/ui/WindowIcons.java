package br.com.infinitorpg.ui;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.logging.Logger;
import javax.imageio.ImageIO;

public final class WindowIcons {
    private static final List<BufferedImage> IMAGES = load();

    private WindowIcons() {}

    public static List<BufferedImage> images() {
        return IMAGES;
    }

    private static List<BufferedImage> load() {
        var images = new ArrayList<BufferedImage>();
        for (int size : new int[]{16, 32, 48, 64, 128, 256}) {
            try (var stream = WindowIcons.class.getResourceAsStream(
                    "/Interface/Infinito/icons/" + size + ".png")) {
                if (stream == null) throw new IOException("Arquivo ausente");
                var image = ImageIO.read(stream);
                if (image == null) throw new IOException("PNG inválido");
                images.add(image);
            } catch (IOException exception) {
                Logger.getLogger(WindowIcons.class.getName()).warning(
                        "Ícone de " + size + " px: " + exception.getMessage());
            }
        }
        return List.copyOf(images);
    }
}

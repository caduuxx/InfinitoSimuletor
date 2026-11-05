package br.com.infinitorpg.model;

import com.jme3.asset.AssetManager;
import com.jme3.material.Material;
import com.jme3.material.RenderState;
import com.jme3.math.FastMath;
import com.jme3.renderer.queue.RenderQueue;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.shape.Quad;
import com.jme3.texture.Image;
import com.jme3.texture.Texture;
import com.jme3.texture.Texture2D;
import com.jme3.texture.image.ColorSpace;
import com.jme3.util.BufferUtils;

import javax.imageio.ImageIO;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.file.Path;

public final class ImageObject extends Node {

    public enum Orientation {
        STANDING,
        FLOOR
    }

    private final Path imagePath;
    private final Orientation orientation;

    public ImageObject(
            AssetManager assets,
            String name,
            Path imagePath,
            float height,
            Orientation orientation
    ) throws IOException {
        super(name);

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "Informe o nome do objeto."
            );
        }

        if (!Float.isFinite(height) || height <= 0f || height > 50f) {
            throw new IllegalArgumentException(
                    "O tamanho deve ser maior que zero e até 50 metros."
            );
        }

        if (orientation == null) {
            throw new IllegalArgumentException(
                    "Informe a orientação da imagem."
            );
        }

        this.imagePath = imagePath;
        this.orientation = orientation;

        var bitmap = ImageIO.read(imagePath.toFile());

        if (bitmap == null) {
            throw new IOException("Não foi possível ler o PNG.");
        }

        int imageWidth = bitmap.getWidth();
        int imageHeight = bitmap.getHeight();

        if (imageWidth > 4096 || imageHeight > 4096) {
            throw new IOException(
                    "Use imagens com até 4096 pixels por lado."
            );
        }

        float width = height * ((float) imageWidth / imageHeight);

        ByteBuffer pixels = BufferUtils.createByteBuffer(
                imageWidth * imageHeight * 4
        );

        for (int y = imageHeight - 1; y >= 0; y--) {
            for (int x = 0; x < imageWidth; x++) {
                int argb = bitmap.getRGB(x, y);

                pixels.put((byte) (argb >> 16));
                pixels.put((byte) (argb >> 8));
                pixels.put((byte) argb);
                pixels.put((byte) (argb >> 24));
            }
        }

        pixels.flip();

        Image image = new Image(
                Image.Format.RGBA8,
                imageWidth,
                imageHeight,
                pixels,
                ColorSpace.sRGB
        );

        Texture2D texture = new Texture2D(image);
        texture.setMagFilter(Texture.MagFilter.Bilinear);
        texture.setMinFilter(Texture.MinFilter.BilinearNoMipMaps);
        texture.setWrap(Texture.WrapMode.EdgeClamp);

        Geometry plane = new Geometry(
                "Imagem do objeto",
                new Quad(width, height)
        );

        Material material = new Material(
                assets,
                "Common/MatDefs/Misc/Unshaded.j3md"
        );

        material.setTexture("ColorMap", texture);
        material.setFloat("AlphaDiscardThreshold", 0.05f);

        material.getAdditionalRenderState().setBlendMode(
                RenderState.BlendMode.Alpha
        );

        material.getAdditionalRenderState().setFaceCullMode(
                RenderState.FaceCullMode.Off
        );

        material.getAdditionalRenderState().setDepthWrite(false);

        plane.setMaterial(material);
        plane.setQueueBucket(RenderQueue.Bucket.Transparent);

        if (orientation == Orientation.FLOOR) {
            // Centraliza a imagem no plano XZ.
            plane.rotate(-FastMath.HALF_PI, 0f, 0f);

            // Pequeno afastamento para não disputar pixels com o chão.
            plane.setLocalTranslation(
                    -width / 2f,
                    0.025f,
                    height / 2f
            );
        } else {
            // Base no chão, orientação fixa, sem seguir a câmera.
            plane.setLocalTranslation(
                    -width / 2f,
                    0.025f,
                    0f
            );
        }

        attachChild(plane);
    }

    public Path imagePath() {
        return imagePath;
    }

    public Orientation orientation() {
        return orientation;
    }
}
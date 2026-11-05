package br.com.infinitorpg.token;

import com.jme3.asset.AssetManager;
import com.jme3.font.BitmapText;
import com.jme3.material.Material;
import com.jme3.material.RenderState;
import com.jme3.math.ColorRGBA;
import com.jme3.math.FastMath;
import com.jme3.renderer.queue.RenderQueue;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.control.BillboardControl;
import com.jme3.scene.shape.Cylinder;
import com.jme3.scene.shape.Quad;
import com.jme3.texture.Image;
import com.jme3.texture.Texture2D;
import com.jme3.texture.image.ColorSpace;
import com.jme3.util.BufferUtils;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.file.Path;

public final class CharacterToken extends Node {

    private static final ColorRGBA BASE_NORMAL =
            new ColorRGBA(0.12f, 0.15f, 0.19f, 1f);

    private static final ColorRGBA BASE_SELECTED =
            new ColorRGBA(0.20f, 0.85f, 0.45f, 1f);

    private final TokenDefinition definition;

    private final Material baseMaterial;
    private final BitmapText nameLabel;

    public CharacterToken(
            AssetManager assets,
            TokenDefinition definition,
            Path imagePath
    ) throws IOException {
        super(definition.name());

        this.definition = definition;

        BufferedImage original = ImageIO.read(imagePath.toFile());

        if (original == null) {
            throw new IOException(
                    "Não foi possível ler a imagem do token."
            );
        }

        BufferedImage cropped = cropTransparentMargins(original);

        float height = definition.height();
        float width = height
                * ((float) cropped.getWidth() / cropped.getHeight());

        Texture2D texture = createTexture(cropped);

        /*
         * Só o desenho e o nome acompanham a câmera.
         * A base permanece horizontal no chão.
         */
        Node visual = new Node("Visual do personagem");

        BillboardControl billboard = new BillboardControl();
        billboard.setAlignment(BillboardControl.Alignment.AxialY);

        visual.addControl(billboard);

        Geometry sprite = createSprite(
                assets,
                texture,
                width,
                height
        );

        visual.attachChild(sprite);

        nameLabel = createNameLabel(assets, height);
        visual.attachChild(nameLabel);

        baseMaterial = createBaseMaterial(assets);

        Geometry base = createBase();
        base.setMaterial(baseMaterial);

        attachChild(base);
        attachChild(visual);
    }

    private Geometry createSprite(
            AssetManager assets,
            Texture2D texture,
            float width,
            float height
    ) {
        Geometry sprite = new Geometry(
                "Imagem do personagem",
                new Quad(width, height)
        );

        // O centro horizontal fica na origem e os pés ficam no chão.
        sprite.setLocalTranslation(
                -width / 2f,
                0.025f,
                0f
        );

        Material material = new Material(
                assets,
                "Common/MatDefs/Misc/Unshaded.j3md"
        );

        material.setTexture("ColorMap", texture);
        material.setColor("Color", ColorRGBA.White);
        material.setFloat("AlphaDiscardThreshold", 0.05f);

        material.getAdditionalRenderState().setBlendMode(
                RenderState.BlendMode.Alpha
        );

        material.getAdditionalRenderState().setFaceCullMode(
                RenderState.FaceCullMode.Off
        );

        // Evita que o retângulo transparente bloqueie outros sprites.
        material.getAdditionalRenderState().setDepthWrite(false);

        sprite.setMaterial(material);

        sprite.setQueueBucket(
                RenderQueue.Bucket.Transparent
        );

        return sprite;
    }

    private BitmapText createNameLabel(
            AssetManager assets,
            float height
    ) {
        BitmapText label = new BitmapText(
                assets.loadFont("Interface/Fonts/Default.fnt")
        );

        label.setText(definition.name());
        label.setSize(0.18f);
        label.setColor(ColorRGBA.White);

        label.setLocalTranslation(
                -label.getLineWidth() / 2f,
                height + 0.32f,
                0.01f
        );

        return label;
    }

    private Material createBaseMaterial(AssetManager assets) {
        Material material = new Material(
                assets,
                "Common/MatDefs/Misc/Unshaded.j3md"
        );

        material.setColor("Color", BASE_NORMAL.clone());

        return material;
    }

    private Geometry createBase() {
        /*
         * Cylinder é criado ao longo do eixo Z.
         * A rotação coloca sua altura ao longo do eixo Y.
         */
        Cylinder mesh = new Cylinder(
                2,
                48,
                0.35f,
                0.025f,
                true
        );

        Geometry base = new Geometry(
                "Base do personagem",
                mesh
        );

        base.rotate(FastMath.HALF_PI, 0f, 0f);
        base.setLocalTranslation(0f, 0.015f, 0f);

        return base;
    }

    private Texture2D createTexture(BufferedImage bitmap) {
        int width = bitmap.getWidth();
        int height = bitmap.getHeight();

        ByteBuffer pixels = BufferUtils.createByteBuffer(
                width * height * 4
        );

        // A textura recebe as linhas de baixo para cima.
        for (int y = height - 1; y >= 0; y--) {
            for (int x = 0; x < width; x++) {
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
                width,
                height,
                pixels,
                ColorSpace.sRGB
        );

        Texture2D texture = new Texture2D(image);

        texture.setMagFilter(
                com.jme3.texture.Texture.MagFilter.Bilinear
        );

        texture.setMinFilter(
                com.jme3.texture.Texture.MinFilter.BilinearNoMipMaps
        );

        texture.setWrap(
                com.jme3.texture.Texture.WrapMode.EdgeClamp
        );

        return texture;
    }

    private BufferedImage cropTransparentMargins(
            BufferedImage original
    ) throws IOException {
        int minX = original.getWidth();
        int minY = original.getHeight();

        int maxX = -1;
        int maxY = -1;

        for (int y = 0; y < original.getHeight(); y++) {
            for (int x = 0; x < original.getWidth(); x++) {
                int alpha = (original.getRGB(x, y) >>> 24) & 0xff;

                if (alpha > 0) {
                    minX = Math.min(minX, x);
                    minY = Math.min(minY, y);

                    maxX = Math.max(maxX, x);
                    maxY = Math.max(maxY, y);
                }
            }
        }

        if (maxX < minX || maxY < minY) {
            throw new IOException(
                    "A imagem está totalmente transparente."
            );
        }

        return original.getSubimage(
                minX,
                minY,
                maxX - minX + 1,
                maxY - minY + 1
        );
    }

    public TokenDefinition definition() {
        return definition;
    }

    public void selected(boolean selected) {
        baseMaterial.setColor(
                "Color",
                selected
                        ? BASE_SELECTED.clone()
                        : BASE_NORMAL.clone()
        );

        nameLabel.setColor(
                selected
                        ? BASE_SELECTED.clone()
                        : ColorRGBA.White
        );
    }
}
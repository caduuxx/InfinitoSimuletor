package br.com.infinitorpg.token;

import com.jme3.asset.AssetManager;
import com.jme3.font.BitmapText;
import com.jme3.material.Material;
import com.jme3.material.RenderState;
import com.jme3.math.ColorRGBA;
import com.jme3.math.FastMath;
import com.jme3.math.Vector3f;
import com.jme3.renderer.queue.RenderQueue;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.control.BillboardControl;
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

    public enum NameMode { SELECTED, ALWAYS, HIDDEN }

    private final TokenDefinition definition;
    private final boolean alternate;
    private final boolean down;
    private final String variant;
    private boolean namesVisible = true;
    private final Geometry base;
    private final Geometry sprite;
    private Geometry rearSprite;
    private final BitmapText nameLabel;
    private boolean selected;
    private NameMode nameMode = NameMode.SELECTED;
    private float baseWidth = .7f;
    private boolean hiddenFromTv;
    private String marker = "";
    private String displayName;

    public CharacterToken(
            AssetManager assets,
            TokenDefinition definition,
            Path imagePath
    ) throws IOException {
        this(assets, definition, imagePath, false);
    }

    public CharacterToken(AssetManager assets, TokenDefinition definition, Path imagePath,
                          boolean alternate) throws IOException {
        this(assets, definition, imagePath, alternate, false);
    }

    public CharacterToken(AssetManager assets, TokenDefinition definition, Path imagePath,
                          boolean alternate, boolean down) throws IOException {
        this(assets, definition, imagePath, alternate, down, null);
    }

    public CharacterToken(AssetManager assets, TokenDefinition definition, Path imagePath,
                          boolean alternate, boolean down, String variant) throws IOException {
        super(definition.name());
        this.variant = variant;
        this.down = down;
        this.alternate = alternate;

        this.definition = definition;
        displayName = definition.name();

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

        sprite = createSprite(
                assets,
                texture,
                width,
                height
        );

        if (down) {
            float factor = height / Math.max(width, height);
            sprite.setLocalScale(factor);
            sprite.rotate(-FastMath.HALF_PI, 0f, 0f);
            sprite.setLocalTranslation(-width * factor / 2f, .035f, height * factor / 2f);
            attachChild(sprite);
        } else {
            visual.attachChild(sprite);
        }

        nameLabel = createNameLabel(assets, height);
        visual.attachChild(nameLabel);

        base = createBase();
        base.setMaterial(createBaseMaterial(assets));
        configure(nameMode, baseWidth, hiddenFromTv, marker);

        attachChild(base);
        attachChild(visual);
        Path rear = TokenRepository.rearPath(imagePath, definition);
        if (!down && java.nio.file.Files.isRegularFile(rear)) {
            try {
                rearVisual(assets, rear);
            } catch (IOException exception) {
                java.util.logging.Logger.getLogger(CharacterToken.class.getName()).log(
                        java.util.logging.Level.WARNING, "PNG traseiro indisponível de " + definition.name(), exception);
            }
        }
    }

    public void rearVisual(AssetManager assets, Path path) throws IOException {
        if (down) return;
        Geometry replacement = null;
        if (path != null) {
            var image = ImageIO.read(path.toFile());
            if (image == null) throw new IOException("PNG traseiro inválido.");
            var cropped = cropTransparentMargins(image);
            float height = definition.height();
            replacement = createSprite(assets, createTexture(cropped),
                    height * cropped.getWidth() / cropped.getHeight(), height);
            replacement.setName("Visual traseiro");
            replacement.getMaterial().setColor("Color", sprite.getMaterial().getParamValue("Color"));
            replacement.setCullHint(CullHint.Always);
        }
        if (rearSprite != null) rearSprite.removeFromParent();
        rearSprite = replacement;
        if (rearSprite != null) ((Node) sprite.getParent()).attachChild(rearSprite);
        sprite.setCullHint(CullHint.Inherit);
    }

    public static float heading(CharacterToken token) {
        var facing = token.getLocalRotation().mult(Vector3f.UNIT_Z);
        return FastMath.atan2(facing.x, facing.z);
    }

    public void faceCamera(Vector3f cameraPosition) {
        if (rearSprite == null) return;
        var offset = cameraPosition.subtract(getWorldTranslation());
        var front = getWorldRotation().mult(Vector3f.UNIT_Z);
        boolean rear = front.dot(offset) < -.001f;
        sprite.setCullHint(rear ? CullHint.Always : CullHint.Inherit);
        rearSprite.setCullHint(rear ? CullHint.Inherit : CullHint.Always);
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
        label.setSize(0.11f);
        label.setColor(ColorRGBA.White);

        label.setLocalTranslation(
                -label.getLineWidth() / 2f,
                height + 0.19f,
                0.01f
        );

        return label;
    }

    private Material createBaseMaterial(AssetManager assets) {
        Material material = new Material(
                assets,
                "Common/MatDefs/Misc/Unshaded.j3md"
        );

        material.getAdditionalRenderState().setFaceCullMode(RenderState.FaceCullMode.Off);
        material.setColor("Color", new ColorRGBA(.32f, .82f, .95f, 1f));

        return material;
    }

    private Geometry createBase() {
        int segments = 64;
        float[] vertices = new float[segments * 6];
        int[] indices = new int[segments * 6];
        for (int i = 0; i < segments; i++) {
            float angle = FastMath.TWO_PI * i / segments;
            float x = FastMath.cos(angle);
            float z = FastMath.sin(angle);
            int offset = i * 6;
            vertices[offset] = x * .35f;
            vertices[offset + 2] = z * .35f;
            vertices[offset + 3] = x * .325f;
            vertices[offset + 5] = z * .325f;
            int outer = i * 2;
            int next = (outer + 2) % (segments * 2);
            indices[offset] = outer;
            indices[offset + 1] = outer + 1;
            indices[offset + 2] = next;
            indices[offset + 3] = next;
            indices[offset + 4] = outer + 1;
            indices[offset + 5] = next + 1;
        }
        var mesh = new com.jme3.scene.Mesh();
        mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.Position, 3, vertices);
        mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.Index, 3, indices);
        mesh.updateBound();
        var ring = new Geometry("Anel de seleção", mesh);
        ring.setLocalTranslation(0f, .015f, 0f);
        return ring;
    }

    public static void validateTexture(Path path) throws IOException {
        if (java.nio.file.Files.size(path) > 25L * 1024 * 1024) throw new IOException("Limite de 25 MB.");
        try (var input = ImageIO.createImageInputStream(path.toFile())) {
            if (input == null) throw new IOException("PNG inválido.");
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw new IOException("PNG inválido.");
            var reader = readers.next();
            try {
                reader.setInput(input);
                if (!reader.getFormatName().equalsIgnoreCase("png") || reader.getWidth(0) > 4096
                        || reader.getHeight(0) > 4096) throw new IOException("Escolha um PNG de até 4096 px por lado.");
            } finally {
                reader.dispose();
            }
        }
    }

    public static Texture2D loadTexture(Path path) throws IOException {
        validateTexture(path);
        var bitmap = ImageIO.read(path.toFile());
        if (bitmap == null) throw new IOException("PNG inválido.");
        return createTexture(bitmap);
    }

    public static Texture2D createTexture(BufferedImage bitmap) {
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

    private static BufferedImage cropTransparentMargins(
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

    public boolean alternate() {
        return alternate;
    }

    public static Texture2D thumbnail(Path path) throws IOException {
        BufferedImage source = ImageIO.read(path.toFile());
        if (source == null) throw new IOException("PNG inválido.");
        source = cropTransparentMargins(source);
        float scale = Math.min(96f / source.getWidth(), 96f / source.getHeight());
        var image = new BufferedImage(Math.max(1, Math.round(scale * source.getWidth())),
                Math.max(1, Math.round(scale * source.getHeight())), BufferedImage.TYPE_INT_ARGB);
        var graphics = image.createGraphics();
        try {
            graphics.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION,
                    java.awt.RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            graphics.drawImage(source, 0, 0, image.getWidth(), image.getHeight(), null);
        } finally {
            graphics.dispose();
        }
        return createTexture(image);
    }

    public TokenDefinition definition() {
        return definition;
    }

    public void selected(boolean selected) {
        this.selected = selected;
        base.setCullHint(selected ? CullHint.Inherit : CullHint.Always);
        nameLabel.setCullHint(namesVisible && (nameMode == NameMode.ALWAYS || selected && nameMode == NameMode.SELECTED)
                ? CullHint.Inherit : CullHint.Always);
    }

    public boolean down() { return down; }
    public String variant() { return variant; }

    public void namesVisible(boolean visible) {
        namesVisible = visible;
        selected(selected);
    }

    public NameMode nameMode() { return nameMode; }
    public float baseWidth() { return baseWidth; }
    public boolean hiddenFromTv() { return hiddenFromTv; }
    public String marker() { return marker; }

    public void useDepthMist(boolean enabled) {
        sprite.getMaterial().getAdditionalRenderState().setDepthWrite(enabled);
        if (rearSprite != null) rearSprite.getMaterial().getAdditionalRenderState().setDepthWrite(enabled);
    }

    public void preview(boolean enabled) {
        var tint = new ColorRGBA(1f, 1f, 1f, enabled ? .55f : 1f);
        sprite.getMaterial().setColor("Color", tint);
        if (rearSprite != null) rearSprite.getMaterial().setColor("Color", tint);
    }

    public String displayName() { return displayName; }

    public void displayName(String name) {
        displayName = name == null || name.isBlank() ? definition.name() : name;
        configure(nameMode, baseWidth, hiddenFromTv, marker);
    }

    public void configure(NameMode mode, float width, boolean hiddenFromTv, String marker) {
        nameMode = mode == null ? NameMode.SELECTED : mode;
        baseWidth = Float.isFinite(width) && width > 0 ? width : .7f;
        this.hiddenFromTv = hiddenFromTv;
        this.marker = marker == null ? "" : marker;
        base.setLocalScale(baseWidth / (.7f * getLocalScale().x), 1f,
                baseWidth / (.7f * getLocalScale().x));
        nameLabel.setText(displayName + (this.marker.isEmpty() ? "" : " · " + this.marker));
        nameLabel.setLocalTranslation(-nameLabel.getLineWidth() / 2f,
                (down ? .35f : definition.height() + .19f), .01f);
        selected(selected);
    }
}

package br.com.infinitorpg.model;

import com.jme3.asset.AssetManager;
import com.jme3.scene.Node;
import com.jme3.scene.Geometry;
import com.jme3.scene.Mesh;
import com.jme3.scene.VertexBuffer;
import com.jme3.scene.shape.Box;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;

public final class RoofPanel extends Node {
    public enum Style { LEGACY, GABLE, FLAT }

    private final Style style;
    private final float width;
    private final float depth;
    private final float thickness;

    public RoofPanel(AssetManager assets, String name, float width, float depth, float thickness) {
        this(assets, name, width, depth, thickness, Style.LEGACY);
    }

    public RoofPanel(AssetManager assets, String name, float width, float depth, float thickness, Style style) {
        super(name);
        this.style = style;
        this.width = width;
        this.depth = depth;
        this.thickness = thickness;
        switch (style) {
            case LEGACY -> attachChild(new WallSegment(assets, name, width, thickness, depth));
            case GABLE -> buildGable(assets);
            case FLAT -> buildFlat(assets);
        }
        if (style != Style.LEGACY) setShadowMode(com.jme3.renderer.queue.RenderQueue.ShadowMode.CastAndReceive);
    }

    private void buildGable(AssetManager assets) {
        float halfDepth = depth * .5f;
        float rise = halfDepth * .60f;
        float pitch = (float) Math.atan2(rise, halfDepth);
        float slope = (float) Math.hypot(rise, halfDepth);
        var slate = material(assets, .16f, .20f, .24f);
        var seam = material(assets, .105f, .132f, .16f);
        var timber = material(assets, .38f, .27f, .18f);
        for (int side : new int[]{-1, 1}) {
            var tiles = new Node("Água do telhado");
            tiles.setLocalTranslation(0, rise * .5f, side * depth * .25f);
            tiles.rotate(side * pitch, 0f, 0f);
            tiles.attachChild(box("Cobertura", slate, width, thickness, slope + .04f, 0, 0, 0));
            tiles.attachChild(box("Beiral", timber, width + .05f, thickness * .66f,
                    .10f, 0f, -thickness * .48f, side * slope * .5f));
            int stripes = Math.max(3, (int) (width / .54f));
            for (int column = 1; column < stripes; column++) {
                float x = width * (column / (float) stripes - .5f);
                tiles.attachChild(box("Junta", seam, .025f, .035f, slope, x, thickness * .55f, 0));
            }
            attachChild(tiles);
            attachChild(gableEnd(timber, side, halfDepth, rise));
        }
        attachChild(box("Cumeeira", seam, width + .10f, thickness * .76f, .22f, 0, rise, 0));
    }

    private Geometry gableEnd(Material material, int side, float span, float rise) {
        float x = side * (width * .5f - .20f);
        var mesh = new Mesh();
        mesh.setBuffer(VertexBuffer.Type.Position, 3, new float[]{x, 0, -span, x, rise, 0, x, 0, span});
        mesh.setBuffer(VertexBuffer.Type.Index, 3, side > 0 ? new int[]{0, 1, 2} : new int[]{2, 1, 0});
        mesh.setBuffer(VertexBuffer.Type.Normal, 3, new float[]{side, 0, 0, side, 0, 0, side, 0, 0});
        mesh.setBuffer(VertexBuffer.Type.TexCoord, 2, new float[]{0, 0, .5f, 1, 1, 0});
        mesh.updateBound();
        var geometry = new Geometry("Frontão triangular", mesh);
        geometry.setMaterial(material);
        return geometry;
    }

    private void buildFlat(AssetManager assets) {
        var concrete = material(assets, .32f, .34f, .35f);
        var trim = material(assets, .52f, .51f, .47f);
        attachChild(box("Laje", concrete, width, thickness, depth, 0, thickness * .5f, 0));
        for (int side : new int[]{-1, 1}) {
            attachChild(box("Platibanda", trim, width, .24f, .14f, 0, thickness + .12f,
                    side * (depth * .5f - .07f)));
            attachChild(box("Platibanda", trim, .14f, .24f, Math.max(.08f, depth - .28f),
                    side * (width * .5f - .07f), thickness + .12f, 0));
        }
    }

    private static Geometry box(String name, Material material, float width, float height, float depth,
                                float x, float y, float z) {
        var geometry = new Geometry(name, new Box(width * .5f, height * .5f, depth * .5f));
        geometry.setLocalTranslation(x, y, z);
        geometry.setMaterial(material);
        return geometry;
    }

    private static Material material(AssetManager assets, float red, float green, float blue) {
        var material = new Material(assets, "Common/MatDefs/Light/Lighting.j3md");
        var color = new ColorRGBA(red, green, blue, 1);
        material.setBoolean("UseMaterialColors", true);
        material.setColor("Ambient", color);
        material.setColor("Diffuse", color);
        return material;
    }

    public Style style() { return style; }
    public float width() { return width; }
    public float depth() { return depth; }
    public float thickness() { return thickness; }
}

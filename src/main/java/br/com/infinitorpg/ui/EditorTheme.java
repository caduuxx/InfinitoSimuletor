package br.com.infinitorpg.ui;

import com.jme3.asset.AssetManager;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;

public final class EditorTheme {
    private EditorTheme() {}

    public static Material surface(AssetManager assetManager, Node target,
                                   float x, float y, float width, float height, float layer,
                                   float radius, ColorRGBA color) {
        var mesh = new com.jme3.scene.Mesh();
        mesh.setMode(com.jme3.scene.Mesh.Mode.TriangleFan);
        float[] vertices = new float[26 * 3];
        vertices[0] = width / 2;
        vertices[1] = height / 2;
        for (int corner = 0; corner < 4; corner++) {
            float cx = corner == 0 || corner == 3 ? width - radius : radius;
            float cy = corner < 2 ? height - radius : radius;
            for (int point = 0; point < 6; point++) {
                double angle = (corner + point / 5.0) * Math.PI / 2;
                int offset = (1 + corner * 6 + point) * 3;
                vertices[offset] = cx + radius * (float) Math.cos(angle);
                vertices[offset + 1] = cy + radius * (float) Math.sin(angle);
            }
        }
        System.arraycopy(vertices, 3, vertices, 75, 3);
        mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.Position, 3, vertices);
        mesh.updateBound();
        var geometry = new Geometry("Painel arredondado", mesh);
        var material = new Material(assetManager, "Common/MatDefs/Misc/Unshaded.j3md");
        material.setColor("Color", color);
        geometry.setMaterial(material);
        geometry.setLocalTranslation(x, y, layer);
        target.attachChild(geometry);
        return material;
    }
}

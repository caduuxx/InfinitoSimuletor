package br.com.infinitorpg.model;

import com.jme3.asset.AssetManager;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.FastMath;
import com.jme3.math.Vector3f;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.shape.Box;

public final class InteractiveDoor extends Node {
    public enum State { CLOSED, OPEN, LOCKED }

    private final Node leaf = new Node("Folha da porta");
    private final float width;
    private final float height;
    private final float thickness;
    private final boolean reverse;
    private State state;

    public InteractiveDoor(AssetManager assets, String name, float width, float height, float thickness,
                           boolean reverse, State state) {
        super(name);
        this.width = width;
        this.height = height;
        this.thickness = thickness;
        this.reverse = reverse;

        var panel = new Geometry("Madeira", new Box(width / 2, height / 2, thickness / 2));
        panel.setLocalTranslation(width / 2, height / 2, 0);
        panel.setMaterial(material(assets, new ColorRGBA(.34f, .16f, .075f, 1f)));
        leaf.attachChild(panel);

        var handle = new Geometry("Maçaneta", new Box(.065f, .025f, thickness / 2 + .035f));
        handle.setLocalTranslation(width - .12f, height * .48f, 0);
        handle.setMaterial(material(assets, new ColorRGBA(.60f, .42f, .17f, 1f)));
        leaf.attachChild(handle);
        attachChild(leaf);
        state(state);
    }

    private static Material material(AssetManager assets, ColorRGBA color) {
        var material = new Material(assets, "Common/MatDefs/Light/Lighting.j3md");
        material.setBoolean("UseMaterialColors", true);
        material.setColor("Diffuse", color);
        material.setColor("Ambient", color);
        return material;
    }

    public void state(State value) {
        state = value == null ? State.CLOSED : value;
        leaf.setLocalRotation(new com.jme3.math.Quaternion().fromAngleAxis(
                state == State.OPEN ? openAngle() : 0, Vector3f.UNIT_Y));
    }

    private float openAngle() {
        return (reverse ? -1 : 1) * FastMath.HALF_PI;
    }

    public boolean occupiesSwing(Vector3f feet, float radius) {
        Vector3f local = worldToLocal(feet, null);
        float padding = Math.max(.08f, radius) / Math.min(Math.abs(getWorldScale().x), Math.abs(getWorldScale().z));
        if (local.y < -.65f || local.y > height) return false;
        // A quarter-circle sector expanded by the token footprint.
        float lateral = reverse ? local.z : -local.z;
        return local.x >= -padding && lateral >= -padding
                && FastMath.sqrt(local.x * local.x + lateral * lateral) <= width + padding;
    }

    public float width() { return width; }
    public float height() { return height; }
    public float thickness() { return thickness; }
    public boolean reverse() { return reverse; }
    public State state() { return state; }
}

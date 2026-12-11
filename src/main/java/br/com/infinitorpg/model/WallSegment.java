package br.com.infinitorpg.model;

import com.jme3.asset.AssetManager;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.shape.Box;

public final class WallSegment extends Node {

    private float length;
    private float height;
    private float thickness;

    public WallSegment(
            AssetManager assets,
            String name,
            float length,
            float height,
            float thickness
    ) {
        super(name);

        if (!Float.isFinite(length)
                || !Float.isFinite(height)
                || !Float.isFinite(thickness)
                || length <= 0f
                || height <= 0f
                || thickness <= 0f) {
            throw new IllegalArgumentException(
                    "As dimensões da parede devem ser positivas."
            );
        }

        this.length = length;
        this.height = height;
        this.thickness = thickness;

        Geometry geometry = new Geometry(
                "Geometria da parede",
                new Box(
                        length / 2f,
                        height / 2f,
                        thickness / 2f
                )
        );

        Material material = new Material(
                assets,
                "Common/MatDefs/Light/Lighting.j3md"
        );

        ColorRGBA color = new ColorRGBA(
                0.66f, 0.64f, 0.59f, 1f
        );

        material.setBoolean("UseMaterialColors", true);
        material.setColor("Diffuse", color);
        material.setColor("Ambient", color);

        geometry.setMaterial(material);
        geometry.setLocalTranslation(0f, height / 2f, 0f);

        attachChild(geometry);
    }

    public void resize(float length, float height, float thickness) {
        this.length = length;
        this.height = height;
        this.thickness = thickness;
        var geometry = (Geometry) getChild(0);
        geometry.setMesh(new Box(length / 2, height / 2, thickness / 2));
        geometry.setLocalTranslation(0, height / 2, 0);
    }

    public float length() {
        return length;
    }

    public float height() {
        return height;
    }

    public float thickness() {
        return thickness;
    }
}
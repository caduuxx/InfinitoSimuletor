package br.com.infinitorpg.scene;

import com.jme3.asset.AssetManager;
import com.jme3.asset.TextureKey;
import com.jme3.bounding.BoundingSphere;
import com.jme3.material.Material;
import com.jme3.math.Vector3f;
import com.jme3.renderer.queue.RenderQueue;
import com.jme3.scene.Geometry;
import com.jme3.scene.Spatial;
import com.jme3.scene.shape.Sphere;
import com.jme3.texture.Texture;

import java.util.EnumMap;

public final class TexturedSky {
    private float transitionSeconds = 1.5f;
    private final AssetManager assets;
    private final Material material;
    private final Geometry geometry;
    private final EnumMap<EnvironmentSettings.Sky, Texture> textures =
            new EnumMap<>(EnvironmentSettings.Sky.class);
    private EnvironmentSettings.Sky current;
    private float progress = 1f;
    private float flash;

    public TexturedSky(AssetManager assets) {
        this.assets = assets;
        material = new Material(assets, "Shaders/TexturedSky.j3md");
        geometry = new Geometry("Céu", new Sphere(16, 32, 1f));
        geometry.setMaterial(material);
        geometry.setQueueBucket(RenderQueue.Bucket.Sky);
        geometry.setShadowMode(RenderQueue.ShadowMode.Off);
        geometry.setCullHint(Spatial.CullHint.Never);
        geometry.setModelBound(new BoundingSphere(Float.POSITIVE_INFINITY, Vector3f.ZERO));
        material.setFloat("Flash", 0f);
    }

    public Geometry geometry() { return geometry; }

    public void show(EnvironmentSettings.Sky sky, boolean smooth) {
        show(sky, smooth ? 1.5f : 0f);
    }

    public void show(EnvironmentSettings.Sky sky, float seconds) {
        if (sky == current && seconds > 0f) return;
        transitionSeconds = seconds;
        Texture next = texture(sky);
        boolean fade = seconds > 0f && current != null;
        material.setTexture("PreviousSky", fade ? texture(current) : next);
        material.setTexture("CurrentSky", next);
        current = sky;
        progress = fade ? 0f : 1f;
        material.setFloat("Progress", progress);
    }

    public void flash() {
        flash = .28f;
        material.setFloat("Flash", .55f);
    }

    public void update(float tpf) {
        if (progress < 1f) {
            progress = Math.min(1f, progress + tpf / transitionSeconds);
            material.setFloat("Progress", progress);
        }
        if (flash > 0f) {
            flash = Math.max(0f, flash - tpf);
            material.setFloat("Flash", .55f * flash / .28f);
        }
    }

    private Texture texture(EnvironmentSettings.Sky sky) {
        return textures.computeIfAbsent(sky, type -> {
            var key = new TextureKey("Sky/" + type.name().toLowerCase(java.util.Locale.ROOT) + ".jpg", true);
            key.setGenerateMips(true);
            Texture texture = assets.loadTexture(key);
            texture.setMinFilter(Texture.MinFilter.Trilinear);
            return texture;
        });
    }
}

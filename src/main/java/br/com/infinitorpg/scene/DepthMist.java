package br.com.infinitorpg.scene;

import com.jme3.asset.AssetManager;
import com.jme3.material.Material;
import com.jme3.light.PointLight;
import com.jme3.math.Vector4f;
import java.util.List;
import com.jme3.math.ColorRGBA;
import com.jme3.post.Filter;
import com.jme3.post.FilterPostProcessor;
import com.jme3.renderer.Camera;
import com.jme3.renderer.RenderManager;
import com.jme3.renderer.ViewPort;

public final class DepthMist extends Filter {
    private Camera camera;
    private Material shader;
    private final ColorRGBA tint = new ColorRGBA(.48f, .55f, .62f, 1);
    private float density;
    private float wind;
    private List<PointLight> fixtures = List.of();
    private final Vector4f[] halos = {new Vector4f(), new Vector4f(), new Vector4f()};

    public DepthMist(AssetManager assets, ViewPort view) {
        super("Neblina com profundidade");
        setEnabled(false);
        var processor = new FilterPostProcessor(assets);
        processor.addFilter(this);
        view.addProcessor(processor);
    }

    public void configure(EnvironmentSettings settings, float wind, List<PointLight> fixtures) {
        this.fixtures = fixtures;
        density = switch (settings.fog()) {
            case AUTO, OFF -> 0f;
            case LIGHT -> .019f;
            case DENSE -> .054f;
            case WHITEOUT -> .155f;
        };
        this.wind = wind;
        switch (settings.preset()) {
            case DAY -> tint.set(.48f, .55f, .62f, 1);
            case DUSK -> tint.set(.31f, .34f, .41f, 1);
            case NIGHT -> tint.set(.18f, .23f, .29f, 1);
        }
        if (isEnabled() != (density > 0)) setEnabled(density > 0);
    }

    @Override protected boolean isRequiresDepthTexture() { return true; }

    @Override protected void initFilter(AssetManager assets, RenderManager manager, ViewPort view, int width, int height) {
        camera = view.getCamera();
        shader = new Material(assets, "Shaders/DepthMist.j3md");
    }

    @Override protected Material getMaterial() {
        shader.setMatrix4("InverseViewProjection", camera.getViewProjectionMatrix().invert());
        shader.setVector3("Eye", camera.getLocation());
        shader.setColor("MistColor", tint);
        shader.setFloat("Density", density);
        shader.setFloat("Wind", wind);
        shader.setBoolean("UseHalos", !fixtures.isEmpty());
        for (int i = 0; i < halos.length; i++) {
            var halo = halos[i];
            if (i < fixtures.size()) {
                var light = fixtures.get(i);
                var position = light.getPosition();
                halo.set(position.x, position.y, position.z, light.getColor().r);
            } else {
                halo.set(0, 0, 0, 0);
            }
            shader.setVector4("Halo" + i, halo);
        }
        return shader;
    }
}

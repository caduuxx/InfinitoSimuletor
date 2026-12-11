package br.com.infinitorpg.scene;

import com.jme3.asset.AssetManager;
import com.jme3.material.Material;
import com.jme3.material.RenderState;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Vector3f;
import com.jme3.renderer.Camera;
import com.jme3.renderer.queue.RenderQueue;
import com.jme3.scene.Geometry;
import com.jme3.scene.Mesh;
import com.jme3.scene.VertexBuffer;
import com.jme3.scene.control.AbstractControl;
import com.jme3.renderer.RenderManager;
import com.jme3.renderer.ViewPort;
import com.jme3.util.BufferUtils;
import java.nio.FloatBuffer;
import java.util.Random;

final class RainEffect extends Geometry {
    private static final int DROP_COUNT = 1250;
    private static final float RADIUS = 22f;
    private final FloatBuffer positions = BufferUtils.createFloatBuffer(DROP_COUNT * 6);
    private final float[] drops = new float[DROP_COUNT * 3];
    private boolean heavy;
    private float wind = .35f;

    void setWind(float wind) { this.wind = wind; }
    private final java.util.function.Supplier<com.jme3.scene.Spatial> structures;
    private final Vector3f localDrop = new Vector3f();

    private float roofHeight(float x, float z) {
        float height = Float.NEGATIVE_INFINITY;
        if (structures.get() instanceof com.jme3.scene.Node objects) {
            for (var child : objects.getChildren()) {
                if (!(child instanceof br.com.infinitorpg.model.RoofPanel roof)) continue;
                roof.worldToLocal(localDrop.set(x, roof.getWorldTranslation().y, z), localDrop);
                if (Math.abs(localDrop.x) <= roof.width() / 2 && Math.abs(localDrop.z) <= roof.depth() / 2) {
                    height = Math.max(height, roof.getWorldTranslation().y + roof.thickness() * roof.getWorldScale().y);
                }
            }
        }
        return height;
    }

    RainEffect(AssetManager assets, Camera camera, java.util.function.Supplier<com.jme3.scene.Spatial> structures) {
        super("Chuva", new Mesh());
        this.structures = structures;
        var random = new Random(9347L);
        for (int i = 0; i < drops.length; i++) drops[i] = random.nextFloat() * 2 * RADIUS - RADIUS;

        getMesh().setMode(Mesh.Mode.Lines);
        getMesh().setBuffer(VertexBuffer.Type.Position, 3, positions);
        getMesh().getBuffer(VertexBuffer.Type.Position).setUsage(VertexBuffer.Usage.Stream);
        setQueueBucket(RenderQueue.Bucket.Transparent);
        setShadowMode(RenderQueue.ShadowMode.Off);
        Material material = new Material(assets, "Common/MatDefs/Misc/Unshaded.j3md");
        material.getAdditionalRenderState().setBlendMode(RenderState.BlendMode.Alpha);
        material.getAdditionalRenderState().setDepthWrite(false);
        setMaterial(material);
        advance(camera.getLocation(), 0f);
        addControl(new AbstractControl() {
            @Override protected void controlUpdate(float tpf) {
                advance(camera.getLocation(), tpf);
            }

            @Override protected void controlRender(RenderManager manager, ViewPort view) {}
        });
    }

    void setHeavy(boolean heavy) {
        this.heavy = heavy;
        getMaterial().setColor("Color", new ColorRGBA(.69f, .80f, .94f, heavy ? .48f : .32f));
    }

    private void advance(Vector3f eye, float tpf) {
        positions.clear();
        float length = heavy ? .72f : .46f;
        float fallSpeed = heavy ? 20f : 14f;
        float drift = wind * (heavy ? 5f : 3f);
        for (int i = 0; i < drops.length; i += 3) {
            float x = drops[i] += drift * tpf;
            float y = drops[i + 1] -= fallSpeed * tpf;
            float z = drops[i + 2];
            x = eye.x + wrap(x - eye.x);
            y = eye.y + wrap(y - eye.y);
            z = eye.z + wrap(z - eye.z);
            if (!heavy && i / 3 % 2 != 0) length = 0f;
            float roof = roofHeight(x, z);
            if (y + length <= roof || length == 0f) {
                positions.put(x).put(y).put(z);
                positions.put(x).put(y).put(z);
            } else {
                positions.put(x).put(Math.max(y, roof)).put(z);
                positions.put(x - length * drift / fallSpeed).put(y + length).put(z);
            }
            length = heavy ? .72f : .46f;
        }
        positions.flip();
        getMesh().getBuffer(VertexBuffer.Type.Position).updateData(positions);
        getMesh().updateBound();
    }

    private static float wrap(float value) {
        float span = RADIUS * 2;
        return value - span * (float) Math.floor((value + RADIUS) / span);
    }
}

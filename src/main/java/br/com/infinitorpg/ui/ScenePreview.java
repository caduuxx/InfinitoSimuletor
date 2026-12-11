package br.com.infinitorpg.ui;

import com.jme3.app.SimpleApplication;
import com.jme3.light.AmbientLight;
import com.jme3.light.DirectionalLight;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Vector3f;
import com.jme3.renderer.Camera;
import com.jme3.renderer.ViewPort;
import com.jme3.scene.Node;
import com.jme3.texture.FrameBuffer;
import com.jme3.texture.Image;
import com.jme3.texture.Texture2D;

public final class ScenePreview {
    private final Node world = new Node("Prévia");
    private final Camera camera = new Camera(768, 432);
    private final Texture2D image = new Texture2D(768, 432, Image.Format.RGBA8);
    private final ViewPort viewport;

    public ScenePreview(SimpleApplication app, String name) {
        viewport = app.getRenderManager().createPreView(name, camera);
        var buffer = new FrameBuffer(768, 432, 1);
        buffer.setDepthTarget(FrameBuffer.FrameBufferTarget.newTarget(Image.Format.Depth));
        buffer.addColorTarget(FrameBuffer.FrameBufferTarget.newTarget(image));
        viewport.setOutputFrameBuffer(buffer);
        viewport.setClearFlags(true, true, true);
        viewport.setBackgroundColor(new ColorRGBA(.028f, .045f, .073f, 1));
        viewport.attachScene(world);
        camera.setFrustumPerspective(42, 768f / 432f, .1f, 600);
        var ambient = new AmbientLight();
        ambient.setColor(new ColorRGBA(.62f, .68f, .77f, 1));
        world.addLight(ambient);
        var key = new DirectionalLight();
        key.setDirection(new Vector3f(-.5f, -1, -.65f).normalizeLocal());
        key.setColor(new ColorRGBA(.82f, .75f, .65f, 1));
        world.addLight(key);
    }

    public void transparentBackground() { viewport.setBackgroundColor(new ColorRGBA(0, 0, 0, 0)); }

    public Node world() { return world; }
    public Camera camera() { return camera; }
    public Texture2D image() { return image; }
    public void show(boolean visible) { viewport.setEnabled(visible); }
    public void update() { world.updateGeometricState(); }
}

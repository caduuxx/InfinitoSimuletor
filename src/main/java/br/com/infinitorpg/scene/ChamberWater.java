package br.com.infinitorpg.scene;

import com.jme3.renderer.RenderManager;
import com.jme3.renderer.ViewPort;
import com.jme3.scene.Geometry;
import com.jme3.scene.VertexBuffer;
import com.jme3.scene.control.AbstractControl;
import com.jme3.util.BufferUtils;

import java.nio.FloatBuffer;

/** Scrolls the repeating water texture without moving the surface or its collision mesh. */
final class ChamberWater extends AbstractControl {
    private final float[] original;
    private final FloatBuffer coordinates;
    private float phase;

    ChamberWater(Geometry geometry) {
        var mesh = geometry.getMesh().clone();
        var source = (FloatBuffer) mesh.getBuffer(VertexBuffer.Type.TexCoord).getDataReadOnly();
        source.rewind();
        original = new float[source.remaining()];
        source.get(original);
        coordinates = BufferUtils.createFloatBuffer(original);
        mesh.clearBuffer(VertexBuffer.Type.TexCoord);
        mesh.setBuffer(VertexBuffer.Type.TexCoord, 2, coordinates);
        mesh.getBuffer(VertexBuffer.Type.TexCoord).setUsage(VertexBuffer.Usage.Dynamic);
        geometry.setMesh(mesh);
    }

    @Override
    protected void controlUpdate(float tpf) {
        phase = (phase + tpf * .23f) % 1f;
        for (int i = 0; i < original.length; i += 2) {
            coordinates.put(i, original[i] - phase);
        }
        var mesh = ((Geometry) spatial).getMesh();
        mesh.getBuffer(VertexBuffer.Type.TexCoord).updateData(coordinates);
    }

    @Override
    protected void controlRender(RenderManager manager, ViewPort view) {}
}

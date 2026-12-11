package br.com.infinitorpg.camera;

import br.com.infinitorpg.scene.GroundScene;
import br.com.infinitorpg.token.CharacterToken;
import br.com.infinitorpg.token.TokenWalk;
import com.jme3.asset.AssetManager;
import com.jme3.input.KeyInput;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.FastMath;
import com.jme3.math.Quaternion;
import com.jme3.math.Vector3f;
import com.jme3.renderer.Camera;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;
import com.jme3.scene.shape.Box;

public final class TokenPossession {
    private final CharacterToken token;
    private final Camera original;
    private final Node body = new Node("Corpo no POV");
    private final Spatial.CullHint visibility;
    private final float height;
    private float yaw;
    private float pitch;
    private final boolean[] movement = new boolean[4];

    public TokenPossession(CharacterToken token, Camera camera, AssetManager assets, Node root) {
        this.token = token;
        original = camera.clone();
        visibility = token.getLocalCullHint();
        height = token.definition().height() * token.getLocalScale().y;
        Vector3f facing = token.getLocalRotation().mult(Vector3f.UNIT_Z);
        yaw = FastMath.atan2(facing.x, facing.z);
        token.setCullHint(Spatial.CullHint.Always);

        var cloth = material(assets, new ColorRGBA(.22f, .24f, .27f, 1));
        var boots = material(assets, new ColorRGBA(.095f, .10f, .12f, 1));
        piece("Tronco", cloth, 0, .68f, .015f, .125f, .16f, .075f);
        for (float side : new float[]{-1, 1}) {
            piece("Braço", cloth, .16f * side, .61f, .045f, .037f, .16f, .043f);
            piece("Perna", cloth, .071f * side, .255f, 0, .06f, .25f, .052f);
            piece("Bota", boots, .071f * side, .039f, .044f, .059f, .039f, .102f);
        }
        body.setLocalScale(height);
        root.attachChild(body);
        positionCamera(camera);
    }

    private static Material material(AssetManager assets, ColorRGBA color) {
        var material = new Material(assets, "Common/MatDefs/Misc/Unshaded.j3md");
        material.setColor("Color", color);
        return material;
    }

    private void piece(String name, Material material, float x, float y, float z, float w, float h, float d) {
        var mesh = new Geometry(name, new Box(w, h, d));
        mesh.setMaterial(material);
        mesh.setLocalTranslation(x, y, z);
        body.attachChild(mesh);
    }

    public void key(int code, boolean pressed) {
        int index = switch (code) {
            case KeyInput.KEY_W -> 0;
            case KeyInput.KEY_S -> 1;
            case KeyInput.KEY_A -> 2;
            case KeyInput.KEY_D -> 3;
            default -> -1;
        };
        if (index >= 0) movement[index] = pressed;
    }

    public void look(int dx, int dy) {
        yaw = (yaw - dx * .003f) % FastMath.TWO_PI;
        pitch = FastMath.clamp(pitch + dy * .003f, -1.54f, 1.54f);
    }

    public void update(Camera camera, float tpf, GroundScene ground, Node objects) {
        var forward = new Vector3f(FastMath.sin(yaw), 0, FastMath.cos(yaw));
        var right = forward.cross(Vector3f.UNIT_Y);
        var delta = forward.mult((movement[0] ? 1 : 0) - (movement[1] ? 1 : 0))
                .addLocal(right.mult((movement[3] ? 1 : 0) - (movement[2] ? 1 : 0)));
        if (delta.lengthSquared() > 0f) {
            delta.normalizeLocal().multLocal(2.1f * Math.min(tpf, .08f));
            var start = token.getLocalTranslation();
            var end = start.add(delta);
            if (ground.contains(end.x, end.z) && !TokenWalk.obstructed(start, end, token.baseWidth(), objects)) {
                token.setLocalTranslation(end);
            }
        }
        token.setLocalRotation(new Quaternion().fromAngleAxis(yaw, Vector3f.UNIT_Y));
        positionCamera(camera);
    }

    private void positionCamera(Camera camera) {
        var feet = token.getLocalTranslation();
        Vector3f forward = new Vector3f(FastMath.sin(yaw), 0, FastMath.cos(yaw));
        // Offset slightly forward so the body becomes visible when looking down.
        camera.setLocation(feet.add(0, height * .93f, 0).addLocal(forward.mult(height * .112f)));
        camera.lookAtDirection(forward.multLocal(FastMath.cos(pitch)).setY(FastMath.sin(pitch)), Vector3f.UNIT_Y);
        body.setLocalTranslation(feet);
        body.setLocalRotation(new Quaternion().fromAngleAxis(yaw, Vector3f.UNIT_Y));
    }

    public Camera originalCamera() { return original; }
    public CharacterToken token() { return token; }
    public boolean hiddenBeforeEntering() { return visibility == Spatial.CullHint.Always; }

    public void finish(Camera camera) {
        body.removeFromParent();
        token.setCullHint(visibility);
        if (camera != null) {
            camera.setLocation(original.getLocation());
            camera.setRotation(original.getRotation());
        }
    }
}

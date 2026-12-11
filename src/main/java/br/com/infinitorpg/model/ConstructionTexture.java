package br.com.infinitorpg.model;

import br.com.infinitorpg.token.CharacterToken;
import com.jme3.asset.AssetManager;
import com.jme3.material.Material;
import com.jme3.scene.Geometry;
import com.jme3.scene.Spatial;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

public final class ConstructionTexture {
    private ConstructionTexture() {}

    private static Path directory() {
        return Path.of(System.getProperty("user.home"), "InfinitoRPG", "textures");
    }

    public static String importPng(Path source) throws IOException {
        CharacterToken.validateTexture(source);
        Files.createDirectories(directory());
        String name = UUID.randomUUID() + ".png";
        Files.copy(source, directory().resolve(name));
        return name;
    }

    public record Patch(String image, float[] corners) {}

    public static final String PATCH_DATA = "constructionPatches";
    private static final com.google.gson.Gson GSON = new com.google.gson.Gson();

    public static void addPatch(AssetManager assets, Spatial object, Patch patch) throws IOException {
        var patches = readPatches(object.getUserData(PATCH_DATA));
        mountPatch(assets, object, patch);
        patches.add(patch);
        object.setUserData(PATCH_DATA, GSON.toJson(patches));
    }

    public static void restorePatches(AssetManager assets, Spatial object, String data) throws IOException {
        for (Patch patch : readPatches(data)) mountPatch(assets, object, patch);
        object.setUserData(PATCH_DATA, data);
    }

    private static java.util.ArrayList<Patch> readPatches(String data) {
        var patches = new java.util.ArrayList<Patch>();
        if (data != null) java.util.Collections.addAll(patches, GSON.fromJson(data, Patch[].class));
        return patches;
    }

    private static void mountPatch(AssetManager assets, Spatial object, Patch patch) throws IOException {
        if (!(object instanceof com.jme3.scene.Node node) || patch.corners() == null
                || patch.corners().length != 12) throw new IOException("Área de textura inválida.");
        var mesh = new com.jme3.scene.Mesh();
        mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.Position, 3, patch.corners());
        mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.TexCoord, 2, new float[]{0,0, 1,0, 1,1, 0,1});
        mesh.setBuffer(com.jme3.scene.VertexBuffer.Type.Index, 3, new int[]{0,1,2, 0,2,3});
        mesh.updateBound();
        var material = new Material(assets, "Common/MatDefs/Misc/Unshaded.j3md");
        material.setTexture("ColorMap", load(patch.image()));
        var state = material.getAdditionalRenderState();
        state.setBlendMode(com.jme3.material.RenderState.BlendMode.Alpha);
        state.setFaceCullMode(com.jme3.material.RenderState.FaceCullMode.Off);
        state.setDepthWrite(false);
        var decal = new Geometry("Textura localizada", mesh);
        decal.setUserData("texturePatch", true);
        decal.setMaterial(material);
        decal.setQueueBucket(com.jme3.renderer.queue.RenderQueue.Bucket.Transparent);
        decal.setShadowMode(com.jme3.renderer.queue.RenderQueue.ShadowMode.Off);
        node.attachChild(decal);
    }

    private static com.jme3.texture.Texture2D load(String name) throws IOException {
        Path path = directory().resolve(name).normalize();
        if (!directory().equals(path.getParent()) || !name.endsWith(".png")) {
            throw new IOException("Caminho de textura inválido.");
        }
        return CharacterToken.loadTexture(path);
    }

    public static void apply(AssetManager assets, Spatial object, String name) throws IOException {
        var texture = load(name);
        object.depthFirstTraversal(spatial -> {
            if (spatial instanceof Geometry geometry && geometry.getUserData("texturePatch") == null) {
                var material = new Material(assets, "Common/MatDefs/Light/Lighting.j3md");
                material.setTexture("DiffuseMap", texture);
                geometry.setMaterial(material);
            }
        });
        object.setUserData("constructionTexture", name);
    }
}

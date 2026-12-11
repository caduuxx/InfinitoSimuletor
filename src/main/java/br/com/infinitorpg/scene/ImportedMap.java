package br.com.infinitorpg.scene;

import br.com.infinitorpg.model.GlbImport;
import br.com.infinitorpg.model.SceneObject;
import br.com.infinitorpg.session.SceneData;
import com.jme3.asset.AssetManager;
import com.jme3.bounding.BoundingBox;
import com.jme3.math.Quaternion;
import com.jme3.math.Vector3f;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

public final class ImportedMap {
    private ImportedMap() {}

    public static Path prepare(Path source) throws IOException {
        Path directory = Path.of(System.getProperty("user.home"), "InfinitoRPG", "models");
        return GlbImport.prepare(source, Files.createDirectories(directory));
    }

    public static MapCatalog.Entry register(AssetManager assets, Path model, String title) throws IOException {
        String fileName = model.getFileName().toString();
        var object = new SceneObject(assets, title, fileName, 1f);
        object.updateGeometricState();
        if (!(object.getWorldBound() instanceof BoundingBox box)
                || !Float.isFinite(box.getExtent(null).lengthSquared())
                || box.getExtent(null).lengthSquared() == 0f) {
            throw new IOException("O GLB precisa conter geometria 3D visível.");
        }

        var target = box.getCenter();
        float distance = Math.max(6f, box.getExtent(null).length() * 3.6f);
        Vector3f direction = new Vector3f(.62f, .85f, 1f).normalizeLocal();
        Vector3f position = target.add(direction.mult(distance));
        Quaternion rotation = new Quaternion().lookAt(direction.negate(), Vector3f.UNIT_Y);
        var camera = new SceneData.CameraData(position.x, position.y, position.z,
                rotation.getX(), rotation.getY(), rotation.getZ(), rotation.getW());
        var terrain = new TerrainSettings(terrainSize(box.getXExtent()), terrainSize(box.getZExtent()),
                TerrainSettings.Surface.DARK, false);
        var placement = new SceneData.ObjectPlacement(SceneData.ObjectType.GLB, title, fileName,
                1f, 0f, .002f, 0f, 0f, 0f, 0f, 1f, 1f, false);
        return MapCatalog.addImported(new SceneData(1, title, camera, true, List.of(),
                List.of(placement), terrain, EnvironmentSettings.defaults()));
    }

    private static int terrainSize(float extent) {
        return 2 * (int) Math.clamp(Math.ceil(extent), 5, 100);
    }
}

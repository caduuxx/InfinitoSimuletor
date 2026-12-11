package br.com.infinitorpg.token;

import br.com.infinitorpg.scene.MapCatalog;
import br.com.infinitorpg.session.SceneData;
import br.com.infinitorpg.session.SceneObjectPersistence;
import br.com.infinitorpg.session.SceneRepository;
import com.jme3.app.SimpleApplication;
import com.jme3.asset.AssetManager;
import com.jme3.asset.DesktopAssetManager;
import com.jme3.math.Quaternion;
import com.jme3.math.Vector3f;
import com.jme3.renderer.Camera;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.nio.file.Files;
import java.util.List;

public class Map13Check {
    private static class Harness extends SimpleApplication {
        private final AssetManager assets = new DesktopAssetManager(true);
        @Override public AssetManager getAssetManager() { return assets; }
        @Override public void simpleInitApp() {}
    }

    private static Vector3f point(float x, float z) {
        return new Vector3f(x, .02f, z);
    }

    private static void route(Node root, boolean blocked, Vector3f from, Vector3f to) {
        if (TokenWalk.obstructed(from, to, .7f, root) != blocked) {
            throw new AssertionError("Colisão inesperada: " + from + " -> " + to);
        }
    }

    private static void walk(AssetManager assets, Node root, Vector3f start,
                             Vector3f waypoint, Vector3f finish) throws Exception {
        var image = Files.createTempFile("map13-token", ".png");
        try {
            ImageIO.write(new BufferedImage(8, 16, BufferedImage.TYPE_INT_RGB), "png", image.toFile());
            var token = new CharacterToken(assets, new TokenDefinition("test", "Teste", "teste.png", 1.8f), image);
            var tokens = new Node("Tokens");
            tokens.attachChild(token);
            token.setLocalTranslation(start);
            var walk = new TokenWalk(assets);
            walk.begin(token);
            walk.add(waypoint, root);
            walk.add(finish, root);
            if (!walk.start(1.4f, root)) throw new AssertionError("Rota de chegada bloqueada.");
            for (int frame = 0; frame < 3000 && walk.token() != null; frame++) {
                var before = token.getLocalTranslation().clone();
                walk.update(1f/60, root, status -> {});
                if (before.distance(token.getLocalTranslation()) > .025f || walk.paused()) {
                    throw new AssertionError("A caminhada parou ou avançou de uma vez.");
                }
            }
            if (walk.token() != null || token.getLocalTranslation().distance(finish) > .001f) {
                throw new AssertionError("O token não chegou ao destino.");
            }
        } finally {
            Files.deleteIfExists(image);
        }
    }

    private static void visible(Camera camera, Vector3f point) {
        var pixel = camera.getScreenCoordinates(point);
        if (pixel.x < 20 || pixel.x > camera.getWidth()-20 || pixel.y < 20
                || pixel.y > camera.getHeight()-20 || pixel.z <= 0 || pixel.z >= 1) {
            throw new AssertionError("Ponto fora da vista inicial: " + point + " -> " + pixel);
        }
    }

    public static void main(String[] args) throws Exception {
        var entry = MapCatalog.entries().stream().filter(e -> e.folder().equals("Mapa13")).findFirst().orElseThrow();
        var scene = MapCatalog.load(entry);
        var app = new Harness();
        var root = new Node("Objetos do cenario");
        app.getRootNode().attachChild(root);
        var persistence = new SceneObjectPersistence(app);
        persistence.replace(persistence.prepare(scene.objects()));
        app.getRootNode().updateLogicalState(.016f);
        app.getRootNode().updateGeometricState();

        var west = point(-6.1f, 7.75f);
        var bridge = point(-6.1f, 3.05f);
        var missing = point(-6.1f, -2.7f);
        var east = point(6.85f, 7.75f);
        var passage = point(6.85f, 2.4f);
        var ritual = point(3.75f, .65f);
        walk(app.getAssetManager(), root, west, bridge, missing);
        walk(app.getAssetManager(), root, east, passage, ritual);
        route(root, true, point(-6.1f, 5), point(-3.7f, 5));
        route(root, true, point(0, 1.6f), point(0, 5));
        route(root, true, point(-6.3f, -1.8f), point(-9.5f, -1.8f));
        route(root, true, point(6.85f, 6.2f), point(9, 6.2f));
        route(root, true, point(6.7f, -.6f), point(8.6f, -.6f));

        var view = scene.camera();
        var camera = new Camera(1920, 1080);
        camera.setFrustumPerspective(45, 16f/9, .1f, 200);
        camera.setLocation(new Vector3f(view.x(), view.y(), view.z()));
        camera.setRotation(new Quaternion(view.rotationX(), view.rotationY(), view.rotationZ(), view.rotationW()));
        for (var point : List.of(west, bridge, missing, east, passage, ritual, point(.1f,-6.55f))) {
            visible(camera, point);
        }

        Spatial intact = root.getChild("Tigela intacta");
        Spatial cracked = root.getChild("Tigela rachada");
        Spatial third = root.getChild("Terceira tigela (nicho lateral)");
        var destination = point(2.774871f, .75f);
        third.setLocalTranslation(destination);
        var rotation = new Quaternion().fromAngleAxis((float) Math.toRadians(30), Vector3f.UNIT_Y);
        cracked.setLocalRotation(rotation);
        intact.removeFromParent();

        var snapshot = new SceneData(scene.version(), scene.name(), scene.camera(), true, List.of(),
                persistence.capture(), scene.terrain(), scene.environment());
        var directory = Files.createTempDirectory("infinito-map13");
        try {
            var repository = new SceneRepository(directory);
            var save = repository.create(snapshot);
            repository.rememberMapSave(entry, save);
            var reopened = new SceneRepository(directory);
            persistence.replace(persistence.prepare(reopened.load(reopened.latestMapSave(entry)).objects()));
            if (root.getChild("Tigela intacta") != null
                    || root.getChild(third.getName()).getLocalTranslation().distance(destination) > .0001f
                    || Math.abs(root.getChild(cracked.getName()).getLocalRotation().dot(rotation)) < .9999f) {
                throw new AssertionError("As alterações das tigelas não foram restauradas.");
            }
        } finally {
            try (var files = Files.list(directory)) {
                for (var file : files.toList()) Files.delete(file);
            }
            Files.delete(directory);
        }
        System.out.println("PASS: catálogo, GLBs, água, rotas, colisões, quadro 16:9 e persistência das tigelas.");
    }
}

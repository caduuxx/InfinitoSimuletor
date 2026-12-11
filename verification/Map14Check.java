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

public class Map14Check {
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
                             Vector3f... points) throws Exception {
        var image = Files.createTempFile("map14-token", ".png");
        try {
            ImageIO.write(new BufferedImage(8, 16, BufferedImage.TYPE_INT_RGB), "png", image.toFile());
            var token = new CharacterToken(assets, new TokenDefinition("test", "Teste", "teste.png", 1.8f), image);
            var tokens = new Node("Tokens");
            tokens.attachChild(token);
            token.setLocalTranslation(start);
            var walk = new TokenWalk(assets);
            walk.begin(token);
            var previous = start;
            for (var point : points) {
                route(root, false, previous, point);
                walk.add(point, root);
                previous = point;
            }
            var finish = points[points.length - 1];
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

    private static Camera camera(SceneData.CameraData view) {
        var camera = new Camera(1920, 1080);
        camera.setFrustumPerspective(45, 16f/9, .1f, 200);
        camera.setLocation(new Vector3f(view.x(), view.y(), view.z()));
        camera.setRotation(new Quaternion(view.rotationX(), view.rotationY(), view.rotationZ(), view.rotationW()));
        return camera;
    }

    public static void main(String[] args) throws Exception {
        var entry = MapCatalog.entries().stream().filter(e -> e.folder().equals("Mapa14")).findFirst().orElseThrow();
        var scene = MapCatalog.load(entry);
        var app = new Harness();
        var root = new Node("Objetos do cenario");
        app.getRootNode().attachChild(root);
        var persistence = new SceneObjectPersistence(app);
        persistence.replace(persistence.prepare(scene.objects()));
        app.getRootNode().updateGeometricState();

        var arrival = point(0, 11.76f);
        var reception = point(-1.51f, 11.05f);
        var hall = point(0, 7.22f);
        var office = point(0, -4.55f);
        walk(app.getAssetManager(), root, arrival, point(0, 11.05f), reception, point(-1.51f, 7.22f), hall,
                point(3.49f, 7.22f), point(3.49f, -.23f), point(0, -.23f), office);
        for (float side : new float[]{-1, 1}) {
            for (float doorway : new float[]{-1.43f, 4.50f}) {
                walk(app.getAssetManager(), root, hall, point(side*8.04f, 7.22f),
                        point(side*8.04f, doorway), point(side*10.65f, doorway));
            }
            route(root, true, point(side*8.03f, 1.1f), point(side*10.10f, 1.1f));
        }
        route(root, true, point(-2.9f, -2.7f), point(-2.9f, -4.55f));
        route(root, true, point(9.97f, -.60f), point(9.97f, 1.48f));

        var overview = camera(scene.camera());
        var meeting = camera(scene.direction().moments().get("Reunião com Webber").camera());
        for (var point : List.of(arrival, hall, office, point(-13, -3), point(13, -3),
                point(-13, 6), point(13, 6))) visible(overview, point);
        for (var point : List.of(point(-4.1f, -6.41f), point(4.1f, -6.41f), point(-2.2f, -7.94f),
                point(2.2f, -7.94f), point(-1.65f, -4.58f), point(1.65f, -4.58f), point(.63f, -9.6f))) {
            visible(meeting, point.add(0,1.8f,0));
        }

        var folder = root.getChild("Pasta de Roma");
        if (folder.getLocalCullHint() != Spatial.CullHint.Always) throw new AssertionError("Pasta já revelada.");
        folder.setCullHint(Spatial.CullHint.Inherit);
        var destination = new Vector3f(.72f,.831f,-6.48f);
        folder.setLocalTranslation(destination);
        var chair = root.getChild("Cadeira da cabeceira");
        var chairTarget = new Vector3f(-3.68f,0,-6.41f);
        chair.setLocalTranslation(chairTarget);
        var snapshot = new SceneData(scene.version(), scene.name(), scene.camera(), true, List.of(),
                persistence.capture(), scene.terrain(), scene.environment(), scene.direction());
        var directory = Files.createTempDirectory("infinito-map14");
        try {
            var repository = new SceneRepository(directory);
            var save = repository.create(snapshot);
            repository.rememberMapSave(entry, save);
            var reopened = new SceneRepository(directory);
            var saved = reopened.load(reopened.latestMapSave(entry));
            persistence.replace(persistence.prepare(saved.objects()));
            var dossier = root.getChild("Pasta de Roma");
            if (dossier.getLocalCullHint() == Spatial.CullHint.Always
                    || dossier.getLocalTranslation().distance(destination) > .0001f
                    || root.getChild("Cadeira da cabeceira").getLocalTranslation().distance(chairTarget) > .0001f) {
                throw new AssertionError("A edição da pasta ou da cadeira não foi restaurada.");
            }
        } finally {
            try (var files = Files.list(directory)) {
                for (var file : files.toList()) Files.delete(file);
            }
            Files.delete(directory);
        }
        System.out.println("PASS: catálogo, GLBs, cinco trajetos, paredes, reunião em 16:9 e edição reaberta pela biblioteca.");
    }
}

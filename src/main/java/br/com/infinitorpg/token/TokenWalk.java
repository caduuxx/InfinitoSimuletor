package br.com.infinitorpg.token;

import br.com.infinitorpg.model.WallSegment;
import com.jme3.asset.AssetManager;
import com.jme3.collision.CollisionResults;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Ray;
import com.jme3.math.Vector3f;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;
import com.jme3.scene.shape.Line;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

public final class TokenWalk {
    private final Node guide = new Node("Rota do token");
    private final Material clear, blocked;
    private final List<Vector3f> points = new ArrayList<>();
    private CharacterToken token;
    private int next;
    private float speed;
    private boolean started, paused;

    public TokenWalk(AssetManager assets) {
        clear = material(assets, new ColorRGBA(.25f, .9f, 1f, 1f));
        blocked = material(assets, new ColorRGBA(1f, .2f, .25f, 1f));
        guide.setShadowMode(com.jme3.renderer.queue.RenderQueue.ShadowMode.Off);
    }

    private static Material material(AssetManager assets, ColorRGBA color) {
        var material = new Material(assets, "Common/MatDefs/Misc/Unshaded.j3md");
        material.setColor("Color", color);
        return material;
    }

    public Node guide() { return guide; }
    public CharacterToken token() { return token; }
    public boolean drafting() { return token != null && !started; }
    public boolean paused() { return paused; }

    public void begin(CharacterToken selected) {
        cancel();
        token = selected;
    }

    public void add(Vector3f point, Node objects) {
        Vector3f last = points.isEmpty() ? token.getLocalTranslation() : points.getLast();
        if (last.distanceSquared(point) < .0001f) return;
        points.add(point.clone());
        redraw(objects);
    }

    public void undo(Node objects) {
        if (!points.isEmpty()) points.removeLast();
        redraw(objects);
    }

    public boolean start(float metersPerSecond, Node objects) {
        if (points.isEmpty() || !redraw(objects)) return false;
        speed = metersPerSecond;
        started = true;
        return true;
    }

    public void togglePause() { paused = !paused; }

    public void cancel() {
        token = null;
        points.clear();
        next = 0;
        started = false;
        paused = false;
        guide.detachAllChildren();
    }

    public void update(float tpf, Node objects, Consumer<String> status) {
        if (token == null) return;
        if (token.getParent() == null) {
            cancel();
            status.accept("Rota encerrada. O token saiu do mapa.");
            return;
        }
        if (!started || paused) return;
        float remaining = Math.min(tpf, .15f) * speed;
        while (remaining > .0001f && next < points.size()) {
            Vector3f from = token.getLocalTranslation();
            Vector3f to = points.get(next);
            float distance = from.distance(to);
            if (distance < .0001f) {
                next++;
                continue;
            }
            float stride = next == points.size() - 1
                    ? remaining * Math.max(.32f, Math.min(1f, distance / .65f)) : remaining;
            float step = Math.min(distance, stride);
            Vector3f candidate = from.clone().interpolateLocal(to, step / distance);
            if (obstructed(from, candidate, token.baseWidth(), objects)) {
                paused = true;
                redraw(objects);
                status.accept("Caminhada pausada: passagem bloqueada.");
                return;
            }
            token.setLocalTranslation(candidate);
            remaining -= next == points.size() - 1 ? remaining : step;
            if (step >= distance) next++;
        }
        if (next == points.size()) {
            cancel();
            status.accept("Token chegou ao destino.");
        }
    }

    private boolean redraw(Node objects) {
        guide.detachAllChildren();
        Vector3f from = token.getLocalTranslation();
        boolean valid = true;
        for (int i = next; i < points.size(); i++) {
            Vector3f to = points.get(i);
            boolean hit = obstructed(from, to, token.baseWidth(), objects);
            valid &= !hit;
            var segment = new Geometry("Trecho " + (i + 1),
                    new Line(from.add(0, .06f, 0), to.add(0, .06f, 0)));
            segment.setMaterial(hit ? blocked : clear);
            guide.attachChild(segment);
            from = to;
        }
        return valid;
    }

    public static boolean obstructed(Vector3f from, Vector3f to, float width, Node objects) {
        if (objects == null) return false;
        Vector3f delta = to.subtract(from);
        float distance = delta.length();
        if (distance < .0001f) return false;
        Vector3f direction = delta.divide(distance);
        Vector3f side = new Vector3f(-direction.z, 0, direction.x);
        float radius = width * .5f;
        for (Spatial obstacle : objects.getChildren()) {
            if (obstacle.getCullHint() == Spatial.CullHint.Always) continue;
            if (obstacle instanceof WallSegment wall && hitsWall(from, to, radius, wall)) return true;
        }
        var hits = new CollisionResults();
        // Sample the full token width at two heights so floor meshes do not block a route.
        for (float height : new float[] {.18f, .65f}) {
            for (int i = -4; i <= 4; i++) {
                float offset = radius * i / 4f;
                float cap = (float) Math.sqrt(Math.max(0, radius * radius - offset * offset));
                var origin = from.add(side.mult(offset)).addLocal(0, height, 0);
                var ray = new Ray(origin, direction);
                ray.setLimit(distance + cap);
                hits.clear();
                for (Spatial obstacle : objects.getChildren()) {
                    if (obstacle.getCullHint() == Spatial.CullHint.Always || obstacle instanceof WallSegment) continue;
                    obstacle.collideWith(ray, hits);
                }
                for (var hit : hits) {
                    if (hit.getDistance() > distance + cap) break;
                    if (hit.getGeometry().getCullHint() != Spatial.CullHint.Always) return true;
                }
            }
        }
        return false;
    }

    private static boolean hitsWall(Vector3f from, Vector3f to, float radius, WallSegment wall) {
        Vector3f a = wall.worldToLocal(from.add(0, .18f, 0), null);
        Vector3f b = wall.worldToLocal(to.add(0, .18f, 0), null);
        if (Math.max(a.y, b.y) < 0 || Math.min(a.y, b.y) > wall.height()) return false;
        float x = wall.length() / 2 + radius / Math.abs(wall.getWorldScale().x);
        float z = wall.thickness() / 2 + radius / Math.abs(wall.getWorldScale().z);
        float[] interval = {0, 1};
        return overlap(a.x, b.x - a.x, x, interval) && overlap(a.z, b.z - a.z, z, interval);
    }

    private static boolean overlap(float origin, float delta, float extent, float[] interval) {
        if (Math.abs(delta) < .00001f) return Math.abs(origin) <= extent;
        float a = (-extent - origin) / delta;
        float b = (extent - origin) / delta;
        interval[0] = Math.max(interval[0], Math.min(a, b));
        interval[1] = Math.min(interval[1], Math.max(a, b));
        return interval[0] <= interval[1];
    }
}

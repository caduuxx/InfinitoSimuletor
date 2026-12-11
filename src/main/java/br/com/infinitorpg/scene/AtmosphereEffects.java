package br.com.infinitorpg.scene;

import com.jme3.asset.AssetManager;
import com.jme3.light.PointLight;
import com.jme3.material.Material;
import com.jme3.material.RenderState;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Vector3f;
import com.jme3.renderer.queue.RenderQueue;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;
import com.jme3.scene.control.BillboardControl;
import com.jme3.scene.shape.Quad;
import com.jme3.texture.Image;
import com.jme3.texture.Texture2D;
import com.jme3.texture.image.ColorSpace;
import com.jme3.util.BufferUtils;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

public final class AtmosphereEffects {
    private record Particle(Node pivot, Material material, float x, float y, float z, float phase) {}

    private static final class Zone {
        final Vector3f center;
        final PointLight light = new PointLight();
        final List<Particle> particles;
        float level;
        boolean dominated;

        Zone(Vector3f center, List<Particle> particles, boolean dominated) {
            this.center = center.clone();
            this.particles = particles;
            this.dominated = dominated;
        }
    }

    private final AssetManager assets;
    private final Node world;
    private final Node effects = new Node("Efeitos atmosféricos");
    private final Texture2D texture = cloudTexture();
    private final List<Zone> zones = new ArrayList<>();
    private List<Particle> globalParticles = List.of();
    private record MistArea(Vector3f center, float radius, List<Particle> particles) {}
    private final List<MistArea> mistAreas = new ArrayList<>();
    private List<Particle> fog = List.of();
    private float time;
    private float density = .55f;
    private float height = .65f;
    private float wind = .35f;
    private boolean fogVisible;

    public AtmosphereEffects(AssetManager assets, Node world) {
        this.assets = assets;
        this.world = world;
        world.attachChild(effects);
        effects.setShadowMode(RenderQueue.ShadowMode.Off);
    }

    public record Area(float x, float y, float z, boolean dominated) {}
    public record Mist(float x, float y, float z, float radius) {}
    public record Snapshot(boolean mist, float density, float height, float wind, List<Area> areas,
                           List<Mist> localMist) {
        public Snapshot(boolean mist, float density, float height, float wind, List<Area> areas) {
            this(mist, density, height, wind, areas, List.of());
        }
        public Snapshot {
            areas = areas == null ? List.of() : List.copyOf(areas);
            localMist = localMist == null ? List.of() : List.copyOf(localMist);
        }
    }

    public Snapshot snapshot() {
        return new Snapshot(fogVisible, density, height, wind, zones.stream().map(zone ->
                new Area(zone.center.x, zone.center.y, zone.center.z, zone.dominated)).toList(),
                mistAreas.stream().map(area -> new Mist(area.center.x, area.center.y, area.center.z, area.radius)).toList());
    }

    public void restore(Snapshot snapshot) {
        reset();
        configureFog(snapshot.density(), snapshot.height(), snapshot.wind());
        if (snapshot.mist()) toggleFog();
        for (Mist mist : snapshot.localMist()) {
            markMist(new Vector3f(mist.x(), mist.y(), mist.z()), mist.radius());
        }
        for (Area area : snapshot.areas()) {
            mark(new Vector3f(area.x(), area.y(), area.z()), area.dominated());
        }
    }

    public boolean fogVisible() { return fogVisible; }

    public void toggleFog() {
        fogVisible = !fogVisible;
        if (fogVisible && fog.isEmpty()) fog = particles(54, 5f, 1.3f, false);
        for (Particle particle : fog) particle.pivot().setCullHint(fogVisible
                ? Spatial.CullHint.Inherit : Spatial.CullHint.Always);
    }

    public void configureFog(float density, float height, float wind) {
        this.density = density;
        this.height = height;
        this.wind = wind;
    }

    public String mark(Vector3f point, boolean dominated) {
        Zone nearest = null;
        float distance = 4f;
        for (Zone zone : zones) {
            float candidate = zone.center.distanceSquared(point);
            if (candidate < distance) {
                distance = candidate;
                nearest = zone;
            }
        }
        if (nearest != null) nearest.dominated = dominated;
        else {
            if (zones.size() >= 12) return "Limite de 12 áreas do Infinito.";
            var zone = new Zone(point, particles(32, .29f, .29f, true), dominated);
            zone.light.setPosition(point.add(0, .8f, 0));
            zone.light.setColor(new ColorRGBA(0, 0, 0, 1));
            world.addLight(zone.light);
            zones.add(zone);
        }
        return dominated ? "Área dominada pelo Infinito." : "Área afetada pelo Infinito.";
    }

    public void clearZones() {
        for (Zone zone : zones) {
            world.removeLight(zone.light);
            for (Particle particle : zone.particles) particle.pivot().removeFromParent();
        }
        zones.clear();
    }

    public String markMist(Vector3f point, float radius) {
        if (mistAreas.size() >= 12) return "Limite de 12 áreas de névoa.";
        mistAreas.add(new MistArea(point.clone(), radius, particles(18, 2.4f, .55f, false)));
        return "Área de névoa rasteira adicionada.";
    }

    public void clearMistAreas() {
        for (MistArea area : mistAreas) {
            for (Particle particle : area.particles) particle.pivot.removeFromParent();
        }
        mistAreas.clear();
    }

    public void reset() {
        clearMistAreas();
        clearZones();
        if (fogVisible) toggleFog();
    }

    public void update(float tpf, Vector3f camera, float width, float depth, EnvironmentSettings.Influence influence) {
        time += tpf;
        updateGlobalParticles(camera, width, depth, influence);
        for (MistArea area : mistAreas) {
            for (Particle particle : area.particles) {
                float span = area.radius * 2;
                float x = wrap(particle.x * span + time * wind, span);
                float z = particle.z * span;
                float fade = Math.max(0f, 1f - (x * x + z * z) / (area.radius * area.radius));
                particle.pivot.setLocalTranslation(area.center.add(x, .15f + particle.y * height, z));
                particle.material.setColor("Color", new ColorRGBA(.58f, .69f, .76f, density * fade * .55f));
            }
        }
        if (fogVisible) {
            for (Particle particle : fog) {
                float x = wrap(particle.x() * width + time * wind, width);
                float z = particle.z() * depth;
                float y = .25f + height * (.25f + particle.y() * .65f);
                particle.pivot().setLocalTranslation(x, y, z);
                particle.pivot().setLocalScale(1, height, 1);
                float fade = Math.min(1, camera.distance(particle.pivot().getLocalTranslation()) / 5f);
                float drift = .72f + .28f * (float) Math.sin(time * .6f + particle.phase());
                float blue = 0;
                for (Zone zone : zones) {
                    float dx = x - zone.center.x;
                    float dz = z - zone.center.z;
                    blue = Math.max(blue, zone.level * Math.max(0, 1 - (dx * dx + dz * dz) / 20));
                }
                particle.material().setColor("Color", new ColorRGBA(.55f - blue * .32f,
                        .59f - blue * .08f, .63f + blue * .32f,
                        density * .34f * fade * drift * (1 + blue * .5f)));
            }
        }
        for (Zone zone : zones) {
            float target = zone.dominated ? 1f : .22f;
            zone.level += (target - zone.level) * Math.min(1, tpf * 2.8f);
            float pulse = .78f + .22f * (float) Math.sin(time * 2.2f);
            float intensity = zone.level * pulse;
            zone.light.setRadius(2.5f + zone.level * 4);
            zone.light.setColor(new ColorRGBA(.08f * intensity, .42f * intensity, .95f * intensity, 1));
            for (int i = 0; i < zone.particles.size(); i++) {
                Particle particle = zone.particles.get(i);
                float rise = particle.y() + time * (.20f + zone.level * .12f);
                rise -= (float) Math.floor(rise);
                float spread = 2.1f + zone.level * 3;
                particle.pivot().setLocalTranslation(zone.center.x + particle.x() * spread,
                        zone.center.y + .1f + rise * (1f + zone.level * 1.7f),
                        zone.center.z + particle.z() * spread);
                float visibility = Math.max(0, 1 - i / (6f + zone.level * 28f));
                particle.material().setColor("Color", new ColorRGBA(.16f, .64f, 1,
                        visibility * pulse * (float) Math.sin(Math.PI * rise)));
            }
        }
    }

    private void updateGlobalParticles(Vector3f camera, float width, float depth,
                                       EnvironmentSettings.Influence influence) {
        int visible = switch (influence) {
            case NORMAL -> 0;
            case AFFECTED -> 16;
            case DOMINATED -> 48;
        };
        if (visible == 0 && globalParticles.isEmpty()) return;
        if (globalParticles.isEmpty()) globalParticles = particles(48, .16f, .19f, true);
        for (int i = 0; i < globalParticles.size(); i++) {
            Particle p = globalParticles.get(i);
            p.pivot.setCullHint(i < visible ? Spatial.CullHint.Inherit : Spatial.CullHint.Always);
            if (i >= visible) continue;
            float spanX = Math.min(16, width);
            float spanZ = Math.min(16, depth);
            float x = camera.x + wrap(p.x * spanX + time * .16f - camera.x, spanX);
            float z = camera.z + wrap(p.z * spanZ - camera.z, spanZ);
            float rise = p.y + time * .14f;
            rise -= (float) Math.floor(rise);
            p.pivot.setLocalTranslation(x, .15f + rise * 3f, z);
            p.material.setColor("Color", new ColorRGBA(.13f, .58f, 1f, .7f * (float) Math.sin(Math.PI * rise)));
        }
    }

    private List<Particle> particles(int count, float width, float height, boolean additive) {
        var random = new Random(323 + zones.size());
        var particles = new ArrayList<Particle>();
        for (int i = 0; i < count; i++) {
            var node = new Node("Partícula atmosférica");
            var billboard = new BillboardControl();
            billboard.setAlignment(BillboardControl.Alignment.AxialY);
            node.addControl(billboard);
            var sprite = new Geometry("Textura atmosférica", new Quad(width, height));
            sprite.setLocalTranslation(-width / 2, -height / 2, 0);
            var material = new Material(assets, "Common/MatDefs/Misc/Unshaded.j3md");
            material.setTexture("ColorMap", texture);
            material.setColor("Color", new ColorRGBA(1, 1, 1, 0));
            var state = material.getAdditionalRenderState();
            state.setBlendMode(additive ? RenderState.BlendMode.AlphaAdditive : RenderState.BlendMode.Alpha);
            state.setDepthWrite(false);
            state.setFaceCullMode(RenderState.FaceCullMode.Off);
            sprite.setQueueBucket(RenderQueue.Bucket.Transparent);
            sprite.setMaterial(material);
            node.attachChild(sprite);
            effects.attachChild(node);
            particles.add(new Particle(node, material, random.nextFloat() - .5f,
                    random.nextFloat(), random.nextFloat() - .5f, random.nextFloat() * 6.28f));
        }
        return particles;
    }

    private static float wrap(float value, float span) {
        return value - span * (float) Math.floor((value + span / 2) / span);
    }

    private static Texture2D cloudTexture() {
        int size = 64;
        var pixels = BufferUtils.createByteBuffer(size * size * 4);
        for (int y = 0; y < size; y++) {
            for (int x = 0; x < size; x++) {
                double u = 2.0 * x / (size - 1) - 1;
                double v = 2.0 * y / (size - 1) - 1;
                double edge = Math.max(0, 1 - u * u - v * v);
                double noise = .77 + .12 * Math.sin(9 * u + 4 * v) + .10 * Math.sin(17 * v - 6 * u);
                pixels.put((byte) 255).put((byte) 255).put((byte) 255)
                        .put((byte) (255 * edge * edge * noise));
            }
        }
        pixels.flip();
        return new Texture2D(new Image(Image.Format.RGBA8, size, size, pixels, ColorSpace.sRGB));
    }
}

package br.com.infinitorpg.scene;

import com.jme3.app.SimpleApplication;
import com.jme3.asset.AssetManager;
import com.jme3.asset.ModelKey;
import com.jme3.bounding.BoundingBox;
import com.jme3.light.AmbientLight;
import com.jme3.light.DirectionalLight;
import com.jme3.light.Light;
import com.jme3.light.PointLight;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Vector3f;
import com.jme3.math.Vector2f;
import com.jme3.renderer.queue.RenderQueue;
import com.jme3.scene.Geometry;
import com.jme3.scene.Mesh;
import com.jme3.scene.Spatial;
import com.jme3.scene.VertexBuffer;
import com.jme3.shadow.DirectionalLightShadowRenderer;
import com.jme3.texture.Texture;

import com.google.gson.Gson;

import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.IdentityHashMap;
import java.util.HashMap;
import java.util.Map;
import java.util.WeakHashMap;
import java.util.regex.Pattern;

public final class Map01Assets {
    private static final Pattern MODEL = Pattern.compile("map[0-9]{2}-[0-9]{3}\\.glb");

    private static final Map<AssetManager, Mesh> PINE_MESHES = new WeakHashMap<>();

    private static synchronized Mesh sharedPineMesh(AssetManager assets, Mesh mesh) {
        return PINE_MESHES.computeIfAbsent(assets, ignored -> mesh);
    }

    private Map01Assets() {}

    public static boolean isModel(String name) {
        return name != null && MODEL.matcher(name).matches();
    }

    public static boolean isHouseModel(String name) {
        return isModel(name) && name.startsWith("map01-");
    }

    public static boolean hasImportedLighting(String name) {
        return isModel(name) && name.matches("map(?:0[2-9]|1[0-4])-[0-9]{3}[.]glb");
    }

    private static String assetPath(String name) {
        return "Maps/Mapa" + name.substring(3, 5) + "/" + name;
    }

    public static boolean isFloor(String name) {
        if (hasImportedLighting(name)) {
            String part = name.substring(6, 9);
            return part.equals("001") || part.equals("501")
                    || name.startsWith("map0") && part.equals("002");
        }
        if (!isHouseModel(name)) {
            return false;
        }

        int number = Integer.parseInt(name.substring(6, 9));
        return number >= 23 && number <= 29;
    }

    public static void requireModel(AssetManager assets, String name) throws IOException {
        if (!isModel(name) || assets.locateAsset(new ModelKey(assetPath(name))) == null) {
            throw new IOException("Modelo de mapa ausente: " + name);
        }
    }

    public static Spatial loadModel(AssetManager assets, String name) {
        Spatial model = assets.loadModel(assetPath(name));
        var materials = new IdentityHashMap<Material, Material>();
        model.depthFirstTraversal(spatial -> {
            if (!(spatial instanceof Geometry geometry)) {
                return;
            }

            if (replaceTree(assets, geometry)) {
                return;
            }

            Material source = geometry.getMaterial();
            if (source.getMaterialDef().getAssetName().endsWith("/PBRLighting.j3md")) {
                geometry.setMaterial(materials.computeIfAbsent(
                        source, material -> phong(assets, material, name,
                                geometry.getMesh().getBuffer(VertexBuffer.Type.TexCoord) != null)
                ));
            }

            if ("map13-004.glb".equals(name)
                    || "Água do primeiro patamar".equals(geometry.getMaterial().getName())) {
                geometry.addControl(new ChamberWater(geometry));
            }

            geometry.setShadowMode(geometry.getMaterial().isTransparent()
                    ? RenderQueue.ShadowMode.Off
                    : RenderQueue.ShadowMode.CastAndReceive);
        });
        return model;
    }

    private static boolean replaceTree(AssetManager assets, Geometry geometry) {
        for (Spatial part = geometry; part != null; part = part.getParent()) {
            if ("RpgLegacyCrown".equals(part.getName())) {
                // Keep the component index used by saved scenes, without the old foliage.
                Mesh empty = new Mesh();
                empty.setMode(Mesh.Mode.Points);
                empty.setBuffer(VertexBuffer.Type.Position, 3, new float[]{0, 0, 0});
                empty.updateBound();
                geometry.setMesh(empty);
                geometry.setCullHint(Spatial.CullHint.Always);
                geometry.setShadowMode(RenderQueue.ShadowMode.Off);
                return true;
            }
            Number height = part.getUserData("rpgPineHeight");
            if (height != null) {
                Spatial model = assets.loadModel("Maps/Shared/pine-tree.glb");
                model.depthFirstTraversal(spatial -> {
                    if (spatial instanceof Geometry pine) {
                        BoundingBox bounds = (BoundingBox) pine.getMesh().getBound();
                        float scale = height.floatValue() / (2f * bounds.getYExtent());
                        geometry.setMesh(sharedPineMesh(assets, pine.getMesh()));
                        geometry.setMaterial(phong(assets, pine.getMaterial(), "pine-tree.glb", true));
                        geometry.setLocalScale(scale);
                        geometry.setLocalTranslation(0, (bounds.getYExtent() - bounds.getCenter().y) * scale, 0);
                        geometry.setShadowMode(RenderQueue.ShadowMode.CastAndReceive);
                    }
                });
                return true;
            }
        }
        return false;
    }

    private static Material phong(AssetManager assets, Material source, String modelName, boolean hasUvs) {
        Material material = new Material(assets, "Common/MatDefs/Light/Lighting.j3md");
        ColorRGBA color = source.getParamValue("BaseColor");
        if (color == null) {
            color = ColorRGBA.White;
        }

        material.setBoolean("UseMaterialColors", true);
        material.setColor("Ambient", color);
        material.setColor("Diffuse", color);
        material.setColor("Specular", new ColorRGBA(.08f, .08f, .08f, 1f));
        material.setFloat("Shininess", 16f);

        if ("map13-001.glb".equals(modelName) || "map13-004.glb".equals(modelName)) {
            material.setColor("Specular", new ColorRGBA(.18f, .20f, .21f, 1f));
            material.setFloat("Shininess", 28f);
        }
        if ("map13-010.glb".equals(modelName)) {
            String fixture = source.getName();
            if ("Vidro âmbar".equals(fixture) || "Luz da fenda".equals(fixture)) {
                material.setColor("GlowColor", color.mult(.65f));
                material.setColor("Ambient", color.mult(1.4f));
            }
        }

        Texture diffuse = source.getParamValue("BaseColorMap");
        if (diffuse != null) {
            material.setTexture("DiffuseMap", filteredTexture(modelName, diffuse));
        }

        Texture normal = source.getParamValue("NormalMap");
        if (normal != null) {
            material.setTexture("NormalMap", filteredTexture(modelName, normal));
            material.setFloat("NormalType", 1f);
        }

        int map = isModel(modelName) ? LanternHollowFinish.mapNumber(modelName) : Integer.MAX_VALUE;
        if (map <= 12) LanternHollowFinish.surface(assets, source, material, color, diffuse, map, hasUvs);

        material.setTransparent(source.isTransparent());
        var state = source.getAdditionalRenderState();
        material.getAdditionalRenderState().setBlendMode(state.getBlendMode());
        material.getAdditionalRenderState().setDepthWrite(state.isDepthWrite());
        material.getAdditionalRenderState().setFaceCullMode(state.getFaceCullMode());
        return material;
    }

    private static Texture filteredTexture(String modelName, Texture texture) {
        if (!isModel(modelName) || LanternHollowFinish.mapNumber(modelName) > 12) return texture;
        Texture filtered = texture.clone();
        filtered.setAnisotropicFilter(8);
        filtered.setMagFilter(Texture.MagFilter.Bilinear);
        return filtered;
    }

    public static final class Lighting {
        private final SimpleApplication app;
        private final List<PointLight> mistFixtures = new ArrayList<>(3);
        private final List<Light> mapLights = new ArrayList<>();
        private final Map<String, ImportedLights> importedLights = new HashMap<>();
        private DirectionalLightShadowRenderer shadows;
        private RainEffect rain;
        private final Map<PointLight, ColorRGBA> fixtureColors = new IdentityHashMap<>();
        private boolean fixturesDimmed;
        private float fixtureLift = 1f;

        public List<PointLight> mistFixtures() { return mistFixtures; }

        public void setWind(float wind) {
            if (rain != null) rain.setWind(wind);
        }

        private AmbientLight activeAmbient;
        private DirectionalLight activeSun;
        private ColorRGBA fromAmbient, fromSun, fromSky, toAmbient, toSun, toSky;
        public enum Event { BLACKOUT, FLICKER, PULSE }

        private Event event;
        private float eventTime;
        private float atmosphereTime;
        private EnvironmentSettings.Influence influence = EnvironmentSettings.Influence.NORMAL;
        private float transitionDuration;
        private float transitionRemaining;

        public void playEvent(Event value) {
            event = value;
            eventTime = 0;
        }
        private float flashRemaining;

        public void beginTransition(ColorRGBA ambient, ColorRGBA sun, ColorRGBA sky, float seconds) {
            if (activeAmbient == null || ambient == null) return;
            fromAmbient = ambient;
            fromSun = sun;
            fromSky = sky;
            transitionDuration = transitionRemaining = seconds;
            update(0);
        }

        public ColorRGBA ambientColor() { return activeAmbient == null ? null : activeAmbient.getColor().clone(); }
        public ColorRGBA sunColor() { return activeSun == null ? null : activeSun.getColor().clone(); }

        public void flash() { flashRemaining = .28f; }

        private static ColorRGBA blend(ColorRGBA from, ColorRGBA to, float progress) {
            return new ColorRGBA(
                    from.r + (to.r - from.r) * progress,
                    from.g + (to.g - from.g) * progress,
                    from.b + (to.b - from.b) * progress, 1);
        }

        public void update(float tpf) {
            if (activeAmbient == null) return;
            atmosphereTime += tpf;
            transitionRemaining = Math.max(0, transitionRemaining - tpf);
            float progress = transitionRemaining > 0 ? 1 - transitionRemaining / transitionDuration : 1;
            var ambient = transitionRemaining > 0 ? blend(fromAmbient, toAmbient, progress) : toAmbient.clone();
            var sun = transitionRemaining > 0 ? blend(fromSun, toSun, progress) : toSun.clone();
            var sky = transitionRemaining > 0 ? blend(fromSky, toSky, progress) : toSky;
            flashRemaining = Math.max(0, flashRemaining - tpf);
            ambient.r += flashRemaining * 2;
            ambient.g += flashRemaining * 2;
            ambient.b += flashRemaining * 3;
            float cyan = switch (influence) {
                case NORMAL -> 0;
                case AFFECTED -> .09f + .05f * (float) Math.sin(atmosphereTime * 2);
                case DOMINATED -> .28f + .16f * (float) Math.sin(atmosphereTime * 2.5f);
            };
            float brightness = 1f;
            if (event != null) {
                eventTime += tpf;
                if (eventTime >= 3f) event = null;
                else if (event == Event.PULSE) cyan += .8f * (float) Math.sin(Math.PI * eventTime / 3f);
                else {
                    float dim = event == Event.BLACKOUT ? .12f
                            : (Math.sin(eventTime * 12) > .25 ? .28f : .9f);
                    float strength = Math.min(1f, (3f - eventTime) * 4f);
                    brightness = 1f - strength * (1f - dim);
                    ambient.multLocal(brightness);
                    sun.multLocal(brightness);
                }
            }
            if (brightness < 1f || fixturesDimmed) {
                for (var entry : fixtureColors.entrySet()) {
                    entry.getKey().setColor(entry.getValue().mult(brightness));
                }
                fixturesDimmed = brightness < 1f;
            }
            ambient.g += cyan * .55f;
            ambient.b += cyan;
            activeAmbient.setColor(ambient);
            activeSun.setColor(sun);
            app.getViewPort().setBackgroundColor(sky);
        }

        public Lighting(SimpleApplication app) {
            this.app = app;
        }

        public void apply(boolean house, String importedModel, GroundScene ground, EnvironmentSettings settings) {
            Spatial floor = ground.getChild("Chao");
            if (floor != null) {
                floor.setCullHint(house || importedModel != null ? Spatial.CullHint.Always : Spatial.CullHint.Inherit);
                floor.setShadowMode(RenderQueue.ShadowMode.Receive);
            }

            Spatial objects = app.getRootNode().getChild("Objetos do cenario");
            if (objects != null) {
                objects.setShadowMode(RenderQueue.ShadowMode.CastAndReceive);
            }

            var root = app.getRootNode();
            if (shadows != null) {
                app.getViewPort().removeProcessor(shadows);
                shadows = null;
            }

            mapLights.forEach(root::removeLight);
            mapLights.clear();
            fixtureColors.clear();
            mistFixtures.clear();
            fixturesDimmed = false;

            var ambient = new AmbientLight();
            var directional = new DirectionalLight();
            ColorRGBA sky;
            boolean houseNight = house && settings.preset() == EnvironmentSettings.Preset.NIGHT;
            switch (settings.preset()) {
                case DAY -> {
                    ambient.setColor(new ColorRGBA(.54f, .58f, .65f, 1f));
                    directional.setColor(new ColorRGBA(.95f, .89f, .74f, 1f));
                    directional.setDirection(new Vector3f(-.6f, -1.4f, -.5f).normalizeLocal());
                    sky = new ColorRGBA(.37f, .52f, .69f, 1f);
                }
                case DUSK -> {
                    ambient.setColor(new ColorRGBA(.42f, .37f, .45f, 1f));
                    directional.setColor(new ColorRGBA(.92f, .52f, .27f, 1f));
                    directional.setDirection(new Vector3f(-1.8f, -.46f, -.5f).normalizeLocal());
                    sky = new ColorRGBA(.33f, .19f, .29f, 1f);
                }
                case NIGHT -> {
                    ambient.setColor(new ColorRGBA(.38f, .43f, .55f, 1f));
                    directional.setColor(new ColorRGBA(.48f, .56f, .72f, 1f));
                    directional.setDirection(new Vector3f(5.5f, -26f, -11.5f).normalizeLocal());
                    sky = new ColorRGBA(.05f, .06f, .08f, 1f);
                }
                default -> throw new IllegalStateException("Horário inválido");
            }

            if (houseNight) {
                ambient.setColor(new ColorRGBA(.23f, .26f, .34f, 1f));
                directional.setColor(new ColorRGBA(.34f, .44f, .65f, 1f));
                directional.setDirection(new Vector3f(.55f, -.88f, .38f).normalizeLocal());
                sky = new ColorRGBA(.065f, .082f, .112f, 1f);
            }
            int map = house ? 1 : importedModel == null ? 0 : LanternHollowFinish.mapNumber(importedModel);
            boolean lowerPatamar = map == 12 && importedModel.charAt(6) >= '5';
            fixtureLift = 1f;
            if (map >= 1 && map <= 12) {
                LanternHollowFinish.light(map, lowerPatamar, settings.preset(), ambient, directional);
                fixtureLift = LanternHollowFinish.fixtureLift(map, lowerPatamar);
                if (lowerPatamar) sky = new ColorRGBA(.027f, .037f, .045f, 1f);
            }
            if (importedModel != null && importedModel.startsWith("map14-")
                    && settings.preset() == EnvironmentSettings.Preset.NIGHT) {
                ambient.setColor(new ColorRGBA(.60f, .56f, .52f, 1f));
                directional.setColor(new ColorRGBA(.68f, .63f, .58f, 1f));
                directional.setDirection(new Vector3f(3f, -26f, 9f).normalizeLocal());
            }
            if (settings.weather() != EnvironmentSettings.Weather.CLEAR) {
                if (rain == null) rain = new RainEffect(app.getAssetManager(), app.getCamera(),
                        () -> app.getRootNode().getChild("Objetos do cenario"));
                rain.setHeavy(settings.weather() == EnvironmentSettings.Weather.HEAVY_RAIN);
                root.attachChild(rain);
            } else if (rain != null) {
                rain.removeFromParent();
            }

            Vector2f fogRange = switch (settings.fog()) {
                case AUTO -> houseNight ? new Vector2f(12f, 46f) : null;
                case OFF, LIGHT, DENSE, WHITEOUT -> null;
            };
            updateFog(objects, fogRange, sky);
            updateFog(floor, fogRange, sky);
            app.getViewPort().setBackgroundColor(sky);
            influence = settings.influence();
            event = null;
            transitionRemaining = 0;
            flashRemaining = 0;
            activeAmbient = ambient;
            activeSun = directional;
            toAmbient = ambient.getColor().clone();
            toSun = directional.getColor().clone();
            toSky = sky.clone();
            mapLights.add(ambient);
            mapLights.add(directional);

            if (house && settings.indoorLights()) {
                point(300, 265, 2.2f, 0xffb36b, 1.1f, 8);
                point(300, 560, 2.2f, 0xffb36b, 1.1f, 8);
                point(555, 235, 2.2f, 0xffd9a8, .8f, 5);
                point(787, 256, 2.2f, 0xffb36b, 1.2f, 8);
                point(1030, 215, 2.2f, 0xffb36b, 1.1f, 8);
                point(885, 540, 2.3f, 0xffb36b, houseNight ? 1.65f : 1.4f, houseNight ? 6.5f : 10f);
                point(705, 650, 1.1f, 0xffb36b, houseNight ? .38f : .7f, houseNight ? 2.6f : 4f);
                point(1125, 380, 1.8f, 0xffb36b, .7f, 5);
                point(510, 520, 2.2f, 0xffb36b, houseNight ? .3f : .7f, houseNight ? 2.5f : 6f);
                point(1085, 510, 1f, 0x4aa3ff, 1.6f, 6);
            }
            if (house) {
                point(745, 725, 1.5f, 0xffc98a, houseNight ? 1.15f : .8f, 5);
                point(847, 725, 1.5f, 0xffc98a, houseNight ? 1.15f : .8f, 5);
            }

            if (importedModel != null) {
                String folder = "Mapa" + importedModel.substring(3, 5);
                ImportedLights lights = importedLights.computeIfAbsent(folder, ImportedLights::load);
                if (importedModel.charAt(6) < '5') {
                    int exteriorStart = mapLights.size();
                    addPoints(lights.exterior());
                    // The second exterior light at this position is a broad fill.
                    if (folder.equals("Mapa07") && lights.exterior().length > 0) {
                        mistFixtures.add((PointLight) mapLights.get(exteriorStart));
                    }
                    if (settings.indoorLights()) {
                        int interiorStart = mapLights.size();
                        addPoints(lights.ground());
                        if (folder.equals("Mapa07")) {
                            for (int i = interiorStart; i < mapLights.size(); i++) {
                                var lamp = (PointLight) mapLights.get(i);
                                if (lamp.getPosition().y > 2.3f) mistFixtures.add(lamp);
                            }
                        }
                        if (objects instanceof com.jme3.scene.Node container) {
                            for (Spatial child : container.getChildren()) {
                                if (child instanceof br.com.infinitorpg.model.SceneObject model
                                        && (importedModel.substring(0, 6) + "501.glb").equals(model.modelAsset())) {
                                    if (folder.equals("Mapa10")) {
                                        addPoints(lights.upper());
                                        break;
                                    }
                                    float offset = folder.equals("Mapa02") ? 3.8f : 3.6f;
                                    if (child.getLocalTranslation().y > 1f) {
                                        for (ImportedPoint point : lights.upper()) {
                                            point(new Vector3f(point.x(), point.y() + offset, point.z()),
                                                    point.color(), point.intensity(), point.radius());
                                        }
                                    }
                                    break;
                                }
                            }
                        }
                    }
                } else if (settings.indoorLights()) {
                    addPoints(lights.upper());
                }
            }

            mapLights.forEach(root::addLight);
            if (settings.shadows()) {
                shadows = new DirectionalLightShadowRenderer(app.getAssetManager(), 2048, 2);
                shadows.setLight(directional);
                shadows.setShadowIntensity(houseNight ? .53f : .38f);
                app.getViewPort().addProcessor(shadows);
            }
        }

        private void updateFog(Spatial spatial, Vector2f range, ColorRGBA color) {
            if (spatial == null) return;
            spatial.depthFirstTraversal(child -> {
                if (!(child instanceof Geometry geometry)) return;
                Material material = geometry.getMaterial();
                if (material.isTransparent()
                        || material.getMaterialDef().getMaterialParam("UseFog") == null) return;
                material.setBoolean("UseFog", range != null);
                if (range == null) {
                    material.clearParam("LinearFog");
                } else {
                    material.setColor("FogColor", color);
                    material.setVector2("LinearFog", range);
                }
            });
        }

        private void addPoints(ImportedPoint[] points) {
            for (ImportedPoint point : points) {
                point(new Vector3f(point.x(), point.y(), point.z()), point.color(),
                        point.intensity(), point.radius());
            }
        }

        private record ImportedPoint(float x, float y, float z, int color, float intensity, float radius) {}

        private record ImportedLights(ImportedPoint[] exterior, ImportedPoint[] ground, ImportedPoint[] upper) {
            private static ImportedLights load(String folder) {
                var stream = Map01Assets.class.getResourceAsStream("/Maps/" + folder + "/lights.json");
                if (stream == null) throw new IllegalStateException("Luzes ausentes para " + folder + ".");
                try (var reader = new InputStreamReader(stream, StandardCharsets.UTF_8)) {
                    return new Gson().fromJson(reader, ImportedLights.class);
                } catch (IOException e) {
                    throw new IllegalStateException("Falha ao ler as luzes de " + folder + ".", e);
                }
            }
        }

        private void point(int px, int py, float height, int color, float intensity, float radius) {
            point(new Vector3f((px - 180) / 67f - 8.5f, height, (py - 118) / 67f - 6.2f),
                    color, intensity, radius);
        }

        private void point(Vector3f position, int color, float intensity, float radius) {
            var light = new PointLight();
            light.setPosition(position);
            light.setRadius(radius);
            light.setColor(new ColorRGBA(
                    ((color >> 16) & 255) / 255f,
                    ((color >> 8) & 255) / 255f,
                    (color & 255) / 255f, 1f
            ).mult(intensity * fixtureLift));
            mapLights.add(light);
            fixtureColors.put(light, light.getColor().clone());
        }
    }
}

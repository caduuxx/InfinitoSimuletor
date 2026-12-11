package br.com.infinitorpg.scene;

import com.jme3.asset.AssetManager;
import com.jme3.asset.TextureKey;
import com.jme3.light.AmbientLight;
import com.jme3.light.DirectionalLight;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Vector3f;
import com.jme3.texture.Texture;

/** Surface finish and fill lighting for the original Lantern Hollow maps. */
public final class LanternHollowFinish {

    private record Lighting(float red, float green, float blue, float lift,
                            float relief, float lampLift) {}

    private enum Surface {
        FOLIAGE("foliage", .020f, 7),
        WOOD("wood", .060f, 22),
        STONE("stone", .037f, 15),
        FABRIC("fabric", .018f, 8),
        METAL("metal", .22f, 38),
        WATER("water", .28f, 48);

        private final String texture;
        private final float specular;
        private final float shininess;

        Surface(String texture, float specular, float shininess) {
            this.texture = texture;
            this.specular = specular;
            this.shininess = shininess;
        }
    }

    private LanternHollowFinish() {}

    static int mapNumber(String filename) {
        return Integer.parseInt(filename.substring(3, 5));
    }

    private static Lighting lighting(int map, boolean lowerPatamar) {
        return switch (map) {
            case 1 -> new Lighting(1.17f, 1.03f, .87f, .19f, .26f, 1.23f);
            case 2 -> new Lighting(.99f, 1.04f, 1.10f, .16f, .17f, .89f);
            case 3 -> new Lighting(1.08f, 1.02f, .94f, .09f, .17f, .89f);
            case 4 -> new Lighting(.98f, 1.03f, 1.07f, .10f, .12f, .85f);
            case 5 -> new Lighting(.99f, 1.04f, 1.10f, .19f, .20f, .87f);
            case 6 -> new Lighting(1.06f, 1.02f, .99f, .17f, .22f, .94f);
            case 7 -> new Lighting(1.09f, 1.01f, .95f, .18f, .21f, .97f);
            case 8 -> new Lighting(1.04f, 1.02f, .98f, .17f, .16f, 1.05f);
            case 9 -> new Lighting(.95f, 1.02f, 1.05f, .10f, .12f, 1.00f);
            case 10 -> new Lighting(1.08f, 1.02f, .94f, .17f, .17f, 1.13f);
            case 11 -> new Lighting(.94f, 1.05f, 1.09f, .21f, .22f, 1.07f);
            case 12 -> lowerPatamar
                    ? new Lighting(.93f, 1.05f, 1.12f, .25f, .20f, .95f)
                    : new Lighting(1.01f, 1.04f, 1.08f, .20f, .20f, 1.12f);
            default -> throw new IllegalArgumentException("Mapa sem acabamento de Lantern Hollow: " + map);
        };
    }

    static float fixtureLift(int map, boolean lowerPatamar) {
        return lighting(map, lowerPatamar).lampLift();
    }

    static void light(int map, boolean lowerPatamar, EnvironmentSettings.Preset preset,
                      AmbientLight ambient, DirectionalLight sun) {
        var look = lighting(map, lowerPatamar);
        float daylight = preset == EnvironmentSettings.Preset.DAY ? .48f : 1f;
        var fill = ambient.getColor();
        ambient.setColor(new ColorRGBA(
                fill.r + look.lift() * daylight * look.red(),
                fill.g + look.lift() * daylight * look.green(),
                fill.b + look.lift() * daylight * look.blue(), 1f));

        var key = sun.getColor();
        float weight = preset == EnvironmentSettings.Preset.DAY ? .30f : map == 1 ? .69f : .54f;
        float r = key.r + (.69f * look.red() - key.r) * weight;
        float g = key.g + (.68f * look.green() - key.g) * weight;
        float b = key.b + (.66f * look.blue() - key.b) * weight;
        sun.setColor(new ColorRGBA(r, g, b, 1f));
        sun.setDirection(sun.getDirection().mult(1f - look.relief())
                .add(.26f * look.relief(), -look.relief(), -.38f * look.relief()).normalizeLocal());
    }

    static void surface(AssetManager assets, Material source, Material target,
                        ColorRGBA base, Texture original, int map, boolean hasUvs) {
        Float rough = source.getParamValue("Roughness");
        Float metal = source.getParamValue("Metallic");
        var surface = kind(base, rough == null ? .8f : rough, metal == null ? 0f : metal, map);
        float specular = source.isTransparent() ? .15f : surface.specular;
        target.setColor("Specular", new ColorRGBA(specular, specular, specular, 1f));
        target.setFloat("Shininess", source.isTransparent() ? 46f : surface.shininess);

        if (!source.isTransparent() && (surface == Surface.FOLIAGE || surface == Surface.WOOD)) {
            ColorRGBA color = surface == Surface.FOLIAGE
                    ? new ColorRGBA(base.r*.87f, base.g*.90f, base.b*.81f, base.a)
                    : new ColorRGBA(base.r, base.g*.98f, base.b*.95f, base.a);
            target.setColor("Ambient", color);
            target.setColor("Diffuse", color);
        }
        if (original == null && hasUvs && !source.isTransparent()) {
            var key = new TextureKey("Maps/Finishes/" + surface.texture + ".png", false);
            key.setGenerateMips(true);
            var texture = assets.loadTexture(key);
            if (surface == Surface.WATER) target.setName("Água do primeiro patamar");
            texture.setWrap(Texture.WrapMode.Repeat);
            texture.setAnisotropicFilter(8);
            target.setTexture("DiffuseMap", texture);
        }
    }

    private static Surface kind(ColorRGBA color, float rough, float metal, int map) {
        float r = color.r, g = color.g, b = color.b;
        if (map == 12 && metal >= .2f && rough < .2f && g > r * 1.15f && b >= g * .95f)
            return Surface.WATER;
        if (rough >= .94f && (g > r * 1.06f && g > b * 1.15f
                || r > .20f && r >= g && g > b * 1.52f))
            return Surface.FOLIAGE;
        if (metal >= .16f || rough <= .38f) return Surface.METAL;
        if (r > g * 1.18f && g > b * 1.16f && r < .83f) return Surface.WOOD;
        if (b > r * 1.22f || r > .65f && b > g * 1.19f) return Surface.FABRIC;
        return Surface.STONE;
    }
}

package br.com.infinitorpg.scene;

import com.jme3.asset.AssetManager;
import com.jme3.light.AmbientLight;
import com.jme3.light.DirectionalLight;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Vector3f;
import com.jme3.scene.Geometry;
import com.jme3.scene.Node;
import com.jme3.scene.shape.Box;

public final class GroundScene extends Node {

    private final AssetManager assets;

    private TerrainSettings settings;
    private Node grid;

    public GroundScene(
            AssetManager assets,
            TerrainSettings settings
    ) {
        super("Terreno da cena");

        this.assets = assets;

        AmbientLight ambient = new AmbientLight();
        ambient.setColor(ColorRGBA.White.mult(0.55f));
        addLight(ambient);

        DirectionalLight light = new DirectionalLight();
        light.setDirection(
                new Vector3f(-1f, -2f, -1f).normalizeLocal()
        );
        light.setColor(ColorRGBA.White.mult(0.8f));
        addLight(light);

        configure(settings);
    }

    public void configure(TerrainSettings settings) {
        if (settings == null) {
            throw new IllegalArgumentException(
                    "Informe as configurações do terreno."
            );
        }

        // Constrói o próximo terreno antes de substituir o atual.
        Node content = new Node("Conteudo do terreno");
        Node nextGrid = new Node("Grade");

        float halfWidth = settings.width() / 2f;
        float halfDepth = settings.depth() / 2f;

        Material floorMaterial = new Material(
                assets,
                "Common/MatDefs/Light/Lighting.j3md"
        );

        ColorRGBA color = surfaceColor(settings.surface());

        floorMaterial.setBoolean("UseMaterialColors", true);
        floorMaterial.setColor("Diffuse", color);
        floorMaterial.setColor("Ambient", color);

        Geometry floor = new Geometry(
                "Chao",
                new Box(halfWidth, 0.1f, halfDepth)
        );

        floor.setMaterial(floorMaterial);
        floor.setLocalTranslation(0f, -0.1f, 0f);

        content.attachChild(floor);

        Material gridMaterial = new Material(
                assets,
                "Common/MatDefs/Misc/Unshaded.j3md"
        );

        gridMaterial.setColor(
                "Color",
                new ColorRGBA(0.48f, 0.50f, 0.52f, 1f)
        );

        for (int x = -settings.width() / 2;
             x <= settings.width() / 2;
             x++) {

            Geometry line = new Geometry(
                    "Linha X",
                    new Box(0.008f, 0.002f, halfDepth)
            );

            line.setMaterial(gridMaterial);
            line.setLocalTranslation(x, 0.008f, 0f);
            nextGrid.attachChild(line);
        }

        for (int z = -settings.depth() / 2;
             z <= settings.depth() / 2;
             z++) {

            Geometry line = new Geometry(
                    "Linha Z",
                    new Box(halfWidth, 0.002f, 0.008f)
            );

            line.setMaterial(gridMaterial);
            line.setLocalTranslation(0f, 0.008f, z);
            nextGrid.attachChild(line);
        }

        nextGrid.setCullHint(
                settings.gridVisible()
                        ? CullHint.Inherit
                        : CullHint.Always
        );

        content.attachChild(nextGrid);

        detachAllChildren();
        attachChild(content);

        this.settings = settings;
        this.grid = nextGrid;
    }

    public TerrainSettings settings() {
        return settings;
    }

    public boolean contains(float x, float z) {
        return Float.isFinite(x)
                && Float.isFinite(z)
                && x > -settings.width() / 2f
                && x < settings.width() / 2f
                && z > -settings.depth() / 2f
                && z < settings.depth() / 2f;
    }

    public void toggleGrid() {
        boolean visible = !settings.gridVisible();

        settings = new TerrainSettings(
                settings.width(),
                settings.depth(),
                settings.surface(),
                visible
        );

        grid.setCullHint(
                visible ? CullHint.Inherit : CullHint.Always
        );
    }

    private ColorRGBA surfaceColor(TerrainSettings.Surface surface) {
        return switch (surface) {
            case CONCRETE ->
                    new ColorRGBA(0.34f, 0.35f, 0.36f, 1f);

            case WOOD ->
                    new ColorRGBA(0.36f, 0.23f, 0.13f, 1f);

            case GRASS ->
                    new ColorRGBA(0.20f, 0.32f, 0.17f, 1f);

            case DARK ->
                    new ColorRGBA(0.08f, 0.09f, 0.11f, 1f);
        };
    }
}
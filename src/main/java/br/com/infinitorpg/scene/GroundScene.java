package br.com.infinitorpg.scene;

import com.jme3.asset.AssetManager;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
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

        ColorRGBA gridColor = switch (settings.gridStyle()) {
            case "Ciano" -> new ColorRGBA(.28f, .78f, .88f, .58f);
            case "Clara" -> new ColorRGBA(.9f, .92f, .95f, .78f);
            default -> new ColorRGBA(.48f, .50f, .52f, .42f);
        };
        gridMaterial.setColor("Color", gridColor);
        gridMaterial.getAdditionalRenderState().setBlendMode(com.jme3.material.RenderState.BlendMode.Alpha);
        gridMaterial.getAdditionalRenderState().setDepthWrite(false);
        nextGrid.setQueueBucket(com.jme3.renderer.queue.RenderQueue.Bucket.Transparent);
        nextGrid.setShadowMode(com.jme3.renderer.queue.RenderQueue.ShadowMode.Off);

        for (int cell = -(int) (halfWidth / settings.cellSize());
             cell <= (int) (halfWidth / settings.cellSize()); cell++) {
            float x = cell * settings.cellSize();

            Geometry line = new Geometry(
                    "Linha X",
                    new Box(0.008f, 0.002f, halfDepth)
            );

            line.setMaterial(gridMaterial);
            line.setLocalTranslation(x, 0.008f, 0f);
            nextGrid.attachChild(line);
        }

        for (int cell = -(int) (halfDepth / settings.cellSize());
             cell <= (int) (halfDepth / settings.cellSize()); cell++) {
            float z = cell * settings.cellSize();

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

    public void configureGrid(boolean visible, boolean snap, boolean onTv, float size, String style) {
        Node oldContent = (Node) getChild(0);
        var oldFloor = oldContent.getChild("Chao");
        float elevation = grid.getLocalTranslation().y;
        configure(new TerrainSettings(settings.width(), settings.depth(), settings.surface(),
                visible, snap, onTv, size, style));
        var content = (Node) getChild(0);
        content.detachChildNamed("Chao");
        content.attachChild(oldFloor);
        grid.setLocalTranslation(0, elevation, 0);
    }

    public void gridElevation(float elevation) {
        grid.setLocalTranslation(0, elevation, 0);
    }

    public void renderGrid(boolean playerView) {
        boolean visible = playerView ? settings.gridOnTv() : settings.gridVisible();
        grid.setCullHint(visible ? CullHint.Inherit : CullHint.Always);
    }

    public float snap(float coordinate, boolean center) {
        float size = settings.cellSize();
        return center ? ((float) Math.floor(coordinate / size) + .5f) * size
                : Math.round(coordinate / size) * size;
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
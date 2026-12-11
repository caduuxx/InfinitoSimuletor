package br.com.infinitorpg.model;

import com.jme3.asset.AssetManager;
import br.com.infinitorpg.scene.Map01Assets;
import com.jme3.bounding.BoundingBox;
import com.jme3.bounding.BoundingVolume;
import com.jme3.math.FastMath;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;

public final class SceneObject extends Node {

    private final String modelAsset;
    private final Node placement;

    public java.util.List<com.jme3.scene.Geometry> components() {
        var result = new java.util.ArrayList<com.jme3.scene.Geometry>();
        placement.depthFirstTraversal(part -> {
            if (part instanceof com.jme3.scene.Geometry geometry) result.add(geometry);
        });
        return result;
    }

    public java.util.List<Integer> removedComponents() {
        var result = new java.util.ArrayList<Integer>();
        var parts = components();
        for (int i = 0; i < parts.size(); i++) {
            if (Boolean.TRUE.equals(parts.get(i).getUserData("removedComponent"))) result.add(i);
        }
        return result;
    }

    public void restoreRemovedComponents(java.util.List<Integer> indices) {
        if (indices == null || indices.isEmpty()) return;
        var parts = components();
        for (int index : indices) {
            if (index < 0 || index >= parts.size()) continue;
            parts.get(index).setUserData("removedComponent", true);
            parts.get(index).setCullHint(CullHint.Always);
        }
    }

    public record ComponentEdit(int index, float x, float y, float z, float qx, float qy,
                                float qz, float qw, float sx, float sy, float sz, String texture) {}

    public java.util.List<ComponentEdit> componentEdits() {
        var parts = components();
        var edits = new java.util.ArrayList<ComponentEdit>();
        for (int i = 0; i < parts.size(); i++) {
            var part = parts.get(i);
            if (!Boolean.TRUE.equals(part.getUserData("editedComponent"))) continue;
            var p = part.getLocalTranslation();
            var q = part.getLocalRotation();
            var scale = part.getLocalScale();
            edits.add(new ComponentEdit(i, p.x, p.y, p.z, q.getX(), q.getY(), q.getZ(), q.getW(),
                    scale.x, scale.y, scale.z, part.getUserData("constructionTexture")));
        }
        return edits;
    }

    public void restoreComponentEdits(AssetManager assets, java.util.List<ComponentEdit> edits)
            throws java.io.IOException {
        if (edits == null) return;
        var parts = components();
        for (var edit : edits) {
            if (edit.index() < 0 || edit.index() >= parts.size()) continue;
            var part = parts.get(edit.index());
            part.setLocalTranslation(edit.x(), edit.y(), edit.z());
            part.setLocalRotation(new com.jme3.math.Quaternion(edit.qx(), edit.qy(), edit.qz(), edit.qw()));
            part.setLocalScale(edit.sx(), edit.sy(), edit.sz());
            if (edit.texture() != null) ConstructionTexture.apply(assets, part, edit.texture());
            part.setUserData("editedComponent", true);
        }
    }

    public SceneObject(
            AssetManager assetManager,
            String name,
            String modelAsset,
            float scale
    ) {
        super(validateName(name));

        if (modelAsset == null || modelAsset.isBlank()) {
            throw new IllegalArgumentException(
                    "Informe o caminho do modelo."
            );
        }

        validateScale(scale);

        this.modelAsset = modelAsset;

        /*
         * Hierarquia:
         *
         * SceneObject: posição e orientação no mapa.
         * placement: escala definida pelo usuário.
         * centered: centralização do modelo e apoio no chão.
         * model: conteúdo original importado.
         */
        placement = new Node("Escala do objeto");

        Node centered = new Node("Modelo centralizado");

        if (Map01Assets.isModel(modelAsset)) {
            placement.attachChild(Map01Assets.loadModel(assetManager, modelAsset));
            placement.setLocalScale(scale);
            attachChild(placement);
            return;
        }

        Spatial model = assetManager.loadModel(modelAsset);
        centered.attachChild(model);

        // Calcula os limites antes de centralizar o conteúdo.
        centered.updateGeometricState();

        BoundingVolume bound = centered.getWorldBound();

        if (!(bound instanceof BoundingBox box)) {
            throw new IllegalArgumentException(
                    "O modelo não possui limites de geometria compatíveis."
            );
        }

        float centerX = box.getCenter().x;
        float centerZ = box.getCenter().z;

        float bottomY = box.getCenter().y - box.getYExtent();

        /*
         * Centraliza horizontalmente e coloca a parte mais baixa
         * do modelo em Y = 0, sem sobrescrever suas transformações.
         */
        centered.setLocalTranslation(
                -centerX,
                -bottomY,
                -centerZ
        );

        placement.attachChild(centered);
        placement.setLocalScale(scale);

        attachChild(placement);
    }

    public String modelAsset() {
        return modelAsset;
    }

    public float objectScale() {
        return placement.getLocalScale().x;
    }

    public void setObjectScale(float scale) {
        validateScale(scale);
        placement.setLocalScale(scale);
    }

    public void setPosition(float x, float y, float z) {
        requireFinite(x, y, z);
        setLocalTranslation(x, y, z);
    }

    public void setRotationDegrees(float degrees) {
        requireFinite(degrees);

        getLocalRotation().fromAngles(
                0f,
                degrees * FastMath.DEG_TO_RAD,
                0f
        );

        // Notifica a engine sobre a alteração.
        setLocalRotation(getLocalRotation());
    }

    public void setVisible(boolean visible) {
        setCullHint(
                visible
                        ? CullHint.Inherit
                        : CullHint.Always
        );
    }

    public boolean isVisible() {
        return getLocalCullHint() != CullHint.Always;
    }

    private static String validateName(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "O nome do objeto é obrigatório."
            );
        }

        return name.trim();
    }

    private static void validateScale(float scale) {
        if (!Float.isFinite(scale) || scale <= 0f) {
            throw new IllegalArgumentException(
                    "A escala deve ser um número positivo."
            );
        }
    }

    private static void requireFinite(float... values) {
        for (float value : values) {
            if (!Float.isFinite(value)) {
                throw new IllegalArgumentException(
                        "Informe valores numéricos válidos."
                );
            }
        }
    }
}
package br.com.infinitorpg.model;

import com.jme3.asset.AssetManager;
import com.jme3.bounding.BoundingBox;
import com.jme3.bounding.BoundingVolume;
import com.jme3.math.FastMath;
import com.jme3.scene.Node;
import com.jme3.scene.Spatial;

public final class SceneObject extends Node {

    private final String modelAsset;
    private final Node placement;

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
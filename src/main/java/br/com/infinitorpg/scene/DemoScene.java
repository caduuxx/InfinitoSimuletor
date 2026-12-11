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
import com.jme3.scene.shape.Sphere;

/** Sala aberta em duas faces para facilitar a visualizacao na TV. */
public final class DemoScene {
    private DemoScene() { }

    public static Node create(AssetManager assets) {
        Node room = new Node("Universidade - sala de teste");
        box(room, assets, "Chao", 6, .1f, 5, 0, -.1f, 0, new ColorRGBA(.25f,.27f,.28f,1));
        ColorRGBA wall = new ColorRGBA(.42f,.43f,.38f,1);
        box(room, assets, "Parede do fundo", 6, 1.5f, .1f, 0, 1.5f, -5, wall);
        box(room, assets, "Parede lateral", .1f, 1.5f, 5, -6, 1.5f, 0, wall);
        ColorRGBA wood = new ColorRGBA(.32f,.18f,.09f,1);
        box(room, assets, "Mesa", 1.3f, .1f, .7f, 0, 1, -1, wood);
        for (float x : new float[]{-1.1f,1.1f}) {
            for (float z : new float[]{-1.5f,-.5f}) {
                box(room, assets, "Pe da mesa", .08f,.45f,.08f,x,.45f,z,wood);
            }
        }
        ColorRGBA grid = new ColorRGBA(.39f,.41f,.42f,1);
        for(int x=-6;x<=6;x++) box(room,assets,"Grade X",.012f,.005f,5,x,.012f,0,grid);
        for(int z=-5;z<=5;z++) box(room,assets,"Grade Z",6,.005f,.012f,0,.012f,z,grid);
        box(room, assets, "Agente - corpo", .22f,.4f,.22f,2,.4f,2,ColorRGBA.Blue);
        Geometry head = new Geometry("Agente - cabeca",new Sphere(16,16,.22f));
        head.setMaterial(material(assets,new ColorRGBA(.85f,.65f,.45f,1)));
        head.setLocalTranslation(2,1.02f,2);
        room.attachChild(head);
        AmbientLight ambient = new AmbientLight();
        ambient.setColor(ColorRGBA.White.mult(.5f));
        room.addLight(ambient);
        DirectionalLight light = new DirectionalLight();
        light.setDirection(new Vector3f(-1,-2,-1).normalizeLocal());
        light.setColor(ColorRGBA.White.mult(.8f));
        room.addLight(light);
        return room;
    }

    private static Material material(AssetManager assets, ColorRGBA color) {
        Material m = new Material(assets,"Common/MatDefs/Light/Lighting.j3md");
        m.setBoolean("UseMaterialColors",true);
        m.setColor("Diffuse",color);
        m.setColor("Ambient",color);
        return m;
    }

    private static void box(Node parent, AssetManager assets, String name,
                            float x, float y, float z, float px, float py, float pz, ColorRGBA color) {
        Geometry g = new Geometry(name,new Box(x,y,z));
        g.setMaterial(material(assets,color));
        g.setLocalTranslation(px,py,pz);
        parent.attachChild(g);
    }
}

package br.com.infinitorpg.ui;

import br.com.infinitorpg.token.CharacterToken;
import com.jme3.app.SimpleApplication;
import com.jme3.math.FastMath;
import com.jme3.math.Vector3f;
import com.jme3.post.SceneProcessor;
import com.jme3.profile.AppProfiler;
import com.jme3.renderer.RenderManager;
import com.jme3.renderer.ViewPort;
import com.jme3.scene.Spatial;
import com.jme3.renderer.queue.RenderQueue;
import com.jme3.texture.FrameBuffer;
import com.jme3.util.BufferUtils;

import javax.swing.*;
import java.awt.Graphics;
import java.awt.image.BufferedImage;
import java.nio.ByteBuffer;
import java.util.concurrent.atomic.AtomicBoolean;

public final class PlayerDisplay implements SceneProcessor {
    private final SimpleApplication app;
    private final AtomicBoolean pending = new AtomicBoolean();
    private JFrame window;
    public enum Vision {
        NORMAL("Normal"), DISORIENTED("Desorientado"), AFFECTED("Afetado pelo Infinito"), LIMIT("No limite");

        private final String label;
        Vision(String label) { this.label = label; }
        public String label() { return label; }
    }

    private record ViewStyle(Vision vision, float intensity) {}
    private final java.util.Map<CharacterToken, ViewStyle> styles = new java.util.WeakHashMap<>();
    private CharacterToken viewpoint;
    private float yaw;
    private float pitch;
    private boolean previewPov;
    private BufferedImage privateFrame;

    public enum Border { OFF, SUBTLE, INTENSE }

    private record DisplayFrame(BufferedImage image, boolean standby, Border border) {}

    private final BufferedImage background = loadArtwork("lantern-background.jpg");
    private final BufferedImage logo = loadArtwork("lantern-logo.png");
    private final BufferedImage infinityBorder = loadArtwork("tv-infinity.png");
    private volatile Border border = Border.OFF;
    private DisplayFrame previewFrame;
    private BufferedImage preview;
    private com.jme3.renderer.Camera fixedCamera;
    private com.jme3.renderer.Camera transitionFrom;
    private long transitionStart;
    private java.awt.Rectangle windowedBounds;
    private boolean fullscreen;
    private boolean opened;
    private volatile boolean hidden;
    private volatile boolean awaitingFrame;
    private final Runnable onWindowClosed;
    private volatile BufferedImage latest;
    private volatile BufferedImage clue;
    private final Spatial playerOverlay;
    private final Runnable onRenderFailure;
    private final java.util.function.Consumer<com.jme3.renderer.Camera> beforeRender;
    private final Runnable afterRender;
    private ViewPort playerView;
    private br.com.infinitorpg.scene.DepthMist depthMist;
    private br.com.infinitorpg.scene.EnvironmentSettings mistSettings;
    private float mistWind;
    private FrameBuffer target;
    private boolean initialized;
    private boolean live;
    private boolean capture;
    private long nextFrame;
    private ByteBuffer pixels;

    public PlayerDisplay(SimpleApplication app, Spatial playerOverlay, java.util.function.Consumer<com.jme3.renderer.Camera> beforeRender,
                         Runnable afterRender, Runnable onWindowClosed, Runnable onRenderFailure) {
        this.app = app;
        this.playerOverlay = playerOverlay;
        this.onRenderFailure = onRenderFailure;
        this.beforeRender = beforeRender;
        this.afterRender = afterRender;
        this.onWindowClosed = onWindowClosed;
    }

    public void render(RenderManager manager, float tpf) {
        long now = System.nanoTime();
        if (viewpoint != null && (viewpoint.getParent() == null || viewpoint.hiddenFromTv() || viewpoint.getLocalCullHint() == com.jme3.scene.Spatial.CullHint.Always)) {
            clearViewpoint();
            hideSceneIfOpen();
            onWindowClosed.run();
        }
        if (!previewPov && (hidden || !capture && (!live || now < nextFrame))) return;
        try {
            renderFrame(manager, tpf);
        } catch (RuntimeException | AssertionError failure) {
            java.util.logging.Logger.getLogger(PlayerDisplay.class.getName()).log(
                    java.util.logging.Level.SEVERE, "Erro na saída de TV", failure);
            pause();
            showStandby();
            onRenderFailure.run();
        }
    }

    private java.util.List<com.jme3.light.PointLight> mistFixtures = java.util.List.of();

    public void configureMist(br.com.infinitorpg.scene.EnvironmentSettings settings, float wind,
                              java.util.List<com.jme3.light.PointLight> fixtures) {
        mistSettings = settings;
        mistWind = wind;
        mistFixtures = fixtures;
    }

    private void renderFrame(RenderManager manager, float tpf) {
        var camera = app.getCamera();
        if (camera.getWidth() <= 0 || camera.getHeight() <= 0) return;
        if (playerView == null) {
            playerView = new ViewPort("Jogadores", camera.clone());
            playerView.attachScene(app.getRootNode());
            playerView.attachScene(playerOverlay);
            playerView.setClearFlags(true, true, true);
            depthMist = new br.com.infinitorpg.scene.DepthMist(app.getAssetManager(), playerView);
            playerView.addProcessor(this);
        }
        playerView.getCamera().copyFrom(fixedCamera == null ? camera : fixedCamera);
        if (fixedCamera != null) playerView.getCamera().resize(camera.getWidth(), camera.getHeight(), false);
        if (transitionFrom != null && fixedCamera != null) {
            float t = Math.min(1f, (System.nanoTime() - transitionStart) / 900_000_000f);
            float eased = t * t * (3f - 2f * t);
            var view = playerView.getCamera();
            view.setLocation(new Vector3f().interpolateLocal(transitionFrom.getLocation(), fixedCamera.getLocation(), eased));
            view.setRotation(new com.jme3.math.Quaternion().slerp(
                    transitionFrom.getRotation(), fixedCamera.getRotation(), eased));
            if (t >= 1f) transitionFrom = null;
        }
        if (viewpoint != null) positionViewpoint(playerView.getCamera());
        playerView.setBackgroundColor(app.getViewPort().getBackgroundColor());
        if (target == null || target.getWidth() != camera.getWidth() || target.getHeight() != camera.getHeight()) {
            if (target != null) target.dispose();
            target = new FrameBuffer(camera.getWidth(), camera.getHeight(), 1);
            target.addColorTarget(FrameBuffer.FrameBufferTarget.newTarget(com.jme3.texture.Image.Format.RGBA8));
            target.setDepthTarget(FrameBuffer.FrameBufferTarget.newTarget(com.jme3.texture.Image.Format.Depth));
            playerView.setOutputFrameBuffer(target);
        }
        if (mistSettings != null) depthMist.configure(mistSettings, mistWind, mistFixtures);
        try {
            beforeRender.accept(playerView.getCamera());
            manager.renderViewPort(playerView, tpf);
        } finally {
            try {
                afterRender.run();
            } finally {
                app.getRenderer().setFrameBuffer(app.getViewPort().getOutputFrameBuffer());
            }
        }
    }

    private void open() {
        opened = true;
        SwingUtilities.invokeLater(() -> {
            if (window == null) {
                window = new JFrame("Infinito RPG — Jogadores");
                window.setIconImages(WindowIcons.images());
                window.setDefaultCloseOperation(WindowConstants.HIDE_ON_CLOSE);
                window.setSize(960, 540);
                window.setContentPane(new JPanel() {
                    @Override protected void paintComponent(Graphics g) {
                        super.paintComponent(g);
                        paintDisplay(g, getWidth(), getHeight(), displayFrame());
                    }
                });
                var controls = window.getRootPane();
                controls.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW)
                        .put(KeyStroke.getKeyStroke("ESCAPE"), "exitFullscreen");
                controls.getActionMap().put("exitFullscreen", new AbstractAction() {
                    @Override public void actionPerformed(java.awt.event.ActionEvent event) {
                        if (fullscreen) setFullscreen(false);
                    }
                });
                window.getContentPane().setBackground(java.awt.Color.BLACK);
                window.addWindowListener(new java.awt.event.WindowAdapter() {
                    @Override public void windowClosing(java.awt.event.WindowEvent event) {
                        app.enqueue(() -> {
                            opened = false;
                            hidden = false;
                            awaitingFrame = false;
                            pause();
                            clue = null;
                            latest = null;
                            fixedCamera = null;
                            transitionFrom = null;
                            clearViewpoint();
                            onWindowClosed.run();
                        });
                    }
                });
            }
            window.setVisible(true);
            window.repaint();
        });
    }

    private static BufferedImage loadArtwork(String name) {
        try (var stream = PlayerDisplay.class.getResourceAsStream("/Interface/Infinito/" + name)) {
            if (stream != null) return javax.imageio.ImageIO.read(stream);
        } catch (java.io.IOException failure) {
            java.util.logging.Logger.getLogger(PlayerDisplay.class.getName())
                    .log(java.util.logging.Level.WARNING, "Falha ao carregar arte da TV: " + name, failure);
        }
        return null;
    }

    static void paintStandby(Graphics graphics, int width, int height,
                             BufferedImage background, BufferedImage logo) {
        var g = (java.awt.Graphics2D) graphics.create();
        try {
            g.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION,
                    java.awt.RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            if (background != null) {
                double scale = Math.max((double) width / background.getWidth(), (double) height / background.getHeight());
                int w = (int) Math.ceil(background.getWidth() * scale);
                int h = (int) Math.ceil(background.getHeight() * scale);
                g.drawImage(background, (width - w) / 2, (height - h) / 2, w, h, null);
            }
            g.setColor(new java.awt.Color(4, 11, 22, 162));
            g.fillRect(0, 0, width, height);
            if (logo != null) {
                double scale = Math.min(width * .58 / logo.getWidth(), height * .62 / logo.getHeight());
                int w = (int) (logo.getWidth() * scale);
                int h = (int) (logo.getHeight() * scale);
                g.drawImage(logo, (width - w) / 2, (height - h) / 2, w, h, null);
            }
        } finally {
            g.dispose();
        }
    }

    private DisplayFrame displayFrame() {
        BufferedImage currentClue = clue;
        boolean standby = currentClue == null && (hidden || awaitingFrame);
        return new DisplayFrame(standby ? null : currentClue != null ? currentClue : latest, standby, border);
    }

    private void paintDisplay(Graphics graphics, int width, int height, DisplayFrame frame) {
        var g = (java.awt.Graphics2D) graphics.create();
        try {
            g.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION,
                    java.awt.RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            if (frame.standby()) {
                paintStandby(g, width, height, background, logo);
            } else if (frame.image() != null) {
                var image = frame.image();
                double scale = Math.min((double) width / image.getWidth(), (double) height / image.getHeight());
                int w = (int) (image.getWidth() * scale);
                int h = (int) (image.getHeight() * scale);
                g.drawImage(image, (width - w) / 2, (height - h) / 2, w, h, null);
            }
            if (frame.border() != Border.OFF && infinityBorder != null) {
                g.setComposite(java.awt.AlphaComposite.SrcOver.derive(frame.border() == Border.SUBTLE ? .42f : 1f));
                g.drawImage(infinityBorder, 0, 0, width, height, null);
            }
        } finally {
            g.dispose();
        }
    }

    private void positionViewpoint(com.jme3.renderer.Camera camera) {
        float eyeHeight = viewpoint.down() ? .25f : viewpoint.definition().height() * .91f;
        camera.setLocation(viewpoint.getWorldTranslation().add(0, eyeHeight * viewpoint.getWorldScale().y, 0));
        float heading = yaw * FastMath.DEG_TO_RAD;
        float elevation = pitch * FastMath.DEG_TO_RAD;
        camera.setParallelProjection(false);
        camera.setFrustumPerspective(58f, (float) camera.getWidth() / camera.getHeight(), .05f, 500f);
        camera.lookAtDirection(new Vector3f(FastMath.sin(heading) * FastMath.cos(elevation),
                FastMath.sin(elevation), FastMath.cos(heading) * FastMath.cos(elevation)), Vector3f.UNIT_Y);
    }

    public CharacterToken viewpoint() { return viewpoint; }
    public float yaw() { return yaw; }
    public float pitch() { return pitch; }
    public boolean hasPrivatePreview() { return previewPov || privateFrame != null; }

    public void selectViewpoint(CharacterToken token) {
        viewpoint = token;
        fixedCamera = null;
        transitionFrom = null;
        Vector3f direction = app.getCamera().getDirection();
        setLook(FastMath.atan2(direction.x, direction.z) * FastMath.RAD_TO_DEG, 0f);
    }

    public void setLook(float yaw, float pitch) {
        this.yaw = yaw % 360f;
        this.pitch = FastMath.clamp(pitch, -80f, 80f);
        refreshViewpoint();
    }

    public void clearViewpoint() {
        viewpoint = null;
        previewPov = false;
        privateFrame = null;
    }

    public void previewViewpoint() {
        if (viewpoint == null) return;
        if (opened && !hidden) showStandby();
        previewPov = true;
    }

    public Vision vision() { return style().vision(); }
    public float intensity() { return style().intensity(); }

    private ViewStyle style() {
        return styles.getOrDefault(viewpoint, new ViewStyle(Vision.NORMAL, .6f));
    }

    public void setVision(Vision vision, float intensity) {
        if (viewpoint == null) return;
        styles.put(viewpoint, new ViewStyle(vision, intensity));
        refreshViewpoint();
    }

    private void refreshViewpoint() {
        if (hidden && previewPov) privateFrame = null;
    }

    static void applyVision(BufferedImage image, Vision vision, float amount) {
        if (vision == Vision.NORMAL || amount == 0f) return;
        int width = image.getWidth(), height = image.getHeight();
        var g = image.createGraphics();
        try {
            g.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION,
                    java.awt.RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            if (vision == Vision.DISORIENTED || vision == Vision.LIMIT) {
                int factor = vision == Vision.LIMIT ? 18 : 12;
                var blurred = new BufferedImage(Math.max(1, width / factor), Math.max(1, height / factor),
                        BufferedImage.TYPE_INT_ARGB);
                var low = blurred.createGraphics();
                try {
                    low.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION,
                            java.awt.RenderingHints.VALUE_INTERPOLATION_BILINEAR);
                    low.drawImage(image, 0, 0, blurred.getWidth(), blurred.getHeight(), null);
                    low.setComposite(java.awt.AlphaComposite.DstIn);
                    float cx = blurred.getWidth() / 2f, cy = blurred.getHeight() / 2f;
                    low.setPaint(new java.awt.RadialGradientPaint(cx, cy, Math.max(cx, cy),
                            new float[] {0f, .26f, .95f},
                            new java.awt.Color[] {new java.awt.Color(0, 0, 0, 0),
                                    new java.awt.Color(0, 0, 0, 0), new java.awt.Color(0, 0, 0, 255)}));
                    low.fillRect(0, 0, blurred.getWidth(), blurred.getHeight());
                } finally {
                    low.dispose();
                }
                g.setComposite(java.awt.AlphaComposite.SrcOver.derive(amount));
                g.drawImage(blurred, 0, 0, width, height, null);
                g.setComposite(java.awt.AlphaComposite.SrcOver);
            }
            boolean blue = vision == Vision.AFFECTED || vision == Vision.LIMIT;
            if (blue) {
                g.setColor(new java.awt.Color(13, 101, 206, Math.round(70 * amount)));
                g.fillRect(0, 0, width, height);
            }
            var edge = blue ? new java.awt.Color(8, 108, 189, Math.round(160 * amount))
                    : new java.awt.Color(3, 9, 19, Math.round(120 * amount));
            if (vision == Vision.LIMIT) edge = new java.awt.Color(1, 13, 33, Math.round(230 * amount));
            g.setPaint(new java.awt.RadialGradientPaint(width / 2f, height / 2f, Math.max(width, height) / 2f,
                    new float[] {0f, vision == Vision.LIMIT ? .28f : .43f, 1f},
                    new java.awt.Color[] {new java.awt.Color(0, 0, 0, 0), new java.awt.Color(0, 0, 0, 0), edge}));
            g.fillRect(0, 0, width, height);
        } finally {
            g.dispose();
        }
    }

    public BufferedImage previewImage() {
        if (!opened && !hasPrivatePreview()) return null;
        DisplayFrame frame = privateFrame != null
                ? new DisplayFrame(privateFrame, false, border) : displayFrame();
        if (!frame.equals(previewFrame)) {
            previewFrame = frame;
            preview = new BufferedImage(320, 180, BufferedImage.TYPE_INT_RGB);
            var graphics = preview.createGraphics();
            try {
                paintDisplay(graphics, 320, 180, frame);
            } finally {
                graphics.dispose();
            }
        }
        return preview;
    }

    public boolean isOpened() { return opened; }

    public Border border() { return border; }

    public void setBorder(Border value) {
        border = value;
        repaint();
    }

    public void followMaster() {
        clearViewpoint();
        fixedCamera = null;
        transitionFrom = null;
    }

    public void holdShot() {
        if (fixedCamera == null || transitionFrom != null) {
            var visible = visibleCamera();
            fixedCamera = (visible == null ? app.getCamera() : visible).clone();
        }
        clearViewpoint();
        transitionFrom = null;
        startLive();
    }

    public void publishShot(boolean smooth) {
        var visible = visibleCamera();
        var previous = visible == null ? fixedCamera : visible.clone();
        clearViewpoint();
        fixedCamera = app.getCamera().clone();
        transitionFrom = smooth ? previous : null;
        transitionStart = System.nanoTime();
        startLive();
    }

    private com.jme3.renderer.Camera visibleCamera() {
        return playerView != null && latest != null && !hidden ? playerView.getCamera() : null;
    }

    public boolean isCameraFixed() { return fixedCamera != null; }

    public void toggleCameraLock() {
        clearViewpoint();
        transitionFrom = null;
        fixedCamera = fixedCamera == null ? app.getCamera().clone() : null;
    }

    public void toggleFullscreen() {
        if (!opened) hideScene();
        SwingUtilities.invokeLater(() -> setFullscreen(!fullscreen));
    }

    private void setFullscreen(boolean enabled) {
        var environment = java.awt.GraphicsEnvironment.getLocalGraphicsEnvironment();
        var primary = environment.getDefaultScreenDevice();
        var screen = java.util.Arrays.stream(environment.getScreenDevices())
                .filter(device -> !device.equals(primary)).findFirst().orElse(primary);
        if (enabled) windowedBounds = window.getBounds();
        window.dispose();
        window.setUndecorated(enabled);
        window.setBounds(enabled ? screen.getDefaultConfiguration().getBounds() : windowedBounds);
        fullscreen = enabled;
        window.setVisible(true);
    }

    public boolean isHidden() { return hidden; }

    public boolean isLive() { return live; }

    public void hideSceneIfOpen() {
        clearViewpoint();
        fixedCamera = null;
        transitionFrom = null;
        if (opened) showStandby();
    }

    public void hideScene() {
        showStandby();
        open();
    }

    private void showStandby() {
        previewPov = false;
        privateFrame = null;
        hidden = true;
        clue = null;
        capture = false;
        repaint();
    }

    public void publish() {
        previewPov = false;
        privateFrame = null;
        awaitingFrame = awaitingFrame || hidden || latest == null;
        hidden = false;
        clue = null;
        capture = true;
        open();
    }

    public void startLive() {
        live = true;
        publish();
    }

    public void showClue(BufferedImage image) {
        clue = image;
        if (image != null) {
            if (!hidden && latest == null) capture = true;
            open();
        }
        repaint();
    }

    private void repaint() {
        SwingUtilities.invokeLater(() -> { if (window != null) window.repaint(); });
    }

    public void freeze() {
        if (hidden || !opened || latest == null) {
            live = false;
            publish();
        } else {
            pause();
            clue = null;
            repaint();
        }
    }

    public void pause() {
        live = false;
        capture = false;
    }

    public void close() {
        pause();
        if (target != null) target.dispose();
        SwingUtilities.invokeLater(() -> {
            if (window != null) window.dispose();
            window = null;
        });
    }

    @Override public void postFrame(FrameBuffer output) {
        long now = System.nanoTime();
        if (!pending.compareAndSet(false, true)) return;
        try {
            int width = target.getWidth();
            int height = target.getHeight();
            int size = width * height * 4;
            if (pixels == null || pixels.capacity() != size) pixels = BufferUtils.createByteBuffer(size);
            pixels.clear();
            // jMonkeyEngine reads the framebuffer in RGBA order.
            app.getRenderer().readFrameBuffer(target, pixels);
            var image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
            int[] data = ((java.awt.image.DataBufferInt) image.getRaster().getDataBuffer()).getData();
            for (int y = 0; y < height; y++) {
                int source = (height - y - 1) * width * 4;
                for (int x = 0; x < width; x++) {
                    int offset = source + x * 4;
                    data[y * width + x] = (pixels.get(offset) & 255) << 16
                            | (pixels.get(offset + 1) & 255) << 8 | (pixels.get(offset + 2) & 255);
                }
            }
            if (viewpoint != null) applyVision(image, vision(), intensity());
            if (previewPov) {
                privateFrame = image;
                previewPov = false;
                return;
            }
            latest = image;
            awaitingFrame = false;
            capture = false;
            nextFrame = now + 66_000_000L;
            SwingUtilities.invokeLater(() -> {
                if (window != null) window.repaint();
            });
        } finally {
            pending.set(false);
        }
    }

    @Override public void initialize(RenderManager manager, ViewPort view) { initialized = true; }
    @Override public boolean isInitialized() { return initialized; }
    @Override public void reshape(ViewPort view, int width, int height) {}
    @Override public void preFrame(float tpf) {}
    @Override public void postQueue(RenderQueue queue) {}
    @Override public void cleanup() { initialized = false; pixels = null; }
    @Override public void setProfiler(AppProfiler profiler) {}
}

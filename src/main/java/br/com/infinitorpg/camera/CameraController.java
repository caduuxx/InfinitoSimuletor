package br.com.infinitorpg.camera;

import com.jme3.input.InputManager;
import com.jme3.input.KeyInput;
import com.jme3.input.MouseInput;
import com.jme3.input.controls.ActionListener;
import com.jme3.input.controls.AnalogListener;
import com.jme3.input.controls.KeyTrigger;
import com.jme3.input.controls.MouseAxisTrigger;
import com.jme3.input.controls.MouseButtonTrigger;
import com.jme3.math.FastMath;
import com.jme3.math.Vector3f;
import com.jme3.renderer.Camera;

public final class CameraController {

    private static final float MIN_DISTANCE = .9f;
    private static final float MAX_DISTANCE = 80f;

    private static final float MIN_ELEVATION =
            0f;

    private static final float MAX_ELEVATION =
            89f * FastMath.DEG_TO_RAD;

    private final Camera camera;
    private final InputManager input;

    private final Vector3f target = new Vector3f(0f, 0.5f, 0f);

    private float distance = 16f;
    private float azimuth = 0.6f;
    private float elevation = 0.6f;
    private float roll;

    private boolean enabled = true;
    private boolean rotating;
    private boolean dragging;

    private boolean forward;
    private boolean backward;
    private boolean left;
    private boolean right;
    private boolean ascending;
    private boolean descending;
    private boolean freeFlight;
    private float flightSpeed = 5f;

    private final ActionListener actionListener = this::onAction;
    private final AnalogListener analogListener = this::onAnalog;

    public CameraController(Camera camera, InputManager input) {
        this.camera = camera;
        this.input = input;

        configureInput();
        reset();
    }

    private void configureInput() {
        input.addMapping(
                "CameraRotate",
                new MouseButtonTrigger(MouseInput.BUTTON_RIGHT)
        );

        input.addMapping(
                "CameraDrag",
                new MouseButtonTrigger(MouseInput.BUTTON_MIDDLE)
        );

        input.addMapping(
                "CameraMouseLeft",
                new MouseAxisTrigger(MouseInput.AXIS_X, true)
        );

        input.addMapping(
                "CameraMouseRight",
                new MouseAxisTrigger(MouseInput.AXIS_X, false)
        );

        input.addMapping(
                "CameraMouseUp",
                new MouseAxisTrigger(MouseInput.AXIS_Y, false)
        );

        input.addMapping(
                "CameraMouseDown",
                new MouseAxisTrigger(MouseInput.AXIS_Y, true)
        );

        input.addMapping(
                "CameraZoomIn",
                new MouseAxisTrigger(MouseInput.AXIS_WHEEL, false)
        );

        input.addMapping(
                "CameraZoomOut",
                new MouseAxisTrigger(MouseInput.AXIS_WHEEL, true)
        );

        input.addMapping(
                "CameraForward",
                new KeyTrigger(KeyInput.KEY_W)
        );

        input.addMapping(
                "CameraBackward",
                new KeyTrigger(KeyInput.KEY_S)
        );

        input.addMapping(
                "CameraLeft",
                new KeyTrigger(KeyInput.KEY_A)
        );

        input.addMapping(
                "CameraRight",
                new KeyTrigger(KeyInput.KEY_D)
        );

        input.addMapping(
                "CameraTop",
                new KeyTrigger(KeyInput.KEY_V)
        );

        input.addMapping(
                "CameraReset",
                new KeyTrigger(KeyInput.KEY_HOME)
        );

        input.addMapping("CameraAscend", new KeyTrigger(KeyInput.KEY_SPACE));
        input.addMapping("CameraDescend", new KeyTrigger(KeyInput.KEY_LCONTROL));

        input.addListener(
                actionListener,
                "CameraAscend",
                "CameraDescend",
                "CameraRotate",
                "CameraDrag",
                "CameraForward",
                "CameraBackward",
                "CameraLeft",
                "CameraRight",
                "CameraTop",
                "CameraReset"
        );

        input.addListener(
                analogListener,
                "CameraMouseLeft",
                "CameraMouseRight",
                "CameraMouseUp",
                "CameraMouseDown",
                "CameraZoomIn",
                "CameraZoomOut"
        );

        input.setCursorVisible(true);
    }

    private java.util.function.BooleanSupplier overInterface = () -> false;

    public void setInterfaceGuard(java.util.function.BooleanSupplier guard) {
        overInterface = guard;
    }

    private void onAction(String name, boolean pressed, float tpf) {
        if (!enabled) {
            return;
        }

        switch (name) {
            case "CameraRotate" -> rotating = pressed && !overInterface.getAsBoolean();
            case "CameraDrag" -> dragging = pressed && !overInterface.getAsBoolean();

            case "CameraForward" -> forward = pressed;
            case "CameraBackward" -> backward = pressed;
            case "CameraLeft" -> left = pressed;
            case "CameraRight" -> right = pressed;
            case "CameraAscend" -> ascending = pressed;
            case "CameraDescend" -> descending = pressed;

            case "CameraTop" -> {
                if (pressed && !freeFlight) {
                    elevation = elevation > 80f * FastMath.DEG_TO_RAD
                            ? 35f * FastMath.DEG_TO_RAD
                            : MAX_ELEVATION;

                    apply();
                }
            }

            case "CameraReset" -> {
                if (pressed) {
                    reset();
                }
            }
        }
    }

    private void onAnalog(String name, float value, float tpf) {
        if (!freeFlight && overInterface.getAsBoolean()) return;
        if (!enabled) {
            return;
        }

        if (freeFlight) {
            updateFlightLook(name, value);
            return;
        }

        switch (name) {
            case "CameraZoomIn" -> {
                distance *= FastMath.exp(-value * 0.15f);
            }

            case "CameraZoomOut" -> {
                distance *= FastMath.exp(value * 0.15f);
            }

            case "CameraMouseLeft" -> mouseMove(-value, 0f);
            case "CameraMouseRight" -> mouseMove(value, 0f);
            case "CameraMouseUp" -> mouseMove(0f, value);
            case "CameraMouseDown" -> mouseMove(0f, -value);
        }

        distance = FastMath.clamp(
                distance,
                MIN_DISTANCE,
                MAX_DISTANCE
        );

        elevation = FastMath.clamp(
                elevation,
                MIN_ELEVATION,
                MAX_ELEVATION
        );

        apply();
    }

    private void updateFlightLook(String name, float value) {
        switch (name) {
            case "CameraZoomIn" -> flightSpeed = Math.min(30f, flightSpeed * FastMath.exp(value * .15f));
            case "CameraZoomOut" -> flightSpeed = Math.max(.5f, flightSpeed * FastMath.exp(-value * .15f));
            case "CameraMouseLeft" -> azimuth += value * 2f;
            case "CameraMouseRight" -> azimuth -= value * 2f;
            case "CameraMouseUp" -> elevation -= value * 2f;
            case "CameraMouseDown" -> elevation += value * 2f;
        }
        elevation = FastMath.clamp(elevation, -MAX_ELEVATION, MAX_ELEVATION);
        Vector3f direction = horizontalForward().multLocal(FastMath.cos(elevation));
        direction.y = -FastMath.sin(elevation);
        camera.lookAtDirection(direction, Vector3f.UNIT_Y);
        applyRoll();
    }

    public boolean isFreeFlight() {
        return freeFlight;
    }

    public void setFreeFlight(boolean active) {
        if (active == freeFlight) return;
        freeFlight = active;
        syncFromCamera();
        setEnabled(enabled);
    }

    private void mouseMove(float horizontal, float vertical) {
        if (rotating) {
            // Movimento do mouse já representa um deslocamento:
            // não multiplicamos novamente pelo tempo do frame.
            azimuth = (azimuth - horizontal * 2f) % FastMath.TWO_PI;
            elevation -= vertical * 2f;

        } else if (dragging) {
            float speed = distance * 0.8f;

            target.addLocal(
                    horizontalRight().mult(-horizontal * speed)
            );

            target.addLocal(
                    horizontalForward().mult(-vertical * speed)
            );
        }
    }

    public void update(float tpf) {
        if (!enabled) {
            return;
        }

        Vector3f movement = new Vector3f();

        if (forward) {
            movement.addLocal(horizontalForward());
        }

        if (backward) {
            movement.subtractLocal(horizontalForward());
        }

        if (right) {
            movement.addLocal(horizontalRight());
        }

        if (left) {
            movement.subtractLocal(horizontalRight());
        }

        if (ascending) movement.y += 1f;
        if (descending) movement.y -= 1f;

        if (movement.lengthSquared() > 0f) {
            if (freeFlight) {
                camera.setLocation(camera.getLocation().add(
                        movement.normalizeLocal().multLocal(flightSpeed * tpf)));
                return;
            }
            float speed = Math.max(3f, distance * 0.6f);

            movement.normalizeLocal().multLocal(speed * tpf);
            target.addLocal(movement);

            apply();
        }
    }

    private Vector3f horizontalForward() {
        return new Vector3f(
                -FastMath.sin(azimuth),
                0f,
                -FastMath.cos(azimuth)
        );
    }

    private Vector3f horizontalRight() {
        return new Vector3f(
                FastMath.cos(azimuth),
                0f,
                -FastMath.sin(azimuth)
        );
    }

    private void apply() {
        float horizontalDistance =
                distance * FastMath.cos(elevation);

        Vector3f position = new Vector3f(
                target.x + horizontalDistance * FastMath.sin(azimuth),
                target.y + distance * FastMath.sin(elevation),
                target.z + horizontalDistance * FastMath.cos(azimuth)
        );

        camera.setLocation(position);
        camera.lookAt(target, Vector3f.UNIT_Y);
        applyRoll();
    }

    public void focus(Vector3f position) {
        setFreeFlight(false);
        target.set(position);
        target.y += 0.8f;

        distance = 6f;
        apply();
    }

    public void orbit(Vector3f point) {
        setFreeFlight(false);
        var offset = camera.getLocation().subtract(point);
        float radius = offset.length();
        if (radius >= MIN_DISTANCE) {
            azimuth = FastMath.atan2(offset.x, offset.z);
            elevation = FastMath.clamp(FastMath.asin(offset.y / radius), MIN_ELEVATION, MAX_ELEVATION);
            distance = Math.min(radius, MAX_DISTANCE);
        }
        target.set(point);
        apply();
    }

    public void rollBy(float degrees) {
        roll = (roll + degrees * FastMath.DEG_TO_RAD) % FastMath.TWO_PI;
        camera.lookAtDirection(camera.getDirection().clone(), Vector3f.UNIT_Y);
        applyRoll();
    }

    public void level() {
        roll = 0;
        camera.lookAtDirection(camera.getDirection().clone(), Vector3f.UNIT_Y);
    }

    private void applyRoll() {
        if (roll == 0f) return;
        var twist = new com.jme3.math.Quaternion().fromAngleAxis(roll, camera.getDirection());
        camera.setRotation(twist.mult(camera.getRotation()));
    }

    public void reset() {
        roll = 0;
        target.set(0f, 0.5f, 0f);
        distance = 16f;
        azimuth = 35f * FastMath.DEG_TO_RAD;
        elevation = 35f * FastMath.DEG_TO_RAD;

        apply();
    }

    /**
     * Atualiza o controle após carregar uma câmera de uma cena salva.
     * Deve ser chamado na thread da engine.
     */
    public void syncFromCamera() {
        Vector3f direction = camera.getDirection().normalize();
        Vector3f levelUp = direction.cross(Vector3f.UNIT_Y).cross(direction).normalizeLocal();
        Vector3f currentUp = camera.getUp();
        roll = FastMath.atan2(direction.dot(levelUp.cross(currentUp)), levelUp.dot(currentUp));

        elevation = FastMath.asin(
                FastMath.clamp(-direction.y, -1f, 1f)
        );

        elevation = FastMath.clamp(
                elevation,
                freeFlight ? -MAX_ELEVATION : MIN_ELEVATION,
                MAX_ELEVATION
        );

        azimuth = FastMath.atan2(-direction.x, -direction.z);

        target.set(
                camera.getLocation().add(direction.mult(distance))
        );
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;

        rotating = false;
        dragging = false;
        forward = false;
        backward = false;
        left = false;
        right = false;
        ascending = false;
        descending = false;
        input.setCursorVisible(!enabled || !freeFlight);
    }
}
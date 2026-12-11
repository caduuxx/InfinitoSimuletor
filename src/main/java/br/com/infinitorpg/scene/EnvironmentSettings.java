package br.com.infinitorpg.scene;

import java.util.Objects;

public record EnvironmentSettings(Preset preset, boolean indoorLights, boolean shadows, Weather weather, Fog fog, boolean rupturedSky, Influence influence, Sound climateSound, Sound localSound, Float volume) {
    public enum Weather { CLEAR, RAIN, HEAVY_RAIN }
    public enum Fog { AUTO, OFF, LIGHT, DENSE, WHITEOUT }

    public enum Influence { NORMAL, AFFECTED, DOMINATED }
    public enum Sound { OFF, RAIN, WIND, PUMP, HUM }

    public EnvironmentSettings(Preset preset, boolean indoorLights, boolean shadows,
                               Weather weather, Fog fog, boolean rupturedSky) {
        this(preset, indoorLights, shadows, weather, fog, rupturedSky, null, null, null, null);
    }

    public EnvironmentSettings withLighting(boolean lights, boolean castShadows, Fog mist) {
        return new EnvironmentSettings(preset, lights, castShadows, weather, mist,
                rupturedSky, influence, climateSound, localSound, volume);
    }

    public EnvironmentSettings withInfluence(Influence value) {
        return new EnvironmentSettings(preset, indoorLights, shadows, weather, fog,
                rupturedSky, value, climateSound, localSound, volume);
    }

    public EnvironmentSettings withSound(Sound climate, Sound local, float level) {
        return new EnvironmentSettings(preset, indoorLights, shadows, weather, fog,
                rupturedSky, influence, climate, local, level);
    }

    public enum Sky {
        DAY("Dia"), DUSK("Entardecer"), NIGHT("Noite"),
        RAIN("Chuvoso"), STORM("Tempestade"), RIFT("Céu rompido pelo Infinito");

        private final String label;

        Sky(String label) { this.label = label; }

        public String label() { return label; }
    }

    public EnvironmentSettings(Preset preset, boolean indoorLights, boolean shadows, Weather weather, Fog fog) {
        this(preset, indoorLights, shadows, weather, fog, false);
    }

    public Sky sky() {
        if (rupturedSky || influence == Influence.DOMINATED) return Sky.RIFT;
        return switch (weather) {
            case RAIN -> Sky.RAIN;
            case HEAVY_RAIN -> Sky.STORM;
            case CLEAR -> switch (preset) {
                case DAY -> Sky.DAY;
                case DUSK -> Sky.DUSK;
                case NIGHT -> Sky.NIGHT;
            };
        };
    }

    public EnvironmentSettings withSky(Sky sky) {
        EnvironmentSettings selected = switch (sky) {
            case DAY -> new EnvironmentSettings(Preset.DAY, indoorLights, shadows, Weather.CLEAR, fog);
            case DUSK -> new EnvironmentSettings(Preset.DUSK, indoorLights, shadows, Weather.CLEAR, fog);
            case NIGHT -> new EnvironmentSettings(Preset.NIGHT, indoorLights, shadows, Weather.CLEAR, fog);
            case RAIN -> new EnvironmentSettings(preset, indoorLights, shadows, Weather.RAIN, fog);
            case STORM -> new EnvironmentSettings(preset, indoorLights, shadows, Weather.HEAVY_RAIN, fog);
            case RIFT -> new EnvironmentSettings(Preset.NIGHT, indoorLights, shadows, weather, fog, true);
        };
        var nextInfluence = sky != Sky.RIFT && influence == Influence.DOMINATED ? Influence.AFFECTED : influence;
        return new EnvironmentSettings(selected.preset, indoorLights, shadows, selected.weather, fog,
                selected.rupturedSky, nextInfluence, climateSound, localSound, volume);
    }

    public EnvironmentSettings(Preset preset, boolean indoorLights, boolean shadows) {
        this(preset, indoorLights, shadows, Weather.CLEAR, Fog.AUTO);
    }

    public enum Preset {
        DAY("Dia"),
        DUSK("Entardecer"),
        NIGHT("Noite");

        private final String label;

        Preset(String label) {
            this.label = label;
        }

        public String label() {
            return label;
        }
    }

    public EnvironmentSettings {
        if (weather == null) weather = Weather.CLEAR;
        if (fog == null) fog = Fog.AUTO;
        if (influence == null) influence = Influence.NORMAL;
        if (climateSound == null) climateSound = Sound.OFF;
        if (localSound == null) localSound = Sound.OFF;
        volume = volume == null || !Float.isFinite(volume) ? .5f : Math.max(0f, Math.min(1f, volume));
        Objects.requireNonNull(preset, "Horário da cena");
    }

    public static EnvironmentSettings defaults() {
        return new EnvironmentSettings(Preset.DAY, true, false);
    }

    public static EnvironmentSettings house() {
        return new EnvironmentSettings(Preset.NIGHT, true, true);
    }
}

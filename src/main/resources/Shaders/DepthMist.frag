#import "Common/ShaderLib/GLSLCompat.glsllib"
#import "Common/ShaderLib/MultiSample.glsllib"

uniform COLORTEXTURE m_Texture;
uniform DEPTHTEXTURE m_DepthTexture;
uniform mat4 m_InverseViewProjection;
uniform vec3 m_Eye;
uniform vec4 m_MistColor;
uniform float m_Density;
uniform float m_Wind;
uniform float g_Time;
varying vec2 texCoord;

float hashCell(vec2 cell) {
    return fract(sin(dot(cell, vec2(43.17, 127.41))) * 43758.5453);
}

float risingMist(vec3 point) {
    vec2 moving = point.xz - vec2(0.19 + m_Wind * 0.60, 0.08 + m_Wind * 0.15) * g_Time;
    vec2 cell = floor(moving / 4.6);
    vec2 local = fract(moving / 4.6) - 0.5;
    float seed = hashCell(cell);
    float life = fract(g_Time * 0.105 + seed);
    float altitude = 0.18 + life * (2.2 + seed * 1.7);
    vec2 curl = vec2(sin(life * 4.8 + seed * 6.0), cos(life * 4.3 + seed * 7.0)) * 0.12;
    vec2 offset = (local - curl) / (0.24 + life * 0.16);
    float vertical = (point.y - altitude) / (0.40 + 0.37 * life);
    float shape = 1.0 - smoothstep(0.08, 1.0, dot(offset, offset) + vertical * vertical);
    float fade = smoothstep(0.0, 0.16, life) * (1.0 - smoothstep(0.50, 1.0, life));
    vec3 detail = vec3(moving * 1.9, (point.y - g_Time * 0.27) * 3.3);
    float wisps = 0.61 + 0.25 * sin(detail.x + sin(detail.z) * 1.8 + detail.y * 0.8)
                       + 0.14 * sin(detail.y * 1.48 - detail.z * 1.30);
    float lift = clamp(point.y / max(altitude, 0.25), 0.0, 1.0);
    vec2 trailCenter = curl * lift + vec2(sin(point.y * 2.3 + seed * 8.0), 0.0) * 0.065;
    vec2 trailOffset = (local - trailCenter) / (0.14 + lift * 0.11);
    float trail = (1.0 - smoothstep(0.03, 1.0, dot(trailOffset, trailOffset)))
                * (1.0 - smoothstep(altitude * 0.65, altitude, point.y)) * 0.53;
    return max(shape, trail) * fade * wisps * smoothstep(-0.18, 0.20, point.y);
}

#ifdef USE_HALOS
uniform vec4 m_Halo0;
uniform vec4 m_Halo1;
uniform vec4 m_Halo2;

// Clip the illuminated volume to the depth of the first visible surface.
float lampScatter(vec4 lamp, vec3 direction, float surfaceDistance) {
    if (lamp.w <= 0.0) return 0.0;
    vec3 offset = lamp.xyz - m_Eye;
    float center = dot(offset, direction);
    float radius = 3.4;
    float radiusSquared = radius * radius;
    float perpendicularSquared = max(dot(offset, offset) - center * center, 0.0);
    if (perpendicularSquared >= radiusSquared) return 0.0;
    float halfChord = sqrt(radiusSquared - perpendicularSquared);
    float start = max(center - halfChord, 0.0);
    float end = min(center + halfChord, surfaceDistance);
    if (end <= start) return 0.0;

    float midpoint = (start + end) * 0.5;
    vec3 samplePoint = m_Eye + direction * midpoint;
    float falloff = 1.0 - clamp(length(samplePoint - lamp.xyz) / radius, 0.0, 1.0);
    float plume = risingMist(samplePoint);
    float visibility = 1.0 - smoothstep(0.15, 1.25, center - surfaceDistance);
    return lamp.w * (end - start) * falloff * falloff * visibility
           * (0.55 + 1.3 * plume) * m_Density * exp(-m_Density * midpoint * 0.6);
}
#endif

void main() {
    vec4 surface = getColor(m_Texture, texCoord);
    float depth = getDepth(m_DepthTexture, texCoord).r;
    vec4 world = m_InverseViewProjection * vec4(texCoord * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
    vec3 ray = world.xyz / world.w - m_Eye;
    float distanceToSurface = length(ray);
    float distanceInFog = clamp(distanceToSurface - 1.4, 0.0, 96.0);
    if (distanceInFog < 0.01) {
        gl_FragColor = surface;
        return;
    }

    vec3 direction = ray / max(distanceToSurface, 0.001);
    float localDistance = min(distanceInFog, 38.0);
    float stepSize = localDistance / 18.0;
    float lowMist = 0.0;
    float plumes = 0.0;
    for (int i = 0; i < 18; i++) {
        vec3 point = m_Eye + direction * (1.4 + (float(i) + 0.5) * stepSize);
        vec2 drift = (point.xz - vec2(m_Wind, m_Wind * 0.24) * g_Time) * 0.31;
        float gust = 0.50 + 0.32 * sin(drift.x + sin(drift.y * 0.7))
                          + 0.17 * sin(drift.y * 1.67 - drift.x * 0.85 + g_Time * 0.21);
        lowMist += exp(-max(0.0, point.y) * 0.55) * gust;
        plumes += risingMist(point);
    }

    float airDepth = m_Density * (distanceInFog * 0.72 + lowMist * stepSize * 1.04);
    // Let moving wisps remain visible in front of an already fogged silhouette.
    float plumeDepth = m_Density * plumes * stepSize * 19.0;
    vec3 air = mix(m_MistColor.rgb, surface.rgb, exp(-airDepth));
    vec3 smoke = mix(m_MistColor.rgb, vec3(0.69, 0.73, 0.77), 0.52);
    vec3 result = mix(smoke, air, exp(-plumeDepth));
#ifdef USE_HALOS
    float scatter = lampScatter(m_Halo0, direction, distanceToSurface)
                  + lampScatter(m_Halo1, direction, distanceToSurface)
                  + lampScatter(m_Halo2, direction, distanceToSurface);
    result = mix(result, vec3(1.0, 0.69, 0.33), min(0.42, 1.0 - exp(-scatter * 2.1)));
#endif
    gl_FragColor = vec4(result, surface.a);
}

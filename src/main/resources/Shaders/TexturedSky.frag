#import "Common/ShaderLib/GLSLCompat.glsllib"
uniform sampler2D m_CurrentSky;
uniform sampler2D m_PreviousSky;
uniform float m_Progress;
uniform float m_Flash;
varying vec3 skyDirection;

void main() {
    vec3 dir = normalize(skyDirection);
    float longitude = atan(dir.x, dir.z) / 6.2831853 + 0.5;
    float elevation = asin(clamp(dir.y, -1.0, 1.0)) / 1.5707963;
    vec2 uv = vec2(longitude, max(elevation, 0.0));
    vec3 sky = mix(texture2D(m_PreviousSky, uv).rgb, texture2D(m_CurrentSky, uv).rgb, m_Progress);
    sky *= 1.0 - 0.55 * smoothstep(0.0, 0.85, -elevation);
    gl_FragColor = vec4(mix(sky, vec3(0.75, 0.86, 1.0), m_Flash), 1.0);
}

#import "Common/ShaderLib/GLSLCompat.glsllib"
uniform mat4 g_ViewMatrix;
uniform mat4 g_ProjectionMatrix;
attribute vec3 inPosition;
varying vec3 skyDirection;

void main() {
    skyDirection = inPosition;
    vec3 viewDirection = (g_ViewMatrix * vec4(inPosition, 0.0)).xyz;
    vec4 clip = g_ProjectionMatrix * vec4(viewDirection, 1.0);
    gl_Position = vec4(clip.xy, clip.w, clip.w);
}

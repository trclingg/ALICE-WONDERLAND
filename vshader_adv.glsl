#version 300 es
precision mediump float;

in vec3 aPosition;

out vec3 vTextureCoord;
in vec3 aNormal; 

uniform mat4 modelMatrix;
uniform mat4 cameraMatrix;
uniform mat4 projectionMatrix;
uniform vec3 cameraPos; 

void main() {
    vec4 worldPos = modelMatrix * vec4(aPosition, 1.0);
    vec3 worldNormal = normalize(mat3(modelMatrix) * aNormal); 

    vec3 viewDir = normalize(cameraPos - worldPos.xyz);

    vTextureCoord = normalize(2.0 * dot(worldNormal, viewDir) * worldNormal - viewDir);

    gl_Position = projectionMatrix * cameraMatrix * worldPos;
}

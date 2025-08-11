#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aTextureCoord;

uniform mat4 modelMatrix, cameraMatrix, projectionMatrix;

out vec2 vTextureCoord;
out vec3 vNormal;  
out vec3 vPosition;     

void main()
{
    vec4 worldPosition = modelMatrix * vec4(aPosition, 1.0);
    vPosition = vec3(worldPosition);
    vNormal = mat3(modelMatrix) * aNormal;
    vTextureCoord = aTextureCoord; 
    gl_Position = projectionMatrix * cameraMatrix * worldPosition;
}


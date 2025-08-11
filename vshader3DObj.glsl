#version 300 es

in vec3 aPosition;     
in vec3 aNormal;       
in vec3 aTextureCoord; 

out vec3 vTextureCoord; 
out vec3 vNormal;      
out vec3 vPosition; 

uniform mat4 uModelMatrix;
uniform mat4 uCameraMatrix;
uniform mat4 uProjectionMatrix;

void main()
{
    vec4 worldPosition = uModelMatrix * vec4(aPosition, 1.0);
    vPosition = vec3(worldPosition);
    vNormal = mat3(uModelMatrix) * aNormal;
    vTextureCoord = aTextureCoord;
    gl_Position = uProjectionMatrix * uCameraMatrix * worldPosition;
}
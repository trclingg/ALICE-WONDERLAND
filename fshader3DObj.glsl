#version 300 es
precision mediump float;

uniform samplerCube uTextureUnit;
uniform vec4 uMatSpecColor;     
uniform float uMatAlpha;        
uniform vec4 uLightColor;       
uniform vec4 ambientColor;      
uniform vec4 uObjectColor;    

in vec3 vNormal;
in vec3 vPosition;
in vec3 vTextureCoord;

out vec4 fColor;

uniform vec3 uLightPosition;

void main()
{
    vec3 normal = normalize(vNormal);
    vec3 lightDir = normalize(uLightPosition - vPosition);
    vec3 viewDir = normalize(-vPosition);
    vec3 reflectDir = reflect(-lightDir, normal);

    // Diffuse lighting
    float diff = max(dot(normal, lightDir), 0.0);
    vec4 diffuse = diff * uLightColor * uObjectColor;

    // Specular lighting
    float spec = pow(max(dot(viewDir, reflectDir), 0.0), uMatAlpha);
    vec4 specular = spec * uMatSpecColor;

    // Combine results
    vec4 texColor = texture(uTextureUnit, vTextureCoord);
    vec4 finalColor = ambientColor + diffuse + specular;
    finalColor.a = 1.0;

    fColor = finalColor;
}
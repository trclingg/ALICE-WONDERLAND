#version 300 es
precision mediump float;

in vec3 vNormal;
in vec3 vPosition;
in vec3 vTextureCoord;

uniform samplerCube uTextureUnit;
uniform vec4 matSpecColor;
uniform float matAlpha;
uniform vec4 lightColor;
uniform vec4 ambientColor;
uniform vec3 lightDirection;

out vec4 fColor;

void main()
{
    vec3 normal = normalize(vNormal);
    
    vec3 lightDir = normalize(lightDirection - vPosition);
    
    float distance = length(lightDirection - vPosition);
    
    float constant = 1.0;
    float linear = 0.09;
    float quadratic = 0.032;
    float attenuation = 1.0 / (constant + linear * distance + quadratic * (distance * distance));

    vec3 viewDir = normalize(-vPosition);
    vec3 reflectDir = reflect(-lightDir, normal);

    // Diffuse lighting
    float diff = max(dot(normal, lightDir), 0.0);
    vec4 diffuse = diff * lightColor;

    // Specular lighting
    float spec = pow(max(dot(viewDir, reflectDir), 0.0), matAlpha);
    vec4 specular = spec * matSpecColor;

    // Texture color
    vec4 texColor = texture(uTextureUnit, vTextureCoord);

    vec4 finalLight = ambientColor + (diffuse + specular) * attenuation;
    
    // Combine results
    vec4 finalColor = finalLight + texColor;
    finalColor.a = 1.0;

    fColor = finalColor;
}
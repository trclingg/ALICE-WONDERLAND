#version 300 es
precision mediump float;

in vec3 vTextureCoord;
uniform samplerCube uTextureUnit;
out vec4 fColor;

void main()
{   
    vec3 normalizedCoord = normalize(vec3(vTextureCoord.x, -vTextureCoord.y, vTextureCoord.z));    
    fColor = texture(uTextureUnit, normalizedCoord);
    
}


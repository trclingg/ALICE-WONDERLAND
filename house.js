class House extends Drawable {
  static vertexPositions = [
    vec3(-1.0, 0.0, -1.0),
    vec3(-0.5, 0.0, -1.0),
    vec3(0.0, 0.0, -1.0),
    vec3(0.5, 0.0, -1.0),
    vec3(1.0, 0.0, -1.0),
    vec3(-1.0, 0.0, 1.0),
    vec3(-0.5, 0.0, 1.0),
    vec3(0.0, 0.0, 1.0),
    vec3(0.5, 0.0, 1.0),
    vec3(1.0, 0.0, 1.0),

    vec3(-1.0, 0.7, -1.0),
    vec3(-0.5, 1.2, -1.0),
    vec3(0.0, 1.5, -1.0),
    vec3(0.5, 1.2, -1.0),
    vec3(1.0, 0.7, -1.0),
    vec3(-1.0, 0.7, 1.0),
    vec3(-0.5, 1.2, 1.0),
    vec3(0.0, 1.5, 1.0),
    vec3(0.5, 1.2, 1.0),
    vec3(1.0, 0.7, 1.0),

    vec3(-1.0, 1.0, -1.0),
    vec3(-0.5, 1.5, -1.0),
    vec3(0.0, 1.8, -1.0),
    vec3(0.5, 1.5, -1.0),
    vec3(1.0, 1.0, -1.0),
    vec3(-1.0, 1.0, 1.0),
    vec3(-0.5, 1.5, 1.0),
    vec3(0.0, 1.8, 1.0),
    vec3(0.5, 1.5, 1.0),
    vec3(1.0, 1.0, 1.0),
  ];
  static vertexTextureCoords = [];
  static vertexNormals = [];

  static indices = [
    0, 1, 6, 0, 6, 5, 1, 2, 7, 1, 7, 6, 2, 3, 8, 2, 8, 7, 3, 4, 9, 3, 9, 8,

    10, 11, 16, 10, 16, 15, 11, 12, 17, 11, 17, 16, 12, 13, 18, 12, 18, 17, 13,
    14, 19, 13, 19, 18,

    20, 21, 26, 20, 26, 25, 21, 22, 27, 21, 27, 26, 22, 23, 28, 22, 28, 27, 23,
    24, 29, 23, 29, 28,

    0, 1, 11, 0, 11, 10, 1, 2, 12, 1, 12, 11, 2, 3, 13, 2, 13, 12, 3, 4, 14, 3,
    14, 13, 5, 6, 16, 5, 16, 15, 6, 7, 17, 6, 17, 16, 7, 8, 18, 7, 18, 17, 8, 9,
    19, 8, 19, 18,

    10, 11, 21, 10, 21, 20, 11, 12, 22, 11, 22, 21, 12, 13, 23, 12, 23, 22, 13,
    14, 24, 13, 24, 23, 15, 16, 26, 15, 26, 25, 16, 17, 27, 16, 27, 26, 17, 18,
    28, 17, 28, 27, 18, 19, 29, 18, 29, 28,
  ];

  static positionBuffer = -1;
  static textureCoordBuffer = -1;
  static indexBuffer = -1;
  static normalBuffer = -1;

  static shaderProgram = -1;

  static aPositionShader = -1;
  static aNormalShader = -1;
  static aTextureCoordShader = -1;

  static uModelMatrixShader = -1;
  static uCameraMatrixShader = -1;
  static uProjectionMatrixShader = -1;
  static uAmbientColorShader = -1; //

  static texture = -1;
  static uTextureUnitShader = -1;

  static uMatSpecColorShader = -1;
  static uMatAlphaShader = -1;

  static uLightDirectionShader = -1;
  static uLightColorShader = -1;

  static computeNormals() {
    var normalSum = [];
    var counts = [];

    //initialize sum of normals for each vertex and how often its used.
    for (var i = 0; i < House.vertexPositions.length; i++) {
      normalSum.push(vec3(0, 0, 0));
      counts.push(0);
    }

    //for each triangle
    for (var i = 0; i < House.indices.length; i += 3) {
      var a = House.indices[i];
      var b = House.indices[i + 1];
      var c = House.indices[i + 2];

      var edge1 = subtract(House.vertexPositions[b], House.vertexPositions[a]);
      var edge2 = subtract(House.vertexPositions[c], House.vertexPositions[b]);
      var N = cross(edge1, edge2);

      normalSum[a] = add(normalSum[a], normalize(N));
      counts[a]++;
      normalSum[b] = add(normalSum[b], normalize(N));
      counts[b]++;
      normalSum[c] = add(normalSum[c], normalize(N));
      counts[c]++;
    }

    for (var i = 0; i < House.vertexPositions.length; i++)
      this.vertexNormals[i] = mult(1.0 / counts[i], normalSum[i]);
  }

  static computeTextureCoords() {
    for (let i = 0; i < House.vertexPositions.length; i++) {
      let v = House.vertexPositions[i];
      let texCoord = normalize(vec3(v[0], v[1], v[2]));
      House.vertexTextureCoords.push(texCoord);
    }
  }

  static initialize() {
    House.computeNormals();
    House.computeTextureCoords();

    House.shaderProgram = initShaders(
      gl,
      "/vshader_3d.glsl",
      "/fshader_3d.glsl"
    );

    // Load the data into the GPU
    House.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, House.positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(House.vertexPositions),
      gl.STATIC_DRAW
    );

    House.normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, House.normalBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(House.vertexNormals),
      gl.STATIC_DRAW
    );

    House.textureCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, House.textureCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(House.vertexTextureCoords),
      gl.STATIC_DRAW
    );
    House.uTextureUnitShader = gl.getUniformLocation(
      House.shaderProgram,
      "uTextureUnit"
    );

    House.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, House.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint8Array(House.indices),
      gl.STATIC_DRAW
    );

    // Associate our shader variables with our data buffer
    House.aPositionShader = gl.getAttribLocation(
      House.shaderProgram,
      "aPosition"
    );

    House.aNormalShader = gl.getAttribLocation(House.shaderProgram, "aNormal");

    House.aTextureCoordShader = gl.getAttribLocation(
      House.shaderProgram,
      "aTextureCoord"
    );

    House.uModelMatrixShader = gl.getUniformLocation(
      House.shaderProgram,
      "modelMatrix"
    );
    House.uCameraMatrixShader = gl.getUniformLocation(
      House.shaderProgram,
      "cameraMatrix"
    );
    House.uProjectionMatrixShader = gl.getUniformLocation(
      House.shaderProgram,
      "projectionMatrix"
    );

    House.uMatSpecColorShader = gl.getUniformLocation(
      House.shaderProgram,
      "matSpecColor"
    );
    House.uMatAlphaShader = gl.getUniformLocation(
      House.shaderProgram,
      "matAlpha"
    );

    House.uLightDirectionShader = gl.getUniformLocation(
      House.shaderProgram,
      "lightDirection"
    );
    House.uLightColorShader = gl.getUniformLocation(
      House.shaderProgram,
      "lightColor"
    );

    House.uAmbientColorShader = gl.getUniformLocation(
      this.shaderProgram,
      "ambientColor"
    );
  }

  static initializeTexture() {
    House.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, House.texture);

    const faceData = [
      gl.TEXTURE_CUBE_MAP_POSITIVE_X,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_X,
      gl.TEXTURE_CUBE_MAP_POSITIVE_Y,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_Y,
      gl.TEXTURE_CUBE_MAP_POSITIVE_Z,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_Z,
    ];

    const images = [
      "Images/cards.jpg",
      "Images/cards.jpg",
      "Images/cards.jpg",
      "Images/cards.jpg",
      "Images/cards.jpg",
      "Images/cards.jpg",
    ];

    let loadedImages = 0;
    const imageObjects = [];

    for (let i = 0; i < faceData.length; i++) {
      imageObjects[i] = new Image();
      imageObjects[i].onload = function () {
        gl.bindTexture(gl.TEXTURE_CUBE_MAP, House.texture);
        gl.texImage2D(
          faceData[i],
          0,
          gl.RGB,
          gl.RGB,
          gl.UNSIGNED_BYTE,
          imageObjects[i]
        );

        loadedImages++;
        if (loadedImages === 6) {
          gl.texParameteri(
            gl.TEXTURE_CUBE_MAP,
            gl.TEXTURE_MIN_FILTER,
            gl.LINEAR
          );
          gl.texParameteri(
            gl.TEXTURE_CUBE_MAP,
            gl.TEXTURE_MAG_FILTER,
            gl.LINEAR
          );
          gl.texParameteri(
            gl.TEXTURE_CUBE_MAP,
            gl.TEXTURE_WRAP_S,
            gl.CLAMP_TO_EDGE
          );
          gl.texParameteri(
            gl.TEXTURE_CUBE_MAP,
            gl.TEXTURE_WRAP_T,
            gl.CLAMP_TO_EDGE
          );
          gl.texParameteri(
            gl.TEXTURE_CUBE_MAP,
            gl.TEXTURE_WRAP_R,
            gl.CLAMP_TO_EDGE
          );
        }
      };
      imageObjects[i].src = images[i];
    }
  }

  constructor(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh) {
    super(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh);
    if (House.shaderProgram == -1) {
      House.initialize();
      House.initializeTexture();
    }
  }

  draw() {
    if (House.texture == -1) return;

    gl.useProgram(House.shaderProgram);

    gl.bindBuffer(gl.ARRAY_BUFFER, House.positionBuffer);
    gl.vertexAttribPointer(House.aPositionShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, House.normalBuffer);
    gl.vertexAttribPointer(House.aNormalShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, House.textureCoordBuffer);
    gl.vertexAttribPointer(House.aTextureCoordShader, 3, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, House.texture);
    gl.uniform1i(House.uTextureUnitShader, 0);

    gl.uniformMatrix4fv(
      House.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      House.uCameraMatrixShader,
      false,
      flatten(camera1.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      House.uProjectionMatrixShader,
      false,
      flatten(camera1.projectionMatrix)
    );

    gl.uniform4fv(House.uMatSpecColorShader, this.matSpecColor);
    gl.uniform1f(House.uMatAlphaShader, this.matAlpha);

    gl.uniform3fv(House.uLightDirectionShader, light1.location); // switch to location instead of direction
    gl.uniform4fv(House.uLightColorShader, light1.color);

    gl.uniform4fv(House.uAmbientColorShader, flatten(light1.ambient));

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, House.indexBuffer);

    gl.enableVertexAttribArray(House.aPositionShader);
    gl.enableVertexAttribArray(House.aTextureCoordShader);
    gl.drawElements(gl.TRIANGLES, House.indices.length, gl.UNSIGNED_BYTE, 0);
    gl.disableVertexAttribArray(House.aPositionShader);
    gl.disableVertexAttribArray(House.aTextureCoordShader);
  }
}

class Cube extends Drawable {
  static vertexPositions = [
    vec3(-0.5, -0.5, 0.5),
    vec3(-0.5, 0.5, 0.5),
    vec3(0.5, 0.5, 0.5),
    vec3(0.5, -0.5, 0.5),
    vec3(-0.5, -0.5, -0.5),
    vec3(-0.5, 0.5, -0.5),
    vec3(0.5, 0.5, -0.5),
    vec3(0.5, -0.5, -0.5),
  ];

  static vertexTextureCoords = [];
  static vertexNormals = [];

  static indices = [
    0, 3, 2, 0, 2, 1, 2, 3, 7, 2, 7, 6, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5, 4,
    5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4,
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

  //lighting
  static uMatSpecColorShader = -1;
  static uMatAlphaShader = -1;

  static uLightDirectionShader = -1;
  static uLightColorShader = -1;
  static computeNormals() {
    var normalSum = [];
    var counts = [];

    //initialize sum of normals for each vertex and how often its used.
    for (var i = 0; i < Cube.vertexPositions.length; i++) {
      normalSum.push(vec3(0, 0, 0));
      counts.push(0);
    }

    //for each triangle
    for (var i = 0; i < Cube.indices.length; i += 3) {
      var a = Cube.indices[i];
      var b = Cube.indices[i + 1];
      var c = Cube.indices[i + 2];

      var edge1 = subtract(Cube.vertexPositions[b], Cube.vertexPositions[a]);
      var edge2 = subtract(Cube.vertexPositions[c], Cube.vertexPositions[b]);
      var N = cross(edge1, edge2);

      normalSum[a] = add(normalSum[a], normalize(N));
      counts[a]++;
      normalSum[b] = add(normalSum[b], normalize(N));
      counts[b]++;
      normalSum[c] = add(normalSum[c], normalize(N));
      counts[c]++;
    }

    for (var i = 0; i < Cube.vertexPositions.length; i++)
      this.vertexNormals[i] = mult(1.0 / counts[i], normalSum[i]);
  }

  static computeTextureCoords() {
    for (let i = 0; i < Cube.vertexPositions.length; i++) {
      let v = Cube.vertexPositions[i];
      let texCoord = normalize(vec3(v[0], v[1], v[2]));
      Cube.vertexTextureCoords.push(texCoord);
    }
  }

  static initialize() {
    Cube.computeNormals();
    Cube.computeTextureCoords();

    Cube.shaderProgram = initShaders(
      gl,
      "/vshader_3d.glsl",
      "/fshader_3d.glsl"
    );

    // Load the data into the GPU
    Cube.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Cube.positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Cube.vertexPositions),
      gl.STATIC_DRAW
    );

    Cube.normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Cube.normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(Cube.vertexNormals), gl.STATIC_DRAW);

    Cube.textureCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Cube.textureCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Cube.vertexTextureCoords),
      gl.STATIC_DRAW
    );
    Cube.uTextureUnitShader = gl.getUniformLocation(
      Cube.shaderProgram,
      "uTextureUnit"
    );

    Cube.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Cube.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint8Array(Cube.indices),
      gl.STATIC_DRAW
    );

    // Associate our shader variables with our data buffer
    Cube.aPositionShader = gl.getAttribLocation(
      Cube.shaderProgram,
      "aPosition"
    );

    Cube.aNormalShader = gl.getAttribLocation(Cube.shaderProgram, "aNormal");

    Cube.aTextureCoordShader = gl.getAttribLocation(
      Cube.shaderProgram,
      "aTextureCoord"
    );

    Cube.uModelMatrixShader = gl.getUniformLocation(
      Cube.shaderProgram,
      "modelMatrix"
    );
    Cube.uCameraMatrixShader = gl.getUniformLocation(
      Cube.shaderProgram,
      "cameraMatrix"
    );
    Cube.uProjectionMatrixShader = gl.getUniformLocation(
      Cube.shaderProgram,
      "projectionMatrix"
    );

    Cube.uMatSpecColorShader = gl.getUniformLocation(
      Cube.shaderProgram,
      "matSpecColor"
    );
    Cube.uMatAlphaShader = gl.getUniformLocation(
      Cube.shaderProgram,
      "matAlpha"
    );

    Cube.uLightDirectionShader = gl.getUniformLocation(
      Cube.shaderProgram,
      "lightDirection"
    );
    Cube.uLightColorShader = gl.getUniformLocation(
      Cube.shaderProgram,
      "lightColor"
    );

    //
    Cube.uAmbientColorShader = gl.getUniformLocation(
      this.shaderProgram,
      "ambientColor"
    );
    //
  }

  static initializeTexture() {
    Cube.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, Cube.texture);

    let faces = [
      gl.TEXTURE_CUBE_MAP_POSITIVE_X,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_X,
      gl.TEXTURE_CUBE_MAP_POSITIVE_Y,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_Y,
      gl.TEXTURE_CUBE_MAP_POSITIVE_Z,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_Z,
    ];

    let loadedImages = 0;
    let images = [];
    for (let i = 0; i < faces.length; i++) {
      images[i] = new Image();
      images[i].src = "Images/grass-2.jpeg";
      images[i].onload = function () {
        gl.bindTexture(gl.TEXTURE_CUBE_MAP, Cube.texture);
        gl.texImage2D(faces[i], 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, images[i]);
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
    }
  }

  constructor(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh) {
    super(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh);
    if (Cube.shaderProgram == -1) {
      Cube.initialize();
      Cube.initializeTexture();
    }
  }

  draw() {
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    gl.useProgram(Cube.shaderProgram);

    gl.bindBuffer(gl.ARRAY_BUFFER, Cube.positionBuffer);
    gl.vertexAttribPointer(Cube.aPositionShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, Cube.normalBuffer);
    gl.vertexAttribPointer(Cube.aNormalShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, Cube.textureCoordBuffer);
    gl.vertexAttribPointer(Cube.aTextureCoordShader, 3, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, Cube.texture);
    gl.uniform1i(Cube.uTextureUnitShader, 0);

    gl.uniformMatrix4fv(
      Cube.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      Cube.uCameraMatrixShader,
      false,
      flatten(activeCamera.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      Cube.uProjectionMatrixShader,
      false,
      flatten(activeCamera.projectionMatrix)
    );

    gl.uniform4fv(Cube.uMatSpecColorShader, this.matSpecColor);
    gl.uniform1f(Cube.uMatAlphaShader, this.matAlpha);

    gl.uniform3fv(Cube.uLightDirectionShader, light1.location); // switch to location instead of direction
    gl.uniform4fv(Cube.uLightColorShader, light1.color);

    gl.uniform4fv(Cube.uAmbientColorShader, flatten(light1.ambient));

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Cube.indexBuffer);

    gl.enableVertexAttribArray(Cube.aPositionShader);
    gl.enableVertexAttribArray(Cube.aTextureCoordShader);
    gl.enableVertexAttribArray(Cube.aNormalShader);

    gl.drawElements(gl.TRIANGLES, Cube.indices.length, gl.UNSIGNED_BYTE, 0);
    gl.disableVertexAttribArray(Cube.aPositionShader);
    gl.disableVertexAttribArray(Cube.aTextureCoordShader);
    gl.disableVertexAttribArray(Cube.aNormalShader);
  }
}

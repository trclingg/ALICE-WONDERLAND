class Wall extends Drawable {
  static vertexPositions = [
    vec3(-2, 0, -3),
    vec3(2, 0, -3),
    vec3(2, 1, -3),
    vec3(-2, 1, -3),
  ];
  static indices = [0, 1, 2, 0, 2, 3];
  static vertexTextureCoords = [];
  static vertexNormals = [];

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
  static uAmbientColorShader = -1;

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

    for (var i = 0; i < Wall.vertexPositions.length; i++) {
      normalSum.push(vec3(0, 0, 0));
      counts.push(0);
    }

    for (var i = 0; i < Wall.indices.length; i += 3) {
      var a = Wall.indices[i];
      var b = Wall.indices[i + 1];
      var c = Wall.indices[i + 2];

      var edge1 = subtract(Wall.vertexPositions[b], Wall.vertexPositions[a]);
      var edge2 = subtract(Wall.vertexPositions[c], Wall.vertexPositions[b]);
      var N = cross(edge1, edge2);

      normalSum[a] = add(normalSum[a], normalize(N));
      counts[a]++;
      normalSum[b] = add(normalSum[b], normalize(N));
      counts[b]++;
      normalSum[c] = add(normalSum[c], normalize(N));
      counts[c]++;
    }

    for (var i = 0; i < Wall.vertexPositions.length; i++)
      this.vertexNormals[i] = mult(1.0 / counts[i], normalSum[i]);
  }

  static initialize() {
    Wall.computeNormals();

    Wall.shaderProgram = initShaders(gl, "/vshader_wall.glsl", "/fshader.glsl");
    Wall.computeTextures();
    Wall.setupBuffers();
    Wall.setupShaders();
  }
  static setupBuffers() {
    // Load the data into the GPU
    Wall.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Wall.positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Wall.vertexPositions),
      gl.STATIC_DRAW
    );

    Wall.normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Wall.normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(Wall.vertexNormals), gl.STATIC_DRAW);

    Wall.textureCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Wall.textureCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Wall.vertexTextureCoords),
      gl.STATIC_DRAW
    );
    Wall.uTextureUnitShader = gl.getUniformLocation(
      Wall.shaderProgram,
      "uTextureUnit"
    );

    Wall.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Wall.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint8Array(Wall.indices),
      gl.STATIC_DRAW
    );
  }
  static setupShaders() {
    Wall.aPositionShader = gl.getAttribLocation(
      Wall.shaderProgram,
      "aPosition"
    );
    Wall.aTextureCoordShader = gl.getAttribLocation(
      Wall.shaderProgram,
      "aTextureCoord"
    );
    Wall.aNormalShader = gl.getAttribLocation(Wall.shaderProgram, "aNormal");

    Wall.uModelMatrixShader = gl.getUniformLocation(
      Wall.shaderProgram,
      "modelMatrix"
    );
    Wall.uCameraMatrixShader = gl.getUniformLocation(
      Wall.shaderProgram,
      "cameraMatrix"
    );
    Wall.uProjectionMatrixShader = gl.getUniformLocation(
      Wall.shaderProgram,
      "projectionMatrix"
    );

    Wall.uMatSpecColorShader = gl.getUniformLocation(
      Wall.shaderProgram,
      "matSpecColor"
    );
    Wall.uMatAlphaShader = gl.getUniformLocation(
      Wall.shaderProgram,
      "matAlpha"
    );

    Wall.uLightDirectionShader = gl.getUniformLocation(
      Wall.shaderProgram,
      "lightDirection"
    );
    Wall.uLightColorShader = gl.getUniformLocation(
      Wall.shaderProgram,
      "lightColor"
    );
    Wall.uAmbientColorShader = gl.getUniformLocation(
      this.shaderProgram,
      "ambientColor"
    );
  }

  static computeTextures() {
    Wall.vertexTextureCoords = [];

    let minX = Infinity,
      maxX = -Infinity;
    let minY = Infinity,
      maxY = -Infinity;

    for (let i = 0; i < Wall.vertexPositions.length; i++) {
      let v = Wall.vertexPositions[i];
      if (v[0] < minX) minX = v[0];
      if (v[0] > maxX) maxX = v[0];
      if (v[1] < minY) minY = v[1];
      if (v[1] > maxY) maxY = v[1];
    }

    let width = maxX - minX;
    let height = maxY - minY;

    for (let i = 0; i < Wall.vertexPositions.length; i++) {
      let v = Wall.vertexPositions[i];

      let u = (v[0] - minX) / width;
      let vTex = 1.0 - (v[1] - minY) / height;

      Wall.vertexTextureCoords.push(vec2(u, vTex));
    }
  }

  static initializeTexture() {
    var image = new Image();

    image.onload = function () {
      Wall.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, Wall.texture);

      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGB,
        image.width,
        image.height,
        0,
        gl.RGB,
        gl.UNSIGNED_BYTE,
        image
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };

    image.src = "Images/photo6.jpg";
  }

  constructor(
    tx,
    ty,
    tz,
    scale,
    rotX,
    rotY,
    rotZ,
    amb,
    dif,
    sp,
    sh,
    imagePath
  ) {
    super(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh);
    if (Wall.shaderProgram == -1) {
      Wall.initialize();
      Wall.initializeTexture();
    }
  }

  draw() {
    if (Wall.texture === -1) {
      // Texture is not ready yet
      return;
    }
    gl.useProgram(Wall.shaderProgram);

    gl.bindBuffer(gl.ARRAY_BUFFER, Wall.positionBuffer);
    gl.vertexAttribPointer(Wall.aPositionShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, Wall.normalBuffer);
    gl.vertexAttribPointer(Wall.aNormalShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, Wall.textureCoordBuffer);
    gl.vertexAttribPointer(Wall.aTextureCoordShader, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, Wall.texture);
    gl.uniform1i(Wall.uTextureUnitShader, 0);

    gl.uniformMatrix4fv(
      Wall.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      Wall.uCameraMatrixShader,
      false,
      flatten(activeCamera.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      Wall.uProjectionMatrixShader,
      false,
      flatten(activeCamera.projectionMatrix)
    );

    gl.uniform4fv(Wall.uMatSpecColorShader, this.matSpecColor);
    gl.uniform1f(Wall.uMatAlphaShader, this.matAlpha);

    gl.uniform3fv(Wall.uLightDirectionShader, light1.location);
    gl.uniform4fv(Wall.uLightColorShader, light1.color);

    gl.uniform4fv(Wall.uAmbientColorShader, flatten(light1.ambient));

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Wall.indexBuffer);

    gl.enableVertexAttribArray(Wall.aPositionShader);
    gl.enableVertexAttribArray(Wall.aTextureCoordShader);
    gl.drawElements(gl.TRIANGLES, Wall.indices.length, gl.UNSIGNED_BYTE, 0);
    gl.disableVertexAttribArray(Wall.aPositionShader);
    gl.disableVertexAttribArray(Wall.aTextureCoordShader);
  }
}

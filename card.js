class Card extends Drawable {
  static vertexPositions = [
    vec3(-3, 0, 0),
    vec3(3, 0, 0),
    vec3(3, 2, 0),
    vec3(-3, 2, 0),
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

    for (var i = 0; i < Card.vertexPositions.length; i++) {
      normalSum.push(vec3(0, 0, 0));
      counts.push(0);
    }

    //for each triangle
    for (var i = 0; i < Card.indices.length; i += 3) {
      var a = Card.indices[i];
      var b = Card.indices[i + 1];
      var c = Card.indices[i + 2];

      var edge1 = subtract(Card.vertexPositions[b], Card.vertexPositions[a]);
      var edge2 = subtract(Card.vertexPositions[c], Card.vertexPositions[b]);
      var N = cross(edge1, edge2);

      normalSum[a] = add(normalSum[a], normalize(N));
      counts[a]++;
      normalSum[b] = add(normalSum[b], normalize(N));
      counts[b]++;
      normalSum[c] = add(normalSum[c], normalize(N));
      counts[c]++;
    }

    for (var i = 0; i < Card.vertexPositions.length; i++)
      this.vertexNormals[i] = mult(1.0 / counts[i], normalSum[i]);
  }

  static initialize() {
    Card.computeNormals();
    Card.shaderProgram = initShaders(gl, "/vshader_wall.glsl", "/fshader.glsl");
    Card.computeTextures();
    Card.setupBuffers();
    Card.setupShaders();
  }
  static setupBuffers() {
    // Load the data into the GPU
    Card.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Card.positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Card.vertexPositions),
      gl.STATIC_DRAW
    );

    Card.normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Card.normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(Card.vertexNormals), gl.STATIC_DRAW);

    Card.textureCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Card.textureCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Card.vertexTextureCoords),
      gl.STATIC_DRAW
    );
    Card.uTextureUnitShader = gl.getUniformLocation(
      Card.shaderProgram,
      "uTextureUnit"
    );

    Card.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Card.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint8Array(Card.indices),
      gl.STATIC_DRAW
    );
  }
  static setupShaders() {
    // Associate our shader variables with our data buffer
    Card.aPositionShader = gl.getAttribLocation(
      Card.shaderProgram,
      "aPosition"
    );

    Card.aNormalShader = gl.getAttribLocation(Card.shaderProgram, "aNormal"); //

    Card.aTextureCoordShader = gl.getAttribLocation(
      Card.shaderProgram,
      "aTextureCoord"
    );

    Card.uModelMatrixShader = gl.getUniformLocation(
      Card.shaderProgram,
      "modelMatrix"
    );
    Card.uCameraMatrixShader = gl.getUniformLocation(
      Card.shaderProgram,
      "cameraMatrix"
    );
    Card.uProjectionMatrixShader = gl.getUniformLocation(
      Card.shaderProgram,
      "projectionMatrix"
    );

    Card.uMatSpecColorShader = gl.getUniformLocation(
      Card.shaderProgram,
      "matSpecColor"
    );
    Card.uMatAlphaShader = gl.getUniformLocation(
      Card.shaderProgram,
      "matAlpha"
    );

    Card.uLightDirectionShader = gl.getUniformLocation(
      Card.shaderProgram,
      "lightDirection"
    );
    Card.uLightColorShader = gl.getUniformLocation(
      Card.shaderProgram,
      "lightColor"
    );
    Card.uAmbientColorShader = gl.getUniformLocation(
      this.shaderProgram,
      "ambientColor"
    );
  }

  static computeTextures() {
    Card.vertexTextureCoords = [];

    let minX = Infinity,
      maxX = -Infinity;
    let minY = Infinity,
      maxY = -Infinity;

    for (let i = 0; i < Card.vertexPositions.length; i++) {
      let v = Card.vertexPositions[i];
      if (v[0] < minX) minX = v[0];
      if (v[0] > maxX) maxX = v[0];
      if (v[1] < minY) minY = v[1];
      if (v[1] > maxY) maxY = v[1];
    }

    let width = maxX - minX;
    let height = maxY - minY;

    for (let i = 0; i < Card.vertexPositions.length; i++) {
      let v = Card.vertexPositions[i];

      let u = (v[0] - minX) / width;
      let vTex = 1.0 - (v[1] - minY) / height;

      Card.vertexTextureCoords.push(vec2(u, vTex));
    }
  }

  static initializeTexture() {
    var image = new Image();

    image.onload = function () {
      Card.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, Card.texture);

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

    image.src = "Images/cardface.jpg";
  }

  constructor(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh) {
    super(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh);
    if (Card.shaderProgram == -1) {
      Card.initialize();
      Card.initializeTexture();
    }
  }

  draw() {
    gl.useProgram(Card.shaderProgram);

    gl.bindBuffer(gl.ARRAY_BUFFER, Card.positionBuffer);
    gl.vertexAttribPointer(Card.aPositionShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, Card.normalBuffer);
    gl.vertexAttribPointer(Card.aNormalShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, Card.textureCoordBuffer);
    gl.vertexAttribPointer(Card.aTextureCoordShader, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, Card.texture);
    gl.uniform1i(Card.uTextureUnitShader, 0);

    gl.uniformMatrix4fv(
      Card.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      Card.uCameraMatrixShader,
      false,
      flatten(activeCamera.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      Card.uProjectionMatrixShader,
      false,
      flatten(activeCamera.projectionMatrix)
    );

    gl.uniform4fv(Card.uMatSpecColorShader, this.matSpecColor);
    gl.uniform1f(Card.uMatAlphaShader, this.matAlpha);

    gl.uniform3fv(Card.uLightDirectionShader, light1.location); // location instead of direction
    gl.uniform4fv(Card.uLightColorShader, light1.color);

    gl.uniform4fv(Card.uAmbientColorShader, flatten(light1.ambient));

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Card.indexBuffer);

    gl.enableVertexAttribArray(Card.aPositionShader);
    gl.enableVertexAttribArray(Card.aTextureCoordShader);
    gl.enableVertexAttribArray(Card.aNormalShader);

    gl.drawElements(gl.TRIANGLES, Card.indices.length, gl.UNSIGNED_BYTE, 0);
    gl.disableVertexAttribArray(Card.aPositionShader);
    gl.disableVertexAttribArray(Card.aTextureCoordShader);
    gl.disableVertexAttribArray(Card.aNormalShader);
  }
}

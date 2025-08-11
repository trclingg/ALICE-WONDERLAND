class Plane extends Drawable {
  static vertexPositions = [];
  static indices = [];
  static vertexTextureCoords = [];
  static vertexNormals = [];

  static positionBuffer = -1;
  static textureCoordBuffer = -1;
  static indexBuffer = -1;
  static normalBuffer = -1;

  static shaderProgram = -1;

  static aPositionShader = -1;
  static aTextureCoordShader = -1;
  static aNormalShader = -1;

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

    //initialize sum of normals for each vertex and how often its used.
    for (var i = 0; i < Plane.vertexPositions.length; i++) {
      normalSum.push(vec3(0, 0, 0));
      counts.push(0);
    }

    //for each triangle
    for (var i = 0; i < Plane.indices.length; i += 3) {
      var a = Plane.indices[i];
      var b = Plane.indices[i + 1];
      var c = Plane.indices[i + 2];

      var edge1 = subtract(Plane.vertexPositions[b], Plane.vertexPositions[a]);
      var edge2 = subtract(Plane.vertexPositions[c], Plane.vertexPositions[b]);
      var N = cross(edge1, edge2);

      normalSum[a] = add(normalSum[a], normalize(N));
      counts[a]++;
      normalSum[b] = add(normalSum[b], normalize(N));
      counts[b]++;
      normalSum[c] = add(normalSum[c], normalize(N));
      counts[c]++;
    }

    for (var i = 0; i < Plane.vertexPositions.length; i++)
      this.vertexNormals[i] = mult(1.0 / counts[i], normalSum[i]);
  }

  static initialize(subdivisionDepth) {
    Plane.shaderProgram = initShaders(
      gl,
      "/vshader.glsl",
      "/fshader_plane.glsl"
    );
    Plane.vertexPositions = [];
    Plane.vertexTextureCoords = [];
    Plane.indices = [];

    let a = vec3(-1, 0, 1);
    let b = vec3(1, 0, 1);
    let c = vec3(1, 0, -1);
    let d = vec3(-1, 0, -1);

    Plane.divideQuad(a, b, c, d, subdivisionDepth);
    Plane.computeNormals();
    Plane.computeTextures();
    Plane.setupBuffers();
    Plane.setupShaders();
  }
  static setupBuffers() {
    // Load the data into the GPU
    Plane.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Plane.positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Plane.vertexPositions),
      gl.STATIC_DRAW
    );

    Plane.normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Plane.normalBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Plane.vertexNormals),
      gl.STATIC_DRAW
    );

    Plane.textureCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Plane.textureCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Plane.vertexTextureCoords),
      gl.STATIC_DRAW
    );
    Plane.uTextureUnitShader = gl.getUniformLocation(
      Plane.shaderProgram,
      "uTextureUnit"
    );

    Plane.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Plane.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint8Array(Plane.indices),
      gl.STATIC_DRAW
    );
  }
  static setupShaders() {
    // Associate our shader variables with our data buffer
    Plane.aPositionShader = gl.getAttribLocation(
      Plane.shaderProgram,
      "aPosition"
    );

    Plane.aNormalShader = gl.getAttribLocation(Plane.shaderProgram, "aNormal");

    Plane.aTextureCoordShader = gl.getAttribLocation(
      Plane.shaderProgram,
      "aTextureCoord"
    );

    Plane.uModelMatrixShader = gl.getUniformLocation(
      Plane.shaderProgram,
      "modelMatrix"
    );
    Plane.uCameraMatrixShader = gl.getUniformLocation(
      Plane.shaderProgram,
      "cameraMatrix"
    );
    Plane.uProjectionMatrixShader = gl.getUniformLocation(
      Plane.shaderProgram,
      "projectionMatrix"
    );

    Plane.uMatSpecColorShader = gl.getUniformLocation(
      Plane.shaderProgram,
      "matSpecColor"
    );
    Plane.uMatAlphaShader = gl.getUniformLocation(
      Plane.shaderProgram,
      "matAlpha"
    );

    Plane.uLightDirectionShader = gl.getUniformLocation(
      Plane.shaderProgram,
      "lightDirection"
    );
    Plane.uLightColorShader = gl.getUniformLocation(
      Plane.shaderProgram,
      "lightColor"
    );

    Plane.uAmbientColorShader = gl.getUniformLocation(
      this.shaderProgram,
      "ambientColor"
    );
  }

  static divideQuad(a, b, c, d, depth) {
    if (depth > 0) {
      let v1 = mult(0.5, add(a, b));
      let v2 = mult(0.5, add(b, c));
      let v3 = mult(0.5, add(c, d));
      let v4 = mult(0.5, add(d, a));
      let v5 = mult(0.5, add(a, c));

      Plane.divideQuad(a, v1, v5, v4, depth - 1);
      Plane.divideQuad(v1, b, v2, v5, depth - 1);
      Plane.divideQuad(v2, c, v3, v5, depth - 1);
      Plane.divideQuad(v3, d, v4, v5, depth - 1);
    } else {
      var indexA = Plane.findVertex(a);
      var indexB = Plane.findVertex(b);
      var indexC = Plane.findVertex(c);
      var indexD = Plane.findVertex(d);

      // triangle 1
      Plane.indices.push(indexA);
      Plane.indices.push(indexB);
      Plane.indices.push(indexC);

      //triangle 2
      Plane.indices.push(indexC);
      Plane.indices.push(indexD);
      Plane.indices.push(indexA);
    }
  }

  static findIndexInList(vertex) {
    for (let i = 0; i < Plane.vertexPositions.length; i++) {
      if (
        Plane.vertexPositions[i][0] === vertex[0] &&
        Plane.vertexPositions[i][1] === vertex[1] &&
        Plane.vertexPositions[i][2] === vertex[2]
      ) {
        return i;
      }
    }
    return -1;
  }
  static findVertex(vertex) {
    var loc = Plane.findIndexInList(vertex);
    if (loc < 0) {
      Plane.vertexPositions.push(vertex);
      return Plane.vertexPositions.length - 1;
    } else {
      return loc;
    }
  }

  static computeTextures() {
    Plane.vertexTextureCoords = [];
    let scale = 300;
    for (let i = 0; i < Plane.vertexPositions.length; i++) {
      let v = Plane.vertexPositions[i];
      let u = ((v[0] + 1) / 2) * scale;
      let vTex = ((1 - v[2]) / 2) * scale;
      Plane.vertexTextureCoords.push(vec2(u, vTex));
    }
  }

  static initializeTexture() {
    var image = new Image();

    image.onload = function () {
      Plane.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, Plane.texture);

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
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    };

    image.src = "Images/checkedfloor.jpg";
  }

  constructor(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh) {
    super(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh);
    if (Plane.shaderProgram == -1) {
      Plane.initialize(1);
      Plane.initializeTexture();
    }
  }

  draw() {
    gl.useProgram(Plane.shaderProgram);

    gl.bindBuffer(gl.ARRAY_BUFFER, Plane.positionBuffer);
    gl.vertexAttribPointer(Plane.aPositionShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, Plane.normalBuffer);
    gl.vertexAttribPointer(Plane.aNormalShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, Plane.textureCoordBuffer);
    gl.vertexAttribPointer(Plane.aTextureCoordShader, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, Plane.texture);

    gl.uniform1i(Plane.uTextureUnitShader, 0);

    gl.uniformMatrix4fv(
      Plane.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      Plane.uCameraMatrixShader,
      false,
      flatten(activeCamera.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      Plane.uProjectionMatrixShader,
      false,
      flatten(activeCamera.projectionMatrix)
    );

    gl.uniform4fv(Plane.uMatSpecColorShader, this.matSpecColor);
    gl.uniform1f(Plane.uMatAlphaShader, this.matAlpha);

    gl.uniform3fv(Plane.uLightDirectionShader, light1.location);
    gl.uniform4fv(Plane.uLightColorShader, light1.color);

    gl.uniform4fv(Plane.uAmbientColorShader, flatten(light1.ambient));

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Plane.indexBuffer);

    gl.enableVertexAttribArray(Plane.aPositionShader);
    gl.enableVertexAttribArray(Plane.aTextureCoordShader);
    gl.enableVertexAttribArray(Plane.aNormalShader);

    gl.drawElements(gl.TRIANGLES, Plane.indices.length, gl.UNSIGNED_BYTE, 0);
    gl.disableVertexAttribArray(Plane.aPositionShader);
    gl.disableVertexAttribArray(Plane.aTextureCoordShader);
    gl.disableVertexAttribArray(Plane.aNormalShader);
  }
}

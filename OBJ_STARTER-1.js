class OBJModel {
  constructor(
    fname,
    color,
    position = vec3(0, 0, 0),
    scale = 1,
    rotation = vec3(0, 0, 0)
  ) {
    var vertices = [];
    var colors = [];
    var indices = [];
    var vertexNormals = [];
    var textureCoords = [];
    var vertexData = [];

    var f = loadFileAJAX(fname);
    var lines = f.split("\n");

    let tempNormals = [];
    let tempTextures = [];

    for (var line = 0; line < lines.length; line++) {
      var strings = lines[line].trim().split(/\s+/);

      switch (strings[0]) {
        case "v": // Vertex position
          vertices.push(
            vec3(
              parseFloat(strings[1]),
              parseFloat(strings[2]),
              parseFloat(strings[3])
            )
          );
          colors.push(vec4(Math.random(), Math.random(), Math.random(), 1.0));
          break;

        case "vt": // Texture coordinate
          tempTextures.push(
            vec3(
              parseFloat(strings[1]),
              parseFloat(strings[2]),
              parseFloat("0")
            )
          );
          break;

        case "vn": // Normal
          tempNormals.push(
            vec3(
              parseFloat(strings[1]),
              parseFloat(strings[2]),
              parseFloat(strings[3])
            )
          );
          break;

        case "f": // Face (can reference v, vt, vn)
          if (strings.length === 4) {
            for (let i = 1; i <= 3; i++) {
              let parts = strings[i].split("/"); // Handle v/vt/vn or v//vn formats
              let vIndex = parseInt(parts[0]) - 1;
              let vtIndex = parts[1] ? parseInt(parts[1]) - 1 : null;
              let vnIndex = parts[2] ? parseInt(parts[2]) - 1 : null;

              indices.push(vIndex);

              if (vnIndex !== null) {
                vertexNormals[vIndex] = tempNormals[vnIndex];
              }

              if (vtIndex !== null) {
                textureCoords[vIndex] = tempTextures[vtIndex];
              }

              if (vnIndex === null) {
                vertexNormals[vIndex] = vec3(0.0, 0.0, 1.0);
              }
              if (vtIndex === null) {
                textureCoords[vIndex] = vec3(0.0, 0.0, 0.0);
              }
            }
          } else if (strings.length === 5) {
            for (let i = 1; i <= 3; i++) {
              let parts = strings[i].split("/");
              let vIndex = parseInt(parts[0]) - 1;
              let vtIndex = parts[1] ? parseInt(parts[1]) - 1 : null;
              let vnIndex = parts[2] ? parseInt(parts[2]) - 1 : null;

              indices.push(vIndex);

              if (vnIndex !== null) {
                vertexNormals[vIndex] = tempNormals[vnIndex];
              }

              if (vtIndex !== null) {
                textureCoords[vIndex] = tempTextures[vtIndex];
              }

              if (vnIndex === null) {
                vertexNormals[vIndex] = vec3(0.0, 0.0, 1.0);
              }
              if (vtIndex === null) {
                textureCoords[vIndex] = vec3(0.0, 0.0, 0.0);
              }
            }
            let parts1 = strings[1].split("/");
            let parts3 = strings[3].split("/");
            let parts4 = strings[4].split("/");

            let vIndex1 = parseInt(parts1[0]) - 1;
            let vIndex3 = parseInt(parts3[0]) - 1;
            let vIndex4 = parseInt(parts4[0]) - 1;

            indices.push(vIndex1, vIndex3, vIndex4);

            let vtIndex1 = parts1[1] ? parseInt(parts1[1]) - 1 : null;
            let vtIndex3 = parts3[1] ? parseInt(parts3[1]) - 1 : null;
            let vtIndex4 = parts4[1] ? parseInt(parts4[1]) - 1 : null;

            if (vtIndex1 !== null)
              textureCoords[vIndex1] = tempTextures[vtIndex1];
            if (vtIndex3 !== null)
              textureCoords[vIndex3] = tempTextures[vtIndex3];
            if (vtIndex4 !== null)
              textureCoords[vIndex4] = tempTextures[vtIndex4];

            let vnIndex1 = parts1[2] ? parseInt(parts1[2]) - 1 : null;
            let vnIndex3 = parts3[2] ? parseInt(parts3[2]) - 1 : null;
            let vnIndex4 = parts4[2] ? parseInt(parts4[2]) - 1 : null;

            if (vnIndex1 !== null)
              vertexNormals[vIndex1] = tempNormals[vnIndex1];
            if (vnIndex3 !== null)
              vertexNormals[vIndex3] = tempNormals[vnIndex3];
            if (vnIndex4 !== null)
              vertexNormals[vIndex4] = tempNormals[vnIndex4];

            if (vnIndex1 === null) vertexNormals[vIndex1] = vec3(0.0, 0.0, 1.0);
            if (vnIndex3 === null) vertexNormals[vIndex3] = vec3(0.0, 0.0, 1.0);
            if (vnIndex4 === null) vertexNormals[vIndex4] = vec3(0.0, 0.0, 1.0);

            if (vtIndex1 === null) textureCoords[vIndex1] = vec3(0.0, 0.0, 0.0);
            if (vtIndex3 === null) textureCoords[vIndex3] = vec3(0.0, 0.0, 0.0);
            if (vtIndex4 === null) textureCoords[vIndex4] = vec3(0.0, 0.0, 0.0);
          }
          break;
      }
    }

    for (let i = 0; i < textureCoords.length; i++) {
      if (textureCoords[i] === undefined) {
        textureCoords[i] = vec3(0, 0, 0);
      }
    }

    for (let i = 0; i < vertexNormals.length; i++) {
      if (vertexNormals[i] === undefined) {
        vertexNormals[i] = vec3(0, 0, 1);
      }
    }

    this.indices = indices;
    this.vertices = vertices;
    this.colors = colors;
    this.color = color;
    this.vertexNormals = vertexNormals;
    this.textureCoords = textureCoords;
    this.vertexData = vertexData;
    this.tx = position[0];
    this.ty = position[1];
    this.tz = position[2];
    this.scale = scale;
    this.modelRotationX = rotation[0];
    this.modelRotationY = rotation[1];
    this.modelRotationZ = rotation[2];

    this.createBuffers();
    this.createShaders();
    this.updateModelMatrix();
  }

  updateModelMatrix() {
    let t = translate(this.tx, this.ty, this.tz);
    let s = scale(this.scale, this.scale, this.scale);
    let rx = rotateX(this.modelRotationX);
    let ry = rotateY(this.modelRotationY);
    let rz = rotateZ(this.modelRotationZ);

    this.modelMatrix = mult(t, mult(s, mult(rz, mult(ry, rx))));
  }

  computeNormals() {
    var normalSum = [];
    var counts = new Array(this.vertices.length).fill(0);

    for (var i = 0; i < this.vertices.length; i++) {
      normalSum.push(vec3(0, 0, 0));
    }

    for (var i = 0; i < this.indices.length; i += 3) {
      var a = this.indices[i];
      var b = this.indices[i + 1];
      var c = this.indices[i + 2];

      var edge1 = subtract(this.vertices[b], this.vertices[a]);
      var edge2 = subtract(this.vertices[c], this.vertices[a]);
      var N = cross(edge1, edge2);

      normalSum[a] = add(normalSum[a], normalize(N));
      counts[a]++;
      normalSum[b] = add(normalSum[b], normalize(N));
      counts[b]++;
      normalSum[c] = add(normalSum[c], normalize(N));
      counts[c]++;
    }

    for (var i = 0; i < this.vertices.length; i++) {
      this.vertexNormals[i] =
        counts[i] && counts[i] !== 0
          ? mult(1.0 / counts[i], normalSum[i])
          : vec3(0, 0, 0);
    }
  }

  createBuffers() {
    this.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(this.vertices), gl.STATIC_DRAW);

    this.colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(this.colors), gl.STATIC_DRAW);

    this.normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(this.vertexNormals), gl.STATIC_DRAW);

    this.textureCoordBuffer = gl.createBuffer();

    gl.bindBuffer(gl.ARRAY_BUFFER, this.textureCoordBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(this.textureCoords), gl.STATIC_DRAW);

    this.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint32Array(this.indices),
      gl.STATIC_DRAW
    );
  }

  createShaders() {
    this.shaderProgram = initShaders(
      gl,
      "/vshader3DObj.glsl",
      "/fshader3DObj.glsl"
    );

    this.aPositionShader = gl.getAttribLocation(
      this.shaderProgram,
      "aPosition"
    );
    this.aNormalShader = gl.getAttribLocation(this.shaderProgram, "aNormal");
    this.aTextureCoordShader = gl.getAttribLocation(
      this.shaderProgram,
      "aTextureCoord"
    );

    this.uModelMatrixShader = gl.getUniformLocation(
      this.shaderProgram,
      "uModelMatrix"
    );
    this.uCameraMatrixShader = gl.getUniformLocation(
      this.shaderProgram,
      "uCameraMatrix"
    );
    this.uProjectionMatrixShader = gl.getUniformLocation(
      this.shaderProgram,
      "uProjectionMatrix"
    );

    this.uLightPositionShader = gl.getUniformLocation(
      this.shaderProgram,
      "uLightPosition"
    );

    this.uLightColorShader = gl.getUniformLocation(
      this.shaderProgram,
      "uLightColor"
    );
    this.uMatSpecColorShader = gl.getUniformLocation(
      this.shaderProgram,
      "uMatSpecColor"
    );
    this.uMatAlphaShader = gl.getUniformLocation(
      this.shaderProgram,
      "uMatAlpha"
    );

    this.uAmbientColorShader = gl.getUniformLocation(
      this.shaderProgram,
      "ambientColor"
    );

    this.uObjectColorShader = gl.getUniformLocation(
      this.shaderProgram,
      "uObjectColor"
    );
  }

  draw() {
    gl.useProgram(this.shaderProgram);

    this.updateModelMatrix();

    // position buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.vertexAttribPointer(this.aPositionShader, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(this.aPositionShader);

    // normal buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, this.normalBuffer);
    gl.vertexAttribPointer(this.aNormalShader, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(this.aNormalShader);

    // Texture buffer (if used)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.textureCoordBuffer);
    gl.vertexAttribPointer(this.aTextureCoordShader, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(this.aTextureCoordShader);

    gl.uniformMatrix4fv(
      this.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      this.uCameraMatrixShader,
      false,
      flatten(activeCamera.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      this.uProjectionMatrixShader,
      false,
      flatten(activeCamera.projectionMatrix)
    );

    // Lighting
    gl.uniform3fv(this.uLightPositionShader, flatten(light1.location));
    gl.uniform4fv(this.uLightColorShader, flatten(light1.color));
    gl.uniform4fv(this.uMatSpecColorShader, flatten(light1.specular));
    gl.uniform1f(this.uMatAlphaShader, light1.alpha);
    gl.uniform4fv(this.uAmbientColorShader, flatten(light1.ambient));

    // color
    gl.uniform4fv(this.uObjectColorShader, flatten(this.color));

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    gl.drawElements(gl.TRIANGLES, this.indices.length, gl.UNSIGNED_INT, 0);
  }
}

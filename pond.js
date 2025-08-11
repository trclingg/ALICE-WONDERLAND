class PondAdv extends Drawable {
  static generateSphere(latBands = 13, longBands = 13, radius = 1) {
    let vertices = [];
    let normals = [];
    let indices = [];

    for (let lat = 0; lat <= latBands; lat++) {
      let theta = (lat * Math.PI) / latBands;
      let sinTheta = Math.sin(theta);
      let cosTheta = Math.cos(theta);

      for (let long = 0; long <= longBands; long++) {
        let phi = (long * 2 * Math.PI) / longBands;
        let sinPhi = Math.sin(phi);
        let cosPhi = Math.cos(phi);

        let x = -cosPhi * sinTheta;
        let y = 0.1;
        let z = sinPhi * sinTheta;

        vertices.push(vec3(radius * x, radius * y, radius * z));
        normals.push(vec3(x, y, z));
      }
    }

    for (let lat = 0; lat < latBands; lat++) {
      for (let long = 0; long < longBands; long++) {
        let first = lat * (longBands + 1) + long;
        let second = first + longBands + 1;

        indices.push(first, second, first + 1);
        indices.push(second, second + 1, first + 1);
      }
    }

    return { vertices, normals, indices };
  }
  static {
    let pondData = PondAdv.generateSphere();
    PondAdv.vertexPositions = pondData.vertices;
    PondAdv.vertexNormals = pondData.normals;
    PondAdv.indices = pondData.indices;
  }

  static normalBuffer = -1;

  static vertexTextureCoords = [];

  static positionBuffer = -1;
  static indexBuffer = -1;
  static textureCoordBuffer = -1;

  static shaderProgram = -1;
  static aPositionShader = -1;
  static aNormalShader = -1;
  static uModelMatrixShader = -1;
  static uCameraMatrixShader = -1;
  static uProjectionMatrixShader = -1;

  static initialize() {
    PondAdv.shaderProgram = initShaders(
      gl,
      "/vshader_adv.glsl",
      "/fshader_adv.glsl"
    );
    PondAdv.computeTextures();
    PondAdv.setupBuffers();
    PondAdv.setupShaders();
  }
  static setupBuffers() {
    // Load the data into the GPU
    PondAdv.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, PondAdv.positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(PondAdv.vertexPositions),
      gl.STATIC_DRAW
    );

    PondAdv.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, PondAdv.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint8Array(PondAdv.indices),
      gl.STATIC_DRAW
    );

    PondAdv.normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, PondAdv.normalBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(PondAdv.vertexNormals),
      gl.STATIC_DRAW
    );
  }

  static setupShaders() {
    //texture
    PondAdv.textureCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, PondAdv.textureCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(PondAdv.vertexTextureCoords),
      gl.STATIC_DRAW
    );
    PondAdv.uTextureUnitShader = gl.getUniformLocation(
      PondAdv.shaderProgram,
      "uTextureUnit"
    );

    // Associate our shader variables with our data buffer
    PondAdv.aPositionShader = gl.getAttribLocation(
      PondAdv.shaderProgram,
      "aPosition"
    );
    PondAdv.aNormalShader = gl.getAttribLocation(
      PondAdv.shaderProgram,
      "aNormal"
    );

    PondAdv.uModelMatrixShader = gl.getUniformLocation(
      PondAdv.shaderProgram,
      "modelMatrix"
    );
    PondAdv.uCameraMatrixShader = gl.getUniformLocation(
      PondAdv.shaderProgram,
      "cameraMatrix"
    );
    PondAdv.uProjectionMatrixShader = gl.getUniformLocation(
      PondAdv.shaderProgram,
      "projectionMatrix"
    );
  }

  static computeTextures() {
    PondAdv.vertexTextureCoords = [];

    for (let i = 0; i < PondAdv.vertexPositions.length; i++) {
      let v = PondAdv.vertexPositions[i];
      let texCoord = normalize(vec3(v[0], v[1], v[2]));
      PondAdv.vertexTextureCoords.push(texCoord);
    }
  }

  static initializeTexture() {
    var texsize = 600;
    PondAdv.envTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, PondAdv.envTexture);

    PondAdv.envFrameBuffer = gl.createFramebuffer();
    PondAdv.envFrameBuffer.width = texsize;
    PondAdv.envFrameBuffer.height = texsize;

    gl.bindFramebuffer(gl.FRAMEBUFFER, PondAdv.envFrameBuffer);

    let faces = [
      gl.TEXTURE_CUBE_MAP_POSITIVE_X,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_X,
      gl.TEXTURE_CUBE_MAP_POSITIVE_Y,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_Y,
      gl.TEXTURE_CUBE_MAP_POSITIVE_Z,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_Z,
    ];

    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);

    for (let i = 0; i < 6; i++) {
      gl.texImage2D(
        faces[i],
        0,
        gl.RGB,
        texsize,
        texsize,
        0,
        gl.RGB,
        gl.UNSIGNED_BYTE,
        null
      );
    }

    for (let i = 0; i < 6; i++) {
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        faces[i],
        PondAdv.envTexture,
        0
      );

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      activeCamera.updateCameraMatrix();

      skybox.draw();
      for (var j = 0; j < pondObjects.length; j++) {
        pondObjects[j].draw();
      }
    }

    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  constructor(tx, ty, tz, scale, rotX, rotY, rotZ, diffcolor, speccolor, sh) {
    super(tx, ty, tz, scale, rotX, rotY, rotZ, diffcolor, speccolor, sh);
    if (PondAdv.shaderProgram == -1) {
      PondAdv.initialize();
      PondAdv.initializeTexture();
    }
    this.rotationAngle = 0;
  }

  draw() {
    //other stuff
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(PondAdv.shaderProgram);

    let rotationMatrix = rotateY(this.rotationAngle);

    this.modelMatrix = mult(this.modelMatrix, rotationMatrix);

    gl.enableVertexAttribArray(PondAdv.aPositionShader);
    gl.enableVertexAttribArray(PondAdv.aNormalShader);

    gl.bindBuffer(gl.ARRAY_BUFFER, PondAdv.positionBuffer);
    gl.vertexAttribPointer(PondAdv.aPositionShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, PondAdv.normalBuffer);
    gl.vertexAttribPointer(PondAdv.aNormalShader, 3, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, PondAdv.envTexture);
    gl.uniform1i(PondAdv.uTextureUnitShader, 2);

    let cameraPos = vec3(
      activeCamera.vrp[0],
      activeCamera.vrp[1],
      activeCamera.vrp[2]
    );

    gl.uniform3fv(
      gl.getUniformLocation(PondAdv.shaderProgram, "cameraPos"),
      flatten(cameraPos)
    );
    gl.uniformMatrix4fv(
      PondAdv.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      PondAdv.uCameraMatrixShader,
      false,
      flatten(activeCamera.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      PondAdv.uProjectionMatrixShader,
      false,
      flatten(activeCamera.projectionMatrix)
    );

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, PondAdv.indexBuffer);

    gl.drawElements(gl.TRIANGLES, PondAdv.indices.length, gl.UNSIGNED_BYTE, 0);
    gl.disableVertexAttribArray(PondAdv.aPositionShader);
    gl.disableVertexAttribArray(PondAdv.aNormalShader);
  }
}

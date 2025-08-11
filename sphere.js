class SphereAdv extends Drawable {
  static generateSphere(latBands, longBands, radius) {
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

        let x = cosPhi * sinTheta;
        let y = cosTheta;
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
    let sphereData = SphereAdv.generateSphere(13, 13, 0.9);
    SphereAdv.vertexPositions = sphereData.vertices;
    SphereAdv.vertexNormals = sphereData.normals;
    SphereAdv.indices = sphereData.indices;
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
    SphereAdv.shaderProgram = initShaders(
      gl,
      "/vshader_adv.glsl",
      "/fshader_adv.glsl"
    );
    SphereAdv.computeTextures();
    SphereAdv.setupBuffers();
    SphereAdv.setupShaders();
  }
  static setupBuffers() {
    // Load the data into the GPU
    SphereAdv.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, SphereAdv.positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(SphereAdv.vertexPositions),
      gl.STATIC_DRAW
    );

    SphereAdv.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, SphereAdv.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint8Array(SphereAdv.indices),
      gl.STATIC_DRAW
    );

    SphereAdv.normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, SphereAdv.normalBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(SphereAdv.vertexNormals),
      gl.STATIC_DRAW
    );
  }

  static setupShaders() {
    //texture
    SphereAdv.textureCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, SphereAdv.textureCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(SphereAdv.vertexTextureCoords),
      gl.STATIC_DRAW
    );
    SphereAdv.uTextureUnitShader = gl.getUniformLocation(
      SphereAdv.shaderProgram,
      "uTextureUnit"
    );

    // Associate our shader variables with our data buffer
    SphereAdv.aPositionShader = gl.getAttribLocation(
      SphereAdv.shaderProgram,
      "aPosition"
    );
    SphereAdv.aNormalShader = gl.getAttribLocation(
      SphereAdv.shaderProgram,
      "aNormal"
    );

    SphereAdv.uModelMatrixShader = gl.getUniformLocation(
      SphereAdv.shaderProgram,
      "modelMatrix"
    );
    SphereAdv.uCameraMatrixShader = gl.getUniformLocation(
      SphereAdv.shaderProgram,
      "cameraMatrix"
    );
    SphereAdv.uProjectionMatrixShader = gl.getUniformLocation(
      SphereAdv.shaderProgram,
      "projectionMatrix"
    );
  }

  static computeTextures() {
    SphereAdv.vertexTextureCoords = [];

    for (let i = 0; i < SphereAdv.vertexPositions.length; i++) {
      let v = SphereAdv.vertexPositions[i];
      let texCoord = normalize(vec3(v[0], v[1], v[2]));
      SphereAdv.vertexTextureCoords.push(texCoord);
    }
  }

  static initializeTexture() {
    var texsize = 600;
    SphereAdv.envTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, SphereAdv.envTexture);

    //Additional Framebuffers
    SphereAdv.envFrameBuffer = gl.createFramebuffer();
    SphereAdv.envFrameBuffer.width = texsize;
    SphereAdv.envFrameBuffer.height = texsize;

    gl.bindFramebuffer(gl.FRAMEBUFFER, SphereAdv.envFrameBuffer);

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
        SphereAdv.envTexture,
        0
      );

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      activeCamera.updateCameraMatrix();

      skybox.draw();
      for (var j = 0; j < sphereObjects.length; j++) {
        sphereObjects[j].draw();
      }
    }

    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  constructor(tx, ty, tz, scale, rotX, rotY, rotZ, diffcolor, speccolor, sh) {
    super(tx, ty, tz, scale, rotX, rotY, rotZ, diffcolor, speccolor, sh);
    if (SphereAdv.shaderProgram == -1) {
      SphereAdv.initialize();
      SphereAdv.initializeTexture();
    }
    this.rotationAngle = 0;
  }

  draw() {
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(SphereAdv.shaderProgram);

    let rotationMatrix = rotateY(this.rotationAngle);

    this.modelMatrix = mult(this.modelMatrix, rotationMatrix);

    gl.enableVertexAttribArray(SphereAdv.aPositionShader);
    gl.enableVertexAttribArray(SphereAdv.aNormalShader);

    gl.bindBuffer(gl.ARRAY_BUFFER, SphereAdv.positionBuffer);
    gl.vertexAttribPointer(SphereAdv.aPositionShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, SphereAdv.normalBuffer);
    gl.vertexAttribPointer(SphereAdv.aNormalShader, 3, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, SphereAdv.envTexture);
    gl.uniform1i(SphereAdv.uTextureUnitShader, 2);

    let cameraPos = vec3(
      activeCamera.vrp[0],
      activeCamera.vrp[1],
      activeCamera.vrp[2]
    );

    gl.uniform3fv(
      gl.getUniformLocation(SphereAdv.shaderProgram, "cameraPos"),
      flatten(cameraPos)
    );
    gl.uniformMatrix4fv(
      SphereAdv.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      SphereAdv.uCameraMatrixShader,
      false,
      flatten(activeCamera.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      SphereAdv.uProjectionMatrixShader,
      false,
      flatten(activeCamera.projectionMatrix)
    );

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, SphereAdv.indexBuffer);

    gl.drawElements(
      gl.TRIANGLES,
      SphereAdv.indices.length,
      gl.UNSIGNED_BYTE,
      0
    );
    gl.disableVertexAttribArray(SphereAdv.aPositionShader);
    gl.disableVertexAttribArray(SphereAdv.aNormalShader);
  }
}

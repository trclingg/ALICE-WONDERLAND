class CubeAdv extends Drawable {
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
  // static vertexNormals = [
  // 	vec3(-0.5,-0.5,0.5),
  // 	vec3(-0.5,0.5,0.5),
  // 	vec3(0.5,0.5,0.5),
  // 	vec3(0.5,-0.5,0.5),
  // 	vec3(-0.5,-0.5,-0.5),
  // 	vec3(-0.5,0.5,-0.5),
  // 	vec3(0.5,0.5,-0.5),
  // 	vec3(0.5,-0.5,-0.5),
  // ];
  static vertexNormals = [
    vec3(0, 0, 1),
    vec3(0, 0, 1),
    vec3(0, 0, 1),
    vec3(0, 0, 1),
    vec3(0, 0, -1),
    vec3(0, 0, -1),
    vec3(0, 0, -1),
    vec3(0, 0, -1),
    vec3(0, 1, 0),
    vec3(0, 1, 0),
    vec3(0, 1, 0),
    vec3(0, 1, 0),
    vec3(0, -1, 0),
    vec3(0, -1, 0),
    vec3(0, -1, 0),
    vec3(0, -1, 0),
    vec3(-1, 0, 0),
    vec3(-1, 0, 0),
    vec3(-1, 0, 0),
    vec3(-1, 0, 0),
    vec3(1, 0, 0),
    vec3(1, 0, 0),
    vec3(1, 0, 0),
    vec3(1, 0, 0),
  ];

  static indices = [
    0, 3, 2, 0, 2, 1, 2, 3, 7, 2, 7, 6, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5, 4,
    5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4,
  ];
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
    CubeAdv.shaderProgram = initShaders(
      gl,
      "/vshader_adv.glsl",
      "/fshader_adv.glsl"
    );
    CubeAdv.computeTextures();
    CubeAdv.setupBuffers();
    CubeAdv.setupShaders();
  }
  static setupBuffers() {
    // Load the data into the GPU
    CubeAdv.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, CubeAdv.positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(CubeAdv.vertexPositions),
      gl.STATIC_DRAW
    );

    CubeAdv.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, CubeAdv.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint8Array(CubeAdv.indices),
      gl.STATIC_DRAW
    );

    CubeAdv.normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, CubeAdv.normalBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(CubeAdv.vertexNormals),
      gl.STATIC_DRAW
    );
  }

  static setupShaders() {
    //texture
    CubeAdv.textureCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, CubeAdv.textureCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(CubeAdv.vertexTextureCoords),
      gl.STATIC_DRAW
    );
    CubeAdv.uTextureUnitShader = gl.getUniformLocation(
      CubeAdv.shaderProgram,
      "uTextureUnit"
    );

    // Associate our shader variables with our data buffer
    CubeAdv.aPositionShader = gl.getAttribLocation(
      CubeAdv.shaderProgram,
      "aPosition"
    );
    //CubeAdv.aTextureCoordShader = gl.getAttribLocation( CubeAdv.shaderProgram, "aTextureCoord" );
    CubeAdv.aNormalShader = gl.getAttribLocation(
      CubeAdv.shaderProgram,
      "aNormal"
    );

    CubeAdv.uModelMatrixShader = gl.getUniformLocation(
      CubeAdv.shaderProgram,
      "modelMatrix"
    );
    CubeAdv.uCameraMatrixShader = gl.getUniformLocation(
      CubeAdv.shaderProgram,
      "cameraMatrix"
    );
    CubeAdv.uProjectionMatrixShader = gl.getUniformLocation(
      CubeAdv.shaderProgram,
      "projectionMatrix"
    );
  }

  static computeTextures() {
    CubeAdv.vertexTextureCoords = [];

    for (let i = 0; i < CubeAdv.vertexPositions.length; i++) {
      let v = CubeAdv.vertexPositions[i];
      let texCoord = normalize(vec3(v[0], v[1], v[2]));
      CubeAdv.vertexTextureCoords.push(texCoord);
    }
  }

  static initializeTexture() {
    var texsize = 600;
    CubeAdv.envTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, CubeAdv.envTexture);

    //Additional Framebuffers
    CubeAdv.envFrameBuffer = gl.createFramebuffer();
    CubeAdv.envFrameBuffer.width = texsize;
    CubeAdv.envFrameBuffer.height = texsize;

    gl.bindFramebuffer(gl.FRAMEBUFFER, CubeAdv.envFrameBuffer);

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

    //

    for (let i = 0; i < 6; i++) {
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        faces[i],
        CubeAdv.envTexture,
        0
      );

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // ✅ Set correct camera orientations for each face
      // switch (i) {
      // 	case 0: // +X (Right)
      // 		camera1.u = vec3(0, 0, -1);
      // 		camera1.v = vec3(0, -1, 0);
      // 		camera1.n = vec3(1, 0, 0);
      // 		break;

      // 	case 1: // -X (Left)
      // 		camera1.u = vec3(0, 0, 1);
      // 		camera1.v = vec3(0, -1, 0);
      // 		camera1.n = vec3(-1, 0, 0);
      // 		break;

      // 	case 2: // +Y (Top)
      // 		camera1.u = vec3(1, 0, 0);
      // 		camera1.v = vec3(0, 0, -1);
      // 		camera1.n = vec3(0, 1, 0);
      // 		break;

      // 	case 3: // -Y (Bottom)
      // 		camera1.u = vec3(1, 0, 0);
      // 		camera1.v = vec3(0, 0, 1);
      // 		camera1.n = vec3(0, -1, 0);
      // 		break;

      // 	case 4: // +Z (Front)
      // 		camera1.u = vec3(1, 0, 0);
      // 		camera1.v = vec3(0, -1, 0);
      // 		camera1.n = vec3(0, 0, -1);
      // 		break;

      // 	case 5: // -Z (Back)
      // 		camera1.u = vec3(-1, 0, 0);
      // 		camera1.v = vec3(0, -1, 0);
      // 		camera1.n = vec3(0, 0, 1);
      // 		break;
      // }

      camera1.updateCameraMatrix();

      skybox.draw();
      for (var j = 0; j < objects.length; j++) {
        objects[j].draw();
      }
    }

    // gl.bindFramebuffer(gl.FRAMEBUFFER, CubeAdv.envFrameBuffer);
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }

  constructor(tx, ty, tz, scale, rotX, rotY, rotZ, diffcolor, speccolor, sh) {
    super(tx, ty, tz, scale, rotX, rotY, rotZ, diffcolor, speccolor, sh);
    if (CubeAdv.shaderProgram == -1) {
      CubeAdv.initialize();
      CubeAdv.initializeTexture();
    }
  }

  draw() {
    //other stuff
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(CubeAdv.shaderProgram);

    gl.enableVertexAttribArray(CubeAdv.aPositionShader);
    // gl.enableVertexAttribArray(CubeAdv.aTextureCoordShader);
    gl.enableVertexAttribArray(CubeAdv.aNormalShader);

    gl.bindBuffer(gl.ARRAY_BUFFER, CubeAdv.positionBuffer);
    gl.vertexAttribPointer(CubeAdv.aPositionShader, 3, gl.FLOAT, false, 0, 0);

    // gl.bindBuffer( gl.ARRAY_BUFFER, CubeAdv.textureCoordBuffer);
    // gl.vertexAttribPointer(CubeAdv.aTextureCoordShader, 3, gl.FLOAT, false, 0, 0 );

    gl.bindBuffer(gl.ARRAY_BUFFER, CubeAdv.normalBuffer);
    gl.vertexAttribPointer(CubeAdv.aNormalShader, 3, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, CubeAdv.envTexture);
    gl.uniform1i(CubeAdv.uTextureUnitShader, 0);

    let cameraPos = vec3(camera1.vrp[0], camera1.vrp[1], camera1.vrp[2]);

    gl.uniform3fv(
      gl.getUniformLocation(CubeAdv.shaderProgram, "cameraPos"),
      flatten(cameraPos)
    );
    gl.uniformMatrix4fv(
      CubeAdv.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      CubeAdv.uCameraMatrixShader,
      false,
      flatten(camera1.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      CubeAdv.uProjectionMatrixShader,
      false,
      flatten(camera1.projectionMatrix)
    );

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, CubeAdv.indexBuffer);

    gl.drawElements(gl.TRIANGLES, CubeAdv.indices.length, gl.UNSIGNED_BYTE, 0);
    gl.disableVertexAttribArray(CubeAdv.aPositionShader);
    // gl.disableVertexAttribArray(CubeAdv.aTextureCoordShader);
    gl.disableVertexAttribArray(CubeAdv.aNormalShader);
  }
}

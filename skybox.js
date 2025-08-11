class Sky extends Drawable {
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

  static indices = [
    0, 3, 2, 0, 2, 1, 2, 3, 7, 2, 7, 6, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5, 4,
    5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4,
  ];

  static vertexTextureCoords = [];

  static positionBuffer = -1;
  static indexBuffer = -1;
  static textureCoordBuffer = -1;

  static shaderProgram = -1;
  static aPositionShader = -1;
  static uModelMatrixShader = -1;
  static uCameraMatrixShader = -1;
  static uProjectionMatrixShader = -1;

  static initialize() {
    Sky.shaderProgram = initShaders(
      gl,
      "/skybox_vshader.glsl",
      "/skybox_fshader.glsl"
    );
    Sky.computeTextures();
    Sky.setupBuffers();
    Sky.setupShaders();
  }
  static setupBuffers() {
    // Load the data into the GPU
    Sky.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Sky.positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Sky.vertexPositions),
      gl.STATIC_DRAW
    );

    Sky.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Sky.indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint8Array(Sky.indices),
      gl.STATIC_DRAW
    );
  }

  static setupShaders() {
    //texture
    Sky.textureCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, Sky.textureCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      flatten(Sky.vertexTextureCoords),
      gl.STATIC_DRAW
    );
    Sky.uTextureUnitShader = gl.getUniformLocation(
      Sky.shaderProgram,
      "uTextureUnit"
    );

    // Associate our shader variables with our data buffer
    Sky.aPositionShader = gl.getAttribLocation(Sky.shaderProgram, "aPosition");
    Sky.aTextureCoordShader = gl.getAttribLocation(
      Sky.shaderProgram,
      "aTextureCoord"
    );

    Sky.uModelMatrixShader = gl.getUniformLocation(
      Sky.shaderProgram,
      "modelMatrix"
    );
    Sky.uCameraMatrixShader = gl.getUniformLocation(
      Sky.shaderProgram,
      "cameraMatrix"
    );
    Sky.uProjectionMatrixShader = gl.getUniformLocation(
      Sky.shaderProgram,
      "projectionMatrix"
    );
  }

  static computeTextures() {
    Sky.vertexTextureCoords = [];

    for (let i = 0; i < Sky.vertexPositions.length; i++) {
      let v = Sky.vertexPositions[i];
      let texCoord = normalize(vec3(v[0], v[1], v[2]));
      Sky.vertexTextureCoords.push(texCoord);
    }
  }

  static initializeTexture() {
    Sky.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, Sky.texture);

    let faces = [
      gl.TEXTURE_CUBE_MAP_POSITIVE_X,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_X,
      gl.TEXTURE_CUBE_MAP_POSITIVE_Y,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_Y,
      gl.TEXTURE_CUBE_MAP_POSITIVE_Z,
      gl.TEXTURE_CUBE_MAP_NEGATIVE_Z,
    ];
    let imageSource = [
      "textures/sky-right.jpg",
      "textures/sky-left.jpg",
      "textures/sky-top.jpg",
      "textures/sky-bottom.jpg",
      "textures/sky-front.jpg",
      "textures/sky-back.jpg",
    ];

    let loadedImages = 0;
    let images = [];
    for (let i = 0; i < faces.length; i++) {
      images[i] = new Image();
      images[i].src = imageSource[i];
      images[i].onload = function () {
        gl.bindTexture(gl.TEXTURE_CUBE_MAP, Sky.texture);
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
          gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
        }
      };
    }
  }

  constructor() {
    // super(tx,ty,tz,scale,rotX,rotY,rotZ,diffcolor,speccolor,sh);
    super(
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      vec4(1, 1, 1, 1),
      vec4(1, 1, 1, 1),
      vec4(1, 1, 1, 1),
      1
    );
    if (Sky.shaderProgram == -1) {
      Sky.initialize();
      Sky.initializeTexture();
    }
  }

  draw() {
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(Sky.shaderProgram);

    gl.enableVertexAttribArray(Sky.aPositionShader);
    gl.enableVertexAttribArray(Sky.aTextureCoordShader);

    gl.bindBuffer(gl.ARRAY_BUFFER, Sky.positionBuffer);
    gl.vertexAttribPointer(Sky.aPositionShader, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, Sky.textureCoordBuffer);
    gl.vertexAttribPointer(Sky.aTextureCoordShader, 3, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, Sky.texture);
    gl.uniform1i(Sky.uTextureUnitShader, 0);

    gl.uniformMatrix4fv(
      Sky.uModelMatrixShader,
      false,
      flatten(this.modelMatrix)
    );
    gl.uniformMatrix4fv(
      Sky.uCameraMatrixShader,
      false,
      flatten(activeCamera.cameraMatrix)
    );
    gl.uniformMatrix4fv(
      Sky.uProjectionMatrixShader,
      false,
      flatten(activeCamera.projectionMatrix)
    );

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Sky.indexBuffer);
    gl.drawElements(gl.TRIANGLES, Sky.indices.length, gl.UNSIGNED_BYTE, 0);
    gl.disableVertexAttribArray(Sky.aPositionShader);
    gl.disableVertexAttribArray(Sky.aTextureCoordShader);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
  }
}

var canvas;
var gl;
var angle = 0.0;
var skybox;

class Light {
  constructor(loc, dir, color, amb, sp, dif, alpha, cutoff, type) {
    this.location = loc;
    this.direction = dir;
    this.color = color;
    this.ambient = amb;
    this.specular = sp;
    this.diffuse = dif;
    this.alpha = alpha;
    this.cutoff = cutoff;
    this.type = type;
    this.status = 1;
  }
  turnOff() {
    this.status = 0;
  }

  turnOn() {
    this.status = 1;
  }
}

class Camera {
  constructor(vrp, u, v, n) {
    this.vrp = vrp;
    this.u = normalize(u);
    this.v = normalize(v);
    this.n = normalize(n);

    this.projectionMatrix = perspective(100.0, 1.0, 0.1, 200);

    this.updateCameraMatrix();
  }

  updateCameraMatrix() {
    let t = translate(-this.vrp[0], -this.vrp[1], -this.vrp[2]);
    let r = mat4(
      this.u[0],
      this.u[1],
      this.u[2],
      0,
      this.v[0],
      this.v[1],
      this.v[2],
      0,
      this.n[0],
      this.n[1],
      this.n[2],
      0,
      0.0,
      0.0,
      0.0,
      1.0
    );
    this.cameraMatrix = mult(r, t);
  }

  getModelMatrix() {
    return this.modelMatrix;
  }

  setModelMatrix(mm) {
    this.modelMatrix = mm;
  }
}

var camera1 = new Camera(
  // vec3(0, 1, 3),
  vec3(-5.551115123125783e-17, 1.4, 3),
  vec3(1, 0, 0),
  vec3(0, 1, 0),
  vec3(0, 0, 1)
);

var camera3 = new Camera(
  vec3(6.031435486463, 3.9076166179228267, 5.604754352884516),
  vec3(0.9561184210506501, -0.043674066708534715, -0.2897069913287391),
  vec3(-0.02725249620554106, 0.9712821988719759, -0.2363645311906728),
  vec3(0.29171024386911537, 0.23388772103630853, 0.9274705750428222)
);

var camera2 = new Camera(
  vec3(0, 9.67638205801508, -2.7100561520330166),
  vec3(1, 0, 0),
  vec3(0, 3.469446951953614e-16, -1),
  vec3(0, 1, 3.469446951953614e-16)
);

var light1 = new Light(
  vec3(10, 10, 5), // Light position (above scene)
  vec3(0, 0, 0), // Light direction (pointing down)
  vec4(1, 1, 1, 1), // White light color
  vec4(0, 0, 0, 0), // Add soft ambient light
  vec4(0.3, 0.3, 0.3, 1), // Reduce specular highlights
  vec4(0.6, 0.6, 0.6, 1), // Lower diffuse intensity
  1, // Sharper but softer specular highlight
  15, // Wider spotlight cone
  1 // Spotlight type
);
class Drawable {
  constructor(tx, ty, tz, scale, rotX, rotY, rotZ, amb, dif, sp, sh) {
    this.tx = tx;
    this.ty = ty;
    this.tz = tz;
    this.scale = scale;
    this.modelRotationX = rotX;
    this.modelRotationY = rotY;
    this.modelRotationZ = rotZ;
    this.updateModelMatrix();

    this.matAmbient = amb;
    this.matDiffColor = dif;
    this.matSpecColor = sp;
    this.matAlpha = sh;
  }

  updateModelMatrix() {
    let t = translate(this.tx, this.ty, this.tz);

    let s = scale(this.scale, this.scale, this.scale);

    let rx = rotateX(this.modelRotationX);
    let ry = rotateY(this.modelRotationY);
    let rz = rotateZ(this.modelRotationZ);

    this.modelMatrix = mult(t, mult(s, mult(rz, mult(ry, rx))));
    return this.modelMatrix;
  }

  getModelMatrix() {
    return this.modelMatrix;
  }

  setModelMatrix(mm) {
    this.modelMatrix = mm;
  }
}

var plane;
var wall;
var cube2;
var sky;
var cubeAdv;
var sphereObjects = [];
var pond;
var sphere;
var activeCamera = camera1;
var chess;
var chessBoard;
var rabbit;
var house;
window.onload = function init() {
  canvas = document.getElementById("gl-canvas");
  gl = canvas.getContext("webgl2");
  if (!gl) {
    alert("WebGL 2.0 isn't available");
  }

  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(1, 0.8, 1, 1.0);
  gl.enable(gl.DEPTH_TEST);

  constructAdv(activeCamera);

  var pos = vec3(0, 0, 0);
  var rot = vec3(0, 0, 0);
  var scale = 10.0;
  var amb = vec4(0.2, 0.2, 0.2, 1.0);
  var dif = vec4(0.6, 0.1, 0.0, 1.0);
  var spec = vec4(1.0, 1.0, 1.0, 1.0);
  var shine = 100.0;
  skybox = new Sky();

  // regular objs here
  plane = new Plane(
    pos[0],
    pos[1],
    pos[2],
    scale,
    rot[0],
    45,
    rot[2],
    amb,
    dif,
    spec,
    shine
  );

  rabbit = new OBJModel(
    "Models/rabbit.obj",
    vec4(1, 1, 0.93, 1),
    vec3(0, 0, 7),
    0.6,
    vec3(-90, 180, 0)
  );

  house = new House(
    0,
    -0.1,
    -30,
    // pos[2],
    3.3,
    rot[0],
    90,
    rot[2],
    amb,
    dif,
    spec,
    shine
  );

  // Grass walls
  let wallData = [
    { x: 0, y: 0, z: -5, width: 3, height: 1, angle: 45 },
    { x: 0, y: 0, z: -5, width: 3, height: 1, angle: -45 },
  ];

  for (let i = 0; i < wallData.length; i++) {
    let data = wallData[i];

    let photoWall = new Wall(
      data.x,
      data.y,
      data.z,
      data.width,
      0,
      data.angle,
      0,
      amb,
      dif,
      spec,
      shine
    );

    sphereObjects.push(photoWall);
  }
  //Bush cubes
  let bushData = [
    //bush 1
    { x: 6, y: 1.4, z: 5, width: 1.4, height: 1, angle: 45 },
    { x: 6, y: 0.7, z: 5, width: 1.4, height: 1, angle: 45 },
    { x: 7, y: 0.7, z: 4, width: 1.4, height: 1, angle: 45 },
    { x: 8, y: 0.7, z: 3, width: 1.4, height: 1, angle: 45 },
    { x: 9, y: 0.7, z: 2, width: 1.4, height: 1, angle: 45 },
    { x: 10, y: 0.7, z: 1, width: 1.4, height: 1, angle: 45 },
    { x: 11, y: 0.7, z: 0, width: 1.4, height: 1, angle: 45 },
    //bush 2
    { x: -11, y: 0.7, z: 0, width: 1.4, height: 1, angle: -45 },
    { x: -10, y: 0.7, z: 1, width: 1.4, height: 1, angle: -45 },
    { x: -9, y: 0.7, z: 2, width: 1.4, height: 1, angle: -45 },
    { x: -8, y: 0.7, z: 3, width: 1.4, height: 1, angle: -45 },
    { x: -7, y: 0.7, z: 4, width: 1.4, height: 1, angle: -45 },
    { x: -6, y: 0.7, z: 5, width: 1.4, height: 1, angle: -45 },
    { x: -6, y: 1.4, z: 5, width: 1.4, height: 1, angle: -45 },
    //bush 3
    { x: 0, y: 1.4, z: 13, width: 1.4, height: 1, angle: 45 },
    { x: 0, y: 0, z: 13, width: 1.4, height: 1, angle: 45 },
    { x: 1, y: 0, z: 12, width: 1.4, height: 1, angle: 45 },
    { x: 2, y: 0, z: 11, width: 1.4, height: 1, angle: 45 },
    { x: 3, y: 0, z: 10, width: 1.4, height: 1, angle: 45 },
    { x: 4, y: 0, z: 9, width: 1.4, height: 1, angle: 45 },
    { x: 5, y: 0, z: 8, width: 1.4, height: 1, angle: 45 },
    { x: 5, y: 1.4, z: 8, width: 1.4, height: 1, angle: 45 },
    //bush 4
    { x: -5, y: 1.4, z: 8, width: 1.4, height: 1, angle: -45 },
    { x: -5, y: 0, z: 8, width: 1.4, height: 1, angle: -45 },
    { x: -4, y: 0, z: 9, width: 1.4, height: 1, angle: -45 },
    { x: -3, y: 0, z: 10, width: 1.4, height: 1, angle: -45 },
    { x: -2, y: 0, z: 11, width: 1.4, height: 1, angle: -45 },
    { x: -1, y: 0, z: 12, width: 1.4, height: 1, angle: -45 },
  ];
  for (let i = 0; i < bushData.length; i++) {
    let data = bushData[i];

    let bush = new Cube(
      data.x,
      data.y,
      data.z,
      data.width,
      0,
      data.angle,
      0,
      amb,
      dif,
      spec,
      shine
    );

    sphereObjects.push(bush);
  }
  //cards
  let cardData = [
    //right
    { x: 9, y: 3, z: -5, width: 1, height: 1, angle: 90 },
    { x: 10, y: 3, z: -3, width: 1, height: 1, angle: 90 },
    //left
    { x: -9, y: 3, z: -5, width: 1, height: 1, angle: -90 },
    { x: -10, y: 3, z: -3, width: 1, height: 1, angle: -90 },

    { x: 2, y: 2.3, z: -18, width: 0.8, height: 1, angle: -30 },
    { x: 2, y: 2.3, z: -20, width: 0.8, height: 1, angle: -30 },
    { x: 2, y: 2.3, z: -22, width: 0.8, height: 1, angle: -30 },
    { x: -1, y: 2.3, z: -22, width: 0.8, height: 1, angle: 30 },
    { x: -1, y: 2.3, z: -20, width: 0.8, height: 1, angle: 30 },
    { x: -1, y: 2.3, z: -18, width: 0.8, height: 1, angle: 30 },
  ];

  cardObj = [];

  for (let i = 0; i < cardData.length; i++) {
    let data = cardData[i];

    let card = new Card(
      data.x,
      data.y,
      data.z,
      data.width,
      data.angle,
      0,
      90,
      amb,
      dif,
      spec,
      shine
    );

    sphereObjects.push(card);
    cardObj.push(card);
  }

  var chessKing = "Models/chess-king.obj";
  let whiteChessData = [
    {
      img: chessKing,
      color: vec4(1, 1, 1, 1),
      loc: vec3(-1.9, 0, -13.4),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(1, 1, 1, 1),
      loc: vec3(-1.9, 0, -11.7),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(1, 1, 1, 1),
      loc: vec3(-1.9, 0, -10),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(1, 1, 1, 1),
      loc: vec3(-1.9, 0, -8.4),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(1, 1, 1, 1),
      loc: vec3(-1.9, 0, -6.7),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(1, 1, 1, 1),
      loc: vec3(-1.9, 0, -5),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(1, 1, 1, 1),
      loc: vec3(-1.9, 0, -3.3),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(1, 1, 1, 1),
      loc: vec3(-1.9, 0, -1.55),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(1, 1, 1, 1),
      loc: vec3(-1.9, 0, 0.1),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
  ];

  let blackChessData = [
    {
      img: chessKing,
      color: vec4(0, 0, 0, 1),
      loc: vec3(1.9, 0, -12.6),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(0, 0, 0, 1),
      loc: vec3(1.9, 0, -10.9),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(0, 0, 0, 1),
      loc: vec3(1.9, 0, -9.2),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(0, 0, 0, 1),
      loc: vec3(1.9, 0, -7.5),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(0, 0, 0, 1),
      loc: vec3(1.9, 0, -5.8),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(0, 0, 0, 1),
      loc: vec3(1.9, 0, -4.1),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(0, 0, 0, 1),
      loc: vec3(1.9, 0, -2.4),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(0, 0, 0, 1),
      loc: vec3(1.9, 0, -0.75),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
    {
      img: chessKing,
      color: vec4(0, 0, 0, 1),
      loc: vec3(1.9, 0, 0.9),
      scale: 0.1,
      rot: vec3(270, 0, 0),
    },
  ];

  chessWObjects = [];
  whiteChessData.forEach((data) => {
    let chess = new OBJModel(
      data.img,
      data.color,
      data.loc,
      data.scale,
      data.rot
    );
    sphereObjects.push(chess);
    chessWObjects.push(chess);
  });

  chessBObjects = [];
  blackChessData.forEach((data) => {
    let chess = new OBJModel(
      data.img,
      data.color,
      data.loc,
      data.scale,
      data.rot
    );
    sphereObjects.push(chess);
    chessBObjects.push(chess);
  });

  // Pushing objects for sphere to reflect
  sphereObjects.push(plane);
  sphereObjects.push(rabbit);
  sphereObjects.push(house);
  //time out for advanced objects
  setTimeout(() => {
    // cube2 = new CubeAdv(4,0.5,0,1,rot[0],rot[1],rot[2],amb,vec4(0.0,1.0,0.0,1.0),vec4(1.0,1.0,1.0,1.0),2);
    sphere = new SphereAdv(
      0,
      1.5,
      -2,
      1,
      0,
      0,
      0,
      vec4(0.2, 0.2, 0.2, 1.0),
      vec4(0.0, 1.0, 0.0, 1.0),
      vec4(1.0, 1.0, 1.0, 1.0),
      2
    );
  }, 200);
  restoreAdv(activeCamera);
  animate();
  render(activeCamera);
  cameraController();
};

//reflection helper func
var origu, origv, orign, origvrp, viewportParams;
function constructAdv(camera1) {
  origu = vec3(camera1.u);
  origv = vec3(camera1.v);
  orign = vec3(camera1.n);
  origvrp = vec3(camera1.vrp);

  viewportParams = [0, 0, canvas.width, canvas.height];
}

//reflection helper func
function restoreAdv(camera1) {
  //the regular rendering
  camera1.u = origu;
  camera1.v = origv;
  camera1.n = orign;
  camera1.vrp = origvrp;
  camera1.updateCameraMatrix();
  camera1.projectionMatrix = perspective(90, 1.0, 0.1, 100);
  gl.viewport(
    viewportParams[0],
    viewportParams[1],
    viewportParams[2],
    viewportParams[3]
  );

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

function cameraController() {
  document.addEventListener("keydown", handleInteraction);
  function handleInteraction(event) {
    let moveSpeed = 0.5;
    let moveVector;
    let rotateSpeed = 7;
    //switch camera
    if (event.key === "1") {
      activeCamera = camera1;
    }
    if (event.key === "2") {
      activeCamera = camera2;
    }
    if (event.key === "3") {
      activeCamera = camera3;
    }

    if (activeCamera === camera1) {
      if (event.keyCode === 38) {
        moveVector = scale(-moveSpeed, activeCamera.n);
        activeCamera.vrp = add(activeCamera.vrp, moveVector);
      }

      if (event.keyCode === 40) {
        moveVector = scale(moveSpeed, activeCamera.n);
        activeCamera.vrp = add(activeCamera.vrp, moveVector);
      }

      if (event.keyCode === 37) {
        moveVector = scale(-moveSpeed, activeCamera.u);
        activeCamera.vrp = add(activeCamera.vrp, moveVector);
      }

      if (event.keyCode === 39) {
        moveVector = scale(moveSpeed, activeCamera.u);
        activeCamera.vrp = add(activeCamera.vrp, moveVector);
      }

      if (event.key === "s" || event.key === "S") {
        var m = rotate(rotateSpeed, activeCamera.u);
        let tempV = mult(
          m,
          vec4(activeCamera.v[0], activeCamera.v[1], activeCamera.v[2], 0.0)
        );
        let tempN = mult(
          m,
          vec4(activeCamera.n[0], activeCamera.n[1], activeCamera.n[2], 0.0)
        );
        activeCamera.v = normalize(vec3(tempV[0], tempV[1], tempV[2]));
        activeCamera.n = normalize(vec3(tempN[0], tempN[1], tempN[2]));
      }
      if (event.key === "w" || event.key === "W") {
        var m = rotate(-rotateSpeed, activeCamera.u);
        let tempV = mult(
          m,
          vec4(activeCamera.v[0], activeCamera.v[1], activeCamera.v[2], 0.0)
        );
        let tempN = mult(
          m,
          vec4(activeCamera.n[0], activeCamera.n[1], activeCamera.n[2], 0.0)
        );
        activeCamera.v = normalize(vec3(tempV[0], tempV[1], tempV[2]));
        activeCamera.n = normalize(vec3(tempN[0], tempN[1], tempN[2]));
      }

      if (event.key === "d" || event.key === "D") {
        var m = rotate(rotateSpeed, activeCamera.v);
        let tempU = mult(
          m,
          vec4(activeCamera.u[0], activeCamera.u[1], activeCamera.u[2], 0.0)
        );
        let tempN = mult(
          m,
          vec4(activeCamera.n[0], activeCamera.n[1], activeCamera.n[2], 0.0)
        );
        activeCamera.u = normalize(vec3(tempU[0], tempU[1], tempU[2]));
        activeCamera.n = normalize(vec3(tempN[0], tempN[1], tempN[2]));
      }
      if (event.key === "a" || event.key === "A") {
        var m = rotate(-rotateSpeed, activeCamera.v);
        let tempU = mult(
          m,
          vec4(activeCamera.u[0], activeCamera.u[1], activeCamera.u[2], 0.0)
        );
        let tempN = mult(
          m,
          vec4(activeCamera.n[0], activeCamera.n[1], activeCamera.n[2], 0.0)
        );
        activeCamera.u = normalize(vec3(tempU[0], tempU[1], tempU[2]));
        activeCamera.n = normalize(vec3(tempN[0], tempN[1], tempN[2]));
      }
      if (event.key === "m") {
        console.log(activeCamera.vrp);
        console.log(activeCamera.u);
        console.log(activeCamera.v);
        console.log(activeCamera.n);
      }
    }
    if (activeCamera === camera2) {
      if (event.keyCode === 37) {
        moveVector = scale(-moveSpeed * 2, activeCamera.u);
        activeCamera.vrp = add(activeCamera.vrp, moveVector);
      }

      if (event.keyCode === 39) {
        moveVector = scale(moveSpeed * 2, activeCamera.u);
        activeCamera.vrp = add(activeCamera.vrp, moveVector);
      }
      if (event.keyCode === 38) {
        moveVector = scale(moveSpeed * 2, activeCamera.v);
        activeCamera.vrp = add(activeCamera.vrp, moveVector);
      }

      if (event.keyCode === 40) {
        moveVector = scale(-moveSpeed * 2, activeCamera.v);
        activeCamera.vrp = add(activeCamera.vrp, moveVector);
      }
    }

    activeCamera.updateCameraMatrix();
    render();
  }
}

var angle = 0.0;
var speed = 0.2;
function animate() {
  setTimeout(function () {
    requestAnimationFrame(animate);
    var displacement = Math.sin(angle) * 5.0;
    chessWObjects.forEach((objModel) => {
      objModel.tx = displacement;
      objModel.updateModelMatrix();
    });
    chessBObjects.forEach((objModel) => {
      objModel.tx = -displacement;
      objModel.updateModelMatrix();
    });
    angle += speed;
  }, 600); // 60fps
}

let startTime = performance.now();

function render() {
  setTimeout(function () {
    requestAnimationFrame(render);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    skybox.draw(); // skybox

    //draw everything after skybox:
    sphere.draw(); // advanced object
    if (sphere) {
      let currentTime = performance.now();
      let deltaTime = (currentTime - startTime) * 0.001;

      let rotationSpeed = 50; // Adjust speed as needed
      sphere.modelRotationY = rotationSpeed * deltaTime;

      sphere.updateModelMatrix();
    }
    cardObj.forEach((card) => {
      let currentTime = performance.now();
      let deltaTime = (currentTime - startTime) * 0.001;

      let rotationSpeed = 50; // Adjust speed as needed
      card.modelRotationX = rotationSpeed * deltaTime;

      card.updateModelMatrix();
    });

    // draw every obj that will be reflected in the real world
    for (let i = 0; i < sphereObjects.length; i++) {
      sphereObjects[i].draw();
    }
  }, 200); //10fps
}

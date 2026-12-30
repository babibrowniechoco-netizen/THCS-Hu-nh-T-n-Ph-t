import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const items = new Map();
const materials = {
  plate: new THREE.MeshPhysicalMaterial({ color: 0xfffcf5, roughness: .19, clearcoat: .8, clearcoatRoughness: .13 }),
  rice: new THREE.MeshPhysicalMaterial({ color: 0xfff3d9, roughness: .38, clearcoat: .24, clearcoatRoughness: .25 }),
  grain: [0xfff8e9, 0xf6e9ce, 0xfffbf1, 0xf4e7ca].map((color) => new THREE.MeshPhysicalMaterial({ color, roughness: .31, clearcoat: .3 })),
  pork: new THREE.MeshPhysicalMaterial({ color: 0x9f4b2d, roughness: .26, clearcoat: .85, clearcoatRoughness: .18 }),
  porkEdge: new THREE.MeshStandardMaterial({ color: 0x542619, roughness: .58 }),
  grillMark: new THREE.MeshPhysicalMaterial({ color: 0x41231b, roughness: .33, clearcoat: .4 }),
  egg: new THREE.MeshPhysicalMaterial({ color: 0xfff8e9, roughness: .2, clearcoat: 1, clearcoatRoughness: .09 }),
  yolk: new THREE.MeshPhysicalMaterial({ color: 0xffae28, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 }),
  cha: new THREE.MeshPhysicalMaterial({ color: 0xc47642, roughness: .37, clearcoat: .5 }),
  chaCenter: new THREE.MeshStandardMaterial({ color: 0xe9c878, roughness: .47 }),
  porkSkin: new THREE.MeshPhysicalMaterial({ color: 0xd7b383, roughness: .3, clearcoat: .65 }),
  sesame: new THREE.MeshStandardMaterial({ color: 0xf4e8cc, roughness: .4 }),
  cucumber: new THREE.MeshPhysicalMaterial({ color: 0x56834a, roughness: .34, clearcoat: .6 }),
  cucumberCore: new THREE.MeshPhysicalMaterial({ color: 0xd1e4a4, roughness: .29 }),
  pickle: new THREE.MeshPhysicalMaterial({ color: 0xdc8750, roughness: .36, clearcoat: .35 }),
  daikon: new THREE.MeshPhysicalMaterial({ color: 0xf1dfb8, roughness: .36, clearcoat: .32 }),
  sauce: new THREE.MeshPhysicalMaterial({ color: 0x9f4922, roughness: .12, clearcoat: 1, clearcoatRoughness: .06 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xfaf1d9, roughness: .08, transmission: .72, thickness: .28, clearcoat: 1 }),
  chili: new THREE.MeshPhysicalMaterial({ color: 0xcf3a29, roughness: .24, clearcoat: .9, clearcoatRoughness: .12 }),
  stem: new THREE.MeshStandardMaterial({ color: 0x557747, roughness: .6 }),
  leaf: new THREE.MeshPhysicalMaterial({ color: 0x638d4e, roughness: .32, clearcoat: .45 }),
  rawMeat: new THREE.MeshPhysicalMaterial({ color: 0xe59a88, roughness: .31, clearcoat: .5 }),
  meatFat: new THREE.MeshPhysicalMaterial({ color: 0xffd6c6, roughness: .27, clearcoat: .5 }),
  steel: new THREE.MeshPhysicalMaterial({ color: 0xaeb6b8, roughness: .2, metalness: .72, clearcoat: .55 }),
  iron: new THREE.MeshPhysicalMaterial({ color: 0x34312d, roughness: .32, metalness: .42, clearcoat: .48 }),
  board: new THREE.MeshStandardMaterial({ color: 0x98633f, roughness: .62 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x926044, roughness: .76 }),
  shadow: new THREE.MeshStandardMaterial({ color: 0x382418, roughness: .9 })
};

const itemNames = ["rice", "pork", "egg", "cha", "bi", "cuke", "pickle", "fish", "chili"];
const studio = new THREE.Scene();
studio.background = null;
studio.add(new THREE.HemisphereLight(0xfff3dd, 0x695343, 2.25));

const keyLight = new THREE.DirectionalLight(0xffdfb8, 3.3);
keyLight.position.set(-3, 5, 4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(512, 512);
keyLight.shadow.camera.left = -3;
keyLight.shadow.camera.right = 3;
keyLight.shadow.camera.top = 3;
keyLight.shadow.camera.bottom = -3;
keyLight.shadow.bias = -.00025;
studio.add(keyLight);
const fillLight = new THREE.DirectionalLight(0xfff7e9, 2.1);
fillLight.position.set(3, 3, -2);
studio.add(fillLight);
const frontLight = new THREE.DirectionalLight(0xffca8b, 1.15);
frontLight.position.set(1, 1.5, 5);
studio.add(frontLight);

const environmentCanvas = document.createElement("canvas");
environmentCanvas.width = 768;
environmentCanvas.height = 384;
const environmentContext = environmentCanvas.getContext("2d");
const environmentGradient = environmentContext.createLinearGradient(0, 0, 0, environmentCanvas.height);
environmentGradient.addColorStop(0, "#d8cbb8");
environmentGradient.addColorStop(.42, "#9b8064");
environmentGradient.addColorStop(1, "#30251e");
environmentContext.fillStyle = environmentGradient;
environmentContext.fillRect(0, 0, environmentCanvas.width, environmentCanvas.height);
[[90, 45, 98, 116], [280, 24, 126, 146], [520, 52, 94, 122], [700, 18, 38, 158]].forEach(([x, y, width, height]) => {
  const glow = environmentContext.createLinearGradient(x, y, x + width, y + height);
  glow.addColorStop(0, "#fff8e4");
  glow.addColorStop(1, "#fff8e400");
  environmentContext.fillStyle = glow;
  environmentContext.fillRect(x, y, width, height);
});
const environment = new THREE.CanvasTexture(environmentCanvas);
environment.mapping = THREE.EquirectangularReflectionMapping;
environment.colorSpace = THREE.SRGBColorSpace;
studio.environment = environment;
studio.environmentIntensity = .72;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
renderer.setPixelRatio(1);
renderer.setSize(300, 225, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const camera = new THREE.OrthographicCamera(-1.08, 1.08, .82, -.82, .1, 30);
camera.position.set(2.8, 3.25, 4.4);
camera.lookAt(0, .13, 0);

const stage = new THREE.Group();
studio.add(stage);
const baseGeometry = new THREE.SphereGeometry(1, 32, 20);
const grainGeometry = new THREE.SphereGeometry(1, 8, 6);
const seedMaterials = materials.grain;
let seed = 4;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

function sphere(parent, x, y, z, sx, sy, sz, material, geometry = baseGeometry) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, x, y, z, radiusTop, radiusBottom, height, material, sides = 48) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, sides), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function curve(parent, points, radius, material, segments = 20) {
  const path = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(path, segments, radius, 6, false), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeRice(parent, count = 115, width = .74) {
  sphere(parent, 0, .1, 0, width * .7, .18, width * .58, materials.rice);
  const grains = new THREE.InstancedMesh(grainGeometry, materials.grain[0], count);
  const dummy = new THREE.Object3D();
  for (let index = 0; index < count; index++) {
    const radius = Math.sqrt(random()) * width * .64;
    const angle = random() * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius * .82;
    const mound = Math.max(0, 1 - (x * x + z * z) / (width * width)) * .2;
    dummy.position.set(x, .12 + mound + random() * .025, z);
    dummy.rotation.set(random() * .22, random() * Math.PI, random() * .17);
    dummy.scale.set(.065 + random() * .035, .018 + random() * .009, .024);
    dummy.updateMatrix();
    grains.setMatrixAt(index, dummy.matrix);
    grains.setColorAt(index, new THREE.Color(seedMaterials[Math.floor(random() * seedMaterials.length)].color));
  }
  grains.castShadow = true;
  grains.instanceMatrix.needsUpdate = true;
  parent.add(grains);
}

function addGrillPiece(parent, x, z, angle = 0, size = 1) {
  const piece = new THREE.Group();
  piece.position.set(x, .13, z);
  piece.rotation.y = angle;
  piece.rotation.z = -.06 + random() * .12;
  piece.scale.setScalar(size);
  parent.add(piece);

  sphere(piece, 0, .012, 0, .37, .1, .235, materials.pork);
  sphere(piece, -.2, .006, .012, .16, .08, .215, materials.pork);
  sphere(piece, .2, .003, -.012, .18, .082, .22, materials.porkEdge);
  for (const offset of [-.47, -.16, .16, .46]) {
    const lineZ = offset * .42;
    curve(piece, [[-.24, .085, lineZ - .025], [-.07, .107, lineZ], [.12, .104, lineZ - .016], [.27, .084, lineZ + .02]], .014, materials.grillMark, 14);
    if (Math.abs(offset) < .3) {
      sphere(piece, -.16 + random() * .31, .116, lineZ + .035, .032, .009, .017, materials.grain[1], grainGeometry);
    }
  }
  sphere(piece, -.1, .105, -.08, .19, .013, .055, materials.sauce);
}

function makePork(parent, count = 1) {
  const positions = count === 1 ? [[0, 0, 0]] : [[-.27, -.08, -.04], [.11, .13, .08], [.34, -.08, -.12]];
  for (let index = 0; index < count; index++) {
    const [x, z, rotation] = positions[index % positions.length];
    addGrillPiece(parent, x, z, rotation + (random() - .5) * .2, count > 1 ? .75 : 1);
  }
}

function makeEgg(parent, raw = false) {
  if (raw) {
    const shell = new THREE.MeshPhysicalMaterial({ color: 0xd8b18b, roughness: .2, clearcoat: .8 });
    sphere(parent, -.16, .16, 0, .16, .22, .155, shell);
    sphere(parent, .16, .16, -.01, .16, .22, .155, materials.egg);
    return;
  }
  sphere(parent, 0, .1, 0, .4, .065, .32, materials.egg);
  sphere(parent, .035, .17, -.025, .17, .105, .17, materials.yolk);
  sphere(parent, .085, .229, -.075, .035, .012, .025, materials.plate);
}

function makeCha(parent) {
  for (let index = 0; index < 3; index++) {
    const x = (index - 1) * .24;
    const slice = new THREE.Group();
    slice.position.set(x, .15, index === 1 ? .015 : -.045);
    slice.rotation.y = -.16 + index * .15;
    parent.add(slice);
    sphere(slice, 0, 0, 0, .145, .115, .29, materials.cha);
    sphere(slice, 0, .065, .012, .122, .06, .251, materials.chaCenter);
    for (let seedIndex = 0; seedIndex < 7; seedIndex++) {
      const px = (random() - .5) * .17;
      const pz = (random() - .5) * .31;
      sphere(slice, px, .116, pz, .017, .009, .012, materials.grain[0], grainGeometry);
    }
  }
}

function makeBi(parent, count = 1) {
  for (let index = 0; index < 18; index++) {
    const x = (random() - .5) * .5;
    const z = (random() - .5) * .37;
    const y = .13 + random() * .12;
    curve(parent, [[x - .1, y - .035, z - .04], [x - .025, y + .02, z], [x + .06, y, z + .03], [x + .11, y - .025, z + .02]], .018 + random() * .012, index % 4 === 0 ? materials.chaCenter : materials.porkSkin, 13);
  }
  if (count > 1) {
    for (let index = 0; index < 9; index++) {
      sphere(parent, (random() - .5) * .55, .28 + random() * .015, (random() - .5) * .4, .013, .009, .013, materials.sesame, grainGeometry);
    }
  }
}

function makeCucumber(parent, count = 4) {
  for (let index = 0; index < count; index++) {
    const angle = index * Math.PI * 2 / count;
    const x = Math.cos(angle) * .26;
    const z = Math.sin(angle) * .2;
    const slice = new THREE.Group();
    slice.position.set(x, .115, z);
    slice.rotation.set(-.12 + random() * .25, angle, .15);
    parent.add(slice);
    cylinder(slice, 0, 0, 0, .135, .135, .045, materials.cucumber);
    cylinder(slice, 0, .026, 0, .103, .103, .012, materials.cucumberCore);
    for (let seedIndex = 0; seedIndex < 5; seedIndex++) {
      const seedAngle = seedIndex * Math.PI * 2 / 5;
      sphere(slice, Math.cos(seedAngle) * .048, .037, Math.sin(seedAngle) * .048, .012, .008, .016, materials.egg, grainGeometry);
    }
  }
}

function makePickle(parent) {
  for (let index = 0; index < 12; index++) {
    const x = (random() - .5) * .55;
    const z = (random() - .5) * .48;
    const color = index % 2 ? materials.daikon : materials.pickle;
    const piece = sphere(parent, x, .14 + random() * .05, z, .13, .045, .045, color, new THREE.SphereGeometry(1, 12, 8));
    piece.rotation.y = random() * Math.PI;
    piece.rotation.z = (random() - .5) * .7;
  }
}

function makeFish(parent) {
  cylinder(parent, 0, .035, 0, .19, .2, .07, materials.plate);
  cylinder(parent, 0, .082, 0, .158, .158, .025, materials.sauce);
  cylinder(parent, 0, .099, 0, .14, .14, .009, materials.glass);
  sphere(parent, -.04, .11, -.035, .05, .006, .014, materials.plate, grainGeometry);
}

function makeChili(parent, count = 3) {
  for (let index = 0; index < count; index++) {
    const x = (index - (count - 1) / 2) * .16;
    const z = (random() - .5) * .13;
    const pepper = sphere(parent, x, .17, z, .09, .055, .24, materials.chili);
    pepper.rotation.y = -.3 + random() * .6;
    pepper.rotation.x = (random() - .5) * .35;
    curve(parent, [[x, .2, z - .2], [x + .025, .245, z - .27], [x + .09, .22, z - .31]], .014, materials.stem, 10);
  }
}

function makeRaw(parent, id) {
  if (id === "rice") {
    makeRice(parent, 72, .68);
    return;
  }
  if (id === "pork") {
    for (let index = 0; index < 3; index++) {
      const slice = sphere(parent, -.24 + index * .21, .17 + index * .025, (index % 2) * .055, .19, .065, .31, materials.rawMeat);
      slice.rotation.y = -.25 + index * .24;
      for (let line = 0; line < 2; line++) {
        curve(parent, [[-.34 + index * .21, .23 + index * .025, -.17 + line * .2], [-.19 + index * .21, .238 + index * .025, 0], [-.1 + index * .21, .23 + index * .025, .15 + line * .05]], .012, materials.meatFat, 10);
      }
    }
    return;
  }
  if (id === "egg") return makeEgg(parent, true);
  if (id === "cha") {
    makeCha(parent);
    return;
  }
  if (id === "bi") {
    makeBi(parent);
    return;
  }
  if (id === "cuke") {
    for (let index = 0; index < 2; index++) {
      const cucumber = sphere(parent, index * .25 - .12, .18, -.03, .14, .14, .43, materials.cucumber);
      cucumber.rotation.z = -.12;
    }
    return;
  }
  if (id === "pickle") return makePickle(parent);
  if (id === "fish") return makeFish(parent);
  makeChili(parent, 4);
}

function makeEquipment(parent, id) {
  cylinder(parent, 0, .04, 0, .72, .72, .08, materials.board, 48);
  if (id === "rice") {
    cylinder(parent, 0, .28, 0, .49, .53, .42, materials.steel, 48);
    cylinder(parent, 0, .51, 0, .53, .53, .06, materials.iron, 48);
    cylinder(parent, 0, .56, 0, .39, .39, .035, materials.steel, 48);
    const rice = new THREE.Group();
    rice.position.y = .52;
    parent.add(rice);
    makeRice(rice, 52, .43);
    return;
  }
  if (id === "pork") {
    cylinder(parent, 0, .15, 0, .6, .61, .22, materials.iron, 40);
    for (let index = 0; index < 7; index++) {
      const x = -.48 + index * .16;
      curve(parent, [[x, .28, -.44], [x, .28, .44]], .018, materials.steel, 8);
    }
    const grilled = new THREE.Group();
    grilled.position.y = .16;
    parent.add(grilled);
    makePork(grilled, 2);
    return;
  }
  if (id === "egg") {
    cylinder(parent, 0, .12, 0, .57, .61, .14, materials.iron, 48);
    curve(parent, [[.48, .16, 0], [.76, .2, 0], [1.02, .25, 0]], .055, materials.wood, 12);
    makeEgg(parent);
    return;
  }
  if (id === "cha") {
    cylinder(parent, 0, .25, 0, .52, .57, .34, materials.steel, 48);
    cylinder(parent, 0, .45, 0, .55, .55, .055, materials.iron, 48);
    cylinder(parent, 0, .49, 0, .44, .44, .022, materials.steel, 48);
    const filling = new THREE.Group();
    filling.position.y = .34;
    parent.add(filling);
    makeCha(filling);
    return;
  }
  if (id === "bi") {
    cylinder(parent, 0, .14, 0, .52, .59, .18, materials.wood, 40);
    makeBi(parent, 2);
    return;
  }
  if (id === "cuke") {
    cylinder(parent, 0, .11, 0, .58, .58, .12, materials.board, 48);
    makeRaw(parent, id);
    return;
  }
  if (id === "pickle") {
    cylinder(parent, 0, .14, 0, .58, .6, .18, materials.steel, 48);
    cylinder(parent, 0, .24, 0, .49, .49, .035, materials.plate, 48);
    const topping = new THREE.Group();
    topping.position.y = .18;
    parent.add(topping);
    makePickle(topping);
    return;
  }
  if (id === "fish") {
    cylinder(parent, 0, .18, 0, .39, .43, .23, materials.plate, 48);
    const sauce = new THREE.Group();
    sauce.position.y = .2;
    parent.add(sauce);
    makeFish(sauce);
    return;
  }
  cylinder(parent, 0, .1, 0, .56, .57, .1, materials.iron, 48);
  makeChili(parent, 4);
}

function addSoftShadow() {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.ShadowMaterial({ opacity: .24 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.018;
  ground.receiveShadow = true;
  stage.add(ground);
}

function makeDish(parent, id) {
  if (id === "rice") return makeRice(parent);
  if (id === "pork") return makePork(parent, 2);
  if (id === "egg") return makeEgg(parent);
  if (id === "cha") return makeCha(parent);
  if (id === "bi") return makeBi(parent, 1);
  if (id === "cuke") return makeCucumber(parent, 4);
  if (id === "pickle") return makePickle(parent);
  if (id === "fish") return makeFish(parent);
  makeChili(parent, 3);
}

function disposeGroup(group) {
  group.traverse((object) => {
    if (object.geometry && object.geometry !== baseGeometry && object.geometry !== grainGeometry) object.geometry.dispose();
    if (object.isInstancedMesh && object.geometry !== grainGeometry) object.geometry.dispose();
  });
  group.clear();
}

function createFoodImage(id, mode) {
  disposeGroup(stage);
  if (mode === "dish") makeDish(stage, id);
  else makeRaw(stage, id);
  addSoftShadow();
  renderer.render(studio, camera);
  return renderer.domElement.toDataURL("image/png");
}

function createEquipmentImage(id) {
  disposeGroup(stage);
  makeEquipment(stage, id);
  addSoftShadow();
  renderer.render(studio, camera);
  return renderer.domElement.toDataURL("image/png");
}

let ready = false;
function updateImages() {
  for (const image of document.querySelectorAll("[data-food-thumbnail]")) {
    const url = items.get(image.dataset.foodThumbnail)?.dish;
    if (url) image.src = url;
  }
  for (const image of document.querySelectorAll("[data-raw-thumbnail]")) {
    const url = items.get(image.dataset.rawThumbnail)?.raw;
    if (url) image.src = url;
  }
  for (const image of document.querySelectorAll("[data-equipment-thumbnail]")) {
    const url = items.get(image.dataset.equipmentThumbnail)?.equipment;
    if (url) image.src = url;
  }
}

function drawPlate(canvas, selected) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const width = canvas.width;
  const height = canvas.height;
  context.clearRect(0, 0, width, height);
  context.save();
  context.scale(width / 360, height / 230);

  const shadow = context.createRadialGradient(178, 126, 16, 180, 130, 157);
  shadow.addColorStop(0, "#71553e55");
  shadow.addColorStop(.8, "#71553e18");
  shadow.addColorStop(1, "#71553e00");
  context.fillStyle = shadow;
  context.beginPath();
  context.ellipse(180, 127, 154, 91, -.035, 0, Math.PI * 2);
  context.fill();

  const rim = context.createRadialGradient(165, 79, 10, 180, 115, 128);
  rim.addColorStop(0, "#ffffff");
  rim.addColorStop(.58, "#fbf6ed");
  rim.addColorStop(.84, "#e5ded2");
  rim.addColorStop(.9, "#fffdf9");
  rim.addColorStop(1, "#b7aa96");
  context.fillStyle = rim;
  context.beginPath();
  context.ellipse(180, 113, 147, 94, -.035, 0, Math.PI * 2);
  context.fill();

  const well = context.createRadialGradient(167, 84, 3, 180, 113, 119);
  well.addColorStop(0, "#eee8dc");
  well.addColorStop(.83, "#f7f1e7");
  well.addColorStop(.94, "#fffefa");
  well.addColorStop(1, "#d1c5b2");
  context.fillStyle = well;
  context.beginPath();
  context.ellipse(180, 111, 121, 71, -.035, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#ffffffb8";
  context.lineWidth = 3;
  context.beginPath();
  context.ellipse(179, 84, 119, 62, -.035, Math.PI * 1.13, Math.PI * 1.91);
  context.stroke();

  const positions = [[.2, .53, .41], [.5, .3, .4], [.79, .53, .41], [.31, .78, .35], [.61, .78, .35], [.2, .31, .28], [.79, .31, .28], [.48, .54, .31], [.5, .5, .22]];
  selected.slice(0, 9).forEach((id, index) => {
    const asset = items.get(id)?.dish;
    if (!asset) return;
    const image = items.get(id)?.dishImage;
    if (!image) return;
    const [x, y, scale] = positions[index];
    const size = 205 * scale;
    context.save();
    context.translate(x * 360, y * 230);
    context.rotate((index % 2 ? 1 : -1) * .045);
    context.drawImage(image, -size / 2, -size / 2, size, size);
    context.restore();
  });
  context.restore();
}

function paintPlate() {
  const plate = document.getElementById("plate-visual");
  if (!plate) return;
  const selected = (window.comtamSelectedItems || []);
  drawPlate(plate, selected);
}

async function start() {
  for (const id of itemNames) {
    const dish = createFoodImage(id, "dish");
    const raw = createFoodImage(id, "raw");
    const equipment = createEquipmentImage(id);
    const dishImage = new Image();
    const rawImage = new Image();
    dishImage.src = dish;
    rawImage.src = raw;
    await Promise.all([dishImage.decode(), rawImage.decode()]);
    items.set(id, { dish, raw, equipment, dishImage, rawImage });
  }
  ready = true;
  updateImages();
  renderer.dispose();
  paintPlate();
  document.dispatchEvent(new CustomEvent("comtam-food-ready"));
}

start().catch((error) => {
  console.error("Could not render the shop's food art.", error);
  renderer.dispose();
});
window.addEventListener("comtam-food-changed", paintPlate);
window.ComTamFood3D = {
  setIngredient(id) {
    const image = document.getElementById("ingredient-symbol");
    if (!image) return;
    image.dataset.rawThumbnail = id;
    if (ready && items.has(id)) image.src = items.get(id).raw;
  },
  setEquipment(id) {
    for (const image of document.querySelectorAll("[data-equipment-thumbnail]")) {
      image.dataset.equipmentThumbnail = id;
      if (ready && items.has(id)) image.src = items.get(id).equipment;
    }
  },
  setPlate(selected) {
    window.comtamSelectedItems = selected;
    paintPlate();
  }
};

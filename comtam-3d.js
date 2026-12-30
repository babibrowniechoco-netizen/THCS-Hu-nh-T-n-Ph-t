import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

(function () {
  const style = document.createElement("style");
  style.textContent = `
  #saigon-360{margin:18px 0 20px;border:1px solid #5b3c2a;border-radius:18px;overflow:hidden;background:#171411;color:#fff7eb;box-shadow:0 18px 40px #35201428}
  .fp-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 17px;background:linear-gradient(100deg,#35231a,#68432b)}.fp-head strong{display:block;font:750 17px Georgia,serif}.fp-head small{display:block;margin-top:4px;color:#e5c7a5;font-size:10px}.fp-live{color:#f4c17c;font-size:10px;font-weight:900;letter-spacing:.1em}
  .fp-view3d{position:relative;width:100%;height:clamp(340px,55vw,620px);overflow:hidden;background:radial-gradient(ellipse at 50% 30%,#987052,#201712 85%);touch-action:none;isolation:isolate}.fp-view3d canvas{display:block;width:100%;height:100%;outline:0;touch-action:none}
  .fp-loading{position:absolute;z-index:5;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;background:linear-gradient(145deg,#39271d,#17120f);color:#f9e9d6;transition:opacity .4s}.fp-loading.done{opacity:0;pointer-events:none}.fp-loading b{font:700 16px Georgia,serif}.fp-loading small{color:#d7bda4;font-size:11px}.fp-loader{width:38px;height:38px;border:3px solid #ffffff30;border-top-color:#f1bd79;border-radius:50%;animation:fpSpin .8s linear infinite}@keyframes fpSpin{to{transform:rotate(360deg)}}
  .fp-hud3d{position:absolute;z-index:2;left:13px;right:13px;top:12px;display:flex;justify-content:space-between;gap:8px;pointer-events:none}.fp-chip{padding:7px 10px;border:1px solid #ffffff45;border-radius:20px;background:#211710bd;color:#fff1dc;font-size:10px;font-weight:850;backdrop-filter:blur(9px)}.fp-compass3d{position:absolute;z-index:2;right:15px;top:55px;width:40px;height:40px;display:grid;place-items:center;border:1px solid #ffffff45;border-radius:50%;background:#211710bd;color:#ffe2b4;font-size:12px;font-weight:900;pointer-events:none}
  .fp-location3d{position:absolute;z-index:2;left:13px;bottom:13px;max-width:min(440px,65%);padding:10px 13px;border:1px solid #ffffff30;border-radius:12px;background:#211710dc;backdrop-filter:blur(10px);pointer-events:none}.fp-location3d b,.fp-location3d span{display:block}.fp-location3d b{font-size:12px}.fp-location3d span{margin-top:3px;color:#e9d0b2;font-size:10px;line-height:1.4}
  .fp-controls3d{position:absolute;z-index:3;right:13px;bottom:13px;display:flex;align-items:end;gap:9px}.fp-move-pad{display:flex;flex-direction:column;align-items:center;gap:4px}.fp-move-pad>div{display:flex;gap:4px}.fp-move-pad button,.fp-reset{width:35px;height:35px;border:1px solid #ffffff65;border-radius:10px;background:#211710d9;color:#fff0d9;font-size:15px;font-weight:900;touch-action:none}.fp-reset{width:auto;padding:0 10px;font-size:10px;cursor:pointer}
  .fp-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:9px;padding:11px 14px;background:#211812}.fp-foot p{margin:0;color:#d8c1a8;font-size:10px}.fp-foot b{color:#f5c17d}.fp-stations{display:flex;flex-wrap:wrap;gap:6px}.fp-stations button{padding:7px 10px;border:1px solid #ffffff30;border-radius:20px;background:#38271d;color:#f5e4d1;font-size:10px;font-weight:800;cursor:pointer}.fp-stations button.active,.fp-stations button:hover{border-color:#f1bd79;background:#785035;color:white}.fp-note{padding:0 14px 12px;background:#211812;color:#c9ad91;font-size:9px}
  @media(max-width:600px){.fp-head{padding:11px 12px}.fp-head strong{font-size:14px}.fp-view3d{height:68vh;min-height:360px;max-height:570px}.fp-location3d{left:8px;bottom:8px;max-width:68%;padding:8px 9px}.fp-controls3d{right:8px;bottom:8px;gap:5px}.fp-move-pad button{width:32px;height:32px}.fp-reset{display:none}.fp-foot{padding:10px}.fp-stations button{font-size:9px;padding:7px 8px}}
  @media (pointer:coarse) {
    .fp-view3d,.fp-view3d canvas{touch-action:pan-y}
    .fp-move-pad button,.fp-reset,.fp-stations button{min-width:44px;min-height:44px}
  }
  @media (max-width:480px) {
    .fp-view3d{height:62vh;min-height:300px;max-height:430px}
    .fp-hud3d{left:8px;right:8px;top:8px;flex-wrap:wrap;justify-content:space-between;gap:4px}
    .fp-hud3d .fp-chip{padding:5px 7px;font-size:9px}
    .fp-location3d{right:8px;bottom:104px;max-width:none}
  }
  `;
  document.head.appendChild(style);
  const host = document.getElementById("saigon-3d-viewport");
  if (!host) return;
  const loading = document.getElementById("fp-loading");
  const angleEl = document.getElementById("fp-angle");
  const compassEl = document.getElementById("fp-compass");
  const locationEl = document.getElementById("fp-location");
  const descriptionEl = document.getElementById("fp-description");
  const stationButtons = Array.from(document.querySelectorAll("[data-station]"));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x92765f);
  scene.fog = new THREE.FogExp2(0x92765f, 0.022);
  const camera = new THREE.PerspectiveCamera(72, 1, 0.08, 90);
  const startPosition = new THREE.Vector3(0, 1.68, 7.2);
  camera.position.copy(startPosition);
  let yaw = 0, pitch = -0.035, dragging = false, lastX = 0, lastY = 0, moved = 0;
  const keys = Object.create(null);
  const clock = new THREE.Clock();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const clickable = [], npcClickables = [], animated = [], smoke = [];
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  const pixelRatioLimit = window.matchMedia("(pointer: coarse)").matches ? 1.25 : 1.8;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioLimit));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0x92765f, 1);
  host.appendChild(renderer.domElement);

  function mat(color, roughness, metalness, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: roughness === undefined ? .72 : roughness, metalness: metalness === undefined ? 0 : metalness }, extra || {}));
  }
  const M = {
    plaster:mat(0xd7c2a6,.94), wall:mat(0x8d6245,.92), darkWood:mat(0x42291d,.56), wood:mat(0x805438,.55),
    steel:mat(0x9fa6a5,.25,.78), steelDark:mat(0x444b4c,.38,.72), cream:mat(0xf1e4cb,.78), rice:mat(0xf4edda,.95),
    meat:mat(0x8c3825,.65), glaze:mat(0xc16a3d,.34), green:mat(0x57784a,.8), cucumber:mat(0x5e8c54,.5),
    eggWhite:mat(0xf3ead8,.48), yolk:mat(0xf0a928,.3), chili:mat(0xc94726,.42), charcoal:mat(0x24201c,.96),
    black:mat(0x181513,.5), skin:mat(0xc98f6b,.78), hair:mat(0x241b17,.85), apron:mat(0xe6ddca,.9), red:mat(0xb52d26,.3,.05)
  };
  function add(geo, material, parent, x, y, z, cast) {
    const o = new THREE.Mesh(geo, material);
    o.position.set(x || 0, y || 0, z || 0);
    o.castShadow = cast !== false; o.receiveShadow = true;
    (parent || scene).add(o); return o;
  }
  function box(parent,x,y,z,w,h,d,material) { return add(new THREE.BoxGeometry(w,h,d),material,parent,x,y,z); }
  function cyl(parent,x,y,z,rt,rb,h,material,seg) { return add(new THREE.CylinderGeometry(rt,rb,h,seg||24),material,parent,x,y,z); }
  function ball(parent,x,y,z,sx,sy,sz,material,seg) {
    const o=add(new THREE.SphereGeometry(1,seg||24,16),material,parent,x,y,z); o.scale.set(sx,sy,sz); return o;
  }
  function rod(parent,a,b,r,material) {
    const p=new THREE.Vector3(a[0],a[1],a[2]), q=new THREE.Vector3(b[0],b[1],b[2]), d=new THREE.Vector3().subVectors(q,p);
    const o=add(new THREE.CylinderGeometry(r,r,d.length(),10),material,parent,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); return o;
  }
  // First-person sleeves and hands stay in the lower edge of the camera view.
  const viewArms = new THREE.Group();
  camera.add(viewArms);
  const sleeveMat = mat(0x6b4938, .88);
  rod(viewArms, [-.58,-.48,-.88], [-.34,-.72,-.74], .115, sleeveMat);
  rod(viewArms, [.58,-.48,-.88], [.34,-.72,-.74], .115, sleeveMat);
  ball(viewArms, -.34,-.72,-.74,.105,.09,.105,M.skin,18);
  ball(viewArms, .34,-.72,-.74,.105,.09,.105,M.skin,18);

  function texture(draw,w,h,rx,ry) {
    const c=document.createElement("canvas"); c.width=w;c.height=h;const g=c.getContext("2d");draw(g,w,h);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.RepeatWrapping;
    t.repeat.set(rx||1,ry||1);t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;
  }
  const floorTex=texture(function(g,w,h){
    g.fillStyle="#d4c9b8";g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=96)for(let x=0;x<w;x+=128){g.fillStyle=((x/128+y/96)%2)?"#c8bba8":"#e2d8c8";g.fillRect(x+2,y+2,124,92);g.strokeStyle="#988a78";g.lineWidth=3;g.strokeRect(x+1,y+1,126,94);g.fillStyle="#ffffff24";g.fillRect(x+8,y+8,104,3);}
  },512,384,3,3);
  const woodTex=texture(function(g,w,h){
    g.fillStyle="#70472e";g.fillRect(0,0,w,h);for(let i=0;i<90;i++){const y=Math.random()*h;g.strokeStyle=i%3?"#9c704c44":"#3c251d55";g.lineWidth=1+Math.random()*3;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y-7,w*.65,y+8,w,y+Math.random()*4);g.stroke();}
  },512,256,2,1);
  const woodMat=new THREE.MeshStandardMaterial({map:woodTex,roughness:.58});
  const floorMat=new THREE.MeshStandardMaterial({map:floorTex,roughness:.46});
  const floor=add(new THREE.PlaneGeometry(22,22),floorMat,scene,0,0,0,false);floor.rotation.x=-Math.PI/2;
  const street=add(new THREE.PlaneGeometry(34,18),mat(0x77716a,.96),scene,0,-.025,15,false);street.rotation.x=-Math.PI/2;
  scene.add(new THREE.HemisphereLight(0xffe6c7,0x49352b,1.45));
  const sun=new THREE.DirectionalLight(0xffd8ad,2.45);sun.position.set(-5,10,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-13;sun.shadow.camera.right=13;sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;sun.shadow.bias=-.00025;scene.add(sun);
  const warm=new THREE.PointLight(0xffa95c,48,13,2);warm.position.set(-4,3.2,-1.7);scene.add(warm);
  const ceiling=new THREE.PointLight(0xffdfb2,35,18,2);ceiling.position.set(2,4.2,-3);scene.add(ceiling);

  // Shop shell: open-front street stall, tiled wall and a striped awning.
  box(scene,0,2.55,-6.4,15,5.1,.28,M.wall);box(scene,-7.35,2.55,-.2,.3,5.1,12.5,M.plaster);box(scene,7.35,2.55,-.2,.3,5.1,12.5,M.plaster);
  box(scene,0,5.05,-1.2,15,.25,10.5,M.darkWood);
  for(let i=0;i<9;i++)box(scene,-6.7+i*1.68,4.7,-1.1,1.45,.09,10.1,M.wood);
  for(let x=-6.6;x<=6.6;x+=.66)for(let y=1.25;y<=3.55;y+=.52)box(scene,x,y,-6.21,.62,.48,.035,((Math.round(x*10+y*10)%3)?M.cream:M.plaster));
  box(scene,0,4.25,-6.12,7.1,.95,.18,mat(0x8f2118,.55));
  const signTex=texture(function(g,w,h){g.fillStyle="#a93424";g.fillRect(0,0,w,h);g.strokeStyle="#f3d19b";g.lineWidth=8;g.strokeRect(10,10,w-20,h-20);g.fillStyle="#fff0ce";g.textAlign="center";g.font="bold 58px Georgia";g.fillText("CƠM TẤM SÀI GÒN",w/2,78);g.font="bold 20px Arial";g.fillText("SƯỜN NƯỚNG  •  BÌ  •  CHẢ  •  TRỨNG",w/2,112);},1024,150);
  add(new THREE.PlaneGeometry(6.65,.72),new THREE.MeshBasicMaterial({map:signTex}),scene,0,4.25,-5.99,false);
  for(let i=0;i<11;i++)ball(scene,-3.1+i*.62,4.85,-5.95,.045,.045,.045,mat(0xffd48a,.2,0,{emissive:0xffa83c,emissiveIntensity:1.5}),12);
  for(let i=0;i<7;i++)box(scene,-6+i*2,4.38,-.15,1.95,.18,4.8,mat(i%2?0xf0dfc5:0x9f3428,.72));
  rod(scene,[-7,4.05,2.25],[-7,2.2,2.25],.055,M.darkWood);rod(scene,[7,4.05,2.25],[7,2.2,2.25],.055,M.darkWood);

  // Stainless service counter, polished glass case and food display.
  const cz=-2.05;
  box(scene,0,.82,cz,11.8,1.55,1.25,M.darkWood);box(scene,0,1.56,cz,12.05,.12,1.5,M.steel);box(scene,0,.35,cz+.64,11.7,.09,.035,M.steel);
  for(let x=-5.5;x<=5.5;x+=1.1)box(scene,x,.82,cz+.64,.035,1.28,.035,M.steel);
  for(let x=-5.2;x<=5.2;x+=1.3)box(scene,x,.82,cz+.655,.72,.62,.025,woodMat);
  box(scene,0,2.05,cz-.12,10.9,.035,1.25,M.steel);box(scene,0,2.52,cz-.66,10.9,.035,.035,M.steel);
  box(scene,-5.42,2.28,cz-.66,.035,.5,.035,M.steel);box(scene,5.42,2.28,cz-.66,.035,.5,.035,M.steel);
  const glass=new THREE.MeshPhysicalMaterial({color:0xe2f1f2,roughness:.08,metalness:.08,transmission:.48,transparent:true,opacity:.22,thickness:.18,side:THREE.DoubleSide});
  add(new THREE.BoxGeometry(10.75,.48,.018),glass,scene,0,2.28,cz-.64,false);
  for(let x=-4.4;x<=4.4;x+=2.2)box(scene,x,2.28,cz-.63,.025,.48,.025,M.steel);
  box(scene,0,2.03,cz-.65,10.8,.035,.035,M.steel);box(scene,0,2.53,cz-.65,10.8,.035,.035,M.steel);
  function displayPlate(x,z,type){
    const p=new THREE.Group();p.position.set(x,2.11,z);scene.add(p);cyl(p,0,.035,0,.34,.37,.07,M.cream,40);cyl(p,0,.075,0,.285,.29,.018,mat(0xfff9ec,.22),40);
    if(type==="rice"){ball(p,-.03,.14,-.01,.22,.105,.24,M.rice,32);for(let k=0;k<25;k++)ball(p,-.19+Math.random()*.32,.17+Math.random()*.045,-.18+Math.random()*.34,.018,.012,.025,M.cream,8);}
    else if(type==="pork"){for(let k=0;k<3;k++){const m=ball(p,-.12+k*.12,.13,(k%2)*.09-.06,.13,.055,.25,k===1?M.glaze:M.meat,20);m.rotation.z=-.22+k*.16;}}
    else if(type==="egg"){ball(p,0,.13,0,.23,.04,.24,M.eggWhite,32);ball(p,.02,.17,-.02,.095,.045,.095,M.yolk,28);}
    else{for(let k=0;k<16;k++){const a=k*2.4;ball(p,Math.cos(a)*.17,.13+(k%3)*.014,Math.sin(a)*.17,.035,.02,.06,type==="green"?M.green:type==="bi"?M.glaze:M.cucumber,10);}}
  }
  displayPlate(-4.7,-2.48,"rice");displayPlate(-3.35,-2.48,"pork");displayPlate(-2,-2.48,"egg");displayPlate(-.65,-2.48,"bi");displayPlate(.7,-2.48,"green");displayPlate(2.05,-2.48,"cucumber");displayPlate(3.4,-2.48,"pork");displayPlate(4.75,-2.48,"green");

  // Charcoal grill, glowing coals, pork cuts and animated flames.
  const grill=new THREE.Group();grill.position.set(-5.35,0,-1.3);scene.add(grill);box(grill,0,.78,0,1.45,.72,1.45,M.steelDark);box(grill,0,1.18,0,1.52,.12,1.5,M.black);
  for(let i=0;i<11;i++)rod(grill,[-.62+i*.124,1.27,-.62],[-.62+i*.124,1.27,.62],.018,M.steel);
  for(let i=0;i<3;i++){const m=ball(grill,-.35+i*.34,1.34,-.04+(i%2)*.2,.22,.07,.32,M.glaze,24);m.rotation.y=-.22+i*.2;}
  for(let i=0;i<8;i++)ball(grill,-.52+Math.random()*1.04,.62,-.5+Math.random(),.09,.06,.08,M.charcoal,10);
  const flameMat=new THREE.MeshStandardMaterial({color:0xff7a24,emissive:0xff4b0b,emissiveIntensity:2.3,transparent:true,opacity:.88});const flames=new THREE.Group();grill.add(flames);
  for(let i=0;i<8;i++){const f=add(new THREE.ConeGeometry(.1+Math.random()*.06,.35+Math.random()*.28,8),flameMat,flames,-.55+Math.random()*1.1,1.48+Math.random()*.15,-.45+Math.random()*.9);f.userData.seed=Math.random()*6;}
  const fireLight=new THREE.PointLight(0xff6a22,32,5,2);fireLight.position.set(-5.35,1.8,-1.3);scene.add(fireLight);animated.push({type:"fire",object:flames,light:fireLight});

  // Rice cooker, egg pan, steamer, topping trays and fish-sauce jars.
  const rice=new THREE.Group();rice.position.set(-2.75,0,-1.55);scene.add(rice);cyl(rice,0,1.05,0,.55,.62,.82,M.steel,40);cyl(rice,0,1.49,0,.59,.59,.09,M.steelDark,40);ball(rice,0,1.55,0,.16,.08,.16,M.steel,24);box(rice,.58,1.08,0,.2,.12,.45,M.black);
  for(let i=0;i<5;i++){const s=ball(rice,-.15+i*.075,1.8+i*.1,0,.07,.12,.07,mat(0xffffff,1,0,{transparent:true,opacity:.22}),12);smoke.push({mesh:s,baseY:s.position.y,phase:i*.8});}
  const wok=new THREE.Group();wok.position.set(-.75,0,-1.55);scene.add(wok);const pan=add(new THREE.SphereGeometry(.65,32,18,0,Math.PI*2,0,Math.PI*.52),M.steelDark,wok,0,1.05,0);pan.scale.y=.58;cyl(wok,0,.7,0,.5,.48,.12,M.black,32);ball(wok,.05,1.14,.02,.18,.045,.18,M.eggWhite,24);ball(wok,.08,1.18,.015,.075,.04,.075,M.yolk,24);rod(wok,[.55,1.08,0],[1.18,1.22,0],.045,M.darkWood);
  const steamer=new THREE.Group();steamer.position.set(.9,0,-1.55);scene.add(steamer);cyl(steamer,0,.96,0,.48,.5,.7,M.steel,32);cyl(steamer,0,1.34,0,.51,.51,.08,M.steelDark,32);ball(steamer,0,1.4,0,.11,.055,.11,M.steel,16);
  const toppings=new THREE.Group();toppings.position.set(2.65,0,-1.6);scene.add(toppings);const toppingMats=[M.glaze,M.cream,M.green,M.chili,M.cucumber];
  for(let i=0;i<5;i++){box(toppings,-1+i*.5,.95,0,.44,.18,.65,M.steel);for(let j=0;j<9;j++)ball(toppings,-1+i*.5+(Math.random()-.5)*.28,1.08,(Math.random()-.5)*.42,.07,.035,.07,toppingMats[i],12);}
  const sauce=new THREE.Group();sauce.position.set(4.7,0,-1.55);scene.add(sauce);for(let i=0;i<3;i++){cyl(sauce,-.38+i*.38,1.1,0,.13,.16,.42,mat(i===0?0x9c542d:i===1?0xc99b4d:0x6b3226,.25),24);cyl(sauce,-.38+i*.38,1.33,0,.14,.14,.045,M.cream,24);}

  // Hanging ladles and a chalkboard menu.
  for(let i=0;i<5;i++){rod(scene,[-4.4+i*.6,3.8,-5.95],[-4.4+i*.6,3.25,-5.95],.018,M.steel);const ladle=add(new THREE.TorusGeometry(.11,.018,8,18),M.steel,scene,-4.4+i*.6,3.2,-5.95);ladle.rotation.x=Math.PI/2;}
  box(scene,-5.25,3,-6.1,1.65,1.05,.08,M.darkWood);
  const menuTex=texture(function(g,w,h){g.fillStyle="#29231d";g.fillRect(0,0,w,h);g.strokeStyle="#dfc18f";g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);g.fillStyle="#ffe5b6";g.textAlign="center";g.font="bold 30px Georgia";g.fillText("THỰC ĐƠN",w/2,42);g.font="19px Arial";g.fillText("SƯỜN NƯỚNG",w/2,76);g.fillText("BÌ • CHẢ TRỨNG",w/2,106);},512,128);
  add(new THREE.PlaneGeometry(1.55,.95),new THREE.MeshBasicMaterial({map:menuTex}),scene,-5.25,3,-6.04,false);

  // Human models with facial features, clothing and small idle movements.
  function person(name,x,z,shirtColor,pantsColor,seated,facing,gender){
    const root=new THREE.Group();root.position.set(x,0,z);root.rotation.y=facing||0;scene.add(root);const shirt=mat(shirtColor,.82),pants=mat(pantsColor,.88);
    if(gender==="female"&&!seated){
      add(new THREE.CapsuleGeometry(.29,.46,5,10),shirt,root,0,1.55,0);
      const aoDai=add(new THREE.CylinderGeometry(.23,.43,1.28,24,1,false),shirt,root,0,.91,.015);aoDai.scale.z=.78;
      box(root,0,.94,.205,.12,1.16,.025,mat(0xf3e7d5,.88));
    }else{const torso=add(new THREE.CapsuleGeometry(.29,seated?.55:.66,5,10),shirt,root,0,seated?1.12:1.27,0);torso.rotation.z=seated?-.12:0;}
    if(gender==="male"&&!seated){const collar=mat(0xf4eee3,.85);const left=box(root,-.105,1.64,.205,.16,.12,.035,collar);left.rotation.z=-.35;const right=box(root,.105,1.64,.205,.16,.12,.035,collar);right.rotation.z=.35;box(root,0,1.35,.294,.025,.46,.018,mat(0xe8e0d3,.9));for(let by=1.48;by>=1.24;by-=.12)ball(root,0,by,.31,.018,.018,.012,M.black,8);}
    if(seated){rod(root,[-.14,.88,.02],[-.23,.36,.34],.105,pants);rod(root,[.14,.88,.02],[.24,.36,.34],.105,pants);}
    else{rod(root,[-.15,.75,0],[-.18,.12,.02],.12,pants);rod(root,[.15,.75,0],[.18,.12,.02],.12,pants);ball(root,-.18,.09,.08,.14,.07,.23,M.black,16);ball(root,.18,.09,.08,.14,.07,.23,M.black,16);}
    ball(root,0,2.02,0,.27,.34,.27,M.skin,28);ball(root,0,2.29,-.035,.285,.16,.29,M.hair,24);ball(root,-.24,2.05,-.015,.055,.12,.09,M.hair,14);ball(root,.24,2.05,-.015,.055,.12,.09,M.hair,14);if(gender==="female"){ball(root,-.255,1.83,-.005,.065,.25,.09,M.hair,16);ball(root,.255,1.83,-.005,.065,.25,.09,M.hair,16);}
    ball(root,-.095,2.055,.235,.026,.033,.018,M.black,12);ball(root,.095,2.055,.235,.026,.033,.018,M.black,12);ball(root,0,1.98,.265,.035,.045,.03,M.skin,12);
    const mouth=add(new THREE.TorusGeometry(.055,.009,6,14,Math.PI),mat(0x814638),root,0,1.91,.251);mouth.rotation.z=Math.PI;
    rod(root,[-.27,1.48,0],[-.53,1.12,.2],.105,shirt);rod(root,[.27,1.48,0],[.52,1.1,.2],.105,shirt);ball(root,-.53,1.1,.2,.105,.1,.1,M.skin,14);ball(root,.52,1.08,.2,.105,.1,.1,M.skin,14);
    if(name==="cook"){const apron=box(root,0,1.18,.28,.45,.72,.055,M.apron);apron.rotation.x=-.08;box(root,0,1.35,.32,.34,.035,.025,mat(0x8f3428));cyl(root,0,2.4,0,.32,.28,.11,M.cream,24);}
    animated.push({type:"person",object:root,phase:Math.random()*6.28});return root;
  }
  function stool(x,z,h){cyl(scene,x,h/2,z,.26,.29,h,M.red,24);cyl(scene,x,h,z,.31,.31,.075,M.red,24);for(let i=0;i<4;i++){const a=i*Math.PI/2;rod(scene,[x+Math.cos(a)*.18,.12,z+Math.sin(a)*.18],[x+Math.cos(a)*.25,h-.03,z+Math.sin(a)*.25],.025,M.black);}}
  function tableSet(x,z){cyl(scene,x,.9,z,.52,.55,.09,M.steel,32);cyl(scene,x,.45,z,.07,.07,.84,M.steelDark,16);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;stool(x+Math.cos(a)*.82,z+Math.sin(a)*.82,.47);}cyl(scene,x-.18,1.03,z,.075,.075,.18,mat(0x91b4a8,.15,.1,{transparent:true,opacity:.52}),20);cyl(scene,x+.18,1.01,z,.055,.055,.13,M.chili,18);}
  tableSet(-5.45,2);tableSet(5.4,1.7);tableSet(-2.6,4.2);
  person("cook",0,-4.15,0x55775c,0x363a38,false,0);person("customer",-5.45,1.15,0x426a86,0x35363b,true,Math.PI*.82);person("customer",5.35,.9,0x9a5543,0x34373c,true,-Math.PI*.82);person("customer",-2.6,3.55,0xd1b48e,0x42444a,true,Math.PI*.95);
  // Four randomly selected teacher-customers appear in the queue on each page load.
  // Captions are fictional, friendly in-game jokes rather than real quotations.
  const jokeBySubject = {
    "Toán": ["Ngon thì 10 điểm, dở thì 0 điểm!", "Tính tiền nhanh hơn giải phương trình!", "Bài toán khó, dĩa cơm thì hết veo!"],
    "Tiếng Anh": ["This rice is very delicious!", "One more plate, please!", "Ten points for the crispy pork!"],
    "Âm nhạc": ["Món này có nhịp điệu đỉnh!", "Ăn một miếng, ngân nga cả buổi.", "Vị ngon lên đúng nốt cao!"],
    "Ngữ văn": ["Miếng sườn kể chuyện bằng hương vị.", "Một dĩa cơm, ngàn lời khen.", "Tả món này chắc hết hai trang giấy!"],
    "Khoa học": ["Đói bụng + cơm tấm = vui vẻ!", "Thí nghiệm thành công: sạch dĩa!", "Nhiệt độ sườn nướng đạt chuẩn ngon!"]
  };
  const teacherPool = [
    { name: "Cô Huệ", subject: "Toán", shirt: 0x557c91, pants: 0x34383d },
    { name: "Thầy Quí", subject: "Tiếng Anh", shirt: 0x9a654b, pants: 0x45413c },
    { name: "Thầy Ti", subject: "Âm nhạc", shirt: 0x6d8059, pants: 0x34383d },
    { name: "Thầy Vũ", subject: "Tiếng Anh", shirt: 0xb49a78, pants: 0x48423b },
    { name: "Cô Oanh", subject: "Âm nhạc", shirt: 0x8b6d91, pants: 0x34383d },
    { name: "Cô Hà", subject: "Ngữ văn", shirt: 0x9a7257, pants: 0x45413c },
    { name: "Cô Hà", subject: "Tiếng Anh", shirt: 0x587c83, pants: 0x34383d },
    { name: "Thầy Công", subject: "Toán", shirt: 0x8d6547, pants: 0x48423b },
    { name: "Thầy Sơn", subject: "Toán", shirt: 0x647b91, pants: 0x34383d },
    { name: "Cô Trang", subject: "Khoa học", shirt: 0xb08a65, pants: 0x45413c },
    { name: "Cô Uyên", subject: "Khoa học", shirt: 0x66846e, pants: 0x34383d },
    { name: "Cô Trinh", subject: "Khoa học", shirt: 0x94716f, pants: 0x48423b },
    { name: "Cô Loan", subject: "Khoa học", shirt: 0x6b7894, pants: 0x34383d },
    { name: "Cô Trâm", subject: "Ngữ văn", shirt: 0xa27b91, pants: 0x45413c },
    { name: "Thầy Hổ", subject: "Khoa học", shirt: 0x7c7656, pants: 0x34383d },
    { name: "Cô Thương", subject: "Toán", shirt: 0x9b665b, pants: 0x48423b }
  ];
  const shuffledTeachers = teacherPool.slice();
  for (let i = shuffledTeachers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffledTeachers[i]; shuffledTeachers[i] = shuffledTeachers[j]; shuffledTeachers[j] = temp;
  }
  const queueSpots = [
    { x: 6.25, z: 5.0 }, { x: 6.25, z: 3.8 },
    { x: 6.25, z: 2.6 }, { x: 6.25, z: 1.4 }
  ];
  const dialogueBySubject = {
    "Toán": ["Cho cô một phần sườn nhiều cơm nhé!","Tính tiền nhớ tính đúng nha!","Hôm nay cô chấm quán 10 điểm."],
    "Tiếng Anh": ["Hello, cho thầy một dĩa đặc biệt!","Can I have extra nước mắm?","This is my favorite lunch!"],
    "Âm nhạc": ["Mùi sườn nướng nghe như nhạc hay vậy!","Cho thầy thêm một phần chả nhé!","Bếp hôm nay có nhịp điệu ghê."],
    "Ngữ văn": ["Một dĩa cơm thơm, đủ viết thành bài văn!","Cho cô thêm chút đồ chua nhé.","Hương vị này đúng là đáng nhớ."],
    "Khoa học": ["Cô xác nhận món này đạt chuẩn ngon!","Cho thầy kiểm tra chất lượng một dĩa.","Tỉ lệ sườn và cơm rất hợp lý!"]
  };
  const queuePeople = shuffledTeachers.slice(0, 4).map(function(teacher, index) {
    const jokes = jokeBySubject[teacher.subject] || ["Quán hôm nay đông khách quá!"];
    const lines = dialogueBySubject[teacher.subject] || ["Cho tôi một dĩa cơm tấm nhé!"];
    return Object.assign({}, teacher, queueSpots[index], { gender: teacher.name.startsWith("Cô ") ? "female" : "male", joke: jokes[Math.floor(Math.random() * jokes.length)], clickLine: lines[Math.floor(Math.random() * lines.length)] });
  });
  let activeNpcBubble = null;
  queuePeople.forEach(function(customer) {
    const npc=person("customer", customer.x, customer.z, customer.shirt, customer.pants, false, Math.PI, customer.gender);
    const hitTarget=add(new THREE.SphereGeometry(.52,16,12),new THREE.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false}),npc,0,1.38,.02,false);hitTarget.userData.npcCustomer=customer;npcClickables.push(hitTarget);
    const bubbleCanvas=document.createElement("canvas");bubbleCanvas.width=720;bubbleCanvas.height=190;const bubbleCtx=bubbleCanvas.getContext("2d");
    bubbleCtx.fillStyle="rgba(255,250,240,.98)";bubbleCtx.beginPath();bubbleCtx.roundRect(10,10,700,165,28);bubbleCtx.fill();bubbleCtx.strokeStyle="#9a5c36";bubbleCtx.lineWidth=7;bubbleCtx.stroke();
    bubbleCtx.textAlign="center";bubbleCtx.fillStyle="#70452d";bubbleCtx.font="bold 30px Arial";bubbleCtx.fillText(customer.name+" nói:",360,55);bubbleCtx.fillStyle="#302219";bubbleCtx.font="bold 34px Arial";bubbleCtx.fillText(customer.clickLine,360,118,650);
    bubbleCtx.fillStyle="#9a7154";bubbleCtx.font="19px Arial";bubbleCtx.fillText("NHẤN LẠI ĐỂ ĐÓNG",360,153);
    const bubbleTexture=new THREE.CanvasTexture(bubbleCanvas);bubbleTexture.colorSpace=THREE.SRGBColorSpace;const bubble=new THREE.Sprite(new THREE.SpriteMaterial({map:bubbleTexture,transparent:true,depthWrite:false}));bubble.position.set(customer.x,3.58,customer.z);bubble.scale.set(2.1,.56,1);bubble.visible=false;scene.add(bubble);customer.bubble=bubble;
    const tagCanvas = document.createElement("canvas"); tagCanvas.width = 640; tagCanvas.height = 190;
    const tagCtx = tagCanvas.getContext("2d");
    tagCtx.fillStyle = "rgba(35,23,16,.94)"; tagCtx.beginPath(); tagCtx.roundRect(8, 8, 624, 174, 22); tagCtx.fill();
    tagCtx.strokeStyle = "#efc58f"; tagCtx.lineWidth = 5; tagCtx.stroke();
    tagCtx.textAlign = "center"; tagCtx.fillStyle = "#ffe4b8"; tagCtx.font = "bold 39px Arial";
    tagCtx.fillText(customer.name + " · " + customer.subject, 320, 65);
    tagCtx.fillStyle = "#fff8e9"; tagCtx.font = "bold 27px Arial";
    tagCtx.fillText(customer.joke, 320, 125, 580);
    tagCtx.fillStyle = "#d9b995"; tagCtx.font = "16px Arial"; tagCtx.fillText("NHẤN VÀO ĐỂ NGHE KHÁCH NÓI", 320, 158);
    const tagTexture = new THREE.CanvasTexture(tagCanvas); tagTexture.colorSpace = THREE.SRGBColorSpace;
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTexture, transparent: true, depthWrite: false }));
    tag.position.set(customer.x, 2.92, customer.z); tag.scale.set(1.85, .55, 1); scene.add(tag);
  });
  const queueBoardCanvas = document.createElement("canvas"); queueBoardCanvas.width = 640; queueBoardCanvas.height = 150;
  const queueBoardCtx = queueBoardCanvas.getContext("2d");
  queueBoardCtx.fillStyle = "#8f3025"; queueBoardCtx.fillRect(0, 0, 640, 150);
  queueBoardCtx.strokeStyle = "#f2d4a5"; queueBoardCtx.lineWidth = 9; queueBoardCtx.strokeRect(10, 10, 620, 130);
  queueBoardCtx.fillStyle = "#fff0d1"; queueBoardCtx.textAlign = "center"; queueBoardCtx.font = "bold 58px Georgia"; queueBoardCtx.fillText("HÀNG CHỜ", 320, 94);
  const queueBoardTexture = new THREE.CanvasTexture(queueBoardCanvas); queueBoardTexture.colorSpace = THREE.SRGBColorSpace;
  const queueBoard = new THREE.Sprite(new THREE.SpriteMaterial({ map: queueBoardTexture, transparent: true }));
  queueBoard.position.set(6.15, 3.35, 3.2); queueBoard.scale.set(1.7, .4, 1); scene.add(queueBoard);

  const stations=[
    {id:"pork",title:"Vỉ than nướng sườn",desc:"Sườn đang xèo trên bếp than. Chọn nguyên liệu rồi kéo vào vỉ.",x:-5.35,z:-1.2},
    {id:"rice",title:"Nồi cơm tấm",desc:"Nồi cơm nóng đặt cạnh quầy, sẵn sàng cho mẻ mới.",x:-2.75,z:-1.55},
    {id:"egg",title:"Chảo gang ốp la",desc:"Chảo nóng để chiên trứng theo từng phần.",x:-.75,z:-1.55},
    {id:"cha",title:"Xửng hấp chả trứng",desc:"Khu hấp chả trứng, chờ đủ thời gian để chín.",x:.9,z:-1.55},
    {id:"bi",title:"Khay bì và topping",desc:"Bì, chả, đồ chua và các món ăn kèm trong khay inox.",x:2.65,z:-1.6},
    {id:"cuke",title:"Khu sơ chế rau",desc:"Dưa leo và ớt tươi được rửa, cắt và xếp khay.",x:4.2,z:-1.6},
    {id:"fish",title:"Khu pha nước mắm",desc:"Pha nước mắm chua ngọt rồi đặt lên quầy.",x:4.7,z:-1.55}
  ];
  const ringMat=new THREE.MeshBasicMaterial({color:0xffc477,transparent:true,opacity:.76,side:THREE.DoubleSide});
  stations.forEach(function(s){
    const ring=add(new THREE.RingGeometry(.35,.46,40),ringMat,scene,s.x,.035,s.z,false);ring.rotation.x=-Math.PI/2;ring.userData.stationId=s.id;clickable.push(ring);
    const target=add(new THREE.CylinderGeometry(.48,.48,.12,24),new THREE.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false}),scene,s.x,.12,s.z,false);target.userData.stationId=s.id;clickable.push(target);
    const c=document.createElement("canvas");c.width=512;c.height=96;const g=c.getContext("2d");g.fillStyle="rgba(30,20,14,.82)";g.beginPath();g.roundRect(6,6,500,84,24);g.fill();g.strokeStyle="#eab978";g.lineWidth=4;g.stroke();g.fillStyle="#fff0d9";g.font="bold 32px Arial";g.textAlign="center";g.fillText(s.title,256,60);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sprite.position.set(s.x,2.65,s.z);sprite.scale.set(1.6,.3,1);scene.add(sprite);
  });
  function selectStation(s){
    locationEl.textContent=s.title;descriptionEl.textContent=s.desc;
    stationButtons.forEach(function(b){b.classList.toggle("active",b.getAttribute("data-station")===s.id);});
    const recipe=document.querySelector('[data-recipe="'+s.id+'"]');if(recipe&&!recipe.disabled)recipe.click();else if(recipe)descriptionEl.textContent=s.desc+" Hết nguyên liệu cho mẻ này, hãy bổ sung kho trước.";
    const log=document.getElementById("cook-log");if(log)log.textContent=s.title+" · "+s.desc;
  }
  stationButtons.forEach(function(b){b.addEventListener("click",function(){const s=stations.find(v=>v.id===b.getAttribute("data-station"));if(s){selectStation(s);yaw=Math.atan2(s.x-camera.position.x,camera.position.z-s.z);updateLook();}});});
  function updateLook(){const dir=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));camera.lookAt(camera.position.clone().add(dir));const deg=(Math.round((yaw*180/Math.PI+360)%360)+360)%360;angleEl.textContent="HƯỚNG NHÌN "+String(deg).padStart(3,"0")+"°";compassEl.textContent=["N","NE","E","SE","S","SW","W","NW"][Math.round(deg/45)%8];}
  updateLook();
  host.addEventListener("pointerdown",function(e){if(e.target.closest("button"))return;dragging=true;lastX=e.clientX;lastY=e.clientY;moved=0;if(host.setPointerCapture)host.setPointerCapture(e.pointerId);});
  host.addEventListener("pointermove",function(e){if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;moved+=Math.abs(dx)+Math.abs(dy);yaw-=dx*.0048;pitch-=dy*.0037;pitch=Math.max(-.72,Math.min(.55,pitch));lastX=e.clientX;lastY=e.clientY;updateLook();});
  host.addEventListener("pointerup",function(e){if(!dragging)return;dragging=false;if(moved<7){const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(clickable.concat(npcClickables),false)[0];if(hit&&hit.object.userData.npcCustomer){const customer=hit.object.userData.npcCustomer;if(activeNpcBubble)activeNpcBubble.visible=false;if(activeNpcBubble!==customer.bubble){customer.bubble.visible=true;activeNpcBubble=customer.bubble;}else{activeNpcBubble=null;}}else if(hit&&hit.object.userData.stationId){const s=stations.find(v=>v.id===hit.object.userData.stationId);if(s)selectStation(s);}}});
  host.addEventListener("pointercancel",function(){dragging=false;});
  document.getElementById("fp-reset").addEventListener("click",function(){camera.position.copy(startPosition);yaw=0;pitch=-.035;updateLook();});
  document.addEventListener("keydown",function(e){const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){keys[k]=true;if(k.startsWith("arrow"))e.preventDefault();}});
  document.addEventListener("keyup",function(e){keys[e.key.toLowerCase()]=false;});
  document.querySelectorAll("[data-move]").forEach(function(b){const map={forward:"w",back:"s",left:"a",right:"d"};const k=map[b.getAttribute("data-move")];b.addEventListener("pointerdown",function(e){e.preventDefault();keys[k]=true;});["pointerup","pointerleave","pointercancel"].forEach(function(ev){b.addEventListener(ev,function(){keys[k]=false;});});});
  function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
  window.addEventListener("resize",resize);resize();loading.classList.add("done");window.setTimeout(function(){loading.style.display="none";},500);
  function animate(){
    const dt=Math.min(clock.getDelta(),.04);const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);const side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
    if(forward||side){const speed=2.7*dt;camera.position.x+=(Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed;camera.position.z+=(-Math.cos(yaw)*forward+Math.sin(yaw)*side)*speed;camera.position.x=Math.max(-6.25,Math.min(6.25,camera.position.x));camera.position.z=Math.max(-5.25,Math.min(9.5,camera.position.z));camera.position.y=1.68;updateLook();}
    const t=clock.elapsedTime;animated.forEach(function(a){if(a.type==="fire"){a.object.children.forEach(function(f,i){f.scale.y=.78+Math.sin(t*8+i*1.7)*.22;f.rotation.z=Math.sin(t*4+i)*.12;});a.light.intensity=26+Math.sin(t*12)*8;}else if(a.type==="person"){a.object.position.y=Math.sin(t*1.3+a.phase)*.018;a.object.rotation.y+=Math.sin(t*.7+a.phase)*.0007;}});
    smoke.forEach(function(s){const p=(t*.22+s.phase)% .85;s.mesh.position.y=s.baseY+p;s.mesh.material.opacity=.22*(1-p/.85);s.mesh.scale.setScalar(.8+p*.7);});renderer.render(scene,camera);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    renderer.setAnimationLoop(entry.isIntersecting ? animate : null);
  });
  visibility.observe(host);
  window.addEventListener("pagehide", function (event) {
    if (event.persisted) return;
    visibility.disconnect();
    renderer.setAnimationLoop(null);
    renderer.dispose();
  });
  console.info("Saigon 3D kitchen ready");
})();

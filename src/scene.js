/* ==========================================================================
   BODY AND SOUL HOLISTICS: 3D SCROLL STORY
   A cairn of polished river stones with a glowing orb of light above it.
   Scroll turns the camera around it, lifts the stones apart and lets them
   settle again. Reads the story progress that js/main.js publishes on
   window.BS_STORY.

   Source file. Build with:  npm run build   (bundles three.js into js/scene.js)
   ========================================================================== */
import {
  WebGLRenderer, Scene, PerspectiveCamera, ACESFilmicToneMapping, PMREMGenerator,
  DirectionalLight, PointLight, HemisphereLight, IcosahedronGeometry, SphereGeometry,
  PlaneGeometry, MeshPhysicalMaterial, MeshBasicMaterial, ShadowMaterial, Mesh, Group,
  Vector3, Color, BufferAttribute, BufferGeometry, Sprite, SpriteMaterial, CanvasTexture,
  Points, PointsMaterial, PCFShadowMap, AdditiveBlending, SRGBColorSpace
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

(function () {
  "use strict";

  var canvas = document.getElementById("stoneCanvas");
  var stage = document.getElementById("stage");
  if (!canvas || !stage) return;

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var story = window.BS_STORY || (window.BS_STORY = { p: 0, ch: 0 });

  /* ------------------------------------------------------------ renderer */
  var renderer;
  try {
    renderer = new WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    root.classList.add("no-webgl");
    return;
  }
  if (!renderer.getContext()) { root.classList.add("no-webgl"); return; }

  var small = Math.min(window.innerWidth, window.innerHeight) < 700;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.8));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  var scene = new Scene();
  var pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  var camera = new PerspectiveCamera(26, 1, 0.1, 100);

  /* ------------------------------------------------------------ noise */
  var perm = new Uint8Array(512);
  (function () {
    var p = [], i, j, t, s = 1337;
    for (i = 0; i < 256; i++) p[i] = i;
    for (i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; j = s % (i + 1); t = p[i]; p[i] = p[j]; p[j] = t; }
    for (i = 0; i < 512; i++) perm[i] = p[i & 255];
  })();
  function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function grad(h, x, y, z) {
    var u = (h & 15) < 8 ? x : y, v = (h & 15) < 4 ? y : ((h & 15) === 12 || (h & 15) === 14 ? x : z);
    return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
  }
  function noise(x, y, z) {
    var X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    var u = fade(x), v = fade(y), w = fade(z);
    var A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z, B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
    return lerp(
      lerp(lerp(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u), lerp(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u), lerp(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v),
      w);
  }

  /* ------------------------------------------------------------ stones */
  function stoneGeometry(seed, detail) {
    var g = new IcosahedronGeometry(1, detail);
    g.deleteAttribute("normal");
    g.deleteAttribute("uv");
    g = mergeVertices(g);
    var pos = g.attributes.position, v = new Vector3(), col = new Float32Array(pos.count * 3);
    for (var i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).normalize();
      var n1 = noise(v.x * 1.05 + seed, v.y * 1.05 + seed * 0.37, v.z * 1.05 - seed);
      var n2 = noise(v.x * 2.6 - seed, v.y * 2.6, v.z * 2.6 + seed * 1.7);
      var r = 1 + 0.09 * n1 + 0.025 * n2;
      v.multiplyScalar(r);
      pos.setXYZ(i, v.x, v.y, v.z);
      var m = 0.9 + 0.14 * noise(v.x * 1.8 + seed * 3, v.y * 1.8 + 7, v.z * 1.8 - seed);
      col[i * 3] = m; col[i * 3 + 1] = m * 0.995; col[i * 3 + 2] = m * 0.985;
    }
    g.setAttribute("color", new BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }

  var SPECKLE_HEAD = [
    "varying vec3 vObjPos;",
    "float bsH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }",
    "float bsN(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(mix(bsH(i), bsH(i + vec3(1,0,0)), f.x), mix(bsH(i + vec3(0,1,0)), bsH(i + vec3(1,1,0)), f.x), f.y),",
    "             mix(mix(bsH(i + vec3(0,0,1)), bsH(i + vec3(1,0,1)), f.x), mix(bsH(i + vec3(0,1,1)), bsH(i + vec3(1,1,1)), f.x), f.y), f.z); }"
  ].join("\n");

  function stoneMaterial(hex, speck) {
    var mat = new MeshPhysicalMaterial({
      color: new Color(hex), roughness: 0.46, metalness: 0, vertexColors: true,
      clearcoat: 0.35, clearcoatRoughness: 0.32, sheen: 0.15, sheenRoughness: 0.8, sheenColor: new Color(0xffffff)
    });
    mat.onBeforeCompile = function (shader) {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vObjPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjPos = position;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\n" + SPECKLE_HEAD)
        .replace("#include <color_fragment>", [
          "#include <color_fragment>",
          "float bsA = bsN(vObjPos * 42.0);",
          "float bsB = bsN(vObjPos * 7.0 + 3.0);",
          "float bsC = bsN(vObjPos * 64.0 + 11.0);",
          "diffuseColor.rgb *= 0.9 + 0.16 * bsB;",
          "diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.45, smoothstep(0.74, 0.9, bsA) * " + speck.toFixed(2) + ");",
          "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.95, 0.92), smoothstep(0.84, 0.96, bsC) * " + (speck * 0.5).toFixed(2) + ");"
        ].join("\n"))
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor *= 0.82 + 0.36 * bsN(vObjPos * 5.0 + 1.0);");
    };
    return mat;
  }

  var detail = small ? 22 : 34;
  var STONES = [
    { hex: 0x4b4743, s: [1.55, 0.6, 1.3], seed: 1.3, speck: 0.55 },
    { hex: 0xbdb2a2, s: [1.24, 0.52, 1.08], seed: 4.1, speck: 0.8 },
    { hex: 0x6e6861, s: [1.0, 0.45, 0.9], seed: 7.7, speck: 0.6 },
    { hex: 0xd9d0c2, s: [0.8, 0.38, 0.72], seed: 2.9, speck: 0.85 },
    { hex: 0x3a3835, s: [0.58, 0.3, 0.52], seed: 9.2, speck: 0.5 }
  ];

  var cairn = new Group();
  scene.add(cairn);
  var y = 0;
  STONES.forEach(function (d, i) {
    var mesh = new Mesh(stoneGeometry(d.seed, detail), stoneMaterial(d.hex, d.speck));
    mesh.scale.set(d.s[0], d.s[1], d.s[2]);
    y += (i === 0 ? d.s[1] * 0.86 : STONES[i - 1].s[1] * 0.86 + d.s[1] * 0.86);
    d.baseY = y;
    d.tilt = [(Math.sin(d.seed * 3.1) * 0.07), (Math.cos(d.seed * 2.3) * 0.07)];
    d.yaw = d.seed * 1.3;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    d.mesh = mesh;
    cairn.add(mesh);
  });
  var stackTop = y + STONES[STONES.length - 1].s[1];

  /* ------------------------------------------------------------ orb of light */
  function glowTexture(stops) {
    var c = document.createElement("canvas");
    c.width = c.height = 256;
    var x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    var t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }
  var orb = new Group();
  scene.add(orb);
  var orbCore = new Mesh(new SphereGeometry(0.24, 48, 32), new MeshBasicMaterial({ color: 0xfff4de, toneMapped: false }));
  orb.add(orbCore);
  var haloTex = glowTexture([[0, "rgba(255,246,226,1)"], [0.18, "rgba(255,222,160,.85)"], [0.45, "rgba(255,196,120,.28)"], [1, "rgba(255,190,110,0)"]]);
  var halo = new Sprite(new SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, toneMapped: false }));
  halo.scale.set(2.2, 2.2, 1);
  orb.add(halo);
  var haloWide = new Sprite(new SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.35 }));
  haloWide.scale.set(5, 5, 1);
  orb.add(haloWide);
  var orbLight = new PointLight(0xffc982, 6, 9, 1.7);
  orb.add(orbLight);

  /* ------------------------------------------------------------ light, floor, dust */
  scene.add(new HemisphereLight(0xfff6ea, 0x8f8576, 0.55));
  var key = new DirectionalLight(0xfff0de, 2.3);
  key.position.set(4.5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  var sc = key.shadow.camera;
  sc.left = -6; sc.right = 6; sc.top = 9; sc.bottom = -4; sc.near = 1; sc.far = 25;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 5;
  scene.add(key);
  var rim = new DirectionalLight(0xe3ebff, 0.9);
  rim.position.set(-6, 5, -7);
  scene.add(rim);

  var floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  var aoTex = glowTexture([[0, "rgba(40,34,28,.55)"], [0.45, "rgba(40,34,28,.2)"], [1, "rgba(40,34,28,0)"]]);
  var ao = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, toneMapped: false }));
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.005;
  ao.scale.set(4.2, 3.4, 1);
  scene.add(ao);

  var DUST = small ? 60 : 110;
  var dustPos = new Float32Array(DUST * 3), dustSeed = new Float32Array(DUST);
  for (var di = 0; di < DUST; di++) {
    dustPos[di * 3] = (Math.random() - 0.5) * 7;
    dustPos[di * 3 + 1] = Math.random() * 6;
    dustPos[di * 3 + 2] = (Math.random() - 0.5) * 5;
    dustSeed[di] = Math.random() * 10;
  }
  var dustGeo = new BufferGeometry();
  dustGeo.setAttribute("position", new BufferAttribute(dustPos, 3));
  var dust = new Points(dustGeo, new PointsMaterial({
    size: 0.05, map: glowTexture([[0, "rgba(255,240,215,1)"], [0.4, "rgba(255,225,180,.5)"], [1, "rgba(255,220,170,0)"]]),
    transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0.2, toneMapped: false
  }));
  scene.add(dust);

  /* ------------------------------------------------------------ scroll keyframes
     p: story progress. az/el: camera angle (deg). d: distance. ex: how far the
     stones lift apart. glow: orb brightness. lift: orb height. dim: studio lights
     down for the Soul chapter. ox/oy: where the cairn sits on screen (fraction). */
  var KEYS = [
    { p: 0.00, az: 14,  el: 8,  d: 17.0, ty: 2.45, ex: 0.0,  glow: 0.75, lift: 0.0, dim: 0, ox: 0.2,  oy: 0.02 },
    { p: 0.12, az: 34,  el: 10, d: 17.0, ty: 2.45, ex: 0.05, glow: 0.75, lift: 0.0, dim: 0, ox: 0.2,  oy: 0.02 },
    { p: 0.27, az: 96,  el: 6,  d: 21.0, ty: 3.4,  ex: 0.9,  glow: 0.8,  lift: 0.4, dim: 0, ox: 0.21, oy: 0.0 },
    { p: 0.38, az: 128, el: 8,  d: 21.0, ty: 3.5,  ex: 1.0,  glow: 0.8,  lift: 0.5, dim: 0, ox: 0.21, oy: 0.0 },
    { p: 0.50, az: 196, el: 3,  d: 15.5, ty: 2.3,  ex: 0.22, glow: 0.5,  lift: 0.1, dim: 0, ox: 0.2,  oy: 0.02 },
    { p: 0.60, az: 222, el: 5,  d: 15.5, ty: 2.3,  ex: 0.18, glow: 0.5,  lift: 0.1, dim: 0, ox: 0.2,  oy: 0.02 },
    { p: 0.72, az: 288, el: 14, d: 18.5, ty: 3.3,  ex: 0.5,  glow: 1.9,  lift: 0.9, dim: 1, ox: -0.2, oy: 0.0 },
    { p: 0.83, az: 318, el: 16, d: 18.5, ty: 3.4,  ex: 0.55, glow: 2.1,  lift: 1.0, dim: 1, ox: -0.2, oy: 0.0 },
    { p: 0.93, az: 360, el: 9,  d: 17.5, ty: 2.5,  ex: 0.0,  glow: 0.95, lift: 0.0, dim: 0, ox: 0.2,  oy: 0.02 },
    { p: 1.00, az: 372, el: 9,  d: 17.5, ty: 2.5,  ex: 0.0,  glow: 0.95, lift: 0.0, dim: 0, ox: 0.2,  oy: 0.02 }
  ];
  var FIELDS = ["az", "el", "d", "ty", "ex", "glow", "lift", "dim", "ox", "oy"];
  function smooth(t) { return t * t * (3 - 2 * t); }
  function sample(p) {
    var a = KEYS[0], b = KEYS[KEYS.length - 1];
    for (var i = 0; i < KEYS.length - 1; i++) {
      if (p >= KEYS[i].p && p <= KEYS[i + 1].p) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    }
    var t = b.p === a.p ? 0 : smooth((p - a.p) / (b.p - a.p)), out = {};
    FIELDS.forEach(function (f) { out[f] = a[f] + (b[f] - a[f]) * t; });
    return out;
  }

  /* ------------------------------------------------------------ sizing */
  var W = 1, H = 1, layout = "wide";
  function resize() {
    W = Math.max(1, canvas.clientWidth);
    H = Math.max(1, canvas.clientHeight);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    layout = W / H < 1.15 ? "tall" : "wide";
    camera.updateProjectionMatrix();
    if (reduced) render(0);
  }

  /* ------------------------------------------------------------ pointer parallax */
  var mx = 0, my = 0, smx = 0, smy = 0;
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", function (e) {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  /* ------------------------------------------------------------ frame */
  var sp = story.p || 0, visible = true, last = performance.now(), clock = 0;
  var target = new Vector3();

  function render(dt) {
    clock += dt;
    var t = clock;
    sp += ((story.p || 0) - sp) * (reduced ? 1 : Math.min(1, dt * 4.2));
    smx += (mx - smx) * Math.min(1, dt * 2.5);
    smy += (my - smy) * Math.min(1, dt * 2.5);
    var k = sample(sp);

    /* stones */
    var ex = k.ex;
    STONES.forEach(function (d, i) {
      var m = d.mesh, bob = reduced ? 0 : Math.sin(t * 0.9 + i * 1.3) * (0.006 + 0.05 * ex);
      m.position.set(
        Math.sin(i * 2.1 + 0.4) * 0.28 * ex,
        d.baseY + ex * (0.25 + i * 0.38) + bob,
        Math.cos(i * 1.7) * 0.2 * ex
      );
      m.rotation.set(d.tilt[0] + ex * (i % 2 ? 0.22 : -0.18), d.yaw + ex * i * 0.35 + (reduced ? 0 : t * 0.02 * ex), d.tilt[1] + ex * (i % 2 ? -0.12 : 0.16));
    });

    /* orb */
    var breathe = reduced ? 1 : 1 + Math.sin(t * 1.15) * 0.06;
    var orbY = stackTop + 0.95 + ex * 1.6 + k.lift + (reduced ? 0 : Math.sin(t * 0.8) * 0.05);
    orb.position.set(0, orbY, 0);
    orbCore.scale.setScalar(breathe * (0.9 + k.glow * 0.12));
    halo.material.opacity = Math.min(1, 0.55 + k.glow * 0.3);
    halo.scale.setScalar((1.8 + k.glow * 0.7) * breathe);
    haloWide.material.opacity = 0.15 + k.glow * 0.22;
    haloWide.scale.setScalar((3.6 + k.glow * 1.6) * breathe);
    orbLight.intensity = 3 + k.glow * 9;

    /* light and atmosphere */
    key.intensity = 2.3 * (1 - k.dim * 0.72);
    scene.environmentIntensity = 0.55 * (1 - k.dim * 0.6);
    rim.intensity = 0.9 * (1 - k.dim * 0.3);
    floor.material.opacity = 0.16 * (1 - k.dim * 0.5);
    ao.material.opacity = (1 - ex * 0.55) * (1 - k.dim * 0.4);
    ao.scale.set(4.2 + ex * 1.2, 3.4 + ex * 1.0, 1);
    dust.material.opacity = 0.12 + k.dim * 0.75;
    if (!reduced) {
      var arr = dustGeo.attributes.position.array;
      for (var i = 0; i < DUST; i++) {
        arr[i * 3 + 1] += dt * (0.08 + (dustSeed[i] % 1) * 0.12);
        arr[i * 3] += Math.sin(t * 0.4 + dustSeed[i]) * dt * 0.05;
        if (arr[i * 3 + 1] > 6.5) arr[i * 3 + 1] = 0;
      }
      dustGeo.attributes.position.needsUpdate = true;
    }

    /* camera */
    var tall = layout === "tall";
    var az = (k.az + smx * 5) * Math.PI / 180;
    var el = (k.el + smy * 2.5) * Math.PI / 180;
    var dist = k.d * (tall ? 1.42 : 1);
    var cy = k.ty;
    target.set(0, cy, 0);
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, cy + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(target);
    var ox = tall ? 0 : k.ox, oy = tall ? k.oy - 0.2 : k.oy;
    camera.setViewOffset(W, H, -ox * W, -oy * H, W, H);

    renderer.render(scene, camera);
  }

  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (visible && !document.hidden) render(dt);
    if (!reduced) requestAnimationFrame(loop);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { rootMargin: "100px" }).observe(stage);
  }
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener("resize", resize);

  resize();
  render(0.016);
  canvas.classList.add("is-ready");
  root.classList.add("webgl-ready");
  if (!reduced) requestAnimationFrame(loop);
})();

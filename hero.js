/* EFFIQ — Hero sculpture.
   Parametric glass-and-metal architectural form, cinematic graphite
   atmosphere. Real-time Three.js; degrades to a static CSS gradient
   and to a single still frame under prefers-reduced-motion. */
import * as THREE from "three";

const host = document.getElementById("hero-visual");
if (host) init(host);

function init(host) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    return; // CSS gradient fallback remains
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x131314, 11, 30);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0.6, 2.9, 13.2);

  /* ---- environment: dark room, warm horizon slit, cool ceiling ---- */
  const envScene = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.SphereGeometry(50, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x070708, side: THREE.BackSide })
  );
  envScene.add(room);
  const strip = (color, intensity, w, h, pos, rotY = 0) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    m.material.color.multiplyScalar(intensity);
    m.position.set(...pos);
    m.rotation.y = rotY;
    envScene.add(m);
  };
  strip(0xffd9a6, 7.0, 26, 2.6, [6, 2.2, -18]);          // warm horizon band
  strip(0xffe8c8, 5.0, 2.2, 14, [-12, 5, -6], 0.9);       // warm vertical rim
  strip(0xdfe9f2, 4.6, 20, 7.0, [-10, 12, -8], 0.5);      // cool upper light
  strip(0xe8edf2, 2.6, 10, 12, [12, 8, 4], -1.1);         // cool side panel
  strip(0x9aa2aa, 2.2, 30, 4.0, [0, 9, 14], Math.PI);     // rear neutral
  strip(0xdfe6ec, 3.4, 18, 6.0, [-2, 7.5, 19], Math.PI);  // frontal cool sheen
  strip(0xffe0b4, 3.0, 16, 2.8, [5, 2.4, 17], Math.PI);   // frontal warm wash
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envMap;

  /* ---- lights ---- */
  scene.add(new THREE.AmbientLight(0x141518, 1.2));
  const key = new THREE.DirectionalLight(0xffe2bc, 2.4);
  key.position.set(7, 3.2, -5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xaec4d6, 0.75);
  fill.position.set(-7, 9, 5);
  scene.add(fill);
  const frontKey = new THREE.DirectionalLight(0xf5ead6, 3.4);   // camera-side satin sheen
  frontKey.position.set(2, 5, 16);
  scene.add(frontKey);
  const frontFill = new THREE.DirectionalLight(0xcdd8e2, 1.3);
  frontFill.position.set(-6, 4, 12);
  scene.add(frontFill);

  /* ---- materials ---- */
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x2b2f34, metalness: 0, roughness: 0.06,
    transmission: 0.55, thickness: 1.8, ior: 1.45,
    attenuationColor: 0x5a6670, attenuationDistance: 5.0,
    clearcoat: 1.0, clearcoatRoughness: 0.14,
    envMapIntensity: 3.4, side: THREE.DoubleSide
  });
  const darkMetal = new THREE.MeshPhysicalMaterial({
    color: 0x1a1b1d, metalness: 1.0, roughness: 0.18,
    clearcoat: 0.6, clearcoatRoughness: 0.22, envMapIntensity: 2.2
  });

  /* ---- parametric glass blade ---- */
  function bladeGeo(H, W, bend, sweep, twist, segs = 56, wsegs = 8) {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const y = t * H;
      const cx = bend * Math.sin(t * Math.PI * 0.85);
      const cz = sweep * (1 - Math.cos(t * Math.PI * 0.5));
      const w = W * (1 - 0.62 * t) * (0.35 + 0.65 * Math.sin(Math.min(t * 3.2, Math.PI * 0.5)));
      const a = twist * t;
      for (let j = 0; j <= wsegs; j++) {
        const s = (j / wsegs - 0.5) * w;
        pos.push(cx + Math.cos(a) * s, y, cz + Math.sin(a) * s);
        uv.push(j / wsegs, t);
      }
    }
    for (let i = 0; i < segs; i++)
      for (let j = 0; j < wsegs; j++) {
        const r1 = i * (wsegs + 1) + j, r2 = (i + 1) * (wsegs + 1) + j;
        idx.push(r1, r2, r1 + 1, r2, r2 + 1, r1 + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  const sculpture = new THREE.Group();

  const blade1 = new THREE.Mesh(bladeGeo(6.9, 2.9, 1.55, -0.8, 0.5), glass);
  blade1.position.set(2.0, 0, -0.7);
  blade1.rotation.y = -0.42;
  sculpture.add(blade1);

  const blade2 = new THREE.Mesh(bladeGeo(5.1, 2.2, 1.1, 0.65, -0.65), glass);
  blade2.position.set(-1.4, 0, 0.9);
  blade2.rotation.y = 0.55;
  sculpture.add(blade2);

  const blade3 = new THREE.Mesh(bladeGeo(3.6, 1.7, 0.75, -0.45, 0.8), glass);
  blade3.position.set(3.6, 0, 1.4);
  blade3.rotation.y = -1.05;
  sculpture.add(blade3);

  /* dark crystalline towers */
  const tower1 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.95, 6.2, 5, 1), darkMetal);
  tower1.position.set(0.1, 3.1, -1.6);
  tower1.rotation.set(0.03, 0.6, -0.05);
  sculpture.add(tower1);

  const tower2 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.6, 3.3, 4, 1), darkMetal);
  tower2.position.set(-2.8, 1.65, -0.3);
  tower2.rotation.set(-0.04, 1.2, 0.06);
  sculpture.add(tower2);

  sculpture.scale.setScalar(0.7);
  sculpture.position.set(0.3, 0, 0);
  scene.add(sculpture);

  /* ---- ground: dark mirror ---- */
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(34, 64),
    new THREE.MeshStandardMaterial({
      color: 0x0a0a0b, metalness: 0.45, roughness: 0.5, envMapIntensity: 0.25
    })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  /* ---- horizon glow backdrop ---- */
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 512; glowCanvas.height = 128;
  const g2 = glowCanvas.getContext("2d");
  g2.fillStyle = "#131314";
  g2.fillRect(0, 0, 512, 128);
  const grad = g2.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "rgba(19,19,20,0)");
  grad.addColorStop(0.55, "rgba(190,155,110,0.16)");
  grad.addColorStop(0.72, "rgba(240,205,150,0.36)");
  grad.addColorStop(0.85, "rgba(190,155,110,0.12)");
  grad.addColorStop(1, "rgba(19,19,20,0)");
  g2.fillStyle = grad;
  g2.fillRect(0, 0, 512, 128);
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 3.4),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowCanvas) })
  );
  glow.position.set(5, 1.25, -20);
  scene.add(glow);

  /* ---- interaction & loop ---- */
  let targetRot = 0, targetCamX = 0;
  if (!reduced) {
    window.addEventListener("pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      targetRot = nx * 0.14;
      targetCamX = nx * 0.5;
    }, { passive: true });
  }

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.6 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  size();
  new ResizeObserver(size).observe(host);

  let visible = true;
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(host);

  window.__hero = { scene, camera, renderer, sculpture, THREE }; // tuning/debug handle

  const clock = new THREE.Clock();
  function frame() {
    if (visible) {
      const t = clock.getElapsedTime();
      sculpture.rotation.y += ((t * 0.03 + targetRot) - sculpture.rotation.y) * 0.04;
      camera.position.x += (0.6 + targetCamX - camera.position.x) * 0.05;
      camera.lookAt(0.7, 2.2, 0);
      renderer.render(scene, camera);
    }
    if (!reduced) requestAnimationFrame(frame);
  }
  camera.lookAt(0.7, 2.2, 0);
  if (reduced) {
    renderer.render(scene, camera); // one still frame
  } else {
    requestAnimationFrame(frame);
  }
}

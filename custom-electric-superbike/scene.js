import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// Normalize loaded model to fit target height with bottom-center pivot
function normalizeAndGroundModel(root, targetHeight = 2.4) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetHeight / maxDim;
  root.scale.multiplyScalar(scale);

  root.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(root);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);
  root.position.x -= scaledCenter.x;
  root.position.z -= scaledCenter.z;
  root.position.y -= scaledBox.min.y;
}

function buildProceduralCenterpiece(type, accentHex) {
  const root = new THREE.Group();
  const accentCol = new THREE.Color(accentHex || "#38BDF8");

  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x161B26,
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14
  });
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xE2E8F0,
    metalness: 0.96,
    roughness: 0.12,
    clearcoat: 1.0
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: accentCol,
    emissive: accentCol,
    emissiveIntensity: 1.35,
    roughness: 0.2
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: accentCol,
    metalness: 0.1,
    roughness: 0.08,
    transmission: 0.72,
    thickness: 0.45,
    ior: 1.5
  });

  if (type === "superbike") {
    // Sleek sculpted electric superbike silhouette (PBR chassis + turbine wheels + aero blade)
    const wheelGeo = new THREE.TorusGeometry(0.56, 0.14, 24, 64);
    const rimGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.16, 28);
    rimGeo.rotateX(Math.PI / 2);

    [-1.18, 1.18].forEach((xPos) => {
      const w = new THREE.Mesh(wheelGeo, carbonMat);
      w.position.set(xPos, 0.7, 0);
      root.add(w);
      const rim = new THREE.Mesh(rimGeo, chromeMat);
      rim.position.set(xPos, 0.7, 0);
      root.add(rim);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.025, 12, 48), glowMat);
      ring.position.set(xPos, 0.7, 0.09);
      root.add(ring);
    });

    const chassis = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.75, 16, 32), carbonMat);
    chassis.rotation.z = Math.PI / 2.25;
    chassis.position.set(0, 1.18, 0);
    root.add(chassis);

    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), glassMat);
    canopy.scale.set(1.9, 0.58, 0.72);
    canopy.position.set(0.28, 1.48, 0);
    root.add(canopy);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.06, 0.52), glowMat);
    blade.position.set(0.05, 1.12, 0);
    blade.rotation.z = -0.14;
    root.add(blade);
  } else if (type === "jewellery_ring") {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.18, 32, 96), chromeMat);
    band.position.y = 1.25;
    band.rotation.x = Math.PI / 3;
    root.add(band);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.025, 16, 80), glowMat);
    halo.position.y = 1.25;
    halo.rotation.y = Math.PI / 4;
    root.add(halo);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), glassMat);
    gem.position.set(0, 2.02, 0);
    root.add(gem);
  } else if (type === "architectural_pavilion") {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, 0.24, 48), carbonMat);
    plinth.position.y = 0.12;
    root.add(plinth);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 1.65, 6), glassMat);
    core.position.y = 1.06;
    root.add(core);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.85, 0.42), chromeMat);
      fin.position.set(Math.cos(a) * 1.1, 1.1, Math.sin(a) * 1.1);
      fin.rotation.y = -a;
      root.add(fin);
    }
    const crown = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.04, 16, 64), glowMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 2.02;
    root.add(crown);
  } else {
    // Sleek faceted kinetic sculpture + orbital gyro rings
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.68, 0.22, 160, 28), carbonMat);
    knot.position.y = 1.3;
    root.add(knot);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), glassMat);
    core.position.y = 1.3;
    root.add(core);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.03, 18, 84), glowMat);
    ring1.position.y = 1.3;
    ring1.rotation.x = Math.PI / 3;
    root.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.025, 18, 84), chromeMat);
    ring2.position.y = 1.3;
    ring2.rotation.y = Math.PI / 3;
    root.add(ring2);
  }

  // Ground reflection disc
  const stageDisc = new THREE.Mesh(
    new THREE.RingGeometry(1.42, 1.48, 64),
    glowMat
  );
  stageDisc.rotation.x = -Math.PI / 2;
  stageDisc.position.y = 0.02;
  root.add(stageDisc);

  normalizeAndGroundModel(root, 2.4);
  return { root, glowMat, accentCol };
}

export async function initStudioScene(config, onStatus) {
  const canvas = document.getElementById("studio-3d-canvas");
  if (!canvas) return null;

  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(2.4, 1.9, 5.2);

  // PMREM studio environment (Poly Haven CC0 1K HDRI if cached locally, else RoomEnvironment)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  let envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  envScene.dispose();

  const hdriPath = config?.assets?.hdri_path || "";
  if (hdriPath) {
    new RGBELoader().load(
      hdriPath,
      (hdrTex) => {
        hdrTex.mapping = THREE.EquirectangularReflectionMapping;
        const nextRT = pmrem.fromEquirectangular(hdrTex);
        scene.environment = nextRT.texture;
        envRT.dispose();
        envRT = nextRT;
        hdrTex.dispose();
      },
      undefined,
      () => { /* keep RoomEnvironment cleanly */ }
    );
  }

  // Three-point studio lighting
  const hemi = new THREE.HemisphereLight(0xE2E8F0, 0x0B0F1A, 0.85);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xFFFFFF, 2.4);
  keyLight.position.set(4.5, 6.2, 4.0);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(config?.themes?.[0]?.accent || "#38BDF8", 6.5, 18);
  rimLight.position.set(-3.2, 2.8, -2.5);
  scene.add(rimLight);

  // Separate interaction pivot from loaded model transforms
  const stagePivot = new THREE.Group();
  stagePivot.position.set(0.65, -0.95, 0);
  scene.add(stagePivot);

  const built = buildProceduralCenterpiece(
    config?.centerpiece_type || "kinetic_monolith",
    config?.themes?.[0]?.accent || "#38BDF8"
  );
  stagePivot.add(built.root);

  const glbPath = config?.assets?.glb_path || "";
  if (glbPath) {
    const loader = new GLTFLoader();
    loader.load(
      glbPath,
      (gltf) => {
        if (gltf?.scene) {
          stagePivot.clear();
          normalizeAndGroundModel(gltf.scene, 2.5);
          stagePivot.add(gltf.scene);
          onStatus?.("cc0_glb_loaded");
        }
      },
      undefined,
      () => {
        onStatus?.("procedural_pbr_fallback");
      }
    );
  } else {
    onStatus?.("procedural_pbr_ready");
  }

  // Responsive ResizeObserver
  const syncSize = () => {
    const w = Math.max(canvas.clientWidth || window.innerWidth, 1);
    const h = Math.max(canvas.clientHeight || window.innerHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.x = w < 820 ? 0.2 : 1.65;
    camera.updateProjectionMatrix();
    stagePivot.position.x = w < 820 ? 0.0 : 0.85;
  };
  syncSize();
  const ro = new ResizeObserver(syncSize);
  ro.observe(canvas);

  // Pointer drag inertia + scroll targets
  const orbitState = { azimuth: -0.35, elevation: 0.26, radius: 5.0, targetAzimuth: -0.35, targetRadius: 5.0 };
  let dragging = false;
  let prevX = 0;

  canvas.addEventListener("pointerdown", (e) => { dragging = true; prevX = e.clientX; });
  window.addEventListener("pointerup", () => { dragging = false; });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - prevX;
    prevX = e.clientX;
    orbitState.targetAzimuth += dx * 0.008;
  }, { passive: true });

  let paused = false;
  let contextLost = false;
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    contextLost = true;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    contextLost = false;
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      paused = !entries[0]?.isIntersecting;
    }, { threshold: 0.02 });
    io.observe(canvas);
  }

  const clock = new THREE.Clock();
  const renderLoop = () => {
    if (paused || contextLost) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!prefersReduced && !dragging) {
      orbitState.targetAzimuth += dt * 0.22;
    }
    orbitState.azimuth += (orbitState.targetAzimuth - orbitState.azimuth) * 0.08;
    orbitState.radius += (orbitState.targetRadius - orbitState.radius) * 0.08;

    camera.position.x = Math.sin(orbitState.azimuth) * orbitState.radius + (window.innerWidth < 820 ? 0.0 : -0.75);
    camera.position.z = Math.cos(orbitState.azimuth) * orbitState.radius;
    camera.position.y = 1.2 + Math.sin(orbitState.elevation) * 1.4;
    camera.lookAt(window.innerWidth < 820 ? 0.0 : 0.75, 0.2, 0);

    renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(renderLoop);

  return {
    setAccentColor(hex) {
      try {
        const col = new THREE.Color(hex);
        rimLight.color.copy(col);
        built.glowMat.color.copy(col);
        built.glowMat.emissive.copy(col);
      } catch (_) {}
    },
    setScrollProgress(p) {
      const clamped = Math.max(0, Math.min(1, p));
      orbitState.elevation = 0.22 + clamped * 0.38;
      orbitState.targetRadius = 5.1 - Math.sin(clamped * Math.PI) * 0.95;
      stagePivot.rotation.y = clamped * Math.PI * 1.2;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    }
  };
}

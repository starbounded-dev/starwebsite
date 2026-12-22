import * as THREE from "three";
import { aimAt, BALL_RADIUS, roll, type Ball } from "./ball";
import letters from "./letters.json";

const GAP = 0.3;
const DEPTH = 0.42;
/** The visitor has the light until they have been still for this long. */
const IDLE_AFTER = 5000;

type Command = [string, ...number[]];

/** Outlines are Mona Sans Bold at its wide end (SIL Open Font License), saved as path commands. */
function letterGeometry(letter: string) {
  const path = new THREE.ShapePath();
  for (const [type, ...p] of (letters as unknown as Record<string, Command[]>)[letter]) {
    if (type === "M") path.moveTo(p[0], p[1]);
    else if (type === "L") path.lineTo(p[0], p[1]);
    else if (type === "Q") path.quadraticCurveTo(p[0], p[1], p[2], p[3]);
    else path.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
  }
  return new THREE.ExtrudeGeometry(path.toShapes(), {
    depth: DEPTH, curveSegments: 14, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 2,
  });
}

function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d")!;
  const glow = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  glow.addColorStop(0, "rgba(255,190,120,.6)");
  glow.addColorStop(0.16, "rgba(255,150,80,.3)");
  glow.addColorStop(0.45, "rgba(255,130,70,.12)");
  glow.addColorStop(1, "rgba(255,120,60,0)");
  c.fillStyle = glow;
  c.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

/**
 * The home page's opening: LUXENGINE standing on the ground, lit by a ball the
 * visitor moves. Sets --horizon on `host`, so the CSS sky meets the ground.
 * Throws if WebGL is unavailable. Returns a function that removes everything.
 */
export function createLightScene(host: HTMLElement, canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const fog = new THREE.Fog("#5a6cc8", 1, 100);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 200);

  const groundMaterial = new THREE.MeshStandardMaterial({ color: "#54506e", roughness: 0.82, transparent: true });
  // The ground fades out with distance instead of taking a fog colour, so the CSS sky shows through.
  groundMaterial.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <fog_fragment>",
      "gl_FragColor.a = 1. - smoothstep(fogNear, fogFar, vFogDepth);",
    );
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  scene.add(new THREE.HemisphereLight("#8ea2ff", "#1a1c44", 0.55));
  const moon = new THREE.DirectionalLight("#93a8ff", 1.15);
  moon.position.set(-6, 9, 8);
  scene.add(moon);

  const letterMaterial = new THREE.MeshStandardMaterial({ color: "#f1efff", roughness: 0.5 });
  const geometries = new Map([..."LUXENGI"].map((letter) => [letter, letterGeometry(letter)]));
  const word = new THREE.Group();
  scene.add(word);
  let half = 5;
  let top = 2;

  function setWord(rows: string[]) {
    word.clear();
    half = 0;
    rows.forEach((text, index) => {
      const row = new THREE.Group();
      let x = 0;
      for (const letter of text) {
        const geometry = geometries.get(letter)!;
        geometry.computeBoundingBox();
        const { min, max } = geometry.boundingBox!;
        const mesh = new THREE.Mesh(geometry, letterMaterial);
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.position.x = x - min.x;
        x += max.x - min.x + GAP;
        row.add(mesh);
      }
      row.position.set(-(x - GAP) / 2, (rows.length - 1 - index) * 1.98, -DEPTH / 2);
      half = Math.max(half, x / 2);
      word.add(row);
    });
    top = new THREE.Box3().setFromObject(word).max.y;
  }

  const orb = new THREE.Group();
  scene.add(orb);
  const ballGeometry = new THREE.SphereGeometry(BALL_RADIUS, 48, 32);
  const ballMaterial = new THREE.MeshBasicMaterial({ color: "#ffe2b8", fog: false, toneMapped: false });
  orb.add(new THREE.Mesh(ballGeometry, ballMaterial));
  const glow = glowTexture();
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
  );
  halo.scale.setScalar(3.4);
  orb.add(halo);
  const lamp = new THREE.PointLight("#ffa565", 38, 0, 1.75);
  lamp.castShadow = true;
  lamp.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
  lamp.shadow.bias = -0.0006;
  lamp.shadow.normalBias = 0.03;
  lamp.shadow.radius = 5;
  lamp.shadow.camera.near = BALL_RADIUS + 0.02;
  orb.add(lamp);

  let narrow: boolean | undefined;
  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (narrow !== camera.aspect < 0.8) {
      narrow = camera.aspect < 0.8;
      setWord(narrow ? ["LUX", "ENGINE"] : ["LUXENGINE"]);
    }
    const distance = (half * (narrow ? 1.17 : 1.15)) / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    camera.position.set(0, narrow ? 1.5 : 1.15, distance);
    camera.lookAt(0, narrow ? 4.7 : 2.3, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    fog.near = distance + 6;
    fog.far = distance + 130;
    const horizon = new THREE.Vector3(0, 0, -4000).project(camera);
    host.style.setProperty("--horizon", `${((1 - horizon.y) * 50).toFixed(2)}%`);
  }

  const ball: Ball = { x: -3, z: 2, vx: 0, vz: 0 };
  let target = { x: -3, z: 2 };
  let touched = -Infinity;
  const ray = new THREE.Raycaster();
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const face = new THREE.Plane(new THREE.Vector3(0, 0, 1), -DEPTH / 2);
  const hit = new THREE.Vector3();

  function point(event: PointerEvent) {
    const box = host.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2),
      camera,
    );
    // Pointing at a letter lights it from the front. Pointing at the sky sends the ball behind the word.
    if (ray.ray.intersectPlane(face, hit) && hit.y > 0 && hit.y < top && Math.abs(hit.x) < half) hit.z = 1.1;
    else if (!ray.ray.intersectPlane(floor, hit) || hit.z < -5) hit.z = -2.2;
    target = aimAt(hit, half, narrow ? 5 : 4.2);
    touched = performance.now();
    host.dataset.moved = "";
  }

  let frame = 0;
  let last = 0;
  let slow = 0;
  let onScreen = true;
  function loop(now: number) {
    frame = 0;
    const elapsed = last ? now - last : 0;
    last = now;
    if (!reduced.matches && now - touched > IDLE_AFTER)
      target = { x: Math.sin(now / 3125 - 0.9) * half * 0.62, z: 2.3 + Math.cos(now / 2000) * 0.7 };
    roll(ball, target, half, elapsed / 1000);
    orb.position.set(ball.x, BALL_RADIUS + 0.01, ball.z);
    // In front, the glow spills over the ground. Behind, the letters must hide it.
    halo.material.depthTest = ball.z < 0;
    renderer.render(scene, camera);

    // A device that can't keep up gets fewer pixels and a smaller shadow, once.
    slow = elapsed > 24 && elapsed < 250 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 45 && ratio > 1) {
      ratio = 1;
      slow = 0;
      lamp.shadow.mapSize.setScalar(512);
      lamp.shadow.map?.dispose();
      lamp.shadow.map = null;
      resize();
    }
    wake();
  }
  function wake() {
    if (!frame && onScreen) frame = requestAnimationFrame(loop);
  }

  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    last = 0;
    wake();
  });
  visibility.observe(host);
  host.addEventListener("pointermove", point);
  host.addEventListener("pointerdown", point);
  resize();
  wake();

  return () => {
    onScreen = false;
    cancelAnimationFrame(frame);
    sizes.disconnect();
    visibility.disconnect();
    host.removeEventListener("pointermove", point);
    host.removeEventListener("pointerdown", point);
    for (const geometry of [...geometries.values(), ground.geometry, ballGeometry]) geometry.dispose();
    for (const material of [letterMaterial, groundMaterial, ballMaterial, halo.material]) material.dispose();
    glow.dispose();
    lamp.dispose();
    renderer.dispose();
  };
}

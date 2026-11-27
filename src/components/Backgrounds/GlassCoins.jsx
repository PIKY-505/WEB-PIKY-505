import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  SMAAEffect,
  VignetteEffect,
  ChromaticAberrationEffect,
  ToneMappingEffect,
} from "postprocessing";
import { DEFAULT_GLASS_COINS_CONFIG } from "./defaults/glassCoins";

const TAU = Math.PI * 2;
const COIN_RADIUS = 3; // world radius per unit of `size`
const CAM_Z = 10;
const VIEW = Math.tan(THREE.MathUtils.degToRad(20)); // half-height per unit depth (fov 40)
const SPARKS = 600;

// Coin profile (x = radius, y = height) revolved around Y: a thick puck with a straight
// side wall, a small chamfer and a shallow recessed face inside a raised lip.
function coinGeometry(thickness) {
  const h = thickness / 2;
  const b = Math.min(0.035, h * 0.25);
  const pts = [
    [0, h * 0.86],
    [0.84, h * 0.86],
    [0.88, h],
    [1 - b, h],
    [1, h - b],
    [1, -h + b],
    [1 - b, -h],
    [0.88, -h],
    [0.84, -h * 0.86],
    [0, -h * 0.86],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  // Lathe winds from bottom to top. Its smooth normals blend across the sharp corners,
  // bending the flat faces like a lens (they read as grey, solid discs); flat-shading
  // keeps the faces truly flat and gives the rim a cut-glass facet.
  const geo = new THREE.LatheGeometry(pts.reverse(), 72).toNonIndexed();
  geo.computeVertexNormals();
  return geo;
}

// Clear glass as a shader rather than MeshPhysicalMaterial transmission: transmission
// can't see other transparent objects (coins/dust behind went missing, faces read as
// solid grey) and its point-light/env hot spots flashed the bloom on every flip.
// Here: a faint body, Fresnel-weighted reflections of a fake studio (soft sky + light
// strips) and a glowing side wall. Brightness is bounded, so no flashes.
// Premultiplied blend: reflections at full strength, background dimmed by alpha.
function glassMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTint: { value: new THREE.Color() },
      uLight: { value: new THREE.Color() },
      uF0: { value: 0.04 }, // base reflectance, from IOR
      uFrost: { value: 0.04 },
      uGlow: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      varying float vRim;
      varying vec2 vLocal;
      void main() {
        vRim = 1.0 - abs(normal.y); // lathe axis is Y: 1 on the side wall, 0 on the faces
        vLocal = position.xz;
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTint;
      uniform vec3 uLight;
      uniform float uF0;
      uniform float uFrost;
      uniform float uGlow;
      varying vec3 vN;
      varying vec3 vV;
      varying float vRim;
      varying vec2 vLocal;
      void main() {
        vec3 N = normalize(vN);
        vec3 V = normalize(vV);
        if (dot(N, V) < 0.0) N = -N; // back faces of the double-sided body
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fres = uF0 + (1.0 - uF0) * pow(1.0 - ndv, 5.0);

        // fake studio: soft overhead sky + two strip lights; frost widens/softens them
        // a flat face reflects one direction everywhere, so a strip would light the whole
        // coin at once (a flash); bending R across the face makes the glint sweep instead
        vec3 R = normalize(reflect(-V, N) + vec3(vLocal.x, vLocal.y, 0.0) * 0.45);
        float sky = smoothstep(-0.3, 1.0, R.y);
        float w = 0.04 + uFrost * 0.5;
        float strips = smoothstep(1.0 - w, 1.0, sin(R.x * 5.0 + R.y * 2.0) * 0.5 + 0.5)
                     + 0.6 * smoothstep(1.0 - w, 1.0, sin(R.y * 7.0 - 1.3) * 0.5 + 0.5);
        vec3 env = uLight * (0.1 * sky + 0.8 * strips);

        vec3 col = uTint * (0.08 + uFrost * 0.25)          // tinted body (milkier when frosted)
                 + env * (0.05 + 0.95 * fres)                // reflections
                 + uLight * strips * 0.12;                   // glints even face-on
        // the thin side wall is allowed past the bloom threshold (it's the glow); the
        // faces stay capped so a turning coin never flashes as a whole
        vec3 wall = mix(uLight, uTint, 0.3) * vRim * (0.5 + 0.9 * pow(1.0 - ndv, 2.0)) * uGlow;
        float alpha = clamp(0.1 + uFrost * 0.4 + fres * 0.45, 0.0, 1.0);
        gl_FragColor = vec4(min(col, vec3(0.95)) + min(wall, vec3(1.4)), alpha);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
}

// Soft light blobs far behind the coins, seen through the glass.
function backdropTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, 512, 256);
  [
    [120, 70, 110, 0.9],
    [390, 180, 130, 0.7],
    [260, 120, 60, 0.5],
    [450, 40, 70, 0.4],
  ].forEach(([x, y, r, a]) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(255,255,255,${a})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 256);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function sparkTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.5)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const rand = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const smooth = (x) => x * x * (3 - 2 * x);
const edgeFade = (u) => smooth(Math.min(1, u / 0.12, (1 - u) / 0.12));
const lerp = (a, b, t) => a + (b - a) * t;

const gridShape = (n) => {
  const cols = Math.ceil(Math.sqrt(n * 1.8));
  return [cols, Math.ceil(n / cols)];
};
const gridGap = (cols, rows) => Math.min(2.6, 14 / cols, 8 / rows);

// Largest coin radius at which neighbours in a pattern don't overlap (diameter ~84% of
// their spacing). Stream and vortex stack in depth on purpose, so they're unlimited.
function maxRadius(pattern, n) {
  switch (pattern) {
    case "ring":
      return ((TAU * 3.42) / n) * 0.42; // 3.42 ≈ rms of the 4.2 x 2.4 ellipse
    case "helix":
      return (16 / n) * 0.55;
    case "wave":
      return (12 / Math.max(1, n - 1)) * 0.42;
    case "grid":
      return gridGap(...gridShape(n)) * 0.42;
    case "float":
      return Math.sqrt(91 / n) * 0.4; // 13 x 7 area shared out
    default:
      return Infinity;
  }
}

// Position, yaw (flip) and scale factor of coin i at time t, per pattern.
// `fit` (<1 on narrow screens) pulls everything horizontally into view.
function layout(pattern, i, n, t, fit, out) {
  const u = (i / n + t * 0.04) % 1; // looping progress for travelling patterns
  out.fade = 1;
  out.roll = 0.25;
  switch (pattern) {
    case "ring": {
      const a = TAU * (i / n) + t * 0.25;
      out.p.set(Math.cos(a) * 4.2, Math.sin(a) * 2.4, Math.sin(a) * 1.2 - 1);
      out.yaw = a * 2;
      break;
    }
    case "helix": {
      const a = u * TAU * 2 + t * 0.6;
      out.p.set(lerp(-8, 8, u), Math.cos(a) * 1.8, Math.sin(a) * 1.8 - 1);
      out.yaw = a;
      out.fade = edgeFade(u);
      break;
    }
    case "wave": {
      const x = n > 1 ? (i / (n - 1) - 0.5) * 12 : 0;
      const a = x * 0.6 + t * 1.5;
      out.p.set(x, Math.sin(a) * 1.3, Math.cos(a) * 0.8 - 1);
      out.yaw = a;
      break;
    }
    case "grid": {
      const [cols, rows] = gridShape(n);
      const c = i % cols;
      const r = Math.floor(i / cols);
      const gap = gridGap(cols, rows);
      out.p.set((c - (cols - 1) / 2) * gap, ((rows - 1) / 2 - r) * gap, -2);
      out.yaw = t * 1.2 + (c + r) * 0.5;
      out.roll = 0;
      break;
    }
    case "vortex": {
      const a = u * TAU * 1.5 + i;
      const radius = lerp(6, 0.4, u);
      out.p.set(Math.cos(a) * radius, Math.sin(a) * radius * 0.7, lerp(2, -12, u));
      out.yaw = a * 2;
      out.fade = edgeFade(u);
      break;
    }
    case "float": {
      const s = i + 1;
      out.p.set(
        // stratified spread (even coverage, still looks random)
        lerp(-6.5, 6.5, (i + 0.2 + rand(s, 1) * 0.6) / n),
        lerp(-3.5, 3.5, (i * 0.618 + rand(s, 2) * 0.2) % 1) + Math.sin(t * 0.6 + s) * 0.35,
        lerp(-6, 1, rand(s, 3)),
      );
      out.yaw = t * 0.4 + rand(s, 4) * TAU;
      out.roll = Math.sin(t * 0.3 + s) * 0.5;
      break;
    }
    default: {
      // stream: far top-left to near bottom-right, placed in screen space so the
      // diagonal stays centred despite perspective
      const z = lerp(-6, 2, u);
      const d = CAM_Z - z;
      out.p.set(lerp(-1.05, 1.05, u) * VIEW * d * 1.7, lerp(0.85, -0.85, u) * VIEW * d, z);
      out.yaw = u * Math.PI * 1.5 + i * 0.35;
      out.fade = edgeFade(u);
    }
  }
  out.p.x *= fit;
}

export default function GlassCoins(props) {
  const p = { ...DEFAULT_GLASS_COINS_CONFIG, ...props };
  const containerRef = useRef(null);
  const live = useRef(p); // read by the render loop without rebuilding the scene
  live.current = p;
  const sceneRef = useRef(null);

  // Scene setup: rebuilt only when geometry/instance count changes.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    } catch {
      return; // no WebGL: the black container stays as background
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    // Tone mapping happens in the composer (ToneMappingEffect): the renderer's own is
    // skipped for render targets, which let raw HDR highlights blow up the bloom.
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, CAM_Z);

    // No point lights: their mirror-like hot spots flashed the bloom on every flip.
    // Light comes from the glass shader's fake studio.

    const backTex = backdropTexture();
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 26),
      new THREE.MeshBasicMaterial({ map: backTex }),
    );
    backdrop.position.z = -20;
    scene.add(backdrop);

    // Dust rising behind and between the coins; the brightest motes catch the bloom
    const sparkPos = new Float32Array(SPARKS * 3);
    for (let i = 0; i < SPARKS; i++) {
      sparkPos[i * 3] = (rand(i, 7) - 0.5) * 26;
      sparkPos[i * 3 + 1] = (rand(i, 8) - 0.5) * 16;
      sparkPos[i * 3 + 2] = lerp(-12, 4, rand(i, 9));
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    const sparkTex = sparkTexture();
    const sparkMat = new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.12,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparks);

    const n = Math.max(1, Math.round(p.count));
    const geo = coinGeometry(p.thickness);
    const glass = glassMaterial();
    const coins = new THREE.InstancedMesh(geo, glass, n);
    coins.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    coins.frustumCulled = false; // instances move outside the base bounds
    scene.add(coins);

    const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
    const bloom = new BloomEffect({
      intensity: 0.9,
      luminanceThreshold: 0.75,
      luminanceSmoothing: 0.25,
      mipmapBlur: true,
      radius: 0.8,
    });
    // postprocessing allows one convolution effect per pass, hence three passes
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new EffectPass(camera, new SMAAEffect()));
    composer.addPass(
      new EffectPass(
        camera,
        bloom,
        new VignetteEffect({ offset: 0.3, darkness: 0.6 }),
        new ToneMappingEffect(), // AgX: soft highlight roll-off instead of hard white
      ),
    );
    composer.addPass(
      new EffectPass(
        camera,
        new ChromaticAberrationEffect({
          offset: new THREE.Vector2(0.0009, 0.0009),
          radialModulation: true,
          modulationOffset: 0.2,
        }),
      ),
    );

    sceneRef.current = { glass, bloom, backdrop, sparkMat };

    const resize = () => {
      if (!containerRef.current) return; // observer can fire after unmount
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // --- Hover / click spin ---
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2(9, 9); // off-screen until the pointer moves
    let pointerDirty = false;
    let clicked = false;
    let dir = 1;
    const overUi = (e) => e.target.closest?.("button, a, input, select, textarea, [role=dialog]");
    const onMove = (e) => {
      const r = container.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      if (Math.abs(x - ndc.x) > 0.001) dir = x > ndc.x ? 1 : -1; // spin the way the cursor swipes
      ndc.set(x, -((e.clientY - r.top) / r.height) * 2 + 1);
      pointerDirty = !overUi(e);
    };
    const onDown = (e) => {
      if (overUi(e)) return;
      onMove(e);
      clicked = true;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);

    const spinVel = new Float32Array(n);
    const spinAng = new Float32Array(n);
    let hovered = -1;

    const dummy = new THREE.Object3D();
    dummy.rotation.order = "YXZ";
    const slot = { p: new THREE.Vector3(), yaw: 0, roll: 0, fade: 1 };
    let time = 0;
    let spinAngle = 0;
    let last = performance.now();
    let raf = 0;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (document.hidden) return;
      const cfg = live.current;
      time += dt * cfg.speed;
      spinAngle += dt * cfg.spin;

      const fit = Math.min(1, camera.aspect / 1.6);
      const scale = Math.min(cfg.size * COIN_RADIUS, maxRadius(cfg.pattern, n)); // no overlaps
      const decay = Math.exp(-dt * 1.1);
      for (let i = 0; i < n; i++) {
        layout(cfg.pattern, i, n, time, fit, slot);
        spinAng[i] += spinVel[i] * dt;
        spinVel[i] *= decay;
        dummy.position.copy(slot.p);
        // slight downward tilt: face-on coins catch the "sky" gradient, not a flat mirror
        dummy.rotation.set(Math.PI / 2 + 0.15, slot.yaw + spinAngle + spinAng[i], slot.roll);
        dummy.scale.setScalar(scale * Math.max(slot.fade, 0.0001));
        dummy.updateMatrix();
        coins.setMatrixAt(i, dummy.matrix);
      }

      if (cfg.interactive && (pointerDirty || clicked)) {
        coins.computeBoundingSphere(); // instances moved: refresh before raycasting
        raycaster.setFromCamera(ndc, camera);
        const hit = raycaster.intersectObject(coins)[0];
        const id = hit ? hit.instanceId : -1;
        if (id >= 0 && id !== hovered) spinVel[id] += 7 * dir;
        if (id >= 0 && clicked) spinVel[id] += 22 * dir;
        hovered = id;
        container.style.cursor = id >= 0 ? "pointer" : "";
      }
      pointerDirty = clicked = false;

      // dust drifts upward and wraps around
      for (let i = 0; i < SPARKS; i++) {
        const y = sparkPos[i * 3 + 1] + dt * cfg.speed * (0.25 + rand(i, 5) * 0.5);
        sparkPos[i * 3 + 1] = y > 8 ? -8 : y;
      }
      sparkGeo.attributes.position.needsUpdate = true;

      coins.instanceMatrix.needsUpdate = true;
      composer.render(dt);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      composer.dispose();
      geo.dispose();
      glass.dispose();
      backdrop.geometry.dispose();
      backdrop.material.dispose();
      backTex.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      sparkTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      sceneRef.current = null;
    };
  }, [p.count, p.thickness]);

  // Cheap material/light updates: no rebuild while dragging sliders.
  useEffect(() => {
    const s = sceneRef.current;
    if (!s) return;
    s.glass.uniforms.uTint.value.set(p.glassColor);
    s.glass.uniforms.uLight.value.set(p.lightColor);
    s.glass.uniforms.uF0.value = ((p.ior - 1) / (p.ior + 1)) ** 2;
    s.glass.uniforms.uFrost.value = p.frost;
    s.glass.uniforms.uGlow.value = p.glow;
    s.bloom.intensity = 0.9 * p.glow;
    s.sparkMat.color.set(p.lightColor);
    s.backdrop.material.color.set(p.lightColor).multiplyScalar(0.14);
  }, [p.glassColor, p.lightColor, p.ior, p.frost, p.glow, p.count, p.thickness]);

  return <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />;
}

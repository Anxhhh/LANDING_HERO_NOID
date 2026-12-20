import * as THREE from 'three';

const CHAPTERS = [
  { id: 'hero', label: 'ARRIVAL', code: '01', altitude: '0.4 KM' },
  { id: 'identity', label: 'IDENTITY', code: '02', altitude: '18.2 KM' },
  { id: 'links', label: 'SIGNAL', code: '03', altitude: '64.0 KM' },
  { id: 'portfolio', label: 'PORTFOLIO', code: '04', altitude: '142.5 KM' },
  { id: 'storefront', label: 'STOREFRONT', code: '05', altitude: '290.0 KM' },
  { id: 'connect', label: 'ORBIT', code: '06', altitude: '480.0 KM' },
];

export { CHAPTERS };

const planetVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalPosition;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vLocalPosition = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const planetFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uSunDir;
  uniform vec3 uCrimson;
  uniform vec3 uDeepRed;
  uniform vec3 uHotCore;

  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalPosition;
  varying vec2 vUv;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec3(1.7, -2.3, 0.9);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    vec3 L = normalize(uSunDir);

    vec3 samplePos = normalize(vLocalPosition) * 3.1 + vec3(uTime * 0.012, 0.0, 0.0);
    float mare = fbm(samplePos);
    float craters = fbm(samplePos * 3.4 - vec3(mare * 1.4));
    float fineDetail = fbm(samplePos * 9.5);

    float surfaceMask = smoothstep(0.32, 0.72, mare * 0.78 + craters * 0.35);
    float ridges = smoothstep(0.45, 0.85, fineDetail);

    // Illumination from behind / upper-right to match the eclipse hero art
    float ndotl = dot(N, L);
    float lit = smoothstep(-0.32, 0.68, ndotl);
    float terminator = smoothstep(-0.35, 0.12, ndotl) * (1.0 - smoothstep(0.12, 0.65, ndotl));

    // Fresnel rim for blazing eclipse crescent
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.1);
    float razorRim = pow(1.0 - max(dot(N, V), 0.0), 7.5);

    vec3 darkBasalt = vec3(0.018, 0.008, 0.012);
    vec3 midMare = mix(uDeepRed * 0.42, uCrimson * 0.92, surfaceMask);
    vec3 highLit = mix(midMare, uHotCore, ridges * 0.55 * lit);

    vec3 color = mix(darkBasalt, highLit, lit * 0.92);
    // Subtle dark-side volcanic ember veins
    float veins = smoothstep(0.68, 0.84, craters) * (1.0 - lit) * 0.24;
    color += uDeepRed * veins;

    // Terminator crimson scattering
    color += uCrimson * terminator * (0.28 + surfaceMask * 0.34);

    // Eclipse rim light (strongest along upper/outer edge)
    float rimMask = smoothstep(-0.45, 0.85, N.y * 0.65 + dot(N, L) * 0.45 + 0.35);
    color += uCrimson * fresnel * (0.75 + 0.85 * rimMask);
    color += vec3(1.0, 0.46, 0.42) * razorRim * (0.55 + 0.75 * rimMask);

    // Subtle scroll-reactive pulse
    color += uCrimson * (0.04 * sin(uTime * 1.4) * uScroll) * fresnel;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const haloVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const haloFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float d = length(centered);
    // Ring corona peaking right outside planet radius (~0.56 in plane space)
    float outerGlow = exp(-max(d - 0.50, 0.0) * 4.4) * smoothstep(0.32, 0.56, d);
    float innerEclipse = smoothstep(0.46, 0.54, d);
    float horizonBoost = smoothstep(-0.4, 0.6, centered.y);
    float pulse = 0.94 + 0.06 * sin(uTime * 1.3);

    float alpha = outerGlow * innerEclipse * (0.55 + 0.45 * horizonBoost) * uIntensity * pulse;
    vec3 col = mix(vec3(0.95, 0.14, 0.19), vec3(1.0, 0.42, 0.40), smoothstep(0.62, 0.48, d));
    gl_FragColor = vec4(col * alpha * 1.35, clamp(alpha, 0.0, 1.0));
  }
`;

function terrainHeight(x, z) {
  // Deterministic multi-ridge procedural lunar mountain heightfield
  const r1 = Math.sin(x * 0.24 + 0.4) * Math.cos(z * 0.21 - 0.2);
  const r2 = Math.abs(Math.sin(x * 0.52 - z * 0.31 + 1.1));
  const r3 = Math.abs(Math.cos(x * 1.15 + z * 0.88 - 0.7));
  const r4 = Math.sin(x * 2.4 + z * 2.1) * 0.18;

  // Keep a central canyon/valley slightly lower so the planet dominates the horizon
  const valley = Math.pow(Math.min(Math.abs(x) / 14.0, 1.0), 1.45) * 1.45;
  const ridge = (1.0 - r2) * 1.85 + (1.0 - r3) * 0.55 + r1 * 0.75 + r4;
  return ridge * (0.55 + valley * 0.65) - 1.9;
}

export function createOrbitScene(container) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setClearColor(0x030405, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040507, 0.022);

  const camera = new THREE.PerspectiveCamera(
    46,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    180
  );
  camera.position.set(0, 1.6, 16.5);

  // Lighting for the lunar terrain ridges
  const ambientLight = new THREE.AmbientLight(0x1b1e26, 0.85);
  scene.add(ambientLight);

  const moonRimLight = new THREE.DirectionalLight(0xe5eaf2, 2.1);
  moonRimLight.position.set(-10, 12, 6);
  scene.add(moonRimLight);

  const eclipseBackLight = new THREE.DirectionalLight(0xf32330, 3.2);
  eclipseBackLight.position.set(2, 4.5, -14);
  scene.add(eclipseBackLight);

  const planetPointGlow = new THREE.PointLight(0xff2334, 42, 48, 1.7);
  planetPointGlow.position.set(0, 2.5, -11);
  scene.add(planetPointGlow);

  // --- 1. THE CRIMSON ECLIPSE PLANET ---
  const planetGroup = new THREE.Group();
  planetGroup.position.set(0, 1.8, -14.5);
  scene.add(planetGroup);

  const planetUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.32, 0.52, -0.78).normalize() },
    uCrimson: { value: new THREE.Color('#f32330') },
    uDeepRed: { value: new THREE.Color('#6a040e') },
    uHotCore: { value: new THREE.Color('#ff5965') },
  };

  const planetGeo = new THREE.SphereGeometry(6.8, 96, 96);
  const planetMat = new THREE.ShaderMaterial({
    vertexShader: planetVertexShader,
    fragmentShader: planetFragmentShader,
    uniforms: planetUniforms,
  });
  const planetMesh = new THREE.Mesh(planetGeo, planetMat);
  planetGroup.add(planetMesh);

  // Volumetric Eclipse Corona Halo
  const haloUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 1.05 },
  };
  const haloGeo = new THREE.PlaneGeometry(24.5, 24.5);
  const haloMat = new THREE.ShaderMaterial({
    vertexShader: haloVertexShader,
    fragmentShader: haloFragmentShader,
    uniforms: haloUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.set(0, 0, -0.35);
  planetGroup.add(haloMesh);

  // --- 2. DUAL LUMINOUS ORBITAL RINGS & SATELLITE NODES ---
  const ringsGroup = new THREE.Group();
  planetGroup.add(ringsGroup);

  const ringOneGeo = new THREE.TorusGeometry(9.6, 0.022, 16, 220);
  const ringOneMat = new THREE.MeshBasicMaterial({
    color: 0xff2433,
    transparent: true,
    opacity: 0.58,
  });
  const ringOne = new THREE.Mesh(ringOneGeo, ringOneMat);
  ringOne.rotation.set(Math.PI * 0.42, -0.38, 0.25);
  ringsGroup.add(ringOne);

  const ringTwoGeo = new THREE.TorusGeometry(11.8, 0.016, 16, 220);
  const ringTwoMat = new THREE.MeshBasicMaterial({
    color: 0xff5a66,
    transparent: true,
    opacity: 0.34,
  });
  const ringTwo = new THREE.Mesh(ringTwoGeo, ringTwoMat);
  ringTwo.rotation.set(Math.PI * 0.48, 0.42, -0.22);
  ringsGroup.add(ringTwo);

  const ringThreeGeo = new THREE.TorusGeometry(14.5, 0.01, 12, 220);
  const ringThreeMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.14,
  });
  const ringThree = new THREE.Mesh(ringThreeGeo, ringThreeMat);
  ringThree.rotation.set(Math.PI * 0.37, 0.15, 0.55);
  ringsGroup.add(ringThree);

  // Orbiting NOID Satellite Beacons along the rings
  const beacons = [];
  const beaconGeo = new THREE.SphereGeometry(0.11, 16, 16);
  const beaconHaloGeo = new THREE.SphereGeometry(0.28, 16, 16);
  for (let i = 0; i < 6; i++) {
    const isPrimary = i % 2 === 0;
    const nodeGroup = new THREE.Group();
    const coreMat = new THREE.MeshBasicMaterial({
      color: isPrimary ? 0xff3b47 : 0xffffff,
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xf32330,
      transparent: true,
      opacity: 0.28,
    });
    nodeGroup.add(new THREE.Mesh(beaconGeo, coreMat));
    nodeGroup.add(new THREE.Mesh(beaconHaloGeo, glowMat));
    const targetRing = i < 3 ? ringOne : ringTwo;
    targetRing.add(nodeGroup);
    beacons.push({
      mesh: nodeGroup,
      radius: i < 3 ? 9.6 : 11.8,
      angle: (i / 6) * Math.PI * 2,
      speed: (i < 3 ? 0.14 : -0.1) * (0.85 + (i % 3) * 0.15),
    });
  }

  // --- 3. DISPLACED LUNAR BASALT RIDGE HORIZON ---
  const terrainWidth = 54;
  const terrainDepth = 30;
  const terrainGeo = new THREE.PlaneGeometry(terrainWidth, terrainDepth, 160, 96);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = terrainHeight(x, z);
    posAttr.setY(i, y);

    // Subtle vertex coloring: obsidian in valleys, cool silver-grey on crisp high ridges
    const ridgeShade = THREE.MathUtils.clamp((y + 1.8) / 3.4, 0, 1);
    const c = 0.05 + ridgeShade * 0.24;
    colors[i * 3] = c + (z < -4 ? 0.06 * (1 - ridgeShade) : 0);
    colors[i * 3 + 1] = c * 0.96;
    colors[i * 3 + 2] = c * 1.02;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.14,
    flatShading: true,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.position.set(0, -1.65, 2.5);
  scene.add(terrainMesh);

  // Subtle crimson horizon glow plane behind the ridge
  const horizonGlowGeo = new THREE.PlaneGeometry(48, 8);
  const horizonGlowMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        float xFade = 1.0 - smoothstep(0.0, 0.5, abs(vUv.x - 0.5));
        float yFade = exp(-abs(vUv.y - 0.35) * 4.5);
        float alpha = xFade * yFade * 0.42;
        gl_FragColor = vec4(0.95, 0.13, 0.19, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const horizonGlow = new THREE.Mesh(horizonGlowGeo, horizonGlowMat);
  horizonGlow.position.set(0, -0.3, -9.2);
  scene.add(horizonGlow);

  // --- 4. DEEP-SPACE STARFIELD & CRIMSON EMBER PARTICLES ---
  const starCount = 1800;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = 36 + Math.random() * 55;
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = Math.abs(radius * Math.cos(phi)) * 0.85 - 8;
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 10;

    const isCrimson = Math.random() < 0.14;
    starColors[i * 3] = isCrimson ? 1.0 : 0.88 + Math.random() * 0.12;
    starColors[i * 3 + 1] = isCrimson ? 0.25 : 0.9 + Math.random() * 0.1;
    starColors[i * 3 + 2] = isCrimson ? 0.32 : 0.95 + Math.random() * 0.05;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.14,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Foreground floating crimson orbital dust
  const dustCount = 260;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 28;
    dustPos[i * 3 + 1] = (Math.random() - 0.2) * 14;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 22;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xff404d,
    size: 0.07,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // --- SCROLL + POINTER CHOREOGRAPHY STATE ---
  let targetScroll = 0;
  let currentScroll = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let currentPointerX = 0;
  let currentPointerY = 0;
  let rafId = 0;
  const clock = new THREE.Clock();

  const tempLookTarget = new THREE.Vector3();

  // Keyframe camera waypoints along scroll [0..1]
  const waypoints = [
    { t: 0.0, cam: [0, 1.45, 15.8], look: [0, 1.85, -14.5], planet: [0, 1.4, -14.5], pScale: 1.04 },
    { t: 0.2, cam: [-2.6, 3.2, 11.4], look: [2.2, 2.2, -14.0], planet: [3.2, 2.1, -14.0], pScale: 0.96 },
    { t: 0.42, cam: [3.2, 4.4, 8.2], look: [-1.4, 2.4, -13.5], planet: [-2.6, 2.3, -13.5], pScale: 0.92 },
    { t: 0.65, cam: [-2.0, 5.8, 5.8], look: [1.6, 2.7, -13.0], planet: [2.5, 2.7, -13.0], pScale: 0.88 },
    { t: 0.84, cam: [1.2, 6.9, 9.6], look: [0, 2.8, -13.5], planet: [0, 3.0, -13.5], pScale: 0.95 },
    { t: 1.0, cam: [0, 4.2, 13.8], look: [0, 2.6, -14.5], planet: [0, 2.5, -14.5], pScale: 1.0 },
  ];

  function sampleWaypoints(t) {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      if (clamped >= a.t && clamped <= b.t) {
        const localT = (clamped - a.t) / Math.max(b.t - a.t, 0.0001);
        const smooth = localT * localT * (3 - 2 * localT);
        return {
          camX: THREE.MathUtils.lerp(a.cam[0], b.cam[0], smooth),
          camY: THREE.MathUtils.lerp(a.cam[1], b.cam[1], smooth),
          camZ: THREE.MathUtils.lerp(a.cam[2], b.cam[2], smooth),
          lookX: THREE.MathUtils.lerp(a.look[0], b.look[0], smooth),
          lookY: THREE.MathUtils.lerp(a.look[1], b.look[1], smooth),
          lookZ: THREE.MathUtils.lerp(a.look[2], b.look[2], smooth),
          planetX: THREE.MathUtils.lerp(a.planet[0], b.planet[0], smooth),
          planetY: THREE.MathUtils.lerp(a.planet[1], b.planet[1], smooth),
          planetZ: THREE.MathUtils.lerp(a.planet[2], b.planet[2], smooth),
          pScale: THREE.MathUtils.lerp(a.pScale, b.pScale, smooth),
        };
      }
    }
    const last = waypoints[waypoints.length - 1];
    return {
      camX: last.cam[0],
      camY: last.cam[1],
      camZ: last.cam[2],
      lookX: last.look[0],
      lookY: last.look[1],
      lookZ: last.look[2],
      planetX: last.planet[0],
      planetY: last.planet[1],
      planetZ: last.planet[2],
      pScale: last.pScale,
    };
  }

  function animate() {
    rafId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    currentScroll = THREE.MathUtils.lerp(currentScroll, targetScroll, 0.065);
    currentPointerX = THREE.MathUtils.lerp(currentPointerX, targetPointerX, 0.055);
    currentPointerY = THREE.MathUtils.lerp(currentPointerY, targetPointerY, 0.055);

    const pose = sampleWaypoints(currentScroll);

    // Camera choreography + subtle pointer parallax
    camera.position.set(
      pose.camX + currentPointerX * 0.75,
      pose.camY + currentPointerY * 0.45,
      pose.camZ
    );
    tempLookTarget.set(
      pose.lookX + currentPointerX * 0.35,
      pose.lookY + currentPointerY * 0.25,
      pose.lookZ
    );
    camera.lookAt(tempLookTarget);

    // Planet & Eclipse Corona follow
    planetGroup.position.set(pose.planetX, pose.planetY, pose.planetZ);
    planetGroup.scale.setScalar(pose.pScale);
    planetMesh.rotation.y = elapsed * 0.032 + currentScroll * 1.15;
    haloMesh.lookAt(camera.position);

    // Rings tilt dynamically with scroll
    ringsGroup.rotation.z = elapsed * 0.025 + currentScroll * 0.65;
    ringsGroup.rotation.x = Math.sin(currentScroll * Math.PI) * 0.22;
    ringOneMat.opacity = 0.42 + Math.sin(currentScroll * Math.PI) * 0.3;
    ringTwoMat.opacity = 0.26 + currentScroll * 0.25;

    // Move satellite beacons along rings
    for (const b of beacons) {
      const a = b.angle + elapsed * b.speed + currentScroll * 1.6;
      b.mesh.position.set(Math.cos(a) * b.radius, Math.sin(a) * b.radius, 0);
    }

    // Terrain sinks slightly as camera ascends into high orbit
    terrainMesh.position.y = -1.65 - currentScroll * 2.4;
    horizonGlow.position.y = -0.3 - currentScroll * 1.4;
    horizonGlow.material.opacity = Math.max(0, 1 - currentScroll * 1.3);

    // Gentle starfield & dust drift
    stars.rotation.y = elapsed * 0.006 + currentPointerX * 0.03;
    dust.rotation.y = -elapsed * 0.014 + currentScroll * 0.35;

    // Shader uniforms
    planetUniforms.uTime.value = elapsed;
    planetUniforms.uScroll.value = currentScroll;
    haloUniforms.uTime.value = elapsed;
    haloUniforms.uIntensity.value = 1.05 + Math.sin(currentScroll * Math.PI) * 0.35;

    renderer.render(scene, camera);
  }

  function onResize() {
    if (!container) return;
    const width = container.clientWidth;
    const height = Math.max(container.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  window.addEventListener('resize', onResize);
  animate();

  return {
    setScrollProgress(progress) {
      targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
    },
    setPointer(nx, ny) {
      targetPointerX = THREE.MathUtils.clamp(nx, -1, 1);
      targetPointerY = THREE.MathUtils.clamp(ny, -1, 1);
    },
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      planetGeo.dispose();
      planetMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      ringOneGeo.dispose();
      ringOneMat.dispose();
      ringTwoGeo.dispose();
      ringTwoMat.dispose();
      ringThreeGeo.dispose();
      ringThreeMat.dispose();
      beaconGeo.dispose();
      beaconHaloGeo.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      horizonGlowGeo.dispose();
      horizonGlowMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}

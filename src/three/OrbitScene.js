import * as THREE from 'three';

export const CHAPTERS = [
  { id: 'hero', label: 'ARRIVAL', code: '01', altitude: '0.4 KM' },
  { id: 'identity', label: 'IDENTITY', code: '02', altitude: '18.2 KM' },
  { id: 'links', label: 'SIGNAL', code: '03', altitude: '64.0 KM' },
  { id: 'portfolio', label: 'PORTFOLIO', code: '04', altitude: '142.5 KM' },
  { id: 'storefront', label: 'STOREFRONT', code: '05', altitude: '290.0 KM' },
  { id: 'connect', label: 'ORBIT', code: '06', altitude: '480.0 KM' },
];

export const ORBIT_MODES = {
  eclipse: {
    id: 'eclipse',
    label: 'ECLIPSE',
    crimson: '#f32330',
    deep: '#5c030c',
    hot: '#ff5d68',
    ring: '#ff2433',
    dust: '#ff4250',
  },
  supernova: {
    id: 'supernova',
    label: 'NOVA',
    crimson: '#ff4d1c',
    deep: '#6b1200',
    hot: '#ffb35c',
    ring: '#ff6a2b',
    dust: '#ff9642',
  },
  void: {
    id: 'void',
    label: 'VOID',
    crimson: '#e11d48',
    deep: '#190a2e',
    hot: '#38bdf8',
    ring: '#38bdf8',
    dust: '#7dd3fc',
  },
};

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
  uniform float uVelocity;
  uniform vec2 uPointer;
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
    vec3 L = normalize(uSunDir + vec3(uPointer.x * 0.28, uPointer.y * 0.22, 0.0));

    vec3 samplePos = normalize(vLocalPosition) * 3.1 + vec3(uTime * 0.016, 0.0, 0.0);
    float mare = fbm(samplePos);
    float craters = fbm(samplePos * 3.4 - vec3(mare * 1.4));
    float fineDetail = fbm(samplePos * 9.5);

    float surfaceMask = smoothstep(0.32, 0.72, mare * 0.78 + craters * 0.35);
    float ridges = smoothstep(0.45, 0.85, fineDetail);

    float ndotl = dot(N, L);
    float lit = smoothstep(-0.32, 0.68, ndotl);
    float terminator = smoothstep(-0.35, 0.12, ndotl) * (1.0 - smoothstep(0.12, 0.65, ndotl));

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    float razorRim = pow(1.0 - max(dot(N, V), 0.0), 7.5);

    vec3 darkBasalt = vec3(0.014, 0.008, 0.012);
    vec3 midMare = mix(uDeepRed * 0.45, uCrimson * 0.95, surfaceMask);
    vec3 highLit = mix(midMare, uHotCore, ridges * 0.62 * lit);

    vec3 color = mix(darkBasalt, highLit, lit * 0.94);

    // Animated tectonic plasma fissures across dark hemisphere
    float fissureWave = abs(craters - 0.54) * 14.0;
    float fissures = (1.0 - smoothstep(0.0, 0.9, fissureWave)) * (1.0 - lit * 0.7);
    float fissurePulse = 0.65 + 0.35 * sin(uTime * 2.4 + mare * 8.0);
    color += uCrimson * fissures * fissurePulse * 0.92;

    // Terminator scattering + telemetry scan wave
    color += uCrimson * terminator * (0.32 + surfaceMask * 0.38);
    float scanBand = exp(-abs((N.y + 0.4) - fract(uScroll * 1.8 + uTime * 0.09) * 1.8) * 18.0);
    color += uHotCore * scanBand * (0.16 + uVelocity * 0.42);

    // Eclipse rim light
    float rimMask = smoothstep(-0.45, 0.85, N.y * 0.65 + dot(N, L) * 0.45 + 0.35);
    color += uCrimson * fresnel * (0.82 + 0.96 * rimMask);
    color += mix(uHotCore, vec3(1.0, 0.74, 0.70), 0.45) * razorRim * (0.64 + 0.82 * rimMask);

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
  uniform vec3 uCrimson;
  uniform vec3 uHotCore;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float d = length(centered);
    float angle = atan(centered.y, centered.x);
    float flare = 1.0 + 0.09 * sin(angle * 5.0 + uTime * 0.85) + 0.055 * cos(angle * 9.0 - uTime * 1.4);

    float outerGlow = exp(-max(d - 0.49, 0.0) * 4.1) * smoothstep(0.32, 0.55, d);
    float innerEclipse = smoothstep(0.45, 0.53, d);
    float horizonBoost = smoothstep(-0.45, 0.65, centered.y);
    float pulse = 0.93 + 0.07 * sin(uTime * 1.4);

    float alpha = outerGlow * innerEclipse * (0.56 + 0.44 * horizonBoost) * uIntensity * pulse * flare;
    vec3 col = mix(uCrimson, uHotCore, smoothstep(0.64, 0.48, d));
    gl_FragColor = vec4(col * alpha * 1.42, clamp(alpha, 0.0, 1.0));
  }
`;

const accretionVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const accretionFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uRingColor;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float ang = atan(p.y, p.x);

    float band1 = smoothstep(0.58, 0.60, r) * (1.0 - smoothstep(0.605, 0.62, r));
    float band2 = smoothstep(0.74, 0.755, r) * (1.0 - smoothstep(0.76, 0.775, r));
    float ticks = step(0.62, sin(ang * 48.0 + uTime * 0.6)) * smoothstep(0.67, 0.68, r) * (1.0 - smoothstep(0.70, 0.71, r));

    float sweepAngle = mod(ang - uTime * 0.85 - uScroll * 4.5, 6.2831853);
    float sweep = exp(-sweepAngle * 2.4) * smoothstep(0.55, 0.58, r) * (1.0 - smoothstep(0.78, 0.82, r));

    float alpha = (band1 * 0.45 + band2 * 0.28 + ticks * 0.36 + sweep * 0.52);
    gl_FragColor = vec4(uRingColor, clamp(alpha, 0.0, 0.8));
  }
`;

function terrainHeight(x, z) {
  const r1 = Math.sin(x * 0.24 + 0.4) * Math.cos(z * 0.21 - 0.2);
  const r2 = Math.abs(Math.sin(x * 0.52 - z * 0.31 + 1.1));
  const r3 = Math.abs(Math.cos(x * 1.15 + z * 0.88 - 0.7));
  const r4 = Math.sin(x * 2.4 + z * 2.1) * 0.18;
  const valley = Math.pow(Math.min(Math.abs(x) / 14.0, 1.0), 1.45) * 1.45;
  const ridge = (1.0 - r2) * 1.85 + (1.0 - r3) * 0.55 + r1 * 0.75 + r4;
  return ridge * (0.55 + valley * 0.65) - 1.9;
}

export function createOrbitScene(container) {
  const isCompact = container.clientWidth < 760;
  const baseFov = isCompact ? 54 : 46;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact ? 1.75 : 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setClearColor(0x030405, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040507, 0.019);

  const camera = new THREE.PerspectiveCamera(
    baseFov,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    220
  );
  camera.position.set(0, 1.6, 16.5);

  // Lights
  scene.add(new THREE.AmbientLight(0x1b1e26, 0.9));

  const moonRimLight = new THREE.DirectionalLight(0xe5eaf2, 2.3);
  moonRimLight.position.set(-10, 12, 6);
  scene.add(moonRimLight);

  const eclipseBackLight = new THREE.DirectionalLight(0xf32330, 3.5);
  eclipseBackLight.position.set(2, 4.5, -14);
  scene.add(eclipseBackLight);

  const planetPointGlow = new THREE.PointLight(0xff2334, 48, 56, 1.65);
  planetPointGlow.position.set(0, 2.5, -11);
  scene.add(planetPointGlow);

  // --- 1. THE CRIMSON ECLIPSE PLANET ---
  const planetGroup = new THREE.Group();
  planetGroup.position.set(0, 1.8, -14.5);
  scene.add(planetGroup);

  const targetPalette = {
    crimson: new THREE.Color(ORBIT_MODES.eclipse.crimson),
    deep: new THREE.Color(ORBIT_MODES.eclipse.deep),
    hot: new THREE.Color(ORBIT_MODES.eclipse.hot),
    ring: new THREE.Color(ORBIT_MODES.eclipse.ring),
    dust: new THREE.Color(ORBIT_MODES.eclipse.dust),
  };

  const planetUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uVelocity: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uSunDir: { value: new THREE.Vector3(0.32, 0.52, -0.78).normalize() },
    uCrimson: { value: new THREE.Color(ORBIT_MODES.eclipse.crimson) },
    uDeepRed: { value: new THREE.Color(ORBIT_MODES.eclipse.deep) },
    uHotCore: { value: new THREE.Color(ORBIT_MODES.eclipse.hot) },
  };

  const planetGeo = new THREE.SphereGeometry(6.8, isCompact ? 64 : 96, isCompact ? 64 : 96);
  const planetMat = new THREE.ShaderMaterial({
    vertexShader: planetVertexShader,
    fragmentShader: planetFragmentShader,
    uniforms: planetUniforms,
  });
  const planetMesh = new THREE.Mesh(planetGeo, planetMat);
  planetGroup.add(planetMesh);

  const haloUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 1.1 },
    uCrimson: { value: new THREE.Color(ORBIT_MODES.eclipse.crimson) },
    uHotCore: { value: new THREE.Color(ORBIT_MODES.eclipse.hot) },
  };
  const haloGeo = new THREE.PlaneGeometry(26, 26);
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

  const accretionUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uRingColor: { value: new THREE.Color(ORBIT_MODES.eclipse.ring) },
  };
  const accretionGeo = new THREE.PlaneGeometry(30, 30);
  const accretionMat = new THREE.ShaderMaterial({
    vertexShader: accretionVertexShader,
    fragmentShader: accretionFragmentShader,
    uniforms: accretionUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const accretionMesh = new THREE.Mesh(accretionGeo, accretionMat);
  accretionMesh.rotation.set(Math.PI * 0.43, -0.26, 0.14);
  planetGroup.add(accretionMesh);

  const cageGeo = new THREE.IcosahedronGeometry(8.95, 1);
  const cageWireGeo = new THREE.WireframeGeometry(cageGeo);
  const cageMat = new THREE.LineBasicMaterial({
    color: 0xff2a3a,
    transparent: true,
    opacity: 0.15,
  });
  const cageLines = new THREE.LineSegments(cageWireGeo, cageMat);
  planetGroup.add(cageLines);

  // --- 2. ORBITAL RINGS, BEACONS & COMET ARCS ---
  const ringsGroup = new THREE.Group();
  planetGroup.add(ringsGroup);

  const ringOneGeo = new THREE.TorusGeometry(9.6, 0.026, 16, 220);
  const ringOneMat = new THREE.MeshBasicMaterial({
    color: 0xff2433,
    transparent: true,
    opacity: 0.65,
  });
  const ringOne = new THREE.Mesh(ringOneGeo, ringOneMat);
  ringOne.rotation.set(Math.PI * 0.42, -0.38, 0.25);
  ringsGroup.add(ringOne);

  const ringTwoGeo = new THREE.TorusGeometry(11.8, 0.019, 16, 220);
  const ringTwoMat = new THREE.MeshBasicMaterial({
    color: 0xff5a66,
    transparent: true,
    opacity: 0.38,
  });
  const ringTwo = new THREE.Mesh(ringTwoGeo, ringTwoMat);
  ringTwo.rotation.set(Math.PI * 0.48, 0.42, -0.22);
  ringsGroup.add(ringTwo);

  const ringThreeGeo = new THREE.TorusGeometry(14.8, 0.012, 12, 220);
  const ringThreeMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.17,
  });
  const ringThree = new THREE.Mesh(ringThreeGeo, ringThreeMat);
  ringThree.rotation.set(Math.PI * 0.37, 0.15, 0.55);
  ringsGroup.add(ringThree);

  // Glowing sweeping comet trail segments on orbit
  const cometArcGeo = new THREE.TorusGeometry(10.6, 0.032, 8, 48, Math.PI * 0.28);
  const cometArcMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.55,
  });
  const cometArcA = new THREE.Mesh(cometArcGeo, cometArcMat);
  cometArcA.rotation.set(Math.PI * 0.44, -0.2, 0.2);
  ringsGroup.add(cometArcA);

  const cometArcB = new THREE.Mesh(cometArcGeo, cometArcMat);
  cometArcB.rotation.set(Math.PI * 0.44, -0.2, Math.PI + 0.2);
  ringsGroup.add(cometArcB);

  const beacons = [];
  const beaconGeo = new THREE.OctahedronGeometry(0.15, 0);
  const beaconRingGeo = new THREE.TorusGeometry(0.34, 0.015, 8, 32);
  for (let i = 0; i < 6; i++) {
    const isPrimary = i % 2 === 0;
    const nodeGroup = new THREE.Group();
    const coreMat = new THREE.MeshBasicMaterial({
      color: isPrimary ? 0xff3b47 : 0xffffff,
    });
    const subRingMat = new THREE.MeshBasicMaterial({
      color: 0xf32330,
      transparent: true,
      opacity: 0.48,
    });
    nodeGroup.add(new THREE.Mesh(beaconGeo, coreMat));
    const subRing = new THREE.Mesh(beaconRingGeo, subRingMat);
    subRing.rotation.x = Math.PI * 0.4;
    nodeGroup.add(subRing);
    const targetRing = i < 3 ? ringOne : ringTwo;
    targetRing.add(nodeGroup);
    beacons.push({
      mesh: nodeGroup,
      subRing,
      radius: i < 3 ? 9.6 : 11.8,
      angle: (i / 6) * Math.PI * 2,
      speed: (i < 3 ? 0.17 : -0.12) * (0.85 + (i % 3) * 0.15),
    });
  }

  // --- 3. NEAR-CAMERA FOREGROUND HOLOGRAPHIC GYRO ASTROLABE ---
  const foreGyroGroup = new THREE.Group();
  foreGyroGroup.position.set(0, 2.2, 3.2);
  scene.add(foreGyroGroup);

  const foreRingGeo = new THREE.TorusGeometry(7.4, 0.012, 8, 180);
  const foreRingMat = new THREE.MeshBasicMaterial({
    color: 0xff2938,
    transparent: true,
    opacity: 0.22,
  });
  const foreRingA = new THREE.Mesh(foreRingGeo, foreRingMat);
  foreRingA.rotation.set(0.35, 0.22, 0);
  foreGyroGroup.add(foreRingA);

  const foreRingB = new THREE.Mesh(foreRingGeo, ringThreeMat);
  foreRingB.scale.setScalar(1.16);
  foreRingB.rotation.set(-0.28, -0.35, 0.4);
  foreGyroGroup.add(foreRingB);

  // --- 4. MULTI-DEPTH PARALLAX SPATIAL MONOLITH SHARDS (NEAR / MID / FAR) ---
  const shards = [];
  const shardGeo = new THREE.OctahedronGeometry(0.28, 0);
  const shardEdgesGeo = new THREE.EdgesGeometry(shardGeo);
  const shardCoreMat = new THREE.MeshStandardMaterial({
    color: 0x0e1015,
    metalness: 0.88,
    roughness: 0.22,
  });
  const shardEdgeMat = new THREE.LineBasicMaterial({
    color: 0xff3846,
    transparent: true,
    opacity: 0.78,
  });

  // [x, y, z, scale, parallaxStrength]
  const shardSpecs = [
    [-6.6, 2.9, 4.2, 0.95, 1.4],
    [6.8, 3.5, 2.8, 1.18, 1.3],
    [-4.8, 5.2, -2.5, 0.82, 0.8],
    [5.6, 1.1, 5.4, 0.78, 1.7],
    [-7.8, 0.4, -1.2, 1.05, 0.9],
    [8.0, 5.6, -3.2, 0.95, 0.7],
    [-3.9, 0.7, 9.2, 0.48, 2.6],
    [4.4, 3.9, 8.8, 0.52, 2.5],
    [-5.2, 4.1, 7.6, 0.58, 2.1],
    [3.5, -0.3, 9.6, 0.42, 2.8],
  ];

  for (let i = 0; i < shardSpecs.length; i++) {
    const [sx, sy, sz, sc, pxMult] = shardSpecs[i];
    const g = new THREE.Group();
    g.add(new THREE.Mesh(shardGeo, shardCoreMat));
    g.add(new THREE.LineSegments(shardEdgesGeo, shardEdgeMat));
    g.position.set(sx, sy, sz);
    g.scale.set(sc * 0.7, sc * 1.48, sc * 0.7);
    scene.add(g);
    shards.push({
      group: g,
      baseX: sx,
      baseY: sy,
      baseZ: sz,
      phase: i * 1.17,
      pxMult,
    });
  }

  // --- 5. KINETIC WARP-SPEED STAR STREAKS ---
  const warpCount = isCompact ? 110 : 190;
  const warpPositions = new Float32Array(warpCount * 6);
  const warpSeeds = [];
  for (let i = 0; i < warpCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 3.2 + Math.random() * 14.5;
    const z = (Math.random() - 0.5) * 32;
    warpSeeds.push({
      x: Math.cos(angle) * rad,
      y: Math.sin(angle) * rad + 2.0,
      z,
      len: 0.45 + Math.random() * 1.1,
      speed: 2.5 + Math.random() * 5.0,
    });
  }
  const warpGeo = new THREE.BufferGeometry();
  warpGeo.setAttribute('position', new THREE.BufferAttribute(warpPositions, 3));
  const warpMat = new THREE.LineBasicMaterial({
    color: 0xff626d,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
  });
  const warpLines = new THREE.LineSegments(warpGeo, warpMat);
  scene.add(warpLines);

  // --- 6. DISPLACED LUNAR BASALT RIDGE HORIZON ---
  const terrainGeo = new THREE.PlaneGeometry(58, 32, isCompact ? 110 : 160, isCompact ? 64 : 96);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = terrainHeight(x, z);
    posAttr.setY(i, y);

    const ridgeShade = THREE.MathUtils.clamp((y + 1.8) / 3.4, 0, 1);
    const c = 0.05 + ridgeShade * 0.26;
    colors[i * 3] = c + (z < -4 ? 0.06 * (1 - ridgeShade) : 0);
    colors[i * 3 + 1] = c * 0.96;
    colors[i * 3 + 2] = c * 1.03;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.85,
    metalness: 0.18,
    flatShading: true,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.position.set(0, -1.65, 2.5);
  scene.add(terrainMesh);

  const horizonGlowGeo = new THREE.PlaneGeometry(50, 8);
  const horizonGlowMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCrimson: { value: new THREE.Color(ORBIT_MODES.eclipse.crimson) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uCrimson;
      varying vec2 vUv;
      void main() {
        float xFade = 1.0 - smoothstep(0.0, 0.5, abs(vUv.x - 0.5));
        float yFade = exp(-abs(vUv.y - 0.35) * 4.5);
        float alpha = xFade * yFade * 0.48;
        gl_FragColor = vec4(uCrimson, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const horizonGlow = new THREE.Mesh(horizonGlowGeo, horizonGlowMat);
  horizonGlow.position.set(0, -0.3, -9.2);
  scene.add(horizonGlow);

  // --- 7. DEEP-SPACE STARFIELD & VELOCITY DUST ---
  const starCount = isCompact ? 1300 : 2200;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = 34 + Math.random() * 62;
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = Math.abs(radius * Math.cos(phi)) * 0.85 - 8;
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 10;

    const isCrimson = Math.random() < 0.17;
    starColors[i * 3] = isCrimson ? 1.0 : 0.88 + Math.random() * 0.12;
    starColors[i * 3 + 1] = isCrimson ? 0.25 : 0.9 + Math.random() * 0.1;
    starColors[i * 3 + 2] = isCrimson ? 0.32 : 0.95 + Math.random() * 0.05;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  const dustCount = isCompact ? 220 : 380;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 32;
    dustPos[i * 3 + 1] = (Math.random() - 0.2) * 16;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 26;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xff4250,
    size: 0.085,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // --- CHOREOGRAPHY STATE ---
  let targetScroll = 0;
  let currentScroll = 0;
  let prevScroll = 0;
  let smoothVelocity = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let currentPointerX = 0;
  let currentPointerY = 0;
  let rafId = 0;
  const clock = new THREE.Clock();
  const tempLookTarget = new THREE.Vector3();

  const waypoints = [
    { t: 0.0, cam: [0, 1.45, 15.8], look: [0, 1.85, -14.5], planet: [0, 1.4, -14.5], pScale: 1.04, roll: 0 },
    { t: 0.2, cam: [-2.9, 3.25, 11.1], look: [2.2, 2.2, -14.0], planet: [3.2, 2.1, -14.0], pScale: 0.96, roll: -0.032 },
    { t: 0.42, cam: [3.4, 4.45, 7.9], look: [-1.4, 2.4, -13.5], planet: [-2.6, 2.3, -13.5], pScale: 0.92, roll: 0.034 },
    { t: 0.65, cam: [-2.2, 5.85, 5.5], look: [1.6, 2.7, -13.0], planet: [2.5, 2.7, -13.0], pScale: 0.88, roll: -0.028 },
    { t: 0.84, cam: [1.4, 6.95, 9.2], look: [0, 2.8, -13.5], planet: [0, 3.0, -13.5], pScale: 0.95, roll: 0.018 },
    { t: 1.0, cam: [0, 4.2, 13.8], look: [0, 2.6, -14.5], planet: [0, 2.5, -14.5], pScale: 1.0, roll: 0 },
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
          roll: THREE.MathUtils.lerp(a.roll, b.roll, smooth),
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
      roll: last.roll,
    };
  }

  let onFrameCallback = null;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    currentScroll = THREE.MathUtils.lerp(currentScroll, targetScroll, 0.07);
    const rawVel = Math.min(Math.abs(currentScroll - prevScroll) * 65, 1.8);
    smoothVelocity = THREE.MathUtils.lerp(smoothVelocity, rawVel, 0.14);
    prevScroll = currentScroll;

    currentPointerX = THREE.MathUtils.lerp(currentPointerX, targetPointerX, 0.068);
    currentPointerY = THREE.MathUtils.lerp(currentPointerY, targetPointerY, 0.068);

    // Notify DOM CSS parallax variables at 60fps without React re-renders
    onFrameCallback?.(currentPointerX, currentPointerY, currentScroll, smoothVelocity);

    // Smooth palette transitions
    planetUniforms.uCrimson.value.lerp(targetPalette.crimson, 0.06);
    planetUniforms.uDeepRed.value.lerp(targetPalette.deep, 0.06);
    planetUniforms.uHotCore.value.lerp(targetPalette.hot, 0.06);
    haloUniforms.uCrimson.value.lerp(targetPalette.crimson, 0.06);
    haloUniforms.uHotCore.value.lerp(targetPalette.hot, 0.06);
    accretionUniforms.uRingColor.value.lerp(targetPalette.ring, 0.06);
    horizonGlowMat.uniforms.uCrimson.value.lerp(targetPalette.crimson, 0.06);
    ringOneMat.color.lerp(targetPalette.ring, 0.06);
    ringTwoMat.color.lerp(targetPalette.hot, 0.06);
    foreRingMat.color.lerp(targetPalette.ring, 0.06);
    cageMat.color.lerp(targetPalette.ring, 0.06);
    shardEdgeMat.color.lerp(targetPalette.ring, 0.06);
    dustMat.color.lerp(targetPalette.dust, 0.06);
    warpMat.color.lerp(targetPalette.hot, 0.06);
    eclipseBackLight.color.lerp(targetPalette.crimson, 0.06);
    planetPointGlow.color.lerp(targetPalette.crimson, 0.06);

    const pose = sampleWaypoints(currentScroll);

    // Dynamic warp FOV when scrolling fast
    const targetFov = baseFov + smoothVelocity * 5.2;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.12);
      camera.updateProjectionMatrix();
    }

    // Stronger stereoscopic pointer camera glide
    camera.position.set(
      pose.camX + currentPointerX * 1.65,
      pose.camY + currentPointerY * 0.95,
      pose.camZ - smoothVelocity * 1.15
    );
    tempLookTarget.set(
      pose.lookX + currentPointerX * 0.52,
      pose.lookY + currentPointerY * 0.36,
      pose.lookZ
    );
    camera.lookAt(tempLookTarget);
    camera.rotation.z += pose.roll + currentPointerX * 0.026;

    // Far-Plane Planet + Rings + Cage
    planetGroup.position.set(
      pose.planetX - currentPointerX * 0.45,
      pose.planetY - currentPointerY * 0.25,
      pose.planetZ
    );
    planetGroup.scale.setScalar(pose.pScale);
    planetMesh.rotation.y = elapsed * 0.036 + currentScroll * 1.35 + currentPointerX * 0.12;
    haloMesh.lookAt(camera.position);

    accretionMesh.rotation.z = elapsed * 0.07;
    cageLines.rotation.y = -elapsed * 0.032 + currentPointerX * 0.18;
    cageLines.rotation.x = elapsed * 0.022 + currentPointerY * 0.14;
    cageMat.opacity = 0.12 + smoothVelocity * 0.18;

    ringsGroup.rotation.z = elapsed * 0.03 + currentScroll * 0.78;
    ringsGroup.rotation.x = Math.sin(currentScroll * Math.PI) * 0.28 + currentPointerY * 0.08;
    ringOneMat.opacity = 0.48 + Math.sin(currentScroll * Math.PI) * 0.34;
    ringTwoMat.opacity = 0.3 + currentScroll * 0.26;
    cometArcA.rotation.z = elapsed * 0.42;
    cometArcB.rotation.z = elapsed * 0.42 + Math.PI;

    for (const b of beacons) {
      const a = b.angle + elapsed * b.speed + currentScroll * 1.9;
      b.mesh.position.set(Math.cos(a) * b.radius, Math.sin(a) * b.radius, 0);
      b.mesh.rotation.y = elapsed * 1.6;
      b.subRing.rotation.z = elapsed * 2.2;
    }

    // Near-Camera Holographic Gyro Astrolabe (strong foreground parallax)
    foreGyroGroup.position.x = currentPointerX * -1.45;
    foreGyroGroup.position.y = 2.1 + currentPointerY * -0.95 - currentScroll * 1.2;
    foreRingA.rotation.z = elapsed * 0.08 + currentScroll * 1.2;
    foreRingB.rotation.z = -elapsed * 0.06 - currentScroll * 0.9;
    foreRingMat.opacity = 0.18 + smoothVelocity * 0.22;

    // Multi-Depth Floating Shards
    for (const s of shards) {
      s.group.position.x =
        s.baseX + Math.sin(elapsed * 0.5 + s.phase) * 0.28 + currentPointerX * s.pxMult * 0.95;
      s.group.position.y =
        s.baseY +
        Math.cos(elapsed * 0.65 + s.phase) * 0.32 -
        currentScroll * (1.2 + s.pxMult * 0.8) +
        currentPointerY * s.pxMult * 0.55;
      s.group.rotation.y = elapsed * 0.6 + s.phase + currentPointerX * 0.4;
      s.group.rotation.x = Math.sin(elapsed * 0.38 + s.phase) * 0.45 + currentPointerY * 0.25;
    }

    // Kinetic Warp-Speed Star Streaks
    const wAttr = warpGeo.attributes.position;
    const wArr = wAttr.array;
    const speedFactor = 0.6 + smoothVelocity * 14.0;
    const streakLenMult = 1.0 + smoothVelocity * 3.8;
    for (let i = 0; i < warpCount; i++) {
      const seed = warpSeeds[i];
      seed.z += seed.speed * speedFactor * delta;
      if (seed.z > 18) seed.z = -16;
      const sx = seed.x + currentPointerX * 1.8;
      const sy = seed.y + currentPointerY * 1.1;
      const idx = i * 6;
      wArr[idx] = sx;
      wArr[idx + 1] = sy;
      wArr[idx + 2] = seed.z;
      wArr[idx + 3] = sx;
      wArr[idx + 4] = sy;
      wArr[idx + 5] = seed.z - seed.len * streakLenMult;
    }
    wAttr.needsUpdate = true;
    warpMat.opacity = 0.14 + Math.min(smoothVelocity * 0.52, 0.62);

    // Foreground Lunar Basalt Ridge Parallax
    terrainMesh.position.x = currentPointerX * 0.85;
    terrainMesh.position.y = -1.65 - currentScroll * 2.5 + currentPointerY * 0.3;
    horizonGlow.position.y = -0.3 - currentScroll * 1.4;
    horizonGlowMat.opacity = Math.max(0, 1 - currentScroll * 1.3);

    stars.rotation.y = elapsed * 0.009 + currentPointerX * 0.06;
    stars.rotation.x = currentPointerY * 0.03;
    starMat.size = 0.15 + smoothVelocity * 0.14;
    dust.rotation.y = -elapsed * (0.018 + smoothVelocity * 0.06) + currentScroll * 0.45;
    dust.position.x = currentPointerX * 1.1;

    planetUniforms.uTime.value = elapsed;
    planetUniforms.uScroll.value = currentScroll;
    planetUniforms.uVelocity.value = smoothVelocity;
    planetUniforms.uPointer.value.set(currentPointerX, currentPointerY);
    haloUniforms.uTime.value = elapsed;
    haloUniforms.uIntensity.value = 1.1 + Math.sin(currentScroll * Math.PI) * 0.36 + smoothVelocity * 0.3;
    accretionUniforms.uTime.value = elapsed;
    accretionUniforms.uScroll.value = currentScroll;

    renderer.render(scene, camera);
  }

  function onResize() {
    if (!container) return;
    const width = container.clientWidth;
    const height = Math.max(container.clientHeight, 1);
    const mobile = width < 760;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2));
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
    setMode(modeKey) {
      const m = ORBIT_MODES[modeKey] || ORBIT_MODES.eclipse;
      targetPalette.crimson.set(m.crimson);
      targetPalette.deep.set(m.deep);
      targetPalette.hot.set(m.hot);
      targetPalette.ring.set(m.ring);
      targetPalette.dust.set(m.dust);
    },
    setOnFrame(cb) {
      onFrameCallback = cb;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      planetGeo.dispose();
      planetMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      accretionGeo.dispose();
      accretionMat.dispose();
      cageGeo.dispose();
      cageWireGeo.dispose();
      cageMat.dispose();
      ringOneGeo.dispose();
      ringOneMat.dispose();
      ringTwoGeo.dispose();
      ringTwoMat.dispose();
      ringThreeGeo.dispose();
      ringThreeMat.dispose();
      cometArcGeo.dispose();
      cometArcMat.dispose();
      foreRingGeo.dispose();
      foreRingMat.dispose();
      beaconGeo.dispose();
      beaconRingGeo.dispose();
      shardGeo.dispose();
      shardEdgesGeo.dispose();
      shardCoreMat.dispose();
      shardEdgeMat.dispose();
      warpGeo.dispose();
      warpMat.dispose();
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

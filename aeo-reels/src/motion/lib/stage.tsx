// The paper studio: a real 3D stage for the motion reels.
// Every video frame is many renders averaged together. Each one sits at a slightly different moment, light angle,
// lens position and sub-pixel offset, so motion blur, soft shadows, sky shading, depth of field and smooth edges
// all come out of the same average. Nothing is faked with glow or blur filters.
import React, { useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { C, mono, sans, serif } from "../../lib/theme";

export type Shot = {
  /** Middle of the area that needs shadows, and how far it reaches (world units). Keep it tight around what's on screen. */
  center: THREE.Vector3; radius: number;
  /** Distance to the sharp plane, and lens size in world units. Leave aperture out for everything sharp. */
  focus?: number; aperture?: number; // keep the blur under about 10 px: with 12 renders a frame, bigger blur splits into visible copies
};
export type World = {
  scene: THREE.Scene; camera: THREE.PerspectiveCamera;
  /** Put everything where it belongs at time t (in frames, fractional). Must depend on t only. */
  pose: (t: number) => Shot;
  /** Floor and backdrop colour. The lit floor lands exactly on this colour, so it melts into the backdrop. */
  paper?: string;
  /** Sun direction (towards the light), its apparent size (bigger = softer shadows) and share of the light (0 to 1). */
  sunDir?: [number, number, number]; sunSize?: number; sunShare?: number;
  /** Shutter as a share of a frame. 0.5 is film. */
  shutter?: number; vignette?: number;
  /** Optional. Two frames with the same key look the same, so the second is not drawn again. Use it on holds: it saves minutes. */
  still?: (frame: number) => string | number | undefined;
};

const halton = (i: number, b: number) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };
const disk = (i: number, n: number) => { const r = Math.sqrt((i + 0.5) / n), a = i * 2.399963; return [Math.cos(a) * r, Math.sin(a) * r]; };

/** Soft daylight studio that shiny objects reflect. */
const studioEnv = (gl: THREE.WebGLRenderer, paper: THREE.Color) => {
  const s = new THREE.Scene();
  const mk = (c: THREE.ColorRepresentation, k: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide });
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: paper.clone().multiplyScalar(0.42), side: THREE.BackSide })));
  const box = (x: number, y: number, z: number, w: number, h: number, k: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mk("#ffffff", k)); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(-6, 9, 6, 7, 5, 6); box(9, 4, -4, 2.2, 9, 4); box(0, 12, -6, 12, 2, 3); box(-11, 2, -2, 1.4, 8, 2.4);
  const p = new THREE.PMREMGenerator(gl); const rt = p.fromScene(s, 0.03); p.dispose();
  return rt.texture;
};

// Each render looks up its shadow with a few scattered taps whose spread grows with the gap between the thing and its shadow.
// That blends the separate suns into one soft edge: crisp where an object touches the floor, wide far away.
// light.shadow.radius carries two numbers: the render's index (whole part) and the light's spread in radians (fraction).
const softShadows = () => {
  // Lookups per render: finding what blocks the light x reading the shadow. 5x8 looks the same after 12 renders and takes a quarter longer.
  const [LOOK, TAPS] = String((getInputProps() as any).taps ?? "3x5").split("x");
  const chunk = THREE.ShaderChunk as Record<string, string>; if (chunk.shadowmap_pars_fragment.includes("softTap")) return;
  const a = chunk.shadowmap_pars_fragment.indexOf("float getShadow("), b = chunk.shadowmap_pars_fragment.indexOf("vec2 cubeToUV(");
  if (a < 0 || b < 0) throw new Error("three.js changed its shadow shader; update softShadows()");
  chunk.shadowmap_pars_fragment = chunk.shadowmap_pars_fragment.slice(0, a) + `
  float softTap( sampler2D m, vec2 uv ) { return unpackRGBAToDepth( texture2D( m, uv ) ); }
  float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
    vec3 c = shadowCoord.xyz / shadowCoord.w, ex = dFdx( c ), ey = dFdy( c );
    float det = ex.x * ey.y - ex.y * ey.x;
    vec2 slope = abs( det ) > 1e-16 ? clamp( vec2( ey.y * ex.z - ex.y * ey.z, ex.x * ey.z - ey.x * ex.z ) / det, -1.5, 1.5 ) : vec2( 0. );
    if ( c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1. ) return 1.;
    c.z += shadowBias;
    float n = floor( shadowRadius ), k = ( shadowRadius - n ) * 4.25, px = 1. / shadowMapSize.x;
    float j = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) + n * .61803399 ), t = 6.2831853 * j;
    vec2 d = vec2( cos( t ), sin( t ) ); mat2 turn = mat2( -.7373688, .6754903, -.6754903, -.7373688 );
    float gap = max( 0., c.z - softTap( shadowMap, c.xy ) ), sum = gap, hits = gap > 0. ? 1. : 0., R = k * max( c.z, 0. );
    for ( int i = 0; i < ${LOOK}; i ++ ) {
      float r = R * sqrt( ( float( i ) + .25 + .5 * j ) / ${LOOK}. ); vec2 o = d * r; d = turn * d;
      float g = c.z + dot( slope, o ) - softTap( shadowMap, c.xy + o );
      if ( g > 0. && r <= k * g * 1.15 + px ) { sum += g; hits += 1.; }
    }
    if ( hits < .5 ) return 1.;
    float w = max( k * sum / hits, px * 1.2 ), lit = 0.;
    for ( int i = 0; i < ${TAPS}; i ++ ) {
      vec2 o = d * w * sqrt( ( float( i ) + .5 ) / ${TAPS}. ); d = turn * d;
      lit += step( c.z + dot( slope, o ), softTap( shadowMap, c.xy + o ) );
    }
    return mix( 1., lit / ${TAPS}., shadowIntensity );
  }
  ` + chunk.shadowmap_pars_fragment.slice(b);
};

const QUAD = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";

class Accumulator {
  gl: THREE.WebGLRenderer; w: number; h: number; one: THREE.WebGLRenderTarget; sum: THREE.WebGLRenderTarget;
  cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad: THREE.Mesh; q = new THREE.Scene(); add: THREE.ShaderMaterial; out: THREE.ShaderMaterial;
  constructor(canvas: HTMLCanvasElement, w: number, h: number) {
    this.w = w; this.h = h; softShadows();
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.gl.setPixelRatio(1); this.gl.setSize(w, h, false); this.gl.autoClear = false;
    this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = THREE.PCFSoftShadowMap;
    this.gl.toneMapping = THREE.NoToneMapping;
    this.one = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 0 });
    this.sum = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, depthBuffer: false, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter });
    this.add = new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: "varying vec2 v; uniform sampler2D t; uniform float k; void main(){ gl_FragColor = vec4(min(texture2D(t, v).rgb, vec3(6.)) * k, 1.); }",
      uniforms: { t: { value: null }, k: { value: 1 } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false });
    this.out = new THREE.ShaderMaterial({ vertexShader: QUAD, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, wb: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.1 }, seed: { value: 0 } },
      fragmentShader: `varying vec2 v; uniform sampler2D t; uniform vec3 wb; uniform float vig, seed;
        float h(vec2 p){ p = fract(p * vec2(123.34, 456.21) + seed); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        void main(){ vec3 c = texture2D(t, v).rgb * wb;
          c = mix(c, 1. - exp(-(c - .82) / .18) * .18, step(.82, c));      // soft shoulder, colours below 0.82 untouched
          c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
          float d = length((v - .5) * vec2(.8, 1.)); c *= 1. - vig * smoothstep(.34, .78, d);
          c += (h(v * 811.) - .5) * .014;                                   // fine paper grain, also hides banding
          gl_FragColor = vec4(c, 1.); }` });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.add); this.quad.frustumCulled = false; this.q.add(this.quad);
  }
}

type Rig = { last?: string | number; acc: Accumulator; world: World; sun: THREE.DirectionalLight; dome: THREE.DirectionalLight; wb: THREE.Color; domeDirs: THREE.Vector3[]; n: number };

const makeRig = (canvas: HTMLCanvasElement, w: number, h: number, build: (gl: THREE.WebGLRenderer) => World, n: number): Rig => {
  const acc = new Accumulator(canvas, w, h);
  const world = build(acc.gl);
  const paper = new THREE.Color(world.paper ?? C.paper);
  world.scene.background = paper.clone();
  world.scene.environment = studioEnv(acc.gl, paper);
  const share = world.sunShare ?? 0.56;
  const sun = new THREE.DirectionalLight("#FFF1DC", 1), dome = new THREE.DirectionalLight("#E3EBFF", 1);
  for (const l of [sun, dome]) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); world.scene.add(l, l.target); }
  dome.shadow.mapSize.set(1024, 1024);
  const bounce = new THREE.HemisphereLight(new THREE.Color("#EEF2FF"), paper.clone(), 1);
  world.scene.add(bounce);
  // Sky directions, denser overhead, so corners and undersides darken like they do outdoors.
  const domeDirs = Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, a = i * 2.399963 + 0.7, r = Math.sqrt(u) * 0.97; return new THREE.Vector3(Math.cos(a) * r, Math.sqrt(1 - r * r), Math.sin(a) * r); });
  const sd = new THREE.Vector3(...(world.sunDir ?? [-0.55, 1, 0.62])).normalize();
  const domeY = domeDirs.reduce((s, d) => s + d.y, 0) / n;
  sun.intensity = (Math.PI * share) / sd.y;
  dome.intensity = (Math.PI * (1 - share) * 0.72) / domeY;
  bounce.intensity = Math.PI * (1 - share) * 0.28;
  // Balance the light so an unshadowed floor is exactly the paper colour.
  const E = new THREE.Color(0, 0, 0);
  const addE = (c: THREE.Color, k: number) => { E.r += c.r * k; E.g += c.g * k; E.b += c.b * k; };
  addE(sun.color, sun.intensity * sd.y); addE(dome.color, dome.intensity * domeY); addE(bounce.color, bounce.intensity);
  const wb = new THREE.Color(Math.PI / E.r, Math.PI / E.g, Math.PI / E.b);
  (world.scene.background as THREE.Color).setRGB(paper.r / wb.r, paper.g / wb.g, paper.b / wb.b);
  if (world.scene.fog) world.scene.fog.color.copy(world.scene.background as THREE.Color);
  return { acc, world, sun, dome, wb, domeDirs, n };
};

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), POS = new THREE.Vector3();
const aim = (l: THREE.DirectionalLight, dir: THREE.Vector3, s: Shot) => {
  const r = s.radius, c = l.shadow.camera;
  l.target.position.copy(s.center); l.position.copy(s.center).addScaledVector(dir, r * 4); l.target.updateMatrixWorld(); l.updateMatrixWorld();
  c.left = c.bottom = -r; c.right = c.top = r; c.near = r * 0.5; c.far = r * 9; c.updateProjectionMatrix();
  const texel = (2 * r) / l.shadow.mapSize.x; l.shadow.normalBias = texel * 1.6; l.shadow.bias = -0.0006;
};

const drawFrame = (rig: Rig, frame: number) => {
  const { acc, world, sun, dome, domeDirs, n } = rig; const { gl } = acc; const cam = world.camera;
  const key = world.still?.(frame); if (key !== undefined && key === rig.last) return; rig.last = key;
  const sd = new THREE.Vector3(...(world.sunDir ?? [-0.55, 1, 0.62])).normalize(), size = world.sunSize ?? 0.075, shutter = world.shutter ?? 0.5;
  T1.set(0, 1, 0).cross(sd).normalize(); T2.copy(sd).cross(T1);
  const s1 = T1.clone(), s2 = T2.clone(), dir = new THREE.Vector3();
  gl.setRenderTarget(acc.sum); gl.setClearColor(0x000000, 0); gl.clear();
  for (let i = 0; i < n; i++) {
    const shot = world.pose(frame + ((i + 0.5) / n) * shutter);
    cam.aspect = acc.w / acc.h; cam.updateMatrixWorld(true); POS.copy(cam.position);
    const [a, b] = disk((i * 7) % n, n);
    dir.copy(sd).addScaledVector(s1, a * size).addScaledVector(s2, b * size).normalize(); aim(sun, dir, shot);
    aim(dome, domeDirs[(i * 5 + 2) % n], shot); sun.shadow.radius = i + Math.min(0.9, (size * 1.25) / Math.sqrt(n)); dome.shadow.radius = i + Math.min(0.9, 0.75 / Math.sqrt(n));
    let ox = halton(i + 1, 2) - 0.5, oy = halton(i + 1, 3) - 0.5;
    if (shot.aperture && shot.focus) {
      const [u, v] = disk((i * 3 + 1) % n, n); cam.matrixWorld.extractBasis(X, Y, Z);
      const f = acc.h / 2 / Math.tan((cam.fov * Math.PI) / 360) / shot.focus;
      cam.position.addScaledVector(X, u * shot.aperture).addScaledVector(Y, v * shot.aperture); cam.updateMatrixWorld(true);
      ox -= u * shot.aperture * f; oy += v * shot.aperture * f;
    }
    cam.setViewOffset(acc.w, acc.h, ox, oy, acc.w, acc.h); cam.updateProjectionMatrix();
    gl.setRenderTarget(acc.one); gl.clear(); gl.render(world.scene, cam);
    cam.position.copy(POS);
    acc.quad.material = acc.add; acc.add.uniforms.t.value = acc.one.texture; acc.add.uniforms.k.value = 1 / n;
    gl.setRenderTarget(acc.sum); gl.render(acc.q, acc.cam);
  }
  acc.quad.material = acc.out; acc.out.uniforms.t.value = acc.sum.texture; acc.out.uniforms.wb.value.copy(rig.wb);
  acc.out.uniforms.vig.value = world.vignette ?? 0.1; acc.out.uniforms.seed.value = (frame % 97) / 97;
  gl.setRenderTarget(null); gl.clear(); gl.render(acc.q, acc.cam);
  gl.getContext().finish();
};

/** Resolves once every brand font can be drawn into a canvas texture. The loader registers a font only after it has arrived, and
 *  document.fonts.load() says "done" for a font it has never heard of, so look for the loaded fonts themselves. */
export const fontsReady = async () => {
  const need = [[sans, "normal"], [serif, "normal"], [serif, "italic"], [mono, "normal"]];
  const all = () => { const l: FontFace[] = []; document.fonts.forEach((f) => l.push(f)); return l; };
  const has = ([family, style]: string[]) => all().some((f) => f.family.replace(/["']/g, "") === family && f.style === style && f.status === "loaded");
  for (const start = Date.now(); !need.every(has); await new Promise((r) => setTimeout(r, 25))) if (Date.now() - start > 60000) throw new Error("The brand fonts did not load");
};

/** Mount a 3D world. `build` runs once, after the fonts are loaded. `samples` is the number of renders averaged per frame. */
/** `until`: last frame the stage is visible. After it (say, once the comment sheet covers the screen) nothing is drawn. */
export const Stage: React.FC<{ build: (gl: THREE.WebGLRenderer) => World; samples?: number; until?: number }> = ({ build, samples = 12, until = 1e9 }) => {
  const frame = useCurrentFrame(); const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null); const rig = useRef<Rig | null>(null);
  const [ready, setReady] = useState(false); const [handle] = useState(() => delayRender("3D stage", { timeoutInMilliseconds: 240000 }));
  const n = Number((getInputProps() as { samples?: number }).samples ?? samples);
  useLayoutEffect(() => { fontsReady().then(() => { rig.current = makeRig(ref.current!, width, height, build, n); setReady(true); }).catch((e) => { throw e; }); }, []);
  useLayoutEffect(() => { if (!ready || !rig.current) return; if (frame <= until) drawFrame(rig.current, frame); continueRender(handle); }, [frame, ready]);
  return <AbsoluteFill style={{ background: C.paper }}><canvas ref={ref} width={width} height={height} style={{ width, height, display: "block" }} /></AbsoluteFill>;
};

/** Canvas-drawn texture for labels and screens. Fonts are ready by the time a world is built. */
export const paint = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};
/** Seamless paper floor. Drawn first without depth, so things painted flat on it never flicker. */
export const floor = (paper: string = C.paper, size = 4000) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshLambertMaterial({ color: paper })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; (m.material as THREE.Material).depthWrite = false; m.renderOrder = -10; return m; };
export const satin = (color: string, rough = 0.42, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, envMapIntensity: 0.55, ...extra });

/* ---------- timing ---------- */
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ez = {
  out: (k: number) => 1 - (1 - k) ** 3, in: (k: number) => k ** 3, inOut: (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2),
  expo: (k: number) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)), lin: (k: number) => k, soft: (k: number) => k * k * (3 - 2 * k),
};
/** 0 to 1 between frames a and b. */
export const span = (t: number, a: number, b: number, e: (k: number) => number = ez.out) => e(clamp01((t - a) / (b - a)));
/** Smooth path through [time, ...values] keys. No overshoot: slopes are limited so it never swings past a key. */
export const keys = (k: number[][]) => {
  const m = k[0].length - 1, n = k.length;
  const d = k.slice(0, -1).map((a, i) => Array.from({ length: m }, (_, j) => (k[i + 1][j + 1] - a[j + 1]) / (k[i + 1][0] - a[0])));
  const s = k.map((_, i) => Array.from({ length: m }, (_, j) => { if (i === 0 || i === n - 1) return 0; const a = d[i - 1][j], b = d[i][j]; return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }));
  return (t: number) => {
    if (t <= k[0][0]) return k[0].slice(1); if (t >= k[n - 1][0]) return k[n - 1].slice(1);
    let i = 0; while (t > k[i + 1][0]) i++;
    const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return Array.from({ length: m }, (_, j) => (2 * u3 - 3 * u2 + 1) * k[i][j + 1] + (u3 - 2 * u2 + u) * h * s[i][j] + (-2 * u3 + 3 * u2) * k[i + 1][j + 1] + (u3 - u2) * h * s[i + 1][j]);
  };
};

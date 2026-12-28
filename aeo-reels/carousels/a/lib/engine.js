// Still renderer for the carousels. One long 3D scene per carousel, sliced into 1080x1350 tiles, so every swipe edge lines up.
// Each tile averages many passes. Every pass nudges the pixel grid, the key light and one sky direction,
// which adds up to clean edges, soft shadows and real contact shading.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export { THREE, RoundedBoxGeometry };

export const W = 1080, H = 1350;
export const C = { paper: "#F6F2EA", paperDeep: "#ECE6DA", card: "#FFFFFF", ink: "#10131C", inkSoft: "#3A3F4E", muted: "#8C90A0", line: "#DDD6C8", cobalt: "#3D3BF3", cobaltSoft: "#E6E5FF", citrus: "#D9FF43", red: "#E5484D", green: "#1F9D61", night: "#0B0D14" };
/** Page coordinates run down from the top, the scene runs up from the bottom. */
export const Y = (top) => H - top;

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export const rng = (seed) => { let s = (seed * 16807) % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export class Stage {
  constructor({ shear = [0, 0], bg = C.paper, key = [-0.55, 0.8, 1], keySize = 0.17, keyAmt = 0.5, domeAmt = 0.38, fillAmt = 0.12, scale = 1 } = {}) {
    this.shear = shear; this.S = scale;
    const w = Math.round(W * scale), h = Math.round(H * scale);
    const canvas = document.createElement("canvas"); document.body.append(canvas);
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(w, h, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.autoClear = true;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(bg);
    this.cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 10, 8000);
    this.D = 4000;
    this.keyDir = new THREE.Vector3(...key).normalize(); this.keySize = keySize; this.domeAmt = domeAmt;
    const light = (n) => {
      const l = new THREE.DirectionalLight("#ffffff", 1); l.castShadow = true;
      l.shadow.mapSize.set(2048, 2048); l.shadow.radius = n; l.shadow.normalBias = 1.6; l.shadow.bias = -0.0006;
      Object.assign(l.shadow.camera, { left: -1150, right: 1150, top: 1150, bottom: -1150, near: 100, far: 5200 });
      this.scene.add(l, l.target); return l;
    };
    this.key = light(1.6); this.key.intensity = (keyAmt * Math.PI) / this.keyDir.z;
    this.dome = light(3);
    this.scene.add(new THREE.AmbientLight("#fff8ee", fillAmt * Math.PI));
    const opt = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false };
    this.rt = new THREE.WebGLRenderTarget(w, h, { ...opt, type: THREE.HalfFloatType });
    this.acc = new THREE.WebGLRenderTarget(w, h, { ...opt, type: THREE.FloatType, depthBuffer: false });
    const quad = (frag, uniforms, blend) => {
      const m = new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: frag, ...(blend ? { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true } : {}) });
      const s = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return { s, m };
    };
    this.add2 = quad("uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}", { t: { value: this.rt.texture } }, true);
    this.out = quad(`uniform sampler2D t;uniform float n;varying vec2 v;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      vec3 enc(vec3 c){return mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308)));}
      void main(){vec3 c=texture2D(t,v).rgb/n;c=min(c,vec3(1.));c=enc(max(c,0.));
      float g=h(gl_FragCoord.xy)+h(gl_FragCoord.xy+17.3)-1.;gl_FragColor=vec4(c+g*.011,1.);}`, { t: { value: this.acc.texture }, n: { value: 1 } });
    this.quadCam = new THREE.Camera();
  }
  add(...o) { this.scene.add(...o); return o[0]; }

  /** Soft studio reflections for glossy objects only. */
  studio() {
    if (this._env) return this._env;
    const s = new THREE.Scene(); s.background = new THREE.Color("#8f8b9a");
    const panel = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    panel(7, 4, -5, 6, 5, 7); panel(2, 8, 8, 1, 3, 3.2); panel(9, 2, 0, -7, 3, 1.4); panel(3, 3, 2, 3, 9, 1.2);
    const p = new THREE.PMREMGenerator(this.r); this._env = p.fromScene(s, 0.03).texture; return this._env;
  }

  tile(i, passes) {
    const { r, cam, scene, D } = this; const w = this.rt.width, h = this.rt.height;
    const mid = new THREE.Vector3(i * W + W / 2, H / 2, 0);
    cam.position.set(mid.x, mid.y, D);
    const dome = [], dirs = []; let mz = 0;
    for (let k = 0; k < passes; k++) { const u = halton(k + 1, 2) * 0.93, a = halton(k + 1, 3) * Math.PI * 2, rad = Math.sqrt(u), z = Math.sqrt(1 - u); dirs.push(new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad, z)); mz += z; }
    this.dome.intensity = (this.domeAmt * Math.PI) / (mz / passes);
    const up = new THREE.Vector3(0, 1, 0), t1 = new THREE.Vector3().crossVectors(up, this.keyDir).normalize(), t2 = new THREE.Vector3().crossVectors(this.keyDir, t1);
    r.setRenderTarget(this.acc); r.setClearColor(0x000000, 0); r.clear();
    for (let k = 0; k < passes; k++) {
      cam.setViewOffset(w, h, halton(k + 1, 2) - 0.5, halton(k + 1, 3) - 0.5, w, h); cam.updateProjectionMatrix();
      const [kx, ky] = this.shear;
      cam.projectionMatrix.multiply(new THREE.Matrix4().set(1, 0, -kx, -kx * D, 0, 1, -ky, -ky * D, 0, 0, 1, 0, 0, 0, 0, 1)); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const a = k * 2.39996, rad = Math.sqrt((k + 0.5) / passes) * this.keySize;
      const kd = this.keyDir.clone().addScaledVector(t1, Math.cos(a) * rad).addScaledVector(t2, Math.sin(a) * rad).normalize();
      this.key.position.copy(mid).addScaledVector(kd, 2600); this.key.target.position.copy(mid);
      this.dome.position.copy(mid).addScaledVector(dirs[k], 2600); this.dome.target.position.copy(mid);
      r.setRenderTarget(this.rt); r.setClearColor(0x000000, 1); r.render(scene, cam);
      r.autoClear = false; r.setRenderTarget(this.acc); r.render(this.add2.s, this.quadCam); r.autoClear = true;
    }
    this.out.m.uniforms.n.value = passes;
    r.setRenderTarget(null); r.render(this.out.s, this.quadCam);
    return r.domElement.toDataURL("image/png");
  }
}

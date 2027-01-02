// Things made of paper, card, plastic and wire.
import { THREE, RoundedBoxGeometry, C } from "./engine.js";

export const tex = (img) => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
export const matte = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, ...o });
export const plastic = (env, color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0, envMap: env, envMapIntensity: 0.55, ...o });
const cast = (m) => { m.castShadow = m.receiveShadow = true; m.material.shadowSide = THREE.DoubleSide; return m; };

/** A sheet of paper, w x h px, with an optional bend: fn(u, v, x, y) returns lift toward the viewer (u, v run 0..1 from top-left). */
export function sheet({ w, h, map, color = "#fff", back = C.paperDeep, fn, sx = 48, sy = 48, rough = 0.95, transparent = false, alphaTest = 0, shadow = true }) {
  const g = new THREE.PlaneGeometry(w, h, fn ? sx : 1, fn ? sy : 1);
  if (fn) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, fn(x / w + 0.5, 0.5 - y / h, x, y)); } g.computeVertexNormals(); }
  const grp = new THREE.Group();
  const front = cast(new THREE.Mesh(g, matte({ map, color, roughness: rough, transparent, alphaTest }))); front.castShadow = shadow; grp.add(front);
  if (back) { const b = new THREE.Mesh(g, matte({ color: back, side: THREE.BackSide })); b.receiveShadow = true; grp.add(b); }
  return grp;
}

export function box({ w, h, d, r = 6, mat }) { return cast(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01)), mat)); }

/** Artwork printed on a flat surface just in front of z = 0 of its parent. */
export function decal({ w, h, map, z = 0.6, color = "#fff" }) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matte({ map, color, transparent: true })); m.position.z = z; m.receiveShadow = true; return m; }

export class Path extends THREE.Curve { constructor(fn) { super(); this.fn = fn; } getPoint(t, o = new THREE.Vector3()) { return this.fn(t, o); } }

/** Coiled cord that follows a flat path. R(s) is coil radius, pitch(s) px per turn, both by distance along the path. */
export function cord({ points, R, pitch, wire = 11, z0 = 4, mat }) {
  const c = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal"); c.arcLengthDivisions = 4000;
  const L = c.getLength(), step = 2.4, n = Math.ceil(L / step), pts = []; let th = 0;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * L, u = i / n, p = c.getPointAt(u), t = c.getTangentAt(u), rr = R(p.x, s, L); th += ((step / pitch(p.x, s, L)) * Math.PI * 2);
    pts.push(new THREE.Vector3(p.x - t.y * Math.cos(th) * rr, p.y + t.x * Math.cos(th) * rr, z0 + wire + rr + Math.sin(th) * rr));
  }
  // Even spacing along the wire keeps the tube round where the coil is tight.
  const out = [pts[0]]; let acc = 0; for (let i = 1; i < pts.length; i++) { acc += pts[i].distanceTo(pts[i - 1]); if (acc >= 6) { out.push(pts[i]); acc = 0; } }
  const g = new THREE.Group(), chunk = 400;
  for (let a = 0; a < out.length - 1; a += chunk) {
    const part = out.slice(Math.max(0, a - 1), a + chunk + 2); if (part.length < 3) continue;
    const pc = new Path((t, o) => { const f = t * (part.length - 1), i = Math.min(part.length - 2, Math.floor(f)); return o.copy(part[i]).lerp(part[i + 1], f - i); });
    const m = cast(new THREE.Mesh(new THREE.TubeGeometry(pc, part.length - 1, wire, 9, false), mat)); g.add(m);
  }
  return g;
}

/** Desk-phone handset seen from the side, puffed up like moulded plastic. Lies flat, about 900 px long. */
export function handset(mat, darkMat) {
  const s = new THREE.Shape(); s.moveTo(-430, -150);
  s.lineTo(-430, -30); s.bezierCurveTo(-430, 110, -240, 160, 0, 160); s.bezierCurveTo(240, 160, 430, 110, 430, -30); s.lineTo(430, -150);
  s.quadraticCurveTo(430, -185, 395, -185); s.lineTo(255, -185); s.quadraticCurveTo(222, -185, 222, -152); s.lineTo(222, -78); s.quadraticCurveTo(222, -22, 165, -22); s.lineTo(-165, -22); s.quadraticCurveTo(-222, -22, -222, -78); s.lineTo(-222, -152); s.quadraticCurveTo(-222, -185, -255, -185); s.lineTo(-395, -185); s.quadraticCurveTo(-430, -185, -430, -150);
  const g = new THREE.ExtrudeGeometry(s, { depth: 50, bevelEnabled: true, bevelThickness: 58, bevelSize: 34, bevelOffset: -20, bevelSegments: 14, curveSegments: 40 });
  const m = cast(new THREE.Mesh(g, mat)); m.position.z = 62; const grp = new THREE.Group(); grp.add(m);
  for (const x of [-325, 325]) { const c = box({ w: 196, h: 40, d: 132, r: 16, mat: darkMat }); c.position.set(x, -192, 88); grp.add(c); }
  return grp;
}

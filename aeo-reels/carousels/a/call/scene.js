// The call as one long phone cord: coiled while you talk, pulled dead straight when you should shut up.
import { Stage, THREE, W, H, C, Y } from "../lib/engine.js";
import { box, cord, decal, handset, matte, plastic, sheet, tex } from "../lib/shapes.js";

export default function build({ art, scale }) {
  const st = new Stage({ bg: C.cobaltSoft, shear: [0, 0.1], scale, key: [-0.6, 0.85, 1], keyAmt: 0.52, domeAmt: 0.36 });
  const env = st.studio(), blue = plastic(env, C.cobalt, { roughness: 0.24 }), dark = plastic(env, "#2422B8", { roughness: 0.5, envMapIntensity: 0.3 });
  const table = new THREE.Mesh(new THREE.PlaneGeometry(W * 14, H * 2), matte({ color: C.cobaltSoft })); table.position.set(W * 5, H / 2, 0); table.receiveShadow = true; st.add(table);
  for (let i = 1; i <= 10; i++) { const d = decal({ w: W, h: H, map: tex(art["p" + i]) }); d.position.set((i - 0.5) * W, H / 2, 0.6); st.add(d); }

  const phone = handset(blue, dark); phone.position.set(500, Y(985), 0); phone.rotation.z = -0.3; phone.scale.setScalar(1.0); st.add(phone);

  const x = (s, px) => (s - 1) * W + px;                       // slide s, px from its left edge
  const pts = [[822, 1176], [880, 1262], [985, 1282], [1080, 1220], [x(2, 200), 1172], [x(2, 620), 1236], [x(3, 0), 1190], [x(3, 480), 1240], [x(4, 0), 1200], [x(4, 420), 1236],
    [x(5, -40), 1196], [x(5, 480), 1238], [x(6, 0), 1184], [x(6, 430), 1130], [x(7, -80), 1210], [x(7, 380), 1240], [x(7, 760), 1190], [x(8, -60), 1010], [x(8, 160), 1003], [x(8, 540), 1000], [x(8, 920), 997], [x(9, 60), 1010], [x(9, 260), 1190], [x(9, 640), 1240], [x(10, 0), 1212], [x(10, 150), 1160], [x(10, 262), 1120]].map(([a, b]) => [a, Y(b)]);
  const taut = (px) => { const a = x(8, -90), b = x(8, 70), c = x(9, 10), d = x(9, 190); const s = (p, q, v) => { const k = Math.min(1, Math.max(0, (v - p) / (q - p))); return k * k * (3 - 2 * k); }; return s(a, b, px) * (1 - s(c, d, px)); };
  st.add(cord({ points: pts, R: (px, s) => (30 * (1 - taut(px)) + 0.2) * Math.min(1, 0.15 + s / 90), pitch: (px) => 30 + taut(px) * 260, wire: 10.5, mat: blue }));

  const tag = (n, s, px, top, rot, w = 300, h = 150) => { const t = sheet({ w, h, map: tex(art[n]), back: null, transparent: true, alphaTest: 0.5, fn: (u) => 6 + 26 * u * u }); t.position.set(x(s, px), Y(top), 0); t.rotation.z = rot; st.add(t); };
  tag("t1", 1, 640, 726, 0.05, 640, 172);
  tag("t2", 2, 262, 1108, 0.05); tag("t3", 3, 250, 1112, -0.04); tag("t4", 4, 250, 1112, 0.05); tag("t5", 5, 250, 1112, -0.05); tag("t6", 6, 270, 1052, 0.04, 330); tag("t7", 7, 262, 1118, -0.04, 330); tag("t9", 9, 470, 1112, 0.04, 330);

  // Last slide: the phone it plugs into, and the comment box.
  const base = new THREE.Group(); base.position.set(x(10, 300), Y(1220), 0); st.add(base);
  const body = box({ w: 560, h: 420, d: 110, r: 46, mat: blue }); body.position.set(0, -40, 55); base.add(body);
  for (let k = 0; k < 6; k++) { const b = box({ w: 120, h: 104, d: 40, r: 18, mat: dark }); const px = -140 + (k % 3) * 142, py = 66 - Math.floor(k / 3) * 126; b.position.set(px, py, 120); base.add(b); const d = decal({ w: 120, h: 104, map: tex(art["k" + (k + 1)]) }); d.position.set(px, py, 140.8); base.add(d); }
  const cta = sheet({ w: 912, h: 150, map: tex(art.cta), back: null, transparent: true, alphaTest: 0.5 }); cta.position.set(x(10, 540), Y(808), 34); st.add(cta);
  const send = sheet({ w: 250, h: 112, map: tex(art.send), back: null, transparent: true, alphaTest: 0.5 }); send.position.set(x(10, 871), Y(966), 34); st.add(send);
  return st;
}

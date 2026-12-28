// One broken button tips over a row of slabs, each 1.5x the last, until a year of lost jobs lands on the camera. Then time runs back
// and the button gets fixed. The falls are real physics (scripts/motion/sim-dominoes.mjs).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { C, mono, sans, serif } from "../lib/theme";
import SIM from "./data/dominoes.json";
import TT from "./data/broken-button.json";
import { Stage, World, clamp01, ez, floor, keys, mix, paint, satin, span } from "./lib/stage";
import { CtaSheet, MotionReel, Say } from "./lib/ui";

const W = 0.64; // slab width as a share of its height
const LABELS: [string[], string, string][] = [ // lines, slab colour, text colour
  [[], C.card, C.ink],
  [[], "#FFFFFF", C.ink], // the headline slab, painted live below
  [["They hit back."], "#E9E1D2", C.ink],
  [["They call", "the next guy."], "#C9BFAC", C.ink],
  [["That was a", "$900 job."], "#8F8877", "#FFFFFF"],
  [["Same thing", "next week."], "#55544F", "#FFFFFF"],
  [["And the week", "after that."], "#2B2D35", "#FFFFFF"],
  [["$46,800", "a year."], C.ink, "#FFFFFF"],
];

/** Sim seconds at a given video frame: falls, holds under black, then runs back fast. */
const LAST = SIM.lands[0].t;
const simAt = (f: number) => {
  if (f < TT.rewind[0]) return clamp01((f - TT.chain) / (TT.impact - TT.chain)) * LAST;
  return (1 - span(f, TT.rewind[0], TT.rewind[1], (k) => k * k * (3 - 2 * k))) * LAST;
};
/** The slab fills the lens. Starts a frame before the hit and ends a frame after: in those two the camera is already through the slab and would flash white. */
const dark = (f: number) => f >= TT.impact - 1 && f < TT.rewind[0] + 3;
const poseAt = (s: number) => {
  const x = Math.min(SIM.frames.length - 1.001, Math.max(0, s * SIM.frameHz)), i = Math.floor(x), k = x - i, a = SIM.frames[i], b = SIM.frames[i + 1];
  return a.map((v, j) => v + (b[j] - v) * k);
};

const pageTex = (state: "idle" | "down" | "fixed") => paint(768, 1200, (g, w, h) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
  g.fillStyle = C.paperDeep; g.fillRect(0, 0, w, 84); [C.red, "#D9B44A", C.green].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(50 + i * 40, 42, 12, 0, 7); g.fill(); });
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(190, 22, 520, 40, 20); g.fill(); g.fillStyle = C.muted; g.font = `500 24px "${mono}"`; g.fillText("yourclient.example", 214, 50);
  g.fillStyle = C.ink; g.beginPath(); g.moveTo(56, 178); g.lineTo(92, 138); g.lineTo(128, 178); g.closePath(); g.fill(); g.font = `800 40px "${sans}"`; g.fillText("Your Client Roofing", 146, 176);
  g.font = `800 112px "${sans}"`; (g as any).letterSpacing = "-4px"; g.fillText("Roof leak?", 52, 372); g.font = `italic 400 116px "${serif}"`; (g as any).letterSpacing = "-1px"; g.fillText("We’re on it.", 52, 486); (g as any).letterSpacing = "0px";
  g.fillStyle = C.muted; g.font = `500 38px "${sans}"`; g.fillText("Same-day repairs, seven days a week.", 56, 562);
  const y = 640 + (state === "down" ? 8 : 0); g.fillStyle = state === "down" ? "#2C2AC4" : state === "fixed" ? C.citrus : C.cobalt; g.beginPath(); g.roundRect(52, y, w - 104, 190, 40); g.fill();
  g.fillStyle = state === "fixed" ? C.ink : "#fff"; g.font = `800 84px "${sans}"`; g.textAlign = "center"; (g as any).letterSpacing = "-2px"; g.fillText(state === "fixed" ? "Calling…" : "Call now", w / 2, y + 124); g.textAlign = "left"; (g as any).letterSpacing = "0px";
  g.fillStyle = C.paperDeep; [0, 1].forEach((i) => { g.beginPath(); g.roundRect(52 + i * 340, 900, 324, 240, 28); g.fill(); });
  g.fillStyle = "#D3CAB9"; [0, 1].forEach((i) => { g.beginPath(); g.roundRect(82 + i * 340, 1068, 200, 18, 9); g.fill(); g.beginPath(); g.roundRect(82 + i * 340, 1100, 130, 18, 9); g.fill(); });
});
const labelTex = (lines: string[], color: string, small?: string) => paint(1024, 1024, (g) => {
  g.clearRect(0, 0, 1024, 1024); g.fillStyle = color; (g as any).wordSpacing = "10px"; const n = lines.length; let size = 230;
  g.font = `800 ${size}px "${sans}"`; (g as any).letterSpacing = `${-size * 0.035}px`; const wide = Math.max(...lines.map((l) => g.measureText(l).width)); size = Math.min(300, (size * 960) / wide);
  g.font = `800 ${size}px "${sans}"`; (g as any).letterSpacing = `${-size * 0.03}px`; lines.forEach((l, i) => g.fillText(l, 24, size * 0.86 + i * size * 1.0));
  if (small) { g.font = `500 46px "${mono}"`; (g as any).letterSpacing = "0px"; g.globalAlpha = 0.7; g.fillText(small, 30, size * 0.86 + (n - 1) * size + 110); }
});
/** The first slab carries the headline. While time runs back, its words change. */
const headline = (g: CanvasRenderingContext2D, f: number) => {
  g.clearRect(0, 0, 1024, 1024); const S = (size: number, it = false) => { g.font = it ? `italic 400 ${size}px "${serif}"` : `800 ${size}px "${sans}"`; (g as any).letterSpacing = it ? "0px" : `${-size * 0.03}px`; (g as any).wordSpacing = it ? "0px" : `${size * 0.05}px`; };
  if (f < TT.impact + 20) { g.fillStyle = C.ink; S(210, true); g.fillText("One", 18, 168); S(236); g.fillText("broken", 4, 388); g.fillText("button.", 4, 606); return; }
  const cut = span(f, TT.rewind[1] + 10, TT.rewind[1] + 18), mark = span(f, TT.ring + 6, TT.ring + 14), show = span(f, TT.ring - 2, TT.ring + 4);
  g.fillStyle = C.ink; S(150, true); g.fillText("Don’t sell a", 14, 126); S(184); g.fillText("redesign.", 6, 300); const w = g.measureText("redesign.").width; g.fillStyle = C.red; g.fillRect(-6, 230, (w + 24) * cut, 20);
  g.globalAlpha = show; S(200); const a = g.measureText("Sell the ").width, w2 = g.measureText("fix.").width; g.fillStyle = C.citrus; g.beginPath(); g.roundRect(a - 18, 406, (w2 + 36) * mark, 204, 20); if (mark > 0.02) g.fill(); g.fillStyle = C.ink; g.fillText("Sell the fix.", 4, 574); g.globalAlpha = 1;
};

const build = (): World => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.05, 6000); scene.add(floor());
  const H = SIM.slabs.map((s) => s.h), Zs = SIM.slabs.map((s) => -s.x);
  const pages = { idle: pageTex("idle"), down: pageTex("down"), fixed: pageTex("fixed") };
  let pageMat!: THREE.MeshStandardMaterial; const head = document.createElement("canvas"); head.width = head.height = 1024; const hg = head.getContext("2d")!, headMap = new THREE.CanvasTexture(head); headMap.colorSpace = THREE.SRGBColorSpace; headMap.anisotropy = 8; let headAt = NaN;
  const slabs = SIM.slabs.map(({ h, t }, i) => {
    const w = h * W, g = new THREE.Group(), [lines, col, ink] = LABELS[i];
    const box = new THREE.Mesh(new RoundedBoxGeometry(w, h, t, 5, i === 0 ? 0.03 : h * 0.016), satin(i === 0 ? C.ink : col, i > 4 ? 0.34 : 0.55)); box.castShadow = box.receiveShadow = true; g.add(box);
    if (i === 0) {
      pageMat = new THREE.MeshStandardMaterial({ map: pages.idle, roughness: 0.4, envMapIntensity: 0.3 });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.94, h * 0.955), pageMat); p.position.z = t / 2 + 0.0015; p.receiveShadow = true; g.add(p);
    } else {
      const mk = (back: boolean) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, w * 0.86), new THREE.MeshStandardMaterial({ map: i === 1 ? headMap : labelTex(lines, ink, i === 7 ? "example: one $900 job a week" : undefined), transparent: true, roughness: 0.6, envMapIntensity: 0.2, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(0, h * 0.5 - w * 0.5, (back ? -1 : 1) * (t / 2 + h * 0.0008)); if (back) m.rotation.y = Math.PI; m.receiveShadow = true; g.add(m); };
      mk(false); if (i === 7) mk(true);
    }
    scene.add(g); return g;
  });
  // The cursor, a solid object that pokes and shoves.
  const sh = (o: number) => { const p = [[0, 0], [0, -1], [0.235, -0.77], [0.385, -1.11], [0.545, -1.04], [0.395, -0.705], [0.7, -0.68]], s = new THREE.Shape(); const cx = 0.27, cy = -0.56; p.forEach(([x, y], i) => { const X = x + (x - cx) * o, Y = y + (y - cy) * o; i ? s.lineTo(X, Y) : s.moveTo(X, Y); }); s.closePath(); return s; };
  const cur = new THREE.Group(); const ext = (s: THREE.Shape, d: number, c: string, z: number) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }), satin(c, 0.35)); m.position.z = z; m.castShadow = m.receiveShadow = true; cur.add(m); };
  ext(sh(0.2), 0.12, C.ink, 0); ext(sh(0), 0.1, "#ffffff", 0.09); cur.scale.setScalar(0.27); scene.add(cur);

  // Camera, keyed to the physics clock. Behind the wave and climbing with it, then round the last slab to stand under it.
  const hit = SIM.hits.map((x) => x.t);
  const at = (i: number, dx: number, dy: number, dz: number, ty: number, fov = 34) => [dx * H[i], dy * H[i], Zs[i] + dz * H[i], 0.02 * H[i], ty * H[i], Zs[i], fov];
  const cam = keys([
    [-0.1, -0.5, 1.72, 3.62, 0.0, 0.71, 0.0, 34],
    [hit[0], ...at(1, -0.55, 1.45, 2.9, 0.42)],
    [hit[1], ...at(2, -0.75, 1.32, 2.75, 0.45)],
    [hit[2], ...at(3, -0.95, 1.22, 2.65, 0.47)],
    [hit[3], ...at(4, -1.1, 1.12, 2.55, 0.48, 35)],
    [hit[4], ...at(5, -1.3, 1.0, 2.4, 0.5, 37)],
    [hit[5] - 0.25, -14.5, 9.5, Zs[6] + 14, 0, 6.2, Zs[6] - 3, 42],
    [hit[6] - 0.35, -17.5, 5.2, Zs[7] - 2.5, 0, 7.4, Zs[7] + 0.5, 52],
    [hit[6] + 0.75, -5.4, 1.5, Zs[7] - 12.2, 0, 8.6, Zs[7], 64],
    [LAST - 0.5, -1.2, 1.0, Zs[7] - 12.8, 0, 9.6, Zs[7] - 2.4, 66],
    [LAST, -0.8, 0.9, Zs[7] - 12.6, 0, 9.2, Zs[7] - 5.4, 66],
  ]);
  const center = new THREE.Vector3();
  const press = (f: number, a: number, d = 3) => Math.max(0, 1 - Math.abs(f - a) / d);
  return {
    scene, camera, sunDir: [-0.62, 1, 0.5], sunSize: 0.07,
    still: (f) => (dark(f) ? "dark" : undefined),
    pose: (f) => {
      const s = simAt(f), p = poseAt(s), fixed = f > TT.rewind[1] - 12;
      slabs.forEach((g, i) => { g.position.set(0, p[i * 3 + 1], -p[i * 3]); g.rotation.x = p[i * 3 + 2]; });
      // two polite taps rock the page a touch; the ring buzzes it
      const nudge = press(f, TT.taps[0] + 1, 4) + press(f, TT.taps[1] + 1, 4) * 1.5 + (fixed ? press(f, TT.fixTap + 1, 4) : 0);
      if (s <= 0) { const a = -nudge * 0.028; slabs[0].rotation.x = a; slabs[0].position.y = 0.5 * Math.cos(a) - Math.sin(a) * 0.05; slabs[0].position.z = 0.5 * Math.sin(a) * 0.9; }
      const buzz = f > TT.ring ? Math.sin(f * 21) * 0.006 * (((f - TT.ring) % 40) < 24 ? 1 : 0) : 0; slabs[0].position.x = buzz; slabs[0].rotation.z = buzz * 1.4;
      const down = press(f, TT.taps[0] + 1) + press(f, TT.taps[1] + 1) + press(f, TT.taps[2] + 1); pageMat.map = f > TT.fixTap ? pages.fixed : down > 0.2 && s < 0.05 ? pages.down : pages.idle;
      const hf = Math.floor(f); if (hf !== headAt) { headAt = hf; headline(hg, hf); headMap.needsUpdate = true; }
      // cursor: tap, tap, back up, shove. Later one clean tap.
      const tip = keys([[0, 0.34, 0.3, 0.42], [TT.taps[0] - 5, 0.12, 0.37, 0.2], [TT.taps[0], 0.08, 0.385, 0.052], [TT.taps[0] + 5, 0.11, 0.37, 0.17], [TT.taps[1] - 5, 0.11, 0.37, 0.18], [TT.taps[1], 0.08, 0.385, 0.05], [TT.taps[1] + 6, 0.13, 0.35, 0.22], [TT.taps[2] - 6, 0.2, 0.33, 0.62], [TT.taps[2], 0.07, 0.43, 0.05], [TT.taps[2] + 5, 0.06, 0.5, -0.12], [TT.taps[2] + 16, 0.5, 0.3, 0.7], [TT.taps[2] + 26, 1.6, 0.1, 1.8]])(f);
      const tip2 = keys([[TT.rewind[1] - 4, 1.1, 0.1, 1.1], [TT.fixTap - 6, 0.13, 0.36, 0.2], [TT.fixTap, 0.08, 0.385, 0.052], [TT.fixTap + 7, 0.15, 0.33, 0.24], [TT.fixTap + 40, 0.22, 0.26, 0.34]])(f);
      const c = f < TT.rewind[0] ? tip : tip2; cur.visible = f < TT.taps[2] + 26 || f > TT.rewind[1] - 4; cur.position.set(c[0], c[1], c[2]); cur.rotation.set(-0.32, -0.42, 0.1);
      const q = cam(f < TT.chain ? -0.1 + (0.1 * f) / TT.chain : s); const near = f < TT.chain ? 1 : 0;
      camera.position.set(q[0], q[1], q[2]); if (near) camera.position.z -= f * 0.004; if (f > TT.rewind[1]) { const k = span(f, TT.rewind[1], TT.cta, ez.out); camera.position.z -= 0.3 * k; camera.position.y -= 0.12 * k; }
      camera.fov = q[6]; camera.near = Math.max(0.05, q[1] * 0.02); camera.lookAt(q[3], q[4], q[5]);
      const d = camera.position.distanceTo(center.set(q[3], q[4], q[5])); center.y = 0; const r = Math.max(3.4, d * 0.95);
      return { center, radius: Math.min(46, r), focus: d, aperture: Math.min(0.012, d * 0.002) };
    },
  };
};

const OneBrokenButton: React.FC = () => {
  const f = useCurrentFrame(); const black = dark(f);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Stage build={build} until={TT.cta + 15} samples={12} />
      {black && <AbsoluteFill style={{ background: C.ink }}>
        <Say bits={["From", "one", { t: "button.", s: "serif" }]} at={TT.impact + 10} out={TT.rewind[0] - 8} size={176} y={690} color="#fff" step={5} width={800} />
      </AbsoluteFill>}
      <CtaSheet at={TT.cta} pre="Find every broken button." big="Get my homepage checklist" sub="Nine checks you can run on any local business site from your phone." keyword="SITE" />
      <Audio src={staticFile("motion/OneBrokenButton.mp3")} />
    </AbsoluteFill>
  );
};
export const reel: MotionReel = { id: "OneBrokenButton", component: OneBrokenButton, frames: TT.end };

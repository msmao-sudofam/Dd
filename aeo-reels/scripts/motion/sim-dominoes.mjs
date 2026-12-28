// Real rigid-body physics for the "One broken button" reel: 8 slabs, each 1.5x taller than the last.
// Writes poses (120 Hz) and hit times to src/motion/data/dominoes.json. Picture and sound both read that file.
import fs from "node:fs";
import RAPIER from "@dimforge/rapier2d-compat";

await RAPIER.init();
const N = 8, GROW = 1.5, HZ = 480, G = 22;
const world = new RAPIER.World({ x: 0, y: -G });
world.timestep = 1 / HZ;
world.integrationParameters.numSolverIterations = 16;
const floor = world.createCollider(RAPIER.ColliderDesc.cuboid(400, 5).setTranslation(0, -5).setFriction(0.9).setRestitution(0));

const slabs = [];
let x = 0;
for (let i = 0; i < N; i++) {
  const h = GROW ** i, t = i === 0 ? 0.1 : h * 0.11;
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, h / 2).setCanSleep(false));
  const col = world.createCollider(RAPIER.ColliderDesc.cuboid(t / 2, h / 2).setFriction(0.55).setRestitution(0.02).setDensity(1), body);
  slabs.push({ body, col, h, t, x });
  x += h * (i === 0 ? 0.72 : 0.6);
}

const frames = [], hits = [], lands = [];
const seen = new Set(), landed = new Set();
// The third tap: a shove near the top of the first slab.
const p = slabs[0];
p.body.applyImpulseAtPoint({ x: 0.055 * p.h * p.t * 1.6 / 0.1 * Math.sqrt(G / 3.1), y: 0 }, { x: p.x, y: p.h * 0.72 }, true);
for (let k = 0; k < HZ * 16; k++) {
  frames.push(slabs.map(({ body }) => { const q = body.translation(); return [q.x, q.y, body.rotation()]; }));
  world.step();
  for (let i = 0; i < N - 1; i++) {
    if (seen.has(i)) continue;
    world.contactPair(slabs[i].col, slabs[i + 1].col, (m) => { if (m.numContacts() > 0 && !seen.has(i)) { seen.add(i); hits.push({ i, t: k / HZ, v: Math.abs(slabs[i].body.angvel()) }); } });
  }
  for (let i = 0; i < N; i++) {
    const r = Math.abs(slabs[i].body.rotation());
    if (!landed.has(i) && i === N - 1 && r > Math.PI / 2 - 0.012) { landed.add(i); lands.push({ i, t: k / HZ }); }
  }
  if (landed.size && k / HZ > lands[0].t + 0.8) break;
}
const r5 = (v) => Math.round(v * 1e5) / 1e5;
fs.writeFileSync(new URL("../../src/motion/data/dominoes.json", import.meta.url), JSON.stringify({
  hz: HZ, slabs: slabs.map(({ h, t, x }) => ({ h: r5(h), t: r5(t), x: r5(x) })), hits: hits.map((h) => ({ ...h, t: r5(h.t), v: r5(h.v) })), lands,
  frames: frames.filter((_, i) => i % 4 === 0).map((f) => f.flat().map(r5)), frameHz: HZ / 4,
}));
console.log("hits", hits.map((h) => `${h.i}@${h.t.toFixed(2)}`).join(" "), "| last lands", lands, "| frames", frames.length);
console.log("rest angles", slabs.map((s) => (s.body.rotation() * 180 / Math.PI).toFixed(0)).join(" "));

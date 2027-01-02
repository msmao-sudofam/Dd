"""Sound for OneBrokenButton. Every knock is a real contact from the physics run."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from synth import *
D = os.path.join(ROOT, "src/motion/data"); S = json.load(open(f"{D}/dominoes.json")); C = json.load(open(f"{D}/broken-button.json"))
seed(11); F = lambda f: f / 30; LAST = S["lands"][0]["t"]; at = lambda t: F(C["chain"] + t / LAST * (C["impact"] - C["chain"])); BEAT = 16 / 30
m = Mix(F(C["end"]), room=1.1, damp=4200)
# two dead taps, then the shove
for f, g in zip(C["taps"][:2], (-5, -3)): m.add(button(False), F(f), g, .1); m.add(wood(.8, .6), F(f) + .012, g - 11, .1)
m.add(paper(.16, .7), F(C["taps"][2]) - .2, -26); m.add(wood(1.0), F(C["taps"][2]), -5, .05); m.add(button(False), F(C["taps"][2]), -4)
# the chain: bigger slab, lower and slower knock
for h in S["hits"]:
    s = S["slabs"][h["i"] + 1]["h"]; t = at(h["t"]); g = -9 + h["i"] * .7
    m.add(wood(s * 1.1), t, g, -.25 + .08 * h["i"], .3); m.add(thud(s, None), t + .015, g - 6 + h["i"] * .7, 0, .2)
    if s > 3: m.add(air(.55 + s * .03, 140, 900), t + .12, -30 + s * .55, .2, .1)
# tension under it, opening until the last slab lands
a, b = at(0) + .15, F(C["impact"]); m.add(drone([note("D1"), note("A1"), note("D2")], b - a, 120, 520), a, -15, bed=True, send=.05)
for k in range(int((b - a) / BEAT)): m.add(lp(kick(.3), 150), a + k * BEAT, -17 + 7 * (k * BEAT / (b - a)), bed=True, send=0)
last = at(S["hits"][-1]["t"]); m.add(air(b - last, 60, 420), last + .15, -11, 0, .1)
m.cut(b - .09, b)                                             # a breath before it lands
m.add(thud(17, 2.6), b, 0, 0, .55); m.add(wood(14), b, -5, 0, .5); m.add(sweep(62, 27, 2.2, 3) * decay(2.2, .5), b, -4, 0, 0)
# time runs back: the same knocks, reversed and squeezed
r0, r1 = F(C["rewind"][0]), F(C["rewind"][1]); sp = (b - at(0)) / (r1 - r0); rv = m.reverse(at(0) - .02, b - .1, speed=sp); rv = np.stack([hp(c, 140) for c in rv]); rv *= np.linspace(.25, 1, rv.shape[1]) / (np.max(np.abs(rv)) + 1e-9)
m.add_stereo(rv, r0, -7); m.add(wood(1.0), r1, -9, .05)
# fixed: a live click, the phone rings, a warm beat to finish
t = F(C["fixTap"]); m.add(button(True), t, -2, .1)
for k in (0, 1): m.add(ring(.8), F(C["ring"]) + k * 40 / 30, -12, .15, .25)
g0 = F(C["ring"]); n = int((F(C["end"]) - g0) / BEAT) + 1; prog = [["D3", "F#3", "A3"], ["B2", "D3", "F#3"], ["G2", "B2", "D3"], ["A2", "C#3", "E3"]]; root = ["D1", "B0", "G1", "A1"]
for k in range(n):
    q = g0 + k * BEAT; c = (k // 2) % 4; m.add(kick(), q, -9 if k % 2 == 0 else -40, bed=True, send=.02)
    if k % 2: m.add(snap(), q, -15, .05, .2, bed=True)
    m.add(hat(), q + BEAT / 2, -25, .3, .05, bed=True); m.add(hat(), q, -30, -.2, .05, bed=True)
    if k % 2 == 0: m.add(keys_([note(x) * 2 for x in prog[c]], 1.2), q, -17, -.1, .3, bed=True)
    m.add(bass(note(root[c]) * 2, .32), q + (BEAT * .5 if k % 2 else 0), -15, bed=True, send=0)
cta = C["cta"]; m.add(paper(.4, .9), F(cta) - .05, -17)
n, step = C["type"]  # letters typed on the last screen, frames per letter
for i in range(n): m.add(key(), F(cta + 22 + step * (i + 1)), -13, .1)
m.add(button(True), F(cta + 22 + n * step + 6), -5, .3)
m.save("OneBrokenButton")

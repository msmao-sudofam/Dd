"""Sound for the motion reels, made from scratch: foley, a few instruments, a mixer. No samples, no licences.

    from synth import *
    m = Mix(16.0)                                   # seconds
    m.add(wood(1.0), at=0.5, db=-6, pan=-0.2)       # one hit
    m.add(kick(), at=beat(4), db=-4)
    m.save("OneBrokenButton")                       # -> public/motion/OneBrokenButton.mp3 at -14 LUFS, peak under -1 dB

Everything is 48 kHz float. `at` is in seconds: frame / 30. Keep it dry and physical: the sound of the thing on screen,
one bed underneath, silence where the picture holds its breath. No stock whooshes on cuts."""
import os, json, subprocess, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
_rng = np.random.default_rng(7)
def seed(n):
    global _rng; _rng = np.random.default_rng(n)
def rnd(a=0.0, b=1.0): return float(_rng.uniform(a, b))
def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return _rng.standard_normal(int(d * SR))
def filt(x, kind, f, order=2):
    f = np.array(f, float) / (SR / 2); return sosfilt(butter(order, np.clip(f, 1e-4, 0.999), kind, output="sos"), x)
def lp(x, f, o=2): return filt(x, "low", f, o)
def hp(x, f, o=2): return filt(x, "high", f, o)
def bp(x, a, b, o=2): return filt(x, "band", [a, b], o)
def env(x, a=0.002, r=0.01):
    n = len(x); e = np.ones(n); i, j = max(1, int(a * SR)), max(1, int(r * SR)); e[:i] *= np.linspace(0, 1, i)[:n]; e[-j:] *= np.linspace(1, 0, j)[-n:]; return x * e
def decay(d, tau): return np.exp(-T(d) / tau)
def modal(freqs, taus, gains, d):
    t = T(d); return sum(g * np.sin(2 * np.pi * f * t + i) * np.exp(-t / k) for i, (f, k, g) in enumerate(zip(freqs, taus, gains)))
def sweep(f0, f1, d, curve=30.0):
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * curve); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def norm(x, p=1.0): return x * (p / (np.max(np.abs(x)) + 1e-9))
def pad(x, n): return np.pad(x, (0, max(0, n - len(x))))[:n]
def note(name):
    """note("A3") -> 220.0"""
    s = {"C": -9, "D": -7, "E": -5, "F": -4, "G": -2, "A": 0, "B": 2}[name[0]]; r = name[1:]
    if r[0] in "#b": s += 1 if r[0] == "#" else -1; r = r[1:]
    return 440.0 * 2 ** ((s + 12 * (int(r) - 4)) / 12)

# ---------- foley ----------
def wood(size=1.0, bright=1.0):
    """Two solid blocks meeting. size 1 = a book-sized slab; 10 = a wardrobe."""
    k = size ** -0.62; d = min(1.6, 0.22 * size ** 0.45 + 0.1)
    f = [520 * k, 1180 * k, 1930 * k, 3050 * k]; j = [rnd(0.97, 1.03) for _ in f]
    x = modal([a * b for a, b in zip(f, j)], [0.05 * size ** .4, 0.03 * size ** .35, 0.018, 0.01], [1, .7 * bright, .4 * bright, .25 * bright], d)
    n = noise(d) * decay(d, 0.006 * size ** .3); return norm(env(x + 0.8 * bp(n, 300 * k + 60, min(9000, 6500 * k + 1200)), 0.0004, 0.02))
def thud(size=1.0, d=None):
    """Weight hitting the floor. size 1 = a dropped book, 10 = a falling wall."""
    d = d or min(2.6, 0.35 * size ** .5 + 0.15); f = 150 * size ** -0.42
    b = sweep(f * 2.1, max(28, f * .62), d, 26 / size ** .3) * decay(d, 0.09 * size ** .55)
    n = lp(noise(d), 900 * size ** -0.35) * decay(d, 0.045 * size ** .5); return norm(env(np.tanh(1.6 * (b + 0.55 * norm(n))), 0.0008, 0.05))
def click(f=2400, d=0.05):
    """Small plastic or key click."""
    return norm(env(modal([f, f * 1.72, f * 2.9], [.006, .004, .002], [1, .6, .4], d) + .5 * hp(noise(d), 2500) * decay(d, .0025), .0002, .01))
def button(ok=True):
    """Button press and release. ok=False is dead: no spring, no ring."""
    if not ok: return norm(env(lp(noise(.12), 700) * decay(.12, .016) + .6 * modal([190, 310], [.02, .012], [1, .5], .12), .0005, .02))
    return norm(pad(click(1900, .06), int(.2 * SR)) + .7 * np.concatenate([np.zeros(int(.075 * SR)), click(2700, .05), np.zeros(SR)])[:int(.2 * SR)])
def flap():
    """One split-flap card snapping over."""
    d = .045; return norm(env(bp(noise(d), 900 * rnd(.8, 1.25), 5200 * rnd(.8, 1.2)) * decay(d, .0045 * rnd(.7, 1.4)) + .5 * modal([rnd(620, 880)], [.007], [1], d), .0002, .01))
def paper(d=0.35, bright=1.0):
    """A sheet sliding or being laid down."""
    n = int(d * SR); g = np.interp(np.arange(n), np.linspace(0, n, 24), np.abs(_rng.standard_normal(24)) * .6 + .4); w = np.sin(np.pi * np.linspace(0, 1, n)) ** .7
    return norm(bp(noise(d), 1400 * bright, 9500) * g * w)
def rip(d=0.5):
    """Paper tearing."""
    n = int(d * SR); c = (_rng.random(n) < np.linspace(.004, .02, n)) * _rng.standard_normal(n); return norm(env(bp(fftconvolve(c, decay(.004, .0009))[:n], 900, 11000) + .25 * bp(noise(d), 2500, 9000) * np.linspace(.4, 1, n), .004, .05))
def printer(d=0.16, f=128):
    """Thermal printer feeding one line."""
    t = T(d); p = np.sign(np.sin(2 * np.pi * f * t)) * .5 + np.sin(2 * np.pi * f * 7.03 * t) * .35; return norm(env(bp(p, 350, 5200) + .35 * bp(noise(d), 1800, 7000) * (.6 + .4 * np.sin(2 * np.pi * f * t)), .004, .018))
def marble(f=880.0, hard=1.0):
    """Glass marble on a tuned bar. Pass a note."""
    d = .9; return norm(env(modal([f, f * 3.93, f * 9.4], [.24, .07, .018], [1, .3 * hard, .16 * hard], d) + .25 * hard * hp(noise(d), 3500) * decay(d, .002), .0004, .05))
def coin():
    return norm(env(modal([3150 * rnd(.97, 1.03), 5220, 7430, 9100], [.16, .11, .07, .04], [1, .7, .4, .25], .5), .0003, .05))
def ring(d=1.0):
    """Desk phone ring, two bells."""
    t = T(d); a = (np.sin(2 * np.pi * 20 * t) > 0).astype(float); hit = np.maximum(0, np.diff(np.concatenate([[0], a]))) + np.maximum(0, -np.diff(np.concatenate([[0], a]))) * .9
    return norm(env(fftconvolve(hit, modal([1480, 1870, 3690, 4650], [.09, .08, .04, .03], [1, .8, .35, .25], .25))[:len(t)], .002, .12))
def air(d=0.6, lo=250, hi=1600):
    """Air pushed by something big moving past. Quiet and low, for real mass only."""
    n = int(d * SR); k = np.linspace(0, 1, n); w = np.sin(np.pi * k) ** 2; a, b = lp(noise(d), lo, 2), bp(noise(d), lo, hi, 1); return norm((norm(a) * (1 - w) * .6 + norm(b) * w) * w)
def key(): return click(rnd(1700, 2500), .05) * rnd(.7, 1)

# ---------- instruments ----------
def kick(d=.42): return norm(np.tanh(2.2 * sweep(155, 46, d, 34) * decay(d, .13)) + .12 * hp(noise(d), 2500) * decay(d, .003))
def snap(d=.2): return norm(env(bp(noise(d), 1100, 7500) * (decay(d, .028) + .5 * np.roll(decay(d, .012), int(.011 * SR))) + .3 * modal([196, 330], [.03, .02], [1, .6], d), .0005, .03))
def hat(d=.06, open_=False): d = .24 if open_ else d; return norm(hp(noise(d), 7800, 4) * decay(d, .075 if open_ else .014))
def bass(f, d=.4, grit=1.0):
    t = T(d); x = np.tanh((1.2 + grit) * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t))); return norm(env(lp(x, 900) * np.exp(-t / (d * .9)), .004, .03))
def pluck(f, d=.7, bright=1.0): return norm(env(modal([f, f * 2, f * 3.01, f * 4.98], [.26, .15, .08, .03], [1, .42 * bright, .2 * bright, .1 * bright], d), .001, .05))
def keys_(fs, d=1.6):
    """Soft electric piano chord."""
    t = T(d); return norm(env(sum(np.sin(2 * np.pi * f * t + 1.4 * np.exp(-t / .25) * np.sin(2 * np.pi * f * t)) * np.exp(-t / (d * .45)) for f in fs), .004, .1))
def drone(fs, d, lo=180, hi=900):
    """Bed that slowly opens up. Good for tension."""
    t = T(d); x = sum(sum(np.sin(2 * np.pi * f * h * (1 + dt) * t + h) / h for h in range(1, 7)) for f in fs for dt in (-.0016, .0019)); a, b = lp(x, lo), lp(x, hi); k = np.linspace(0, 1, len(t)) ** 1.6; return norm(env(a * (1 - k) + b * k, .3, .2))

# ---------- mixer ----------
def _ir(d, damp): t = T(d); return np.stack([lp(noise(d), damp) * np.exp(-t * 6.9 / d) for _ in range(2)])
class Mix:
    def __init__(self, seconds, room=0.5, damp=5200):
        self.n = int(seconds * SR); self.dry = np.zeros((2, self.n)); self.wet = np.zeros((2, self.n)); self.bed = np.zeros((2, self.n)); self.keyed = np.zeros(self.n); self.ir = _ir(room, damp)
    def add(self, x, at=0.0, db=0.0, pan=0.0, send=0.18, bed=False, duck=False):
        """pan -1..1. send = how much room. bed=True goes on the music bus. duck=True makes the bed dip for this hit."""
        i = int(round(at * SR)); g = 10 ** (db / 20); x = np.asarray(x, float)
        if i < 0: x, i = x[-i:], 0
        x = x[: max(0, self.n - i)] * g
        if not len(x): return self
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414; b = self.bed if bed else self.dry
        b[0, i:i + len(x)] += x * l; b[1, i:i + len(x)] += x * r
        if send: self.wet[0, i:i + len(x)] += x * l * send; self.wet[1, i:i + len(x)] += x * r * send
        if duck: self.keyed[i:i + len(x)] += np.abs(x)
        return self
    def cut(self, a, b, fade=0.01):
        """Hard silence between a and b seconds, on everything added so far."""
        i, j, f = int(a * SR), int(b * SR), int(fade * SR); g = np.ones(self.n); g[i:j] = 0; g[max(0, i - f):i] = np.linspace(1, 0, min(f, i))[-(i - max(0, i - f)):] if i else 1
        for x in (self.dry, self.wet, self.bed): x *= g
        return self
    def reverse(self, a, b, dst=None, speed=1.0):
        """Play the dry+bed sound of a..b seconds backwards at dst (for rewinds). speed 3 = three times faster."""
        i, j = int(a * SR), int(b * SR); src = (self.dry + self.bed)[:, i:j][:, ::-1]; idx = np.arange(0, src.shape[1] - 1, speed); out = np.stack([np.interp(idx, np.arange(src.shape[1]), c) for c in src]); return out
    def add_stereo(self, x, at, db=0.0, send=0.1):
        i = int(at * SR); x = x[:, : max(0, self.n - i)] * 10 ** (db / 20); self.dry[:, i:i + x.shape[1]] += x; self.wet[:, i:i + x.shape[1]] += x * send; return self
    def render(self):
        w = np.stack([fftconvolve(self.wet[c], self.ir[c])[: self.n] for c in (0, 1)]); w *= .9 / (np.sqrt(np.sum(self.ir[0] ** 2)) + 1e-9)
        k = np.convolve(self.keyed, np.ones(960) / 960, "same") if self.keyed.any() else self.keyed; g = 1 / (1 + 7 * k)
        x = self.dry + w + self.bed * g; return np.tanh(x / max(1.0, np.max(np.abs(x)) * .9)) if np.max(np.abs(x)) > 1 else x
    def save(self, name, lufs=-14):
        x = self.render(); out = os.path.join(ROOT, "public", "motion", name + ".mp3"); os.makedirs(os.path.dirname(out), exist_ok=True)
        with tempfile.TemporaryDirectory() as d:
            raw = os.path.join(d, "x.f32"); (x.T.astype("<f4")).tofile(raw); src = ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw]
            r = subprocess.run(["ffmpeg", "-hide_banner", *src, "-af", f"loudnorm=I={lufs}:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; m = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
            f = f"loudnorm=I={lufs}:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,alimiter=limit=0.84:level=false,aresample=48000"
            subprocess.run(["ffmpeg", "-v", "error", "-y", *src, "-af", f, "-c:a", "libmp3lame", "-b:a", "256k", out], check=True)
        r = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; m = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
        print(f"{out}  {self.n / SR:.2f}s  {float(m['input_i']):.1f} LUFS  peak {float(m['input_tp']):.1f} dBTP"); return out

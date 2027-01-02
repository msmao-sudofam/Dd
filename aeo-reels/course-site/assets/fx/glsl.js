// Living mesh gradient: four warm light blobs drifting through a domain-warped field,
// then film grain and a 1/255 dither so the smooth ramps never band.
// Every motion term uses angle a = 2π·progress, so the loop the runtime plays is seamless.
export const fragment = `#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_progress;
uniform vec3 u_c0, u_c1, u_c2, u_c3;
uniform float u_grain;
out vec4 outColor;

// integer hash (no visible lattice, unlike fract-sin hashes)
float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(floor(p))) * uvec2(1597334677u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334677u;
  n ^= n >> 16u; n *= 2246822519u; n ^= n >> 13u;
  return float(n) * (1.0 / 4294967295.0);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; }
  return v;
}
float blob(vec2 p, vec2 c, float r) {
  vec2 d = p - c;
  return exp(-dot(d, d) / (r * r));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float asp = u_resolution.x / u_resolution.y;
  vec2 p = vec2((uv.x - 0.5) * max(asp, 0.75), uv.y - 0.5);
  float a = u_progress * 6.2831853;

  // domain warp, periodic in a
  vec2 ring = vec2(cos(a), sin(a)) * 0.55;
  vec2 q = vec2(fbm(p * 1.4 + ring), fbm(p * 1.4 + vec2(5.2, 1.3) - ring.yx));
  vec2 w = p + (q - 0.5) * 0.85;

  float sx = max(asp, 0.75) * 0.5;
  vec2 b1 = vec2(cos(a) * 0.55 * sx - 0.15, 0.18 + sin(2.0 * a) * 0.12);
  vec2 b2 = vec2(sin(a + 2.0) * 0.6 * sx + 0.2, -0.12 + cos(a + 1.0) * 0.16);
  vec2 b3 = vec2(cos(2.0 * a + 4.0) * 0.4 * sx, -0.32 + sin(a + 3.0) * 0.1);
  vec2 b4 = vec2(sin(a * 3.0 + 1.0) * 0.3 * sx + 0.1, 0.3 + cos(a * 2.0) * 0.08);

  // base: a slow vertical ramp so the field never reads flat
  vec3 col = mix(u_c0, mix(u_c0, u_c1, 0.45), smoothstep(0.9, -0.1, uv.y));
  col = mix(col, u_c1, blob(w, b1, 0.55) * 0.9);
  col = mix(col, u_c2, blob(w, b2, 0.42) * 0.85);
  col = mix(col, u_c3, blob(w, b3, 0.26) * 0.75);
  col = mix(col, u_c2, blob(w, b4, 0.22) * 0.5);

  // soft vignette
  vec2 v = uv - 0.5;
  col *= 1.0 - dot(v, v) * 0.55;

  // grain: luminance noise that changes 24 times a second, stronger in the mids
  float t = floor(u_time * 24.0);
  float g = hash(gl_FragCoord.xy + vec2(t * 173.0, t * 419.0)) - 0.5;
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col += g * u_grain * (0.55 + 0.9 * lum * (1.0 - lum));
  // dither: half a step of 8-bit so ramps never band
  col += (hash(gl_FragCoord.yx * 1.0 + 9173.0) - 0.5) / 255.0;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

// Small WebGL2 runtime in the house style: DPR cap 2, pauses off-screen, rebuilds after context loss,
// one still frame for prefers-reduced-motion. setup(gl) builds programs/textures (re-run after a lost context);
// frame(gl, res, dt, still) draws one frame. Returns null without WebGL2 (?nogl forces that).

export const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID & 1) << 2), float((gl_VertexID & 2) << 1)) - 1.0;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

export function program(gl, fragment) {
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i).name;
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

export function texture(gl, source, { mips = true, repeat = true, nearest = false } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, nearest ? gl.NEAREST : mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (mips) {
    gl.generateMipmap(gl.TEXTURE_2D);
    const ani = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ani.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  return t;
}

export function startGL(canvas, { setup, frame, watch = canvas, maxDpr = 2 }) {
  if (/[?&]nogl\b/.test(location.search)) return null;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let res = null, raf = 0, last = 0, onScreen = false, lost = false, failed = false;

  const draw = (dt) => {
    if (lost || failed) return;
    const dpr = Math.min(devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    try {
      if (!res) res = setup(gl);
      gl.viewport(0, 0, w, h);
      frame(gl, res, dt, reduced.matches);
    } catch (e) {
      failed = true;
      console.error(e);
      document.documentElement.classList.add('no-gl');
    }
  };
  const running = () => onScreen && !document.hidden && !reduced.matches && !lost && !failed;
  const loop = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    draw(dt);
    if (running()) raf = requestAnimationFrame(loop);
  };
  const kick = () => {
    if (running()) { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
    else if (onScreen) draw(0);
  };
  new IntersectionObserver((e) => { onScreen = e[e.length - 1].isIntersecting; kick(); }).observe(watch);
  new ResizeObserver(kick).observe(canvas);
  document.addEventListener('visibilitychange', kick);
  reduced.addEventListener('change', kick);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; res = null; cancelAnimationFrame(raf); raf = 0; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; res = null; kick(); });
  return { kick, gl };
}

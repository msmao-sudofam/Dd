// Ported from the Scrolltide Shaders runtime (MIT) to a plain ES module.
// Added: init(gl, program) for textures/extra uniforms (re-run after context loss), and redraw()
// so scroll can repaint a paused or reduced-motion frame.

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID & 1) << 2), float((gl_VertexID & 2) << 1)) - 1.0;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

function build(gl, fragment, init) {
  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      const lines = src.split('\n').map((l, i) => `${String(i + 1).padStart(4)}| ${l}`).join('\n');
      throw new Error(`${gl.getShaderInfoLog(s)}\n${lines}`);
    }
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'shader program failed to link');
  }
  const at = (name) => gl.getUniformLocation(program, name);
  gl.useProgram(program);
  return {
    program,
    resolution: at('u_resolution'),
    time: at('u_time'),
    progress: at('u_progress'),
    period: at('u_period'),
    seed: at('u_seed'),
    extra: init ? init(gl, program) : null,
  };
}

/** Starts a shader on a canvas. Returns null when WebGL2 isn't available: show a CSS fallback. */
export function mountShader(canvas, options) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const { fragment, period, seed = 1, maxDpr = 2, still = 0.18, init } = options;
  let speed = options.speed ?? 1;
  let pinned = null;
  let prog = null; // compiled the first time the canvas is on screen
  let elapsed = 0;
  let last = -1;
  let raf = 0;
  let onScreen = false;
  let stopped = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const draw = (progress) => {
    if (!prog || gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog.program);
    gl.uniform2f(prog.resolution, canvas.width, canvas.height);
    gl.uniform1f(prog.time, progress * period);
    gl.uniform1f(prog.progress, progress);
    gl.uniform1f(prog.period, period);
    gl.uniform1i(prog.seed, seed);
    prog.extra?.(gl);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const animating = () => !stopped && onScreen && !document.hidden && pinned === null && !reduced.matches;
  const current = () => (pinned !== null ? pinned : reduced.matches ? still : elapsed / period);

  const frame = (now) => {
    raf = 0;
    const dt = last < 0 ? 0 : Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    elapsed = (elapsed + dt * speed) % period;
    draw(elapsed / period);
    if (animating()) raf = requestAnimationFrame(frame);
  };

  const refresh = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = -1;
    if (stopped) return;
    if (!prog && onScreen && !gl.isContextLost()) prog = build(gl, fragment, init);
    resize();
    if (animating()) raf = requestAnimationFrame(frame);
    else draw(current());
  };

  const io = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    refresh();
  });
  io.observe(canvas);
  const ro = new ResizeObserver(refresh);
  ro.observe(canvas);
  document.addEventListener('visibilitychange', refresh);
  reduced.addEventListener('change', refresh);

  const lost = (e) => {
    e.preventDefault(); // without this the browser never offers the context back
    prog = null;
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const restored = () => {
    prog = null; // program and textures are rebuilt by refresh()
    refresh();
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);

  refresh();

  return {
    setSpeed(s) {
      speed = s;
    },
    setProgress(p) {
      pinned = p === null ? null : ((p % 1) + 1) % 1;
      refresh();
    },
    /** Repaint now when no loop is running (paused, pinned, reduced motion). */
    redraw() {
      if (!raf && onScreen && !stopped) draw(current());
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', refresh);
      reduced.removeEventListener('change', refresh);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    },
  };
}

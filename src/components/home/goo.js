// The lotion you can push around, in the "Moisturizing Lotion" frame. Ported
// from experiments/goo: the goo is a height field on a CPU grid, the pointer is
// a fingertip that scoops it aside (volume is kept), a settle pass slumps steep
// walls, and one shader lights the surface.

// ---- DESIGN KNOBS ---------------------------------------------------------
const LOOK = {
  cream: '#ebebeb', // lotion
  shade: '#d6d6d6', // lotion shadow
  depth: 1.25, // relief
  gloss: 0.5,
  size: 0.055, // fingertip
  push: 0.55, // push strength
  press: 0.8, // how deep the finger goes
  runny: 1, // runniness
  heal: 2.5, // seconds it keeps settling after you stop
};
const SEED = 3; // change for different starting swirls
const LONG = 440; // grid cells along the frame's long side (more = finer, slower)
// ---------------------------------------------------------------------------

const MARGIN = 28; // cells past every edge, so no edge shows
const BASE = 0.72; // starting thickness

// Draws into `canvas` at its CSS size. Returns a clean-up function, or null if
// the browser can't (the frame then keeps its placeholder).
export function createGoo(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const params = LOOK;
  const seed = SEED;

  // ───────── the height field. One cell is square on screen; the long visible side has LONG cells.
  // The grid runs MARGIN cells past every edge of the window, so the goo has somewhere to go and no edge shows.
  let W = 0, H = 0, h = null, bytes = null, dirty = true, awake = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const r = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7 + seed * 17.3) * 43758.5453; return s - Math.floor(s); };
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (r(i, j) * (1 - u) + r(i + 1, j) * u) * (1 - v) + (r(i, j + 1) * (1 - u) + r(i + 1, j + 1) * u) * v;
  }

  // add an amount at a fractional cell, shared between its four neighbours
  function drop(x, y, amount) {
    x = clamp(x, 1, W - 2.001); y = clamp(y, 1, H - 2.001);
    const i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * W + i;
    h[k] += amount * (1 - fx) * (1 - fy); h[k + 1] += amount * fx * (1 - fy);
    h[k + W] += amount * (1 - fx) * fy; h[k + W + 1] += amount * fx * fy;
  }

  // one press of the fingertip at (cx, cy), travelling along the unit vector (mx, my)
  function finger(cx, cy, mx, my, R, rate, press) {
    const film = 0.11 + (1 - press) * 0.55;
    const x0 = Math.max(1, Math.floor(cx - R)), x1 = Math.min(W - 2, Math.ceil(cx + R));
    const y0 = Math.max(1, Math.floor(cy - R)), y1 = Math.min(H - 2, Math.ceil(cy + R));
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i - cx, dy = j - cy, d = Math.hypot(dx, dy) / R;
        if (d >= 1) continue;
        const k = j * W + i, floor = film + d * d * d * d * 1.2;     // a rounded tip: flat in the middle, lifting at the rim
        const take = (h[k] - floor) * rate;
        if (take <= 0) continue;
        h[k] -= take;
        // out past the rim, sideways for cells off the path and forward for cells ahead of it
        let ox = dx / (R * d + 1e-4) + mx * 0.8, oy = dy / (R * d + 1e-4) + my * 0.8;
        const n = Math.hypot(ox, oy) || 1;
        const reach = R * (1.03 + 0.34 * (1 - d));             // spread smoothly, so the wake is not grainy
        drop(cx + ox / n * reach, cy + oy / n * reach, take);
      }
    }
  }

  function drag(ax, ay, bx, by, R, rate, press) {
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 0.05) return;
    const mx = (bx - ax) / len, my = (by - ay) / len, n = Math.ceil(len / (R * 0.16));
    const r = rate * Math.min(1, len / n / (R * 0.16));               // a slow crawl moves no more than a quick swipe
    for (let s = 1; s <= n; s++) finger(ax + (bx - ax) * s / n, ay + (by - ay) * s / n, mx, my, R, r, press);
  }

  // slump steep walls and soften creases; every transfer is between two cells, so nothing is lost
  function settle(runny) {
    const talus = 0.11 - runny * 0.095, soft = 0.006 + runny * 0.05;
    function pair(a, b) {
      const d = h[a] - h[b];
      if (d === 0) return;
      const m = d < 0 ? -d : d, high = d > 0 ? h[a] : h[b], low = d > 0 ? h[b] : h[a];
      let flow = m > talus ? (m - talus) * 0.2 : 0;
      if (low > 0.03) flow += m * soft;                               // surface tension, only within the goo
      if (flow === 0) return;
      if (flow > high * 0.25) flow = high * 0.25;
      if (d > 0) { h[a] -= flow; h[b] += flow; } else { h[a] += flow; h[b] -= flow; }
    }
    for (let j = 1; j < H - 2; j++) {
      for (let i = 1, k = j * W + 1; i < W - 2; i++, k++) {
        if (h[k] < 0.001 && h[k + 1] < 0.001 && h[k + W] < 0.001) continue;
        pair(k, k + 1); pair(k, k + W);
      }
    }
  }

  // ───────── the starting surface: a gently uneven coat covering the screen, worked over with broad finger swirls
  function pour() {
    const vw = W - MARGIN * 2, vh = H - MARGIN * 2, S = Math.min(vw, vh * 1.35);
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const x = i / S, y = j / S;
        h[j * W + i] = BASE + (noise(x * 3.5, y * 3.5) - 0.5) * 0.5 + (noise(x * 8 + 9, y * 8) - 0.5) * 0.14;
      }
    }
    let n = seed * 71;
    const rand = () => { const v = Math.sin(++n * 12.9898) * 43758.5453; return v - Math.floor(v); };
    const stroke = (pts, R, press) => {
      let prev = null;
      for (let t = 0; t <= 1.0001; t += 1 / 40) {
        const u = 1 - t;
        const q = [0, 1].map((c) => u * u * pts[0][c] + 2 * u * t * pts[1][c] + t * t * pts[2][c]);
        if (prev) drag(prev[0], prev[1], q[0], q[1], R, 0.4, press);
        prev = q;
      }
    };
    // one swipe in each patch of a 3 x 2 layout (2 x 3 on a tall window), so the marks spread evenly
    const cols = vw >= vh ? 3 : 2, rows = 5 - cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = MARGIN + (c + 0.3 + rand() * 0.4) / cols * vw, cy = MARGIN + (r + 0.3 + rand() * 0.4) / rows * vh;
        const a = 0.6 + (rand() - 0.5) * 1.8, len = S * (0.18 + rand() * 0.16), bend = (rand() - 0.5) * len * 2.2;
        const ux = Math.cos(a), uy = Math.sin(a);
        stroke([[cx - ux * len, cy - uy * len], [cx - uy * bend, cy + ux * bend], [cx + ux * len, cy + uy * len]],
          S * (0.045 + rand() * 0.035), 0.3 + rand() * 0.35);
      }
    }
    for (let k = 0; k < 30; k++) settle(0.45);
    awake = 0; dirty = true;
  }

  // ───────── shader
  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }';
  const FS = `
precision highp float;
uniform vec2 res, grid;
uniform float margin;
uniform sampler2D field;
uniform vec3 cream, shade;
uniform float depth, gloss;

float raw(vec2 uv){ vec2 s = texture2D(field, uv).rg; return (s.r*65280. + s.g*255.) / 65535. * 4.; }
// a small blur hides the grid
float height(vec2 uv){
  vec2 e = 1.1 / grid;
  return raw(uv)*.25 + (raw(uv+vec2(e.x,0.)) + raw(uv-vec2(e.x,0.)) + raw(uv+vec2(0.,e.y)) + raw(uv-vec2(0.,e.y)))*.125
       + (raw(uv+e) + raw(uv-e) + raw(uv+vec2(e.x,-e.y)) + raw(uv-vec2(e.x,-e.y)))*.0625;
}
float ring(vec2 uv, float r){
  float a = 0.;
  for(int i=0;i<8;i++){ float t = float(i)*.785398; a += raw(uv + vec2(cos(t), sin(t))*r/grid); }
  return a/8.;
}
// thickness to surface: thin edges round over like a bead
float surf(float v){ return smoothstep(0., .3, v)*.35 + v; }

void main(){
  vec2 uv = (margin + gl_FragCoord.xy/res * (grid - margin*2.)) / grid;
  vec2 e = 1.4 / grid;
  float v = height(uv);
  float dx = surf(height(uv+vec2(e.x,0.))) - surf(height(uv-vec2(e.x,0.)));
  float dy = surf(height(uv+vec2(0.,e.y))) - surf(height(uv-vec2(0.,e.y)));
  vec3 n = normalize(vec3(-vec2(dx,dy)*depth*4.2, 1.));
  vec3 L = normalize(vec3(-.55, .65, .62));
  vec3 H = normalize(L + vec3(0.,0.,1.));

  float lit = dot(n, L);
  float diffuse = smoothstep(-.15, 1.05, lit);
  vec3 col = mix(shade, cream, diffuse);
  col = mix(col, vec3(1.), smoothstep(.68, 1., lit)*.55);                 // milky light on faces turned to the lamp
  float crease = clamp((ring(uv, 7.) - v)*1.4, 0., 1.);
  col = mix(col, shade*.93, crease*.55);
  col = mix(col, mix(cream, vec3(1.), .35), (1. - smoothstep(.08, .45, v))*.45);   // thin smears are paler
  float nh = max(dot(n,H), 0.);
  col += gloss*(pow(nh, 90.)*.55 + pow(nh, 14.)*.09) * smoothstep(.05,.2,v);
  col -= (1. - n.z)*(1. - diffuse)*.08;

  gl_FragColor = vec4(min(col, 1.), 1.);
}`;

  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const k of ['res', 'grid', 'margin', 'field', 'cream', 'shade', 'depth', 'gloss']) U[k] = gl.getUniformLocation(prog, k);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  // ───────── sizing: the grid follows the frame's shape, and the goo is carried over
  function resize(width, height) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(2, Math.round(width * dpr));
    canvas.height = Math.max(2, Math.round(height * dpr));
    dirty = true;
    const k = LONG / Math.max(width, height, 1);
    const w = Math.max(8, Math.round(width * k)) + MARGIN * 2;
    const ht = Math.max(8, Math.round(height * k)) + MARGIN * 2;
    if (w === W && ht === H) return;
    const old = h, ow = W, oh = H;
    W = w;
    H = ht;
    h = new Float32Array(W * H);
    bytes = new Uint8Array(W * H * 4);
    if (!old) {
      pour();
      return;
    }
    h.fill(BASE);
    const s = Math.min(ow, oh) / Math.min(W, H);
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const x = Math.round((i - W / 2) * s + ow / 2), y = Math.round((j - H / 2) * s + oh / 2);
        if (x >= 0 && x < ow && y >= 0 && y < oh) h[j * W + i] = old[y * ow + x];
      }
    }
  }

  // ───────── pointer, in grid cells with y up
  let pointer = null, tip = null;
  const track = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer = [
      MARGIN + ((e.clientX - r.left) / r.width) * (W - MARGIN * 2),
      MARGIN + (1 - (e.clientY - r.top) / r.height) * (H - MARGIN * 2),
    ];
    start();
  };
  const down = (e) => {
    tip = null;
    track(e);
  };
  const leave = () => {
    pointer = null;
    tip = null;
  };
  const up = (e) => {
    if (e.pointerType !== 'mouse') leave();
  };
  const events = { pointerdown: down, pointermove: track, pointerleave: leave, pointercancel: leave, pointerup: up };
  for (const [type, fn] of Object.entries(events)) canvas.addEventListener(type, fn, { passive: true });

  function simulate(dt) {
    if (pointer && !tip) tip = pointer.slice();
    if (pointer) {
      const k = 1 - Math.exp(-dt * 20), fx = tip[0], fy = tip[1];
      tip[0] += (pointer[0] - tip[0]) * k;
      tip[1] += (pointer[1] - tip[1]) * k;
      if (Math.hypot(tip[0] - fx, tip[1] - fy) > 0.08) {
        const R = params.size * Math.min(W - MARGIN * 2, (H - MARGIN * 2) * 1.35);
        drag(fx, fy, tip[0], tip[1], R, params.push * 0.7, params.press);
        awake = params.heal;
        dirty = true;
      }
    }
    if (awake > 0) {
      awake -= dt;
      settle(params.runny);
      dirty = true;
    }
  }

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  function render() {
    for (let i = 0; i < h.length; i++) {
      const v = Math.round(clamp(h[i] / 4, 0, 1) * 65535);
      bytes[i * 4] = v >> 8;
      bytes[i * 4 + 1] = v & 255;
      bytes[i * 4 + 3] = 255;
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform2f(U.grid, W, H);
    gl.uniform1i(U.field, 0);
    gl.uniform1f(U.margin, MARGIN);
    for (const k of ['cream', 'shade']) gl.uniform3fv(U[k], rgb(params[k]));
    for (const k of ['depth', 'gloss']) gl.uniform1f(U[k], params[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    dirty = false;
    canvas.dataset.ready = 'true';
  }

  // the loop runs only while there's something to move, and only on screen
  let raf = 0, last = 0, visible = false;
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    simulate(dt);
    if (dirty && h) render();
    const moving = pointer && tip && Math.hypot(pointer[0] - tip[0], pointer[1] - tip[1]) > 0.1;
    if (moving || awake > 0) start();
  }
  function start() {
    if (raf || !visible || !h) return;
    raf = requestAnimationFrame((now) => {
      last = Math.max(last, now - 16); // no jump after a rest
      tick(now);
    });
  }

  const size = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    resize(width, height);
    render();
  });
  size.observe(canvas);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  });
  view.observe(canvas);

  return () => {
    cancelAnimationFrame(raf);
    size.disconnect();
    view.disconnect();
    for (const [type, fn] of Object.entries(events)) canvas.removeEventListener(type, fn);
  };
}

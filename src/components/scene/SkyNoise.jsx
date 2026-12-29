import { useEffect, useRef } from 'react';
import { gradientForHour, hexToRgb, SKY_STOPS } from '../../hooks/useTimeOfDay';
import './SkyNoise.css';

// A very soft, slowly drifting cloudiness in the footer's sky that stirs behind
// the pointer. It redraws the same gradient as TimeOfDayBackground and only
// shifts WHERE in the gradient each spot takes its colour from, so it can't
// introduce a colour the sky doesn't already have. Idea from pando-site.

// ---- DESIGN KNOBS ---------------------------------------------------------
const SKY_NOISE = true; // false = a plain smooth gradient
const STRENGTH = 0.09; // how far colours wander up/down (0.05 faint, 0.2 obvious)
const SIZE = 2.6; // bigger number = smaller patches
const SPEED = 0.05; // how fast it drifts
const POINTER_PUSH = 0.16; // how much the pointer drags the colours
const POINTER_REACH = 0.13; // size of the stirred area (share of the footer height)
const WAKE_MS = 1400; // how long the trail takes to settle
const RESOLUTION = 0.25; // drawn small and stretched; it's all soft anyway
const FPS = 30; // while drifting; a click ripple runs at 60
// the click ("bug spray") ripple: it shoves the noise outward
const SPRAY_MS = 1600; // from click to settled
const SPRAY_SIZE = 1.25; // how far it spreads, x the spray radius
const SPRAY_DEPTH = 0.14; // how strongly it displaces the colours
const SPRAY_WIDTH = 0.17; // thickness of the wave, as a share of its radius
const SPRAY_RAGGED = 0.035; // how uneven its edge is (0 = a perfect circle)
// ---------------------------------------------------------------------------

const TRAIL = 10; // points remembered behind the pointer
const SPRAYS = 4; // most click ripples at once

const VERTEX = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';

const float = (n) => n.toFixed(4);
const FRAGMENT = `
precision highp float;
uniform vec2 res;
uniform float t;
uniform vec3 sky[5];
uniform vec4 wake[${TRAIL}]; // x, y, push x, push y
uniform vec4 spray[${SPRAYS}]; // x, y, radius, strength

float hash(vec2 p){
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 x){
  vec2 i = floor(x), f = fract(x);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y) * 2. - 1.;
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / res.y; // y runs down, 0..1
  vec2 q = p;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec2 d = p - wake[i].xy;
    q -= wake[i].zw * exp(-dot(d, d) / ${float(POINTER_REACH * POINTER_REACH)});
  }
  // click ripples: one uneven wave each, pushing outward ahead of its crest and
  // pulling back behind it
  float lift = 0.;
  float ragged = noise(p * 7. + t * 4.);
  for (int i = 0; i < ${SPRAYS}; i++) {
    if (spray[i].w <= 0.) continue;
    vec2 d = p - spray[i].xy;
    float far = length(d) + ragged * ${float(SPRAY_RAGGED)};
    float u = (far - spray[i].z) / (spray[i].z * ${float(SPRAY_WIDTH)} + .012);
    float wave = -2.33 * u * exp(-u * u) * spray[i].w;
    q -= d / max(length(d), .001) * wave * ${float(SPRAY_DEPTH)};
    lift += wave;
  }
  vec2 s = q * ${float(SIZE)};
  vec2 warp = vec2(noise(s + t), noise(s + 5.2 - t));
  float n = noise(s + warp + vec2(t, -t * .6));
  float y = clamp(q.y + n * (${float(STRENGTH)} + abs(lift) * ${float(SPRAY_DEPTH)}) + lift * ${float(SPRAY_DEPTH)}, 0., 1.) * 100.;

  vec3 c = sky[0];
${SKY_STOPS.slice(1)
  .map((stop, i) => `  c = mix(c, sky[${i + 1}], clamp((y - ${float(SKY_STOPS[i])}) / ${float(stop - SKY_STOPS[i])}, 0., 1.));`)
  .join('\n')}
  gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - .5) / 255., 1.); // dither: no banding
}`;

const skyColours = (hour) => gradientForHour(hour).flatMap((hex) => hexToRgb(hex).map((v) => v / 255));

export default function SkyNoise({ hour, active }) {
  const canvasRef = useRef(null);
  // read by the animation loop, so changing them doesn't rebuild the shader
  const live = useRef({ hour, active });
  const wakeUp = useRef(() => {});
  useEffect(() => {
    live.current = { hour, active };
    wakeUp.current();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl =
      SKY_NOISE &&
      canvas.getContext('webgl', {
        antialias: false,
        depth: false,
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: true, // no GPU: keep the plain gradient
      });
    if (!gl) return undefined;

    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const uniform = (name) => gl.getUniformLocation(program, name);
    const U = { res: uniform('res'), t: uniform('t'), sky: uniform('sky'), wake: uniform('wake'), spray: uniform('spray') };

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colours = new Float32Array(skyColours(live.current.hour));
    const wake = new Float32Array(TRAIL * 4);
    let next = 0;
    const spray = new Float32Array(SPRAYS * 4);
    const sprays = []; // { x, y, radius, start }
    let broken = false; // the graphics context was lost
    let pointer = null;
    let last = null; // where the previous trail point was dropped
    let raf = 0;
    let then = 0;
    let time = 0;

    const draw = (dt) => {
      const target = skyColours(live.current.hour);
      const ease = dt ? 1 - Math.exp(-dt / 0.4) : 1;
      target.forEach((v, i) => (colours[i] += (v - colours[i]) * ease));
      const fade = Math.exp((-dt * 3000) / WAKE_MS);
      for (let i = 0; i < TRAIL; i++) {
        wake[i * 4 + 2] *= fade;
        wake[i * 4 + 3] *= fade;
      }
      if (pointer && last && dt) {
        const dx = pointer[0] - last[0];
        const dy = pointer[1] - last[1];
        const far = Math.hypot(dx, dy);
        if (far > 0.012) {
          const push = (Math.min(1, far / dt) * POINTER_PUSH) / far;
          wake.set([pointer[0], pointer[1], dx * push, dy * push], next * 4);
          next = (next + 1) % TRAIL;
          last = pointer;
        }
      }
      const clock = performance.now();
      while (sprays.length && clock - sprays[0].start >= SPRAY_MS) sprays.shift();
      spray.fill(0);
      sprays.forEach((s, i) => {
        const age = Math.max(0, clock - s.start) / SPRAY_MS;
        const grow = 1 - (1 - age) ** 3; // quick burst, then it drifts out
        spray.set([s.x, s.y, s.radius * grow, Math.min(1, age / 0.08) * (1 - age) ** 1.3], i * 4);
      });
      gl.uniform4fv(U.spray, spray);
      gl.viewport(0, 0, canvas.width, canvas.height); // or it paints only the starting 300×150
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.t, time);
      gl.uniform3fv(U.sky, colours);
      gl.uniform4fv(U.wake, wake);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.ready = 'true';
    };

    const tick = (now) => {
      raf = 0;
      if (!live.current.active) return;
      raf = requestAnimationFrame(tick);
      if (now - then < 1000 / (sprays.length ? 60 : FPS) - 2) return;
      const dt = Math.min(0.1, (now - then) / 1000);
      then = now;
      time += dt * SPEED;
      draw(dt);
    };
    wakeUp.current = () => {
      if (still) draw(0);
      else if (!raf && live.current.active) raf = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(([entry]) => {
      canvas.width = Math.max(2, Math.round(entry.contentRect.width * RESOLUTION));
      canvas.height = Math.max(2, Math.round(entry.contentRect.height * RESOLUTION));
      draw(0);
      wakeUp.current();
    });
    resize.observe(canvas);

    // the sky sits under the text and the bugs, so listen on the whole footer
    const host = canvas.parentElement;
    const move = (e) => {
      if (still || e.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      pointer = [(e.clientX - box.left) / box.height, (e.clientY - box.top) / box.height];
      last ??= pointer;
    };
    const leave = () => {
      pointer = null;
      last = null;
    };
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave);
    // SwarmCanvas announces each click; preventDefault tells it the sky has the
    // ripple covered (otherwise it draws its own)
    const sprayed = (e) => {
      if (still || broken) return;
      const box = canvas.getBoundingClientRect();
      const { clientX, clientY, radius } = e.detail;
      if (sprays.length === SPRAYS) sprays.shift();
      sprays.push({
        x: (clientX - box.left) / box.height,
        y: (clientY - box.top) / box.height,
        radius: (radius * SPRAY_SIZE) / box.height,
        start: performance.now(),
      });
      e.preventDefault();
    };
    host.addEventListener('swarm-spray', sprayed);
    const lost = () => {
      broken = true;
      delete canvas.dataset.ready; // GPU reset: show the plain gradient
    };
    canvas.addEventListener('webglcontextlost', lost);

    return () => {
      cancelAnimationFrame(raf);
      wakeUp.current = () => {};
      resize.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('swarm-spray', sprayed);
      canvas.removeEventListener('webglcontextlost', lost);
    };
  }, []);

  return <canvas ref={canvasRef} className="sky-noise" aria-hidden="true" />;
}

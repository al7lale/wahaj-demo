// Combat energy: GPU-ballistic sparks, layered slash ribbons, shock rings and
// the ally-bond aura. Programs are shared, meshes are pooled, and every effect
// is evaluated from its own progress so slow motion and hit-stop stay exact.
import {
  Et as Geometry, yt as Attribute, Yn as Shader, Qa as Points, ne as Mesh, Qe as Group,
  ie as Color, R as Vec, at as DoubleSide, $t as Additive, xn as Box
} from "./three-runtime.js";

const tau = Math.PI * 2;
const white = new Color("#fffaf0");

// shape: 0 streak, 1 star flash, 2 soft glow, 3 faceted shard, 4 ring, 5 wide halo behind a hot core.
// Each element moves differently, so it reads even without its colour.
export const strikes = {
  blade: { core:"#fff6da", body:null,      shape:0, lift:.55, speed:7.5, gravity:12,  drag:3.2, size:.36, life:.24 },
  fire:  { core:"#fff0a6", body:"#ff6a1a", shape:2, lift:1.5, speed:3.6, gravity:-5,  drag:2.4, size:.30, life:.46 },
  ice:   { core:"#ffffff", body:"#7fe4ff", shape:3, lift:.95, speed:6.2, gravity:15,  drag:1.6, size:.24, life:.42 },
  bolt:  { core:"#ffffff", body:"#46d0ff", shape:0, lift:.8,  speed:12,  gravity:0,   drag:9,   size:.50, life:.17 },
  wind:  { core:"#f0fff6", body:"#6bffc2", shape:0, lift:.25, speed:8,   gravity:-1,  drag:4,   size:.46, life:.30 },
  dark:  { core:"#f0d2ff", body:"#a04cff", shape:2, lift:.7,  speed:-4.5,gravity:-2,  drag:1,   size:.34, life:.36 },
  quake: { core:"#ffe8b4", body:"#d98a3c", shape:3, lift:1.7, speed:4.2, gravity:19,  drag:.8,  size:.28, life:.52 },
};
// Four elemental tags used by the damage rules, mapped to a strike style.
const alias = { water:"ice", leaf:"wind", electric:"bolt", stone:"quake", light:"blade" };
export const strikeKind = kind => (Object.hasOwn(strikes, kind) ? kind : Object.hasOwn(alias, kind) ? alias[kind] : "blade");
const jobs = {
  mage:"ice", tide:"ice", mirror:"ice", lancer:"wind", archer:"wind", roots:"wind", falcon:"fire", dragon:"fire", gunner:"fire",
  wameed:"bolt", heavy:"quake", ninja:"dark", shadow:"dark", tayf:"dark", madar:"dark",
};
export const jobStrike = job => (Object.hasOwn(jobs, job) ? jobs[job] : "blade");

export class SparkPool {
  constructor(scene, count = 288) {
    this.count = count;
    this.capacity = count;
    this.next = 0;
    this.until = -1;
    this.clock = 0;
    this.origin = new Float32Array(count * 3);
    this.speed = new Float32Array(count * 3);
    this.span = new Float32Array(count * 4).fill(-9);
    this.look = new Float32Array(count * 3);
    this.tone = new Float32Array(count * 3);
    const geometry = (this.geometry = new Geometry());
    for (const [name, array, n] of [["position", this.origin, 3], ["speed", this.speed, 3], ["span", this.span, 4], ["look", this.look, 3], ["tone", this.tone, 3]])
      geometry.setAttribute(name, new Attribute(array, n));
    this.uniforms = { clock: { value: 0 }, pixels: { value: 700 }, aspect: { value: 1.7 } };
    this.points = new Points(geometry, new Shader({
      uniforms: this.uniforms, transparent: true, depthWrite: false, blending: Additive, toneMapped: false,
      vertexShader: `
        attribute vec3 speed, look, tone; attribute vec4 span;
        uniform float clock, pixels, aspect;
        varying vec3 vTone; varying float vAge, vAngle, vShape;
        void main() {
          float age = clock - span.x, t = age / max(.001, span.y);
          vAge = t; vTone = tone; vShape = look.y; vAngle = look.z;
          if (t < 0. || t >= 1.) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }
          float drag = max(.01, span.w), decay = exp(-drag * age);
          vec3 p = position + speed * (1. - decay) / drag;
          p.y = max(position.y - 3., p.y - .5 * span.z * age * age);
          vec4 view = modelViewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * view;
          if (look.y < .5) {
            // Streaks lie along their own screen-space velocity.
            vec3 v = speed * decay; v.y -= span.z * age;
            vec4 ahead = projectionMatrix * modelViewMatrix * vec4(p + v * .02, 1.);
            vec2 d = ahead.xy / max(.01, ahead.w) - gl_Position.xy / max(.01, gl_Position.w);
            d.x *= aspect;
            vAngle = dot(d, d) > 1e-9 ? atan(d.y, d.x) : 0.;
          }
          // A halo sits behind its core in brightness but not in depth, so the floor never cuts it in half.
          if (look.y > 4.5) { vec4 near = projectionMatrix * (view + vec4(0., 0., look.x * .5, 0.)); gl_Position.z = near.z / max(.01, near.w) * gl_Position.w; }
          float grow = look.y > .5 && look.y < 1.5 ? .55 + .45 * smoothstep(0., .25, t) : 1. - .45 * t;
          gl_PointSize = min(220., look.x * grow * pixels / max(.8, -view.z));
        }`,
      fragmentShader: `
        varying vec3 vTone; varying float vAge, vAngle, vShape;
        void main() {
          vec2 q = gl_PointCoord - .5; q.y = -q.y;
          float c = cos(vAngle), s = sin(vAngle);
          q = vec2(c * q.x + s * q.y, c * q.y - s * q.x);
          float r = length(q) * 2., a, hot;
          if (vShape < .5) {
            float taper = smoothstep(.5, .1, abs(q.x));
            a = taper * smoothstep(.085, .0, abs(q.y) / max(.08, taper));
            hot = smoothstep(.03, .0, abs(q.y)) * taper;
          } else if (vShape < 1.5) {
            float arms = max(0., 1. - abs(q.x) * 2.) * exp(-abs(q.y) * 46.) + max(0., 1. - abs(q.y) * 2.) * exp(-abs(q.x) * 46.);
            hot = exp(-r * r * 26.);
            a = clamp(arms + exp(-r * r * 9.) * .7, 0., 1.);
          } else if (vShape < 2.5) {
            a = smoothstep(1., 0., r); a *= a; hot = smoothstep(.45, 0., r);
          } else if (vShape < 3.5) {
            float facet = abs(q.x) * 1.25 + abs(q.y) * 2.7;
            a = smoothstep(.5, .44, facet) * (q.y > 0. ? 1. : .55); hot = smoothstep(.12, .0, abs(q.y)) * a * .7;
          } else if (vShape < 4.5) {
            a = smoothstep(1., .9, r) * smoothstep(.68, .86, r); hot = a * .4;
          } else {
            a = max(0., 1. - r); a *= a * .5; hot = 0.;
          }
          float fade = 1. - vAge * vAge;
          if (a * fade < .004) discard;
          vec3 tint = linearToOutputTexel(vec4(vTone, 1.)).rgb;
          gl_FragColor = vec4(mix(tint, vec3(1.), hot * .85) * a * fade, a * fade);
        }`,
    }));
    this.points.name = "Strike sparks";
    this.points.frustumCulled = false;
    this.points.visible = false;
    this.points.renderOrder = 6;
    scene.add(this.points);
  }
  emit(x, y, z, vx, vy, vz, life, gravity, drag, size, shape, color, angle = 0) {
    const i = this.next;
    this.next = (i + 1) % Math.max(1, Math.min(this.count, this.capacity));
    this.origin[i * 3] = x; this.origin[i * 3 + 1] = y; this.origin[i * 3 + 2] = z;
    this.speed[i * 3] = vx; this.speed[i * 3 + 1] = vy; this.speed[i * 3 + 2] = vz;
    this.span[i * 4] = this.clock; this.span[i * 4 + 1] = life; this.span[i * 4 + 2] = gravity; this.span[i * 4 + 3] = drag;
    this.look[i * 3] = size; this.look[i * 3 + 1] = shape; this.look[i * 3 + 2] = angle;
    this.tone[i * 3] = color.r; this.tone[i * 3 + 1] = color.g; this.tone[i * 3 + 2] = color.b;
    this.until = Math.max(this.until, this.clock + life);
    this.dirty = true;
  }
  get live() { return this.clock < this.until; }
  update(dt, pixels, aspect) {
    this.clock += dt;
    // Rebase the clock while idle so long sessions never lose float precision.
    if (!this.live && this.clock > 600) { this.span.fill(-9); this.clock = 0; this.until = -1; this.dirty = true; }
    this.uniforms.clock.value = this.clock;
    this.uniforms.pixels.value = pixels;
    this.uniforms.aspect.value = aspect;
    this.points.visible = this.live;
    if (this.dirty) {
      this.dirty = false;
      for (const attribute of Object.values(this.geometry.attributes)) attribute.needsUpdate = true;
    }
  }
  clear() { this.span.fill(-9); this.until = -1; this.dirty = true; this.points.visible = false; }
  dispose() { this.points.removeFromParent(); this.geometry.dispose(); this.points.material.dispose(); }
}

const styleTones = Object.fromEntries(Object.entries(strikes).map(([k, v]) => [k, [new Color(v.core), v.body && new Color(v.body)]]));
// A directional fan along the blow plus one star flash at the contact point.
export function strikeBurst(pool, pos, angle, { kind = "blade", tint = white, heavy = false, calm = false, few = false, random = Math.random } = {}) {
  const key = strikeKind(kind), style = strikes[key], [core, own] = styleTones[key], body = own ?? tint;
  const y = pos.y + 0.95;
  pool.emit(pos.x, y, pos.z, 0, 0.2, 0, heavy ? 0.2 : 0.13, 0, 1, heavy ? 2.5 : 1.45, 1, body, random() * 0.7);
  if (calm) return;
  // Beside the mark of a weapon the common fan steps back, so a blow costs about as many sparks as before.
  const count = few ? (heavy ? 7 : 1) : heavy ? 15 : 7;
  for (let i = 0; i < count; i++) {
    const a = angle + (random() - 0.5) * (heavy ? 3.4 : 2.1), v = style.speed * (0.45 + random() * 0.75) * (heavy ? 1.25 : 1);
    const reach = style.speed < 0 ? 1.15 : 0.12;
    pool.emit(pos.x + Math.sin(a) * reach, y + (random() - 0.5) * 0.5, pos.z + Math.cos(a) * reach,
      Math.sin(a) * v, style.lift * (0.4 + random()) * Math.abs(style.speed) * 0.55, Math.cos(a) * v,
      style.life * (0.7 + random() * 0.6), style.gravity, style.drag,
      style.size * (heavy ? 1.3 : 1) * (0.7 + random() * 0.6), style.shape, i % 3 ? body : core, random() * tau);
  }
}

// ------------------------------------------------------------ slash ribbons
// Two nested blades of light in one mesh: `layer` 0 is the bright leading arc,
// layer 1 a wider, slower echo lifted off the plane so low cameras see volume.
function arcGeometry(angle, segments) {
  const position = [], uv = [], layer = [], index = [];
  for (const depth of [0, 1]) {
    const start = position.length / 3, rows = 4;
    for (let i = 0; i <= segments; i++) {
      const f = i / segments, a = angle * (f - 0.5);
      const width = Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, 0.06 + f * 0.92))), 0.55);
      for (let k = 0; k < rows; k++) {
        const v = k / (rows - 1);
        const r = 1 - (1 - v) * width * (depth ? 0.46 : 0.3) - depth * 0.05;
        position.push(Math.cos(a) * r, Math.sin(a) * r, 0.085 * Math.sin(2 * a) * width + depth * 0.075 * width * (1 - v));
        uv.push(f, v);
        layer.push(depth);
        if (i && k) {
          const at = start + i * rows + k;
          index.push(at - rows - 1, at - 1, at, at - rows - 1, at, at - rows);
        }
      }
    }
  }
  return pack(position, uv, layer, index);
}
// A crossed lance for thrusts: v = 1 along the spine, 0 at both edges.
function lanceGeometry() {
  const position = [], uv = [], layer = [], index = [];
  for (const turn of [0, 1]) for (const side of [-1, 1]) {
    const start = position.length / 3;
    for (let i = 0; i <= 10; i++) {
      const f = i / 10, w = 0.17 * Math.sin(Math.PI * Math.min(1, 0.1 + f * 0.9)) * (1 - f * 0.35) * side;
      position.push(0, 0, f - 0.5, turn ? 0 : w, turn ? w : 0, f - 0.5);
      uv.push(f, 1, f, 0);
      layer.push(turn, turn);
      if (i) { const at = start + i * 2; index.push(at - 2, at - 1, at, at, at - 1, at + 1); }
    }
  }
  return pack(position, uv, layer, index);
}
export function pack(position, uv, layer, index) {
  const geometry = new Geometry();
  geometry.setAttribute("position", new Attribute(new Float32Array(position), 3));
  geometry.setAttribute("uv", new Attribute(new Float32Array(uv), 2));
  geometry.setAttribute("layer", new Attribute(new Float32Array(layer), 1));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}
const noise = `
  float hash21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float grain(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash21(i), hash21(i + vec2(1., 0.)), f.x), mix(hash21(i + vec2(0., 1.)), hash21(i + 1.), f.x), f.y);
  }`;
const plain = "varying vec2 vUv; attribute float layer; varying float vLayer;\nvoid main() { vUv = uv; vLayer = layer; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const ribbonFragment = `${noise}
  uniform vec3 tint; uniform float progress, seed, flip, dim; varying vec2 vUv; varying float vLayer;
  void main() {
    float u = flip > .5 ? 1. - vUv.x : vUv.x, v = vUv.y;
    float lag = progress - vLayer * .1;
    if (lag <= 0.) discard;
    float head = min(1.06, lag * 3.2), tail = max(0., (lag - .22) * 1.32);
    float along = smoothstep(tail - .02, tail + .34, u) * (1. - smoothstep(head - .05, head, u));
    float streak = grain(vec2(u * 5. - lag * 4. + seed, v * 11. + seed)) * .65 + grain(vec2(u * 13. - lag * 7., v * 23.)) * .35;
    float body = v * v * smoothstep(.22, .78, streak + v * .42);
    float edge = smoothstep(.86, .97, v) * (vLayer < .5 ? 1. : .35);
    float wear = smoothstep(progress * 1.15 - .35, progress * 1.15 + .1, streak + v * .5);
    float a = along * wear * mix(1., .5, vLayer) * dim;
    vec3 tone = linearToOutputTexel(vec4(tint, 1.)).rgb;
    vec3 light = tone * body * 1.15 + mix(tone, vec3(1.), .82) * edge + vec3(1.) * edge * (1. - progress) * .35;
    // Premultiplied: the body still covers bright ground, the edge adds light.
    gl_FragColor = vec4(light * a, clamp(body * .62 + edge * .7, 0., 1.) * a);
  }`;
const ringFragment = `${noise}
  uniform vec3 tint; uniform float progress, seed, flip, dim; varying vec2 vUv; varying float vLayer;
  void main() {
    float v = flip > .5 ? 1. - vUv.y : vUv.y;
    float front = smoothstep(.8, .93, v) * smoothstep(1., .965, v);
    float rays = grain(vec2(abs(vUv.x - .5) * 88. + seed, v * 2.4 - progress * 3.));
    float wake = v * v * v * smoothstep(.3, .85, rays) * (1. - progress);
    float fade = (1. - progress) * (1. - progress * .4) * dim;
    vec3 tone = linearToOutputTexel(vec4(tint, 1.)).rgb;
    vec3 light = mix(tone, vec3(1.), .55 * (1. - progress)) * front * 1.1 + tone * wake * .75;
    gl_FragColor = vec4(light * fade, clamp(front * .5 + wake * .2, 0., 1.) * fade);
  }`;
const shader = (fragmentShader, vertexShader = plain) => () => new Shader({
  uniforms: { tint: { value: new Color("#ffffff") }, progress: { value: 0 }, seed: { value: 0 }, flip: { value: 0 }, dim: { value: 1 } },
  vertexShader, fragmentShader, transparent: true, depthWrite: false, premultipliedAlpha: true, side: DoubleSide, toneMapped: false,
});
export const ribbonMaterial = shader(ribbonFragment);
export const shockMaterial = shader(ringFragment);

function shockGeometry(segments = 60) {
  const position = [], uv = [], layer = [], index = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i * tau) / segments;
    for (let k = 0; k < 2; k++) {
      const r = k ? 1.02 : 0.42;
      position.push(Math.cos(a) * r, Math.sin(a) * r, 0);
      uv.push(i / segments, k);
      layer.push(0);
    }
    if (i) { const at = i * 2; index.push(at - 2, at - 1, at + 1, at - 2, at + 1, at); }
  }
  return pack(position, uv, layer, index);
}
export const energy = {
  sweep: arcGeometry(1.8, 28), spin: arcGeometry(5.2, 48), thrust: lanceGeometry(), shock: shockGeometry(),
};

// Bounded mesh pool. Released meshes keep their material and compiled program.
export class MeshPool {
  constructor(scene, make, geometry, limit = 12) { Object.assign(this, { scene, make, geometry, limit, spare: [] }); }
  take(geometry = this.geometry) {
    const mesh = this.spare.pop() ?? new Mesh(geometry, this.make());
    mesh.geometry = geometry;
    mesh.visible = true;
    this.scene.add(mesh);
    return mesh;
  }
  give(mesh) {
    this.scene.remove(mesh);
    if (this.spare.length < this.limit) this.spare.push(mesh);
    else mesh.material.dispose();
  }
  dispose() { for (const mesh of this.spare) mesh.material.dispose(); this.spare.length = 0; }
}

// ------------------------------------------------------------- ground scorch
// Burnt marks with cooling embers. Every mark on the floor is one quad of one mesh: a single draw call.
export class ScorchPool {
  constructor(scene, height = () => 0, count = 14) {
    Object.assign(this, { scene, height, count, capacity: count, next: 0, clock: 0, until: -1 });
    this.xyz = new Float32Array(count * 12);
    this.born = new Float32Array(count * 12);
    this.tone = new Float32Array(count * 12);
    const uv = [], index = [];
    for (let i = 0; i < count; i++) {
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      index.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 3);
    }
    const geometry = (this.geometry = new Geometry());
    for (const [name, array, n] of [["position", this.xyz, 3], ["born", this.born, 3], ["tone", this.tone, 3], ["uv", new Float32Array(uv), 2]])
      geometry.setAttribute(name, new Attribute(array, n));
    geometry.setIndex(index);
    this.uniforms = { clock: { value: 0 } };
    this.mesh = new Mesh(geometry, new Shader({
      uniforms: this.uniforms, transparent: true, depthWrite: false, premultipliedAlpha: true, side: DoubleSide, toneMapped: false,
      vertexShader: `
        attribute vec3 born, tone; varying vec2 vUv; varying vec3 vTone; varying float vAge, vSeed; uniform float clock;
        void main() {
          vUv = uv * 2. - 1.; vTone = tone; vSeed = born.z; vAge = (clock - born.x) / max(.001, born.y);
          gl_Position = vAge < 0. || vAge >= 1. ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `${noise}
        varying vec2 vUv; varying vec3 vTone; varying float vAge, vSeed;
        void main() {
          float r = length(vUv);
          if (r > 1.) discard;
          float n = grain(vUv * 3.4 + vSeed) * .65 + grain(vUv * 9. - vSeed) * .35;
          float soot = smoothstep(1., .3, r + (n - .5) * .7) * (1. - smoothstep(.55, 1., vAge));
          // Embers glow in the cracks and cool long before the soot fades.
          float crack = smoothstep(.09, .0, abs(n - .5)) * smoothstep(.95, .2, r);
          float heat = max(0., 1. - vAge * 2.4);
          vec3 tone = linearToOutputTexel(vec4(vTone, 1.)).rgb;
          float a = soot * .52;
          gl_FragColor = vec4(vec3(.035, .025, .04) * a + tone * crack * heat * heat * 1.1, a);
        }`,
    }));
    this.mesh.name = "Ground scorch";
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = -6;
    scene.add(this.mesh);
  }
  stamp(x, z, radius, color, life = 3.4) {
    if (!(radius > 0) || !Number.isFinite(x) || !Number.isFinite(z)) return;
    const i = this.next, turn = i * 2.4, c = Math.cos(turn) * radius, s = Math.sin(turn) * radius;
    this.next = (i + 1) % Math.max(1, Math.min(this.count, this.capacity));
    [[-c + s, -s - c], [c + s, s - c], [c - s, s + c], [-c - s, -s + c]].forEach(([u, v], k) => {
      const at = (i * 4 + k) * 3;
      this.xyz[at] = x + u; this.xyz[at + 1] = this.height(this.scene, x + u) + 0.034; this.xyz[at + 2] = z + v;
      this.born[at] = this.clock; this.born[at + 1] = life; this.born[at + 2] = i * 7.3 + 1;
      this.tone[at] = color.r; this.tone[at + 1] = color.g; this.tone[at + 2] = color.b;
    });
    this.until = Math.max(this.until, this.clock + life);
    this.dirty = true;
  }
  get live() { return this.clock < this.until; }
  update(dt) {
    this.clock += dt;
    if (!this.live && this.clock > 600) this.clear();
    this.uniforms.clock.value = this.clock;
    this.mesh.visible = this.live;
    if (!this.dirty) return;
    this.dirty = false;
    for (const name of ["position", "born", "tone"]) this.geometry.attributes[name].needsUpdate = true;
  }
  clear() { this.born.fill(0); this.clock = 0; this.until = -1; this.next = 0; this.dirty = true; this.mesh.visible = false; }
  dispose() { this.mesh.removeFromParent(); this.geometry.dispose(); this.mesh.material.dispose(); }
}

// ------------------------------------------------------------- travelling ring warning
// A flat band whose two edges are moved to where the wave really hurts. The middle row is its bright front.
const around = 64, edge = [0.42, 1, 0.42];
export function bandGeometry() {
  const geometry = new Geometry(), tone = [], index = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i <= around; i++) {
    tone.push(edge[row], edge[row], edge[row]);
    if (row && i) { const at = row * (around + 1) + i, down = at - around - 1; index.push(down - 1, at - 1, at, down - 1, at, down); }
  }
  geometry.setAttribute("position", new Attribute(new Float32Array(3 * 3 * (around + 1)), 3));
  geometry.setAttribute("color", new Attribute(new Float32Array(tone), 3));
  geometry.setIndex(index);
  return geometry;
}
// Rewrites the same buffer; nothing is allocated.
const turns = Array.from({ length: around + 1 }, (_, i) => [Math.cos((i * tau) / around), Math.sin((i * tau) / around)]);
export function shapeBand(geometry, inner, front, outer) {
  const spots = geometry.attributes.position, xyz = spots.array;
  let at = 0;
  for (let row = 0; row < 3; row++) {
    const r = row === 0 ? inner : row === 1 ? front : outer;
    for (let i = 0; i <= around; i++, at += 3) { xyz[at] = turns[i][0] * r; xyz[at + 1] = turns[i][1] * r; }
  }
  spots.needsUpdate = true;
}

// ------------------------------------------------------------- blade trails
// The path the real blade took: its edge is sampled in world space every frame and drawn as a smooth
// strip. All trails share one mesh and one draw call, with room for a full team of four.
const samples = 10, between = 3, rows = (samples - 1) * between + 1;
const bladeBox = new Box(), toShape = new Group().matrix.clone(), partToShape = toShape.clone();
const lengths = new WeakMap(), still = new Vec(), spot = new Vec();
// How far the drawn weapon reaches from the hand, measured once per weapon, ornaments left out.
export function bladeReach(shape) {
  if (lengths.has(shape)) return lengths.get(shape);
  bladeBox.makeEmpty();
  shape.updateWorldMatrix(true, true);
  toShape.copy(shape.matrixWorld).invert();
  const visit = node => {
    if (node.name === "weapon-seat") return;
    const spots = node.isMesh && node.geometry?.attributes.position;
    if (spots) {
      // Straight from the part into the weapon's own space. A box turned on the way would grow at every turn,
      // so the points themselves are measured, once.
      partToShape.multiplyMatrices(toShape, node.matrixWorld);
      for (let i = 0; i < spots.count; i++) bladeBox.expandByPoint(spot.fromBufferAttribute(spots, i).applyMatrix4(partToShape));
    }
    for (const child of node.children) visit(child);
  };
  visit(shape);
  const reach = bladeBox.isEmpty() || !Number.isFinite(bladeBox.max.y) ? 0 : Math.max(0.2, bladeBox.max.y);
  lengths.set(shape, reach);
  return reach;
}
export class BladeTrails {
  constructor(scene, slots = 4) {
    this.life = 0.15;
    this.slots = Array.from({ length: slots }, () => ({ owner: null, seen: false, points: [], tint: new Color(), power: 1 }));
    const total = slots * rows * 2, index = [];
    this.xyz = new Float32Array(total * 3);
    this.tone = new Float32Array(total * 4);
    for (let s = 0; s < slots; s++) for (let i = 1; i < rows; i++) {
      const at = (s * rows + i) * 2;
      index.push(at - 2, at - 1, at, at, at - 1, at + 1);
    }
    const geometry = (this.geometry = new Geometry());
    geometry.setAttribute("position", new Attribute(this.xyz, 3));
    geometry.setAttribute("tone", new Attribute(this.tone, 4));
    geometry.setIndex(index);
    this.mesh = new Mesh(geometry, new Shader({
      transparent: true, depthWrite: false, blending: Additive, side: DoubleSide, toneMapped: false,
      vertexShader: "attribute vec4 tone; varying vec4 vTone; void main() { vTone = tone; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying vec4 vTone; void main() { if (vTone.a < .004) discard; gl_FragColor = vec4(linearToOutputTexel(vec4(vTone.rgb, 1.)).rgb, vTone.a); }",
    }));
    this.mesh.name = "Blade trails";
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 6;
    scene.add(this.mesh);
  }
  // Called once per frame while a weapon is cutting. `shape` is the drawn weapon in the hand.
  follow(owner, shape, tint, power = 1, root = 0.42) {
    const reach = bladeReach(shape);
    if (!reach) return;
    const slot = this.slots.find(s => s.owner === owner) ?? this.slots.find(s => !s.points.length);
    if (!slot) return;
    if (slot.owner !== owner) { slot.owner = owner; slot.points.length = 0; }
    shape.updateWorldMatrix(true, false);
    slot.tint.copy(tint);
    slot.power = power;
    // An impact freeze holds the blade, so the cut behind it has to stay as it is.
    if (slot.points[0] && still.set(0, reach, 0).applyMatrix4(shape.matrixWorld).distanceTo(slot.points[0].tip) < 0.004) return;
    const spare = slot.points.length >= samples ? slot.points.pop() : { base: new Vec(), tip: new Vec(), age: 0 };
    spare.base.set(0, reach * root, 0).applyMatrix4(shape.matrixWorld);
    spare.tip.set(0, reach, 0).applyMatrix4(shape.matrixWorld);
    spare.age = 0;
    // A blink or a new round is a jump, not a cut.
    if (slot.points[0]?.tip.distanceTo(spare.tip) > 3.2) slot.points.length = 0;
    slot.points.unshift(spare);
  }
  update(dt) {
    let any = false;
    for (const [s, slot] of this.slots.entries()) {
      for (const p of slot.points) p.age += dt;
      while (slot.points.length && slot.points.at(-1).age > this.life) slot.points.pop();
      const n = slot.points.length;
      if (!n) slot.owner = null;
      if (n > 1) any = true;
      for (let i = 0; i < rows; i++) {
        const at = (s * rows + i) * 2;
        if (n < 2) { this.tone[at * 4 + 3] = this.tone[at * 4 + 7] = 0; continue; }
        const f = Math.min(n - 1, i / between), k = Math.min(n - 2, Math.floor(f)), t = f - k;
        const a = slot.points[Math.max(0, k - 1)], b = slot.points[k], c = slot.points[k + 1], d = slot.points[Math.min(n - 1, k + 2)];
        const fade = Math.max(0, 1 - (b.age + (c.age - b.age) * t) / this.life) * (i / between > n - 1 ? 0 : 1);
        for (const [side, key] of [[0, "base"], [1, "tip"]]) {
          const v = (at + side) * 3, w = (at + side) * 4;
          this.xyz[v] = curve(a[key].x, b[key].x, c[key].x, d[key].x, t);
          this.xyz[v + 1] = curve(a[key].y, b[key].y, c[key].y, d[key].y, t);
          this.xyz[v + 2] = curve(a[key].z, b[key].z, c[key].z, d[key].z, t);
          // White-hot along the edge, the hero's own colour towards the hand.
          const hot = side ? 0.55 : 0;
          this.tone[w] = slot.tint.r + (1 - slot.tint.r) * hot;
          this.tone[w + 1] = slot.tint.g + (1 - slot.tint.g) * hot;
          this.tone[w + 2] = slot.tint.b + (1 - slot.tint.b) * hot;
          this.tone[w + 3] = side ? Math.min(1, fade * fade * 0.8 * slot.power) : 0;
        }
      }
    }
    if (!any && !this.mesh.visible) return;
    this.mesh.visible = any;
    this.geometry.attributes.position.needsUpdate = this.geometry.attributes.tone.needsUpdate = true;
  }
  clear() { for (const slot of this.slots) { slot.owner = null; slot.points.length = 0; } this.mesh.visible = false; }
  dispose() { this.mesh.removeFromParent(); this.geometry.dispose(); this.mesh.material.dispose(); }
}
const curve = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

// ------------------------------------------------------------- ally bond aura
function columnGeometry() {
  const position = [], uv = [], layer = [], index = [];
  for (const shell of [0, 1]) {
    const start = position.length / 3;
    for (let i = 0; i <= 28; i++) {
      const a = (i * tau) / 28;
      for (let k = 0; k <= 4; k++) {
        const v = k / 4, r = (shell ? 0.72 : 1.05) * (1 + 0.42 * (1 - v) ** 3 - 0.18 * v);
        position.push(Math.sin(a) * r, v * (shell ? 4.1 : 3), Math.cos(a) * r);
        uv.push(i / 28, v);
        layer.push(shell);
        if (i && k) { const at = start + i * 5 + k; index.push(at - 6, at - 1, at, at - 6, at, at - 5); }
      }
    }
  }
  return pack(position, uv, layer, index);
}
function sealGeometry() {
  const p = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0];
  return pack(p, [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, 0, 0], [0, 1, 2, 0, 2, 3]);
}
const auraFragment = `${noise}
  uniform vec3 tint; uniform float progress, seed, flip, dim; varying vec2 vUv; varying float vLayer;
  void main() {
    float v = vUv.y, rise = smoothstep(v - .25, v, progress * 3.4), fall = 1. - smoothstep(.55, 1., progress + v * .18);
    float spin = vUv.x + (vLayer < .5 ? 1. : -1.) * progress * .7;
    // The noise domain wraps on whole turns, so the seam never shows.
    float flame = grain(vec2(abs(fract(spin) - .5) * 30. + seed, v * 3.2 - progress * 8.));
    float helix = smoothstep(.13, .0, abs(fract(spin * 3. + v * 1.6) - .5));
    float a = (flame * flame * (1. - v) * 1.1 + helix * .8 * (1. - v)) * rise * fall * dim;
    a += smoothstep(.16, 0., v) * rise * fall * .55 * dim;
    vec3 tone = linearToOutputTexel(vec4(tint, 1.)).rgb;
    gl_FragColor = vec4(mix(tone, vec3(1.), helix * .55) * a, a * .28);
  }`;
const sealFragment = `
  uniform vec3 tint; uniform float progress, seed, flip, dim; varying vec2 vUv; varying float vLayer;
  void main() {
    vec2 q = (vUv - .5) * 2.; float r = length(q);
    if (r > 1.) discard;
    float a = atan(q.y, q.x + 1e-5) + progress * 1.4;
    float ray = pow(max(.0001, abs(cos(a * 4.))), 26. * r + 3.) * smoothstep(1., .25, r) * smoothstep(.12, .3, r);
    float rim = smoothstep(.025, .0, abs(r - .62)) + .6 * smoothstep(.015, .0, abs(r - .7));
    float star = smoothstep(.02, .0, abs(r * (1. + .22 * cos(a * 8.)) - .46));
    float open = smoothstep(r - .1, r, progress * 4.2) * (1. - smoothstep(.62, 1., progress)) * dim;
    float glow = (ray + rim + star * .8 + .22 * (1. - r)) * open;
    vec3 tone = linearToOutputTexel(vec4(tint, 1.)).rgb;
    gl_FragColor = vec4(mix(tone, vec3(1.), .4 * (rim + ray)) * glow, glow * .4);
  }`;
export const auraMaterial = shader(auraFragment);
export const sealMaterial = shader(sealFragment);

export const bondBlue = new Color("#3b97ff");
const bondPale = new Color("#c9e8ff"), bondGold = new Color("#ffe49a");
// Rising pillar plus a blooming star seal, following the new ally.
export class BondAura {
  constructor(scene) {
    this.scene = scene;
    this.root = new Group();
    this.root.name = "Ally bond aura";
    this.column = new Mesh(columnGeometry(), auraMaterial());
    this.seal = new Mesh(sealGeometry(), sealMaterial());
    this.seal.rotation.x = -Math.PI / 2;
    this.seal.position.y = 0.1;
    this.seal.scale.setScalar(3.1);
    this.column.renderOrder = this.seal.renderOrder = 5;
    for (const mesh of [this.column, this.seal]) mesh.material.uniforms.tint.value.copy(bondBlue);
    this.root.add(this.column, this.seal);
    this.left = 0;
    this.life = 1.7;
  }
  start(unit, calm) {
    this.unit = unit;
    this.calm = calm;
    this.left = this.life;
    this.sent = 0;
    this.column.visible = !calm;
    this.scene.add(this.root);
    this.update(0, null);
  }
  update(dt, sparks) {
    if (!this.left) return;
    this.left = Math.max(0, this.left - dt);
    const unit = this.unit;
    if (!this.left || !unit?.root.parent) return this.stop();
    const p = this.calm ? 0.42 : 1 - this.left / this.life;
    this.root.position.set(unit.pos.x, unit.root.position.y - (unit.hop || 0) - (unit.hover || 0), unit.pos.z);
    for (const mesh of [this.column, this.seal]) {
      mesh.material.uniforms.progress.value = p;
      mesh.material.uniforms.dim.value = this.calm ? 0.7 * Math.min(1, this.left * 2) : 1;
    }
    if (this.calm || !sparks) return;
    // Motes climb the pillar in a double spiral for the first two thirds.
    for (const due = Math.floor(Math.min(1, p * 1.5) * 34); this.sent < due; this.sent++) {
      const k = this.sent, a = k * 0.62 + (k % 2) * Math.PI, r = 0.95 + 0.25 * Math.sin(k * 1.7);
      sparks.emit(this.root.position.x + Math.sin(a) * r, this.root.position.y + 0.15, this.root.position.z + Math.cos(a) * r,
        Math.cos(a) * 1.5, 3.1 + (k % 5) * 0.35, -Math.sin(a) * 1.5, 0.95, -0.6, 0.9,
        k % 4 ? 0.2 : 0.62, k % 4 ? 2 : 1, k % 4 === 0 ? bondGold : k % 2 ? bondPale : bondBlue, k);
    }
  }
  stop() { this.left = 0; this.unit = null; this.root.removeFromParent(); }
  dispose() {
    this.stop();
    for (const mesh of [this.column, this.seal]) { mesh.geometry.dispose(); mesh.material.dispose(); }
  }
}

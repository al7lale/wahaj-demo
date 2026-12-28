// Ground indicators. One colour and one silhouette per role, so the rings also
// read without colour vision. Soft edges are baked into vertex alpha: no
// textures, sharp at any resolution, identical with and without antialiasing.
//   player  white   clean band, four compass ticks and a facing chevron
//   enemy   orange  segmented band
//   boss    red     band plus an outer crown of fangs ("boss-ring")
//   ally    blue    band with an outer ring of rays
//   control amber   chevron band inside a broken outer hoop: the teammate or guardian the player is moving
import { Et as Geometry, yt as Attribute } from "./three-runtime.js";

const tau = Math.PI * 2;
export const ringColors = { player: 0xffffff, ally: 0x2185ff, enemy: 0xff8518, boss: 0xff242c, control: 0xffb830 };

function builder() {
  const position = [], tone = [];
  // Every point is [x, y, brightness, alpha]. Brightness multiplies the role colour.
  function tri(...points) {
    for (const [x, y, v, a] of points) {
      position.push(x, y, 0);
      tone.push(v, v, v, a);
    }
  }
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const polar = (angle, r, v, a) => [Math.cos(angle) * r, Math.sin(angle) * r, v, a];
  // Radial profile rows: [radius, brightness, alpha]. shape(i) scales alpha per segment.
  function band(rows, segments = 40, shape = () => 1) {
    for (let i = 0; i < segments; i++) {
      const a = (i * tau) / segments, b = ((i + 1) * tau) / segments;
      const p = shape(i), q = shape((i + 1) % segments);
      for (let k = 1; k < rows.length; k++) {
        const [r0, v0, a0] = rows[k - 1], [r1, v1, a1] = rows[k];
        quad(polar(a, r0, v0, a0 * p), polar(a, r1, v1, a1 * p), polar(b, r1, v1, a1 * q), polar(b, r0, v0, a0 * q));
      }
    }
  }
  // A solid dart with a dark keyline, pointing outward.
  function dart(angle, base, tip, width, alpha = 1) {
    const at = (r, side, v, a) => {
      const c = Math.cos(angle), s = Math.sin(angle);
      return [c * r - s * side, s * r + c * side, v, a];
    };
    tri(at(base - 0.02, -width * 1.45, 0, 0.5 * alpha), at(tip + 0.05, 0, 0, 0.5 * alpha), at(base - 0.02, width * 1.45, 0, 0.5 * alpha));
    tri(at(base, -width, 1, alpha), at(tip, 0, 1, alpha), at(base, width, 1, alpha));
  }
  function build() {
    const geometry = new Geometry();
    geometry.setAttribute("position", new Attribute(new Float32Array(position), 3));
    // Four components switch on per-vertex alpha for transparent materials.
    geometry.setAttribute("color", new Attribute(new Float32Array(tone), 4));
    geometry.computeBoundingSphere();
    return geometry;
  }
  return { band, dart, build };
}

// Dark keylines hold the shape on snow and pale stone; the skirt is the glow.
const profile = (inner, outer, glow) => [
  [inner - 0.17, 1, 0], [inner - 0.045, 1, glow * 0.8], [inner - 0.032, 0, 0.72], [inner - 0.004, 0, 0.72],
  [inner + 0.008, 1, 1], [outer - 0.008, 1, 1],
  [outer + 0.004, 0, 0.72], [outer + 0.034, 0, 0.72], [outer + 0.05, 1, glow], [outer + 0.27, 1, 0],
];

function player() {
  const { band, dart, build } = builder();
  band(profile(0.51, 0.655, 0.6), 48);
  // The disc lies face up, so local -Y is the direction the hero faces.
  dart(-Math.PI / 2, 0.73, 0.94, 0.13);
  for (const angle of [0, Math.PI / 2, Math.PI]) dart(angle, 0.725, 0.81, 0.055);
  return build();
}
function control() {
  const { band, dart, build } = builder();
  band(profile(0.5, 0.67, 0.7), 48);
  dart(-Math.PI / 2, 0.74, 1.2, 0.2);
  for (const angle of [0, Math.PI / 2, Math.PI]) dart(angle, 0.73, 0.9, 0.08);
  // Four long arcs with clear gaps. No other ring on the floor has them.
  band([[0.9, 1, 0], [0.93, 0, 0.7], [0.95, 1, 1], [1.03, 1, 1], [1.05, 0, 0.7], [1.08, 1, 0.45], [1.28, 1, 0]], 48, i => (i % 12 < 3 ? 0 : 1));
  return build();
}
function enemy() {
  const { band, build } = builder();
  band(profile(0.505, 0.665, 0.6), 48, i => (i % 12 < 1 ? 0.3 : 1));
  return build();
}
function boss() {
  const { band, build } = builder();
  band(profile(0.49, 0.67, 0.6), 48);
  return build();
}
function fangs() {
  const { band, dart, build } = builder();
  band([[0.74, 1, 0], [0.775, 1, 0.5], [0.79, 0, 0.5], [0.8, 1, 1], [0.835, 1, 1], [0.85, 0, 0.5], [0.87, 1, 0.45], [1.16, 1, 0]], 48);
  for (let i = 0; i < 12; i++) dart((i * tau) / 12, 0.85, i % 3 ? 0.98 : 1.13, i % 3 ? 0.055 : 0.085);
  return build();
}
function ally() {
  const { band, dart, build } = builder();
  band(profile(0.505, 0.66, 0.7), 48);
  // Long and short rays plus a thin halo: a sunburst, never the boss's fangs.
  for (let i = 0; i < 16; i++) dart((i * tau) / 16, 0.725, i % 2 ? 0.84 : 1.02, i % 2 ? 0.034 : 0.05);
  band([[1.05, 1, 0], [1.065, 1, 0.9], [1.09, 1, 0.9], [1.105, 1, 0.3], [1.24, 1, 0]], 48);
  return build();
}

export const ringShapes = { player: player(), enemy: enemy(), boss: boss(), ally: ally(), control: control(), fangs: fangs() };

// Breathing glow. Bosses beat fast and hard, everyone else stays calm so the
// player's ring is the steadiest thing on the floor.
export function ringPulse(role, clock, phase = 0) {
  if (role === "boss") {
    const beat = Math.max(0, Math.sin(clock * 5.2 + phase));
    return 0.78 + 0.22 * beat * beat;
  }
  if (role === "control") return 0.86 + 0.14 * Math.sin(clock * 5 + phase);
  if (role === "ally") return 0.92 + 0.08 * Math.sin(clock * 2.6 + phase);
  return role === "enemy" ? 0.94 : 1;
}

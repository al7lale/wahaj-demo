// Per-biome light rigs, carved floor relief, surface shaders and ambient motes.
// Everything here is baked once or runs on the GPU; no per-frame allocation.
import {
  hi as Texture, ie as Color, Et as Geometry, yt as Attribute, Qa as Points, Yn as Shader, R as Vec
} from "./three-runtime.js";

const tau = Math.PI * 2;

// key/fill/rim: [colour, intensity, position]. hemi: [sky, ground, intensity].
// fog: [near, far] in arena radii-independent units, scaled with the arena.
// pool tints the lit centre of the floor, rune lights the carved glyphs.
// exposure develops the whole picture for this realm: bright snow is held back, deep caves are opened up.
// The key is far stronger than the sky so that forms turn, and the rim behind is nearly as strong as the key.
// edge is the silhouette light that separates characters from this backdrop.
export const rigs = {
  gold:    { exposure:1.02, key:["#ffdca0",3.3,[-9,13,12]], fill:["#ffa868",.75,[-11,5,-8]],  rim:["#74cfff",2.5,[11,6,-12]], hemi:["#d5e5ff","#a08066",0.84], ambient:0.18, fog:[15,70], floor:"#d2c0a4", pool:"#fff0d0", rune:"#ffb347", edge:"#8fdcff", motes:["glow","#ffe9a6","#ffb25a"] },
  snow:    { exposure:0.92, key:["#f2f7ff",2.95,[-8,14,11]],  fill:["#7fa8ff",.95,[-11,5,-9]],  rim:["#9af4ff",2.6,[11,6,-12]],  hemi:["#dff2ff","#6d92c4",0.84], ambient:0.17, fog:[13,58], floor:"#a9c6df", pool:"#e6f6ff", rune:"#6fe6ff", edge:"#d8fbff", motes:["snow","#ffffff","#bfe9ff"] },
  volcano: { exposure:1.1, key:["#ffdcc0",3.1,[-8,12,12]], fill:["#ff6a3a",.95,[-10,3,-9]], rim:["#ff8a3c",3,[11,4,-12]],  hemi:["#c2b8e0","#6a4246",0.78],  ambient:0.17, fog:[13,58], floor:"#9a98a6", pool:"#ffe4d2", rune:"#ff5a1c", edge:"#ffa45c", motes:["ember","#ffb14d","#ff4a18"] },
  forest:  { exposure:1.12, key:["#fff3c4",3.1,[-8,14,11]], fill:["#4fe0b0",.85,[-11,5,-8]],  rim:["#8effd2",2.6,[11,6,-12]],  hemi:["#d4ffe8","#4a7460",0.84], ambient:0.18, fog:[14,62], floor:"#a2b8a8", pool:"#f2ffe2", rune:"#6bffb4", edge:"#b4ffe0", motes:["glow","#d5ff8a","#7dffcf"] },
  desert:  { exposure:0.98, key:["#ffdfb8",3.2,[-10,11,12]],fill:["#d06bff",.8,[-10,4,-9]],   rim:["#ff9ae0",2.5,[11,5,-12]], hemi:["#dcdcff","#98796a",0.8],  ambient:0.17, fog:[14,62], floor:"#cdbca4", pool:"#fff0d6", rune:"#ffbf4a", edge:"#ffc0f0", motes:["sand","#ffe2a8","#ffb56e"] },
  sky:     { exposure:0.94, key:["#fff6de",3.25,[-9,14,11]],  fill:["#8ec4ff",.95,[-11,6,-8]],  rim:["#a5e2ff",2.4,[11,7,-12]],  hemi:["#e6f5ff","#90a9d8",0.9], ambient:0.18, fog:[17,80], floor:"#cfcbb8", pool:"#fff6d8", rune:"#ffdf7a", edge:"#e4f8ff", motes:["glow","#ffffff","#ffe49a"] },
  castle:  { exposure:1.14, key:["#f6dcff",2.8,[-8,13,11]], fill:["#ff5f88",.8,[-10,4,-9]], rim:["#ff8fb4",2.8,[11,5,-12]], hemi:["#c0bcff","#645068",0.82],  ambient:0.18, fog:[13,56], floor:"#a59cb0", pool:"#ffe6f0", rune:"#ff5f92", edge:"#ffb6d2", motes:["ember","#ff9ab8","#ffcf82"] },
  ocean:   { exposure:1.1, key:["#c8fff6",2.8,[-7,15,10]], fill:["#2aa8ff",1.15,[-11,4,-9]], rim:["#5cffe6",2.8,[11,6,-12]], hemi:["#b0f0ff","#2c6474",0.88], ambient:0.19, fog:[11,50], floor:"#86aeb4", pool:"#dcfff8", rune:"#3dffe0", edge:"#a4fff2", motes:["bubble","#d2fffb","#6ff2ff"] },
  cavern:  { exposure:1.14, key:["#e6d2ff",2.75,[-8,13,11]], fill:["#5c7bff",.95,[-10,4,-9]],  rim:["#d889ff",2.9,[11,5,-12]], hemi:["#c9c0ff","#54427a",0.84],  ambient:0.19, fog:[12,52], floor:"#a79cc0", pool:"#f2e8ff", rune:"#b97aff", edge:"#e6baff", motes:["glow","#d9a4ff","#86f2ff"] },
  cosmic:  { exposure:1.12, key:["#dcd8ff",2.8,[-9,13,11]],  fill:["#a050ff",.9,[-10,4,-9]],  rim:["#62e8ff",3,[11,6,-12]], hemi:["#b8c0ff","#4a3c78",0.84], ambient:0.19, fog:[16,76], floor:"#958cb4", pool:"#e8e8ff", rune:"#62e6ff", edge:"#a4f2ff", motes:["glow","#9df0ff","#e59cff"] },
  abyss:   { exposure:1.12, key:["#e2c4ff",2.75,[-8,13,11]], fill:["#ff6be0",.75,[-10,4,-9]], rim:["#8fb4ff",2.9,[11,6,-12]],  hemi:["#b8ccff","#5c4080",0.84],  ambient:0.18, fog:[12,54], floor:"#a48cc0", pool:"#f8e8ff", rune:"#f07aff", edge:"#d2c6ff", motes:["glow","#f3a6ff","#9cc2ff"] },
  mirage:  { exposure:1, key:["#ffe2c6",3.1,[-10,11,12]], fill:["#ff6fa8",.75,[-10,4,-9]],  rim:["#ffb0f0",2.6,[11,5,-12]], hemi:["#dccfff","#86666c",0.82],  ambient:0.17, fog:[14,62], floor:"#cbb4a6", pool:"#fff0e0", rune:"#ffc86a", edge:"#ffd2f4", motes:["sand","#ffe6ae","#ff9ec4"] },
};
export const rigFor = id => (Object.hasOwn(rigs, id) ? rigs[id] : rigs.gold);

// One packed canvas drives three material inputs, aligned with the tile mosaic:
// red = height, green = roughness, blue = the light mask of the carved glyphs.
export function carvedRelief(random) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  // CPU raster on purpose: thousands of small multiply/lighter rects each force a
  // destination read on a GPU canvas and stall the first battle frame for seconds.
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.fillStyle = "#8ec400";
  c.fillRect(0, 0, 1024, 1024);
  const mode = (name, fn) => { c.globalCompositeOperation = name; fn(); c.globalCompositeOperation = "source-over"; };
  // Stone grain, chips and worn polish.
  mode("lighter", () => {
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = random() < 0.5 ? "#160000" : "#0a1400";
      c.fillRect(random() * 1024, random() * 1024, 1 + random() * 4, 1 + random() * 2);
    }
  });
  mode("multiply", () => {
    for (let i = 0; i < 5200; i++) {
      c.fillStyle = random() < 0.6 ? "#dcffff" : "#ffdcff";
      c.fillRect(random() * 1024, random() * 1024, 1 + random() * 5, 1 + random() * 2);
    }
    for (let i = 0; i < 26; i++) {
      const x = random() * 1024, y = random() * 1024, r = 40 + random() * 90;
      const worn = c.createRadialGradient(x, y, 0, x, y, r);
      worn.addColorStop(0, "#ff9cff");
      worn.addColorStop(1, "#ffffff");
      c.fillStyle = worn;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  c.translate(512, 512);
  const around = (n, fn) => {
    c.save();
    for (let i = 0; i < n; i++) { fn(i); c.rotate(tau / n); }
    c.restore();
  };
  const circle = (r, w, color) => {
    c.beginPath(); c.arc(0, 0, r, 0, tau); c.lineWidth = w; c.strokeStyle = color; c.stroke();
  };
  // Mortar joints: the same six courses and offsets as the painted tiles.
  c.save();
  for (let i = 0; i < 6; i++) {
    const r = 114 + 62 * i;
    mode("multiply", () => {
      circle(r, 5, "#46ffff");
      around(16 + 8 * i, () => { c.fillStyle = "#46ffff"; c.fillRect(r, -2, 62, 5); });
    });
    mode("lighter", () => {
      circle(r + 4, 2, "#2c0000");
      around(16 + 8 * i, () => { c.fillStyle = "#2c0000"; c.fillRect(r + 3, 3, 56, 2); });
    });
    c.rotate(0.093);
  }
  c.restore();
  // Raised metal bands take a tighter highlight than the stone around them.
  for (const [r, w] of [[97, 18], [259, 28], [479, 47]]) {
    mode("lighter", () => circle(r, w, "#300000"));
    mode("multiply", () => circle(r, w, "#ff84ff"));
  }
  // Carved ornament course: mirrored geometric motifs, deliberately not letters.
  const motifs = [
    () => { for (const k of [1, .42]) { c.moveTo(0, -1.5 * k); c.lineTo(1.1 * k, 0); c.lineTo(0, 1.5 * k); c.lineTo(-1.1 * k, 0); c.closePath(); } },
    () => { for (const y of [-1.2, -.3, .6]) { c.moveTo(-1.1, y + .8); c.lineTo(0, y); c.lineTo(1.1, y + .8); } },
    () => { c.moveTo(0, 1.5); c.lineTo(0, -.6); for (const y of [.7, -.1, -.9]) { c.moveTo(-1.05, y - .7); c.lineTo(0, y); c.lineTo(1.05, y - .7); } },
    () => { c.moveTo(-1.1, 1.5); c.lineTo(-1.1, -.2); c.arc(0, -.2, 1.1, Math.PI, 0); c.lineTo(1.1, 1.5); c.moveTo(.35, .5); c.arc(0, .5, .35, 0, tau); },
    () => { c.moveTo(-1.1, .9); c.arc(0, .9, 1.1, Math.PI, 0); c.closePath(); for (const a of [-2.4, -Math.PI / 2, -.74]) { c.moveTo(Math.cos(a) * 1.55, .9 + Math.sin(a) * 1.55); c.lineTo(Math.cos(a) * 2.3, .9 + Math.sin(a) * 2.3); } },
  ];
  let turn = 0;
  const glyph = (r, size, blur) => {
    c.save();
    c.translate(r, 0);
    c.rotate(Math.PI / 2);
    c.scale(size, size);
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    motifs[turn++ % motifs.length]();
    mode("multiply", () => { c.strokeStyle = "#40c8ff"; c.lineWidth = 0.62; c.stroke(); });
    mode("lighter", () => {
      c.shadowColor = "#0000ff"; c.shadowBlur = blur;
      c.strokeStyle = "#0000ff"; c.lineWidth = 0.3; c.stroke();
      c.shadowBlur = 0;
    });
    c.restore();
  };
  around(25, () => glyph(331, 8.5, 12));
  around(15, () => glyph(207, 6.2, 9));
  mode("lighter", () => {
    circle(306, 1.6, "#000078"); circle(356, 1.6, "#000078");
    circle(242, 1.4, "#000090"); circle(276, 1.4, "#000090");
    circle(451, 1.8, "#0000a0"); circle(507, 3, "#0000c0");
    around(80, i => { if (i % 2) { c.fillStyle = "#0000a8"; c.beginPath(); c.arc(479, 0, 3, 0, tau); c.fill(); } });
  });
  const map = new Texture(canvas);
  map.anisotropy = 4;
  return map;
}

// Floor: a lit pool in the middle, grounded falloff at the rim, breathing glyphs.
export function carvedFloor(material) {
  const uniforms = {
    floorPool: { value: new Color("#ffffff") }, floorRune: { value: new Color("#ffb347") },
    floorClock: { value: 0 }, floorFinish: { value: 1 },
  };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = "uniform vec3 floorPool, floorRune;\nuniform float floorClock, floorFinish;\n" + shader.fragmentShader
      .replace("#include <map_fragment>", `#include <map_fragment>
        float floorSpan = length(vMapUv - .5) * 2.;
        vec3 floorShade = mix(floorPool * 1.42, vec3(.66), smoothstep(.08, 1.02, floorSpan));
        diffuseColor.rgb *= mix(vec3(1.), floorShade, floorFinish);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        #ifdef USE_ROUGHNESSMAP
          float carved = texture2D(roughnessMap, vRoughnessMapUv).b;
          float tide = .62 + .38 * sin(floorSpan * 15. - floorClock * 1.35);
          totalEmissiveRadiance += floorRune * carved * tide * .95 * floorFinish;
        #endif`);
  };
  return uniforms;
}

// Kerb: cut blocks with dark joints and a lit inlay, derived from position so
// the circular torus and the angular rims share one material and no texture.
export function carvedKerb(material) {
  const uniforms = { kerbRune: { value: new Color("#ffb347") }, kerbRound: { value: 1 }, kerbFinish: { value: 1 } };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = "varying vec3 kerbPoint;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nkerbPoint = position;");
    shader.fragmentShader = "varying vec3 kerbPoint;\nuniform vec3 kerbRune;\nuniform float kerbRound, kerbFinish;\n" + shader.fragmentShader
      .replace("#include <map_fragment>", `#include <map_fragment>
        float kerbRun = kerbRound > .5 ? atan(kerbPoint.y, kerbPoint.x) * 7.6394 : (kerbPoint.x + kerbPoint.y) * .62;
        float kerbCell = floor(kerbRun);
        float kerbEdge = abs(fract(kerbRun) - .5) * 2.;
        float kerbSoft = .02 + min(.4, fwidth(kerbPoint.x) + fwidth(kerbPoint.y));
        float kerbJoint = smoothstep(.95 - kerbSoft, .97, kerbEdge);
        float kerbTone = .84 + .26 * fract(sin(kerbCell * 12.9898) * 43758.5453);
        diffuseColor.rgb *= mix(1., kerbTone * (1. - .72 * kerbJoint), kerbFinish);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float kerbLit = step(.5, fract(kerbCell * .25 + .01)) * step(fract(kerbCell * .25 + .01), .7);
        totalEmissiveRadiance += kerbRune * kerbLit * (1. - smoothstep(.10, .10 + kerbSoft, kerbEdge)) * .8 * kerbFinish;`);
  };
  return uniforms;
}

// Ambient motes: one draw call, no CPU work after creation. Styles only change
// uniforms, so switching realm never rebuilds a buffer or recompiles a shader.
const styles = {
  //      rise  sway  drift x,z   size  twinkle add shape
  glow:   [ .16, .55, .05, .03,   .085, .75, 1, 0],
  ember:  [ .85, .34, .22, .10,   .070, .85, 1, 0],
  snow:   [-.62, .42, .26, .12,   .062, .08, .15, 0],
  sand:   [ .07, .22, 1.35, .42,  .055, .35, .5, 0],
  bubble: [ .52, .26, .04, .02,   .115, .15, .7, 1],
};
const moteCount = 190;
export function ambientMotes(random) {
  const position = new Float32Array(moteCount * 3), seed = new Float32Array(moteCount * 4);
  for (let i = 0; i < moteCount; i++) {
    const a = random() * tau, r = Math.sqrt(random()) * 13.5;
    position.set([Math.sin(a) * r, random(), Math.cos(a) * r], i * 3);
    // One mote in nine is a large, faint, out-of-focus light for depth.
    seed.set([random(), random(), random(), i % 9 ? 0.6 + random() * 0.7 : 3 + random() * 2.2], i * 4);
  }
  const geometry = new Geometry();
  geometry.setAttribute("position", new Attribute(position, 3));
  geometry.setAttribute("seed", new Attribute(seed, 4));
  const uniforms = {
    clock: { value: 0 }, pixels: { value: 700 }, rise: { value: 0 }, sway: { value: 0 }, drift: { value: new Vec() },
    size: { value: 0.08 }, twinkle: { value: 0 }, add: { value: 1 }, hollow: { value: 0 }, strength: { value: 1 },
    toneA: { value: new Color("#ffffff") }, toneB: { value: new Color("#ffffff") },
  };
  const material = new Shader({
    uniforms, transparent: true, depthWrite: false, premultipliedAlpha: true, toneMapped: false,
    vertexShader: `
      attribute vec4 seed;
      uniform float clock, pixels, rise, sway, size, twinkle; uniform vec3 drift, toneA, toneB;
      varying vec3 vTone; varying float vFade;
      void main() {
        float speed = .55 + seed.x * .9;
        float h = fract(position.y + clock * rise * speed / 5.2 + 1.);
        vec3 p = vec3(position.x, .12 + h * 5.2, position.z);
        p.x = mod(p.x + clock * drift.x * speed + 14., 28.) - 14.;
        p.z = mod(p.z + clock * drift.z * speed + 14., 28.) - 14.;
        p.x += sin(clock * (.5 + seed.y) + seed.z * 6.283) * sway;
        p.z += cos(clock * (.4 + seed.z) + seed.x * 6.283) * sway;
        vec4 view = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * view;
        float far = max(1.2, -view.z);
        gl_PointSize = clamp(size * seed.w * pixels / far, 1.5, 54.);
        float blink = 1. - twinkle * (.5 + .5 * sin(clock * (1.6 + seed.y * 3.) + seed.x * 40.));
        float soft = seed.w > 2. ? .13 : .85;
        vFade = smoothstep(0., .12, h) * smoothstep(1., .72, h) * smoothstep(14., 11.5, length(p.xz)) * blink * soft * smoothstep(1.2, 3.5, far);
        vTone = mix(toneA, toneB, seed.y);
      }`,
    fragmentShader: `
      uniform float add, hollow, strength; varying vec3 vTone; varying float vFade;
      void main() {
        float r = length(gl_PointCoord - .5) * 2.;
        if (r > 1. || vFade < .004) discard;
        float disc = smoothstep(1., .1, r); disc *= disc;
        float shell = smoothstep(1., .86, r) * smoothstep(.55, .9, r) + smoothstep(.3, 0., length(gl_PointCoord - vec2(.36, .34)) * 2.);
        float a = mix(disc, shell, hollow) * vFade * strength;
        gl_FragColor = vec4(linearToOutputTexel(vec4(vTone, 1.)).rgb * a, a * (1. - add));
      }`,
  });
  const points = new Points(geometry, material);
  points.name = "Ambient motes";
  points.frustumCulled = false;
  return {
    points, uniforms,
    style([kind, a, b]) {
      const [rise, sway, x, z, size, twinkle, add, hollow] = styles[kind];
      uniforms.rise.value = rise; uniforms.sway.value = sway; uniforms.drift.value.set(x, 0, z);
      uniforms.size.value = size; uniforms.twinkle.value = twinkle; uniforms.add.value = add; uniforms.hollow.value = hollow;
      uniforms.toneA.value.set(a); uniforms.toneB.value.set(b);
    },
    density(level) {
      geometry.setDrawRange(0, level === "high" ? moteCount : level === "medium" ? 110 : 48);
    },
  };
}

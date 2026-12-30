// Small shared meshes. Each moving ribbon is one draw call, including every lightning fork.
import {
  R as Vec,
  ne as Mesh,
  De as Flat,
  We as Metal,
  Qe as Group,
  Et as Geometry,
  yt as Attribute,
  at as DoubleSide,
  $t as Add,
  ie as Color,
  cs as Gem,
  ui as Cone,
  Dt as Box,
  Rt as Cylinder,
  Tn as Ball,
  _n as Ring,
} from "./three-runtime.js";
import { curveThrough, drawn, forge, keepShape, tailor } from "./insignia.js";
import {lit} from "./radiance.js";

const tau = Math.PI * 2;
const gem = new Gem(1, 0),
  spike = new Cone(1, 1, 6),
  box = new Box(1, 1, 1),
  shaft = new Cylinder(1, 1, 1, 8),
  orb = new Ball(1, 12, 8),
  funnel = new Cylinder(1.32, 0.18, 3.2, 22, 1, true, 0, Math.PI * 1.76),
  corona = new Cylinder(0.13, 0.38, 6.6, 12, 1, true),
  halo = new Ring(0.86, 1, 36),
  arc = new Ring(0.89, 1, 30, 1, 0, Math.PI * 1.23);
// Shared by every effect and kept for good, so a retired drawing surface has to release them by name.
export const artShapes = () => [gem, spike, box, shaft, orb, funnel, corona, halo, arc, hollow, star, head, crescent];
function surface(vertices) {
  const mesh = new Geometry();
  mesh.setAttribute("position", new Attribute(new Float32Array(vertices), 3));
  mesh.computeVertexNormals();
  return mesh;
}
const blades = [];
for (let j = 0; j < 4; j++) {
  const a = (j * Math.PI) / 2,
    point = (x, z) => [Math.cos(a) * x - Math.sin(a) * z, 0, Math.sin(a) * x + Math.cos(a) * z];
  blades.push(
    ...point(0.12, -0.13),
    ...point(1, -0.12),
    ...point(0.29, 0.28),
    ...point(0.12, -0.13),
    ...point(0.29, 0.28),
    ...point(-0.12, 0.13),
  );
}
// What a weapon wears where nothing is ever drawn: the same meshes, without a point in them and outside the cache.
const hollow = surface([]);
const star = surface(blades);
const head = surface([
  0, -0.16, 0, 0.65, -0.49, 0, 0.8, 0.12, 0, 0, -0.16, 0, 0.8, 0.12, 0, 0.63, 0.56, 0, 0, -0.16, 0, 0.63,
  0.56, 0, 0, 0.2, 0,
]);
function add(group, shape, material, x, y, z, w, h = w, d = w) {
  const piece = new Mesh(shape, material);
  piece.position.set(x, y, z);
  piece.scale.set(w, h, d);
  group.add(piece);
  return piece;
}
// Tapered ribbon silhouettes shared between both hand rigs.
function contour(fn,segments=12){
  const p=[];
  for(let k=0;k<segments;k++){
    const [a,b]=fn(k/segments),[c,d]=fn((k+1)/segments);
    p.push(...a,...b,...c,...c,...b,...d);
  }
  return surface(p);
}
const crescent=contour(t=>[[.38*t*t-.08*(1-t),.19+t*1.22,0],[.38*t*t+.12*(1-t)+.04*Math.sin(t*Math.PI),.19+t*1.22,0]]);
// `tint` replaces the coloured part: the shot of a guardian flies in its bond colour.
export function missile(type, tint) {
  const root = new Group();
  root.name = type;
  const color = tint ?? (type==="note"?"#ff6896":type==="seed"?"#95f540":type==="shell"?"#ff7526":type === "star" ? "#c497ff" : "#55faff");
  const bright = new Flat({ color: "#f8feff", side: DoubleSide, toneMapped: false });
  const aura = new Flat({ color, side: DoubleSide, toneMapped: false });
  if(type==="note"){
    add(root,halo,aura,0,0,0,.395).rotation.x=Math.PI/2;
    add(root,orb,bright,-.08,-.12,0,.15,.11,.145);
    add(root,box,aura,.035,.09,0,.055,.44,.063);
    add(root,gem,bright,.115,.27,0,.152,.08,.082).rotation.z=-.45;
  }else if(type==="seed"){
    add(root,gem,bright,0,0,0,.14,.22,.14);
    for(const side of [-1,1])add(root,gem,aura,side*.14,0,-.11,.12,.36,.1).rotation.set(1.2,0,side*.62);
  }else if(type==="pulse"){
    add(root,shaft,bright,0,0,0,.095,.89,.095).rotation.x=Math.PI/2;
    add(root,halo,aura,0,0,.11,.23);
    add(root,halo,aura,0,0,-.20,.17);
  }else if(type==="crystal"){
    add(root,gem,bright,0,0,0,.25,.39,.25);
    for(let i=0;i<3;i++)add(root,spike,aura,0,0,0,.14,.81,.14).rotation.z=i*Math.PI*2/3;
    add(root,halo,aura,0,0,0,.37);
  }else if(type==="arrow"){
    add(root,shaft,bright,0,0,0,.032,.98,.032).rotation.x=Math.PI/2;
    add(root,spike,aura,0,0,.58,.095,.26,.095).rotation.x=Math.PI/2;
    add(root,box,aura,0,0,-.4,.12,.03,.18);
  }else if (type === "star") {
    add(root, star, bright, 0, 0, 0, 0.44);
    add(root, star, aura, 0, 0.012, 0, 0.36).rotation.y = 0.15;
    add(root, halo, bright, 0, 0.02, 0, 0.112).rotation.x = -Math.PI / 2;
  } else {
    add(root, orb, aura, 0, 0, 0, .23);
    add(root, halo, bright,0,0,0,.275);
    add(root, arc, aura, 0, 0, 0, 0.27).rotation.x = 1;
  }
  return root;
}
// The dark knight's scythe: a beaten blade, maroon at its notched spine and crimson towards the edge, the burning edge
// itself with the stones, and a soft light along it. Three meshes, cut once.
// A weapon skin or an element dyes the metal of the blade, its edge, its stones and their light; the shape never changes.
const crimson = { spine: [0x3d0713, 0x4c0a18], flat: [0x9c1024, 0xb0142a], lip: 0xe8202f, edge: 0xff5a26, back: 0x260409, barb: 0x5c0c1c, foot: 0x7a1020, stone: 0xff2433, spark: 0xffb09a, light: [0.9, 0.1, 0.03], heat: "#7a0818" };
function reaperDye(base, trim) {
  const deep = new Color(base), bright = new Color(trim), white = new Color("#ffffff"), mix = (a, b, k) => a.clone().lerp(b, k), hex = c => c.getHex(), dim = (c, k) => hex(c.clone().multiplyScalar(k));
  return { spine: [dim(deep, 0.55), dim(deep, 0.75)], flat: [hex(mix(deep, bright, 0.22)), hex(mix(deep, bright, 0.32))], lip: hex(mix(deep, bright, 0.72)), edge: hex(mix(bright, white, 0.12)), back: dim(deep, 0.35), barb: hex(deep), foot: hex(mix(deep, bright, 0.2)),
    stone: hex(bright), spark: hex(mix(bright, white, 0.6)), light: bright.clone().multiplyScalar(0.75).toArray(), heat: "#" + mix(deep, bright, 0.3).getHexString() };
}
function scytheShapes(key = "", dye = crimson) {
  if (!drawn()) return { body: hollow, fire: hollow, light: hollow };
  let made = null;
  const all = () => made ??= cutScythe(dye), kept = part => keepShape("scythe-" + part + key, () => all()[part]);
  return { body: kept("body"), fire: kept("fire"), light: kept("light") };
}
// `skin` is a wardrobe item or null, `element` a colour or null. What is left out stays as it was; an element outshines a skin.
export function dyeScythe(shape, change) {
  if (shape?.name !== "eclipse-scythe" || !drawn()) return;
  const { skin, element } = Object.assign(shape.userData.dye ??= { skin: null, element: null }, change);
  const [base, trim] = element ? [new Color(element).multiplyScalar(0.22).getHex(), element] : skin ? [skin.base, skin.trim] : [];
  const dye = trim ? reaperDye(base, trim) : crimson, cut = scytheShapes(trim ? "-" + new Color(base).getHexString() + new Color(trim).getHexString() : "", dye);
  for (const mesh of shape.children) {
    const part = mesh.name.startsWith("scythe-") && mesh.name.slice(7);
    if (!part) continue;
    mesh.geometry = cut[part];
    if (part === "body") { mesh.material.color.set("#ffffff"); mesh.material.emissive.set(dye.heat); mesh.material.emissiveIntensity = 0.3; }
  }
}
function cutScythe(dye) {
  const n = 12, body = forge(), fire = forge(), glow = forge(), shades = [];
  const notch = [0, 0, 0.11, -0.02, 0.02, 0.12, -0.02, 0.02, 0.1, -0.01, 0.01, 0.0, 0];
  const mid = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const rows = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const back = [-0.12 + 1.4 * t + notch[i] * 0.2, 1.5 + 0.38 * t - 1.5 * t * t + notch[i], 0], edge = [0.06 + 1.22 * t, 1.08 + 0.24 * t - 0.94 * t * t, 0];
    return { t, back, edge };
  });
  const thick = (p, z) => [p[0], p[1], z];
  for (let i = 0; i < n; i++) for (const d of [-1, 1]) {
    const cut = ({ t, back, edge }) => { const k = 1 - t * 0.85; return [thick(back, 0.026 * k * d), thick(mid(back, edge, 0.42), 0.07 * k * d), thick(mid(back, edge, 0.74), 0.04 * k * d), thick(mid(back, edge, 0.88), 0.022 * k * d), edge] };
    const a = cut(rows[i]), b = cut(rows[i + 1]);
    const strip = (kit, j, tint) => d > 0 ? kit.quad(a[j + 1], b[j + 1], b[j], a[j], tint) : kit.quad(a[j], b[j], b[j + 1], a[j + 1], tint);
    strip(body, 0, dye.spine[i % 2 ? 0 : 1]); strip(body, 1, dye.flat[i % 2 ? 0 : 1]); strip(body, 2, dye.lip); strip(fire, 3, dye.edge);
    if (d > 0) body.quad(a[0], b[0], thick(b[0], -b[0][2]), thick(a[0], -a[0][2]), dye.back);
  }
  // A fringe of light on both sides of the edge, bright at the edge and gone at its rim.
  const spots = [], put = (p, k) => { spots.push(...p); shades.push(dye.light[0] * k, dye.light[1] * k, dye.light[2] * k) };
  for (let i = 0; i < n; i++) for (const way of [-0.32, 0.38]) {
    const a = rows[i], b = rows[i + 1], out = r => mid(r.edge, r.back, r.t > 0.98 ? 0 : -way * (1 - r.t * 0.5));
    for (const [p, k] of [[a.edge, 1], [b.edge, 1], [out(b), 0], [a.edge, 1], [out(b), 0], [out(a), 0]]) put(thick(p, 0.0), k);
  }
  // Socket, back barb, bands on the haft and the foot spike.
  body.lathe(0, 1.28, 0, 1, [[-0.3, 0, 0x1c1020], [-0.28, 0.1, 0x6a5a78], [-0.22, 0.12, 0x2a1830], [-0.05, 0.16, 0x2a1830], [0.16, 0.16, 0x3a2142], [0.24, 0.11, 0x6a5a78], [0.42, 0, dye.spine[1]]], 6);
  body.jewel(-0.14, 1.33, 0, 0.23, 0.13, 0.07, dye.barb);
  for (const y of [-0.62, 0.02, 0.62]) body.lathe(0, y, 0, 1, [[-0.045, 0.06, 0x2a1830], [-0.035, 0.092, 0x6a5a78], [0.035, 0.092, 0x6a5a78], [0.045, 0.06, 0x2a1830]], 6);
  body.jewel(0, -0.9, 0, 0.095, 0.22, 0.095, dye.foot);
  body.jewel(0, 1.31, 0, 0.16, 0.3, 0.18, 0x8a7898);
  for (const z of [-0.135, 0.135]) { fire.jewel(0, 1.31, z, 0.095, 0.21, 0.1, dye.stone); fire.jewel(0, 1.33, z * 1.35, 0.045, 0.075, 0.075, dye.spark) }
  const light = glow.finish();
  light.setAttribute("position", new Attribute(new Float32Array(spots), 3));
  light.setAttribute("color", new Attribute(new Float32Array(shades), 3));
  light.computeBoundingSphere();
  return { body: body.finish(), fire: fire.finish(), light };
}
// A piece cut to measure. It is cut while the weapon is fused, so only once, and never where nothing is drawn.
const carve = (group, material, cut) => { add(group, hollow, material, 0, 0, 0, 1).userData.cut = () => { const kit = tailor(); cut(kit); return kit.finish(); } };
// A pipe along a smooth line, and a closed ring in the plane given by two directions.
const pipe = (kit, points, steps, radii, more) => kit.tube(curveThrough(points, steps), radii, 0, more);
const loop = (kit, [x, y, z], r, w, n, sides, [a, b, c] = [1, 0, 0]) => kit.tube(Array.from({ length: n + 1 }, (_, i) => { const q = i * tau / n, u = r * Math.sin(q), v = r * Math.cos(q); return [x + u * a, y + v * (1 - Math.abs(c)) + u * c, z + u * b + v * c]; }), [w, w], 0, { sides });
// A blade with a ridge on both sides. Rows are [left x, right x, height, half thickness], from the guard to the tip.
const hone = (kit, rows) => { for (let i = 1; i < rows.length; i++) for (const d of [-1, 1]) {
  const line = ([l, r, y, t]) => [[l, y, 0], [l + (r - l) * 0.4, y, t * d], [r, y, 0]], a = line(rows[i - 1]), b = line(rows[i]);
  for (const k of [0, 1]) d > 0 ? kit.quad(a[k], a[k + 1], b[k + 1], b[k], 0) : kit.quad(b[k], b[k + 1], a[k + 1], a[k], 0);
} };
const glowing = color => new Flat({ color, toneMapped: false });
// One mesh per material for a weapon of many small pieces. The pieces were only laid out by hand; they never move.
function fuse(shape, key) {
  const lots = new Map();
  for (const piece of [...shape.children]) {
    if (!lots.has(piece.material)) lots.set(piece.material, []);
    lots.get(piece.material).push(piece);
    piece.removeFromParent();
  }
  let n = 0;
  for (const [material, pieces] of lots) shape.add(new Mesh(!drawn() ? hollow : keepShape(key + "-" + n++, () => {
    const spots = [], normals = [], p = new Vec();
    for (const piece of pieces) {
      piece.updateMatrix();
      const own = piece.userData.cut?.() ?? piece.geometry, flat = own.index ? own.toNonIndexed() : own, at = flat.attributes.position, up = flat.attributes.normal, k = piece.scale;
      for (let i = 0; i < at.count; i++) {
        spots.push(...p.fromBufferAttribute(at, i).applyMatrix4(piece.matrix).toArray());
        p.fromBufferAttribute(up, i); p.set(p.x / k.x, p.y / k.y, p.z / k.z).applyQuaternion(piece.quaternion).normalize();
        normals.push(...p.toArray());
      }
    }
    const whole = new Geometry();
    whole.setAttribute("position", new Attribute(new Float32Array(spots), 3));
    whole.setAttribute("normal", new Attribute(new Float32Array(normals), 3));
    whole.computeBoundingSphere();
    return whole;
  }), material));
}
export function signatureWeapon(hero, weapon) {
  const metal = (color, light, strength, kind) =>
    lit(new Metal({
      color,
      emissive: light,
      emissiveIntensity: strength,
      side: DoubleSide,
    }), kind);
  const steel = metal("#f9f2cf", hero.accent, 0.2, "metal"),
    dark = metal("#503847", "#553021", 0.2, "leather");
  const shape = new Group();
  shape.name = weapon;
  dark.userData.enamel=true;
  const identity={watar:"sunset-lyre",falcon:"twin-sun",dragon:"dragon-claws",shadow:"eclipse-scythe",tayf:"hook-dagger",wameed:"pulse-cannon",roots:"living-branch",tide:"wave-lash",mirror:"mirror-fan",madar:"orbit-wheel"}[hero.job];
  if(identity)shape.name=identity;
  const grip = (len, offset) => add(shape, shaft, dark, 0, offset, 0, 0.062, len, 0.062);
  if(identity==="sunset-lyre"){
    // A golden lyre: two arms that curl over at the top, seven strings, leaves at the foot and a ruby.
    steel.color.set("#ffc648");steel.emissive.set("#a86410");steel.emissiveIntensity=.28;steel.metalness=.45;dark.color.set("#b0143a");dark.emissive.set("#6a0a20");grip(.34,0);
    carve(shape,steel,kit=>{
      for(const d of [-1,1]){
        pipe(kit,[[0,.1,0],[.3,.12,0],[.5,.38,0],[.42,.72,0],[.36,.98,0],[.5,1.22,0],[.68,1.14,0],[.6,1.0,0],[.53,1.08,0]].map(([x,y,z])=>[x*d,y,z]),20,[.1,.115,.105,.085,.07,.06,.055,.045,.02],{sides:7});
        for(const [x,y,u,v] of [[.2,.22,.24,.5],[.36,.42,.3,.72],[.12,.12,.4,.02]])kit.strand([x*d,y,.09],[(x+u)/2*d+.08*d,(y+v)/2,.17],[u*d,v,.09],.06,.03,0,{out:[0,0,1],steps:5});
      }
      pipe(kit,[[-.45,1.03,0],[0,.98,0],[.45,1.03,0]],6,[.05,.06,.05],{sides:6});
      for(let j=-3;j<=3;j++)kit.tube([[j*.075,.3,.02],[j*.092,1.0,.02]],[.011,.011],0,{sides:3});
      kit.jewel(0,.2,0,.24,.24,.15,0);
    });
    for(const d of [-1,1])add(shape,gem,dark,0,.2,.1*d,.115,.15,.09);
    fuse(shape,"sunset-lyre");
  }else if(identity==="twin-sun"){
    grip(.48,0);steel.color.set("#ffb92e");steel.emissiveIntensity=.2;dark.color.set("#167973");
    add(shape,crescent,steel,0,0,0,1,1,1);add(shape,box,steel,0,.19,0,.52,.088,.096);
    add(shape,gem,dark,0,.19,0,.117,.13,.11);add(shape,halo,steel,0,-.245,0,.108);
    fuse(shape,"twin-sun");
  }else if(identity==="dragon-claws"){
    dark.color.set("#ad2616");steel.color.set("#ffc445");
    add(shape,shaft,dark,0,.08,0,.265,.49,.264);
    for(const y of [-.15,.23])add(shape,shaft,steel,0,y,0,.3,.08,.3);
    for(const k of [-1,0,1])add(shape,spike,steel,k*.158,.405,0,.104,k?.36:.55,.128).rotation.z=-k*.2;
    for(const k of [-1,1]) add(shape,gem,steel,0,.04,k*.24,.13,.177,.068);
    fuse(shape,"dragon-claws");
  }else if(identity==="eclipse-scythe"){
    // The haft takes a costume's colour. The blade is red until a weapon skin or an element dyes it.
    dark.color.set("#2a1836");dark.emissive.set("#2a1048");
    grip(2.26,.29);
    const {body,fire,light}=scytheShapes();
    steel.color.set("#ffffff");steel.vertexColors=true;steel.emissive.set("#7a0818");steel.emissiveIntensity=.3;steel.roughness=.5;steel.metalness=.2;
    add(shape,body,steel,0,0,0,1).name="scythe-body";
    add(shape,fire,new Flat({vertexColors:true,toneMapped:false}),0,0,0,1).name="scythe-fire";
    add(shape,light,new Flat({vertexColors:true,toneMapped:false,fog:false,transparent:true,depthWrite:false,side:DoubleSide,blending:Add}),0,0,0,1).name="scythe-light";
  }else if(identity==="hook-dagger"){
    // A swept golden blade with a second tooth at its root, on a dark grip that ends in a ring.
    steel.color.set("#ffd98a");steel.emissive.set("#8a5a18");steel.emissiveIntensity=.25;steel.metalness=.5;dark.color.set("#3a2450");dark.emissive.set("#2a1048");
    grip(.46,0);
    carve(shape,steel,kit=>{
      hone(kit,[[-.1,.13,.2,.05],[-.13,.17,.36,.06],[-.13,.19,.52,.055],[-.08,.23,.7,.05],[.01,.29,.88,.042],[.15,.36,1.05,.03],[.33,.45,1.2,.018],[.56,.57,1.32,0]]);
      kit.strand([.1,.3,0],[.34,.34,0],[.3,.62,0],.07,.03,0,{out:[0,0,1],steps:5});
      pipe(kit,[[-.28,.27,0],[-.2,.17,0],[0,.18,0],[.2,.15,0],[.28,.02,0]],8,[0,.05,.065,.05,0],{sides:6});
      for(const y of [-.1,.05])kit.tube([[0,y-.02,0],[0,y+.02,0]],[.08,.08],0,{sides:7});
      loop(kit,[0,-.33,0],.1,.028,10,5);
    });
    for(const d of [-1,1])add(shape,gem,dark,.02,.4,.05*d,.045,.12,.035);
    fuse(shape,"hook-dagger");
  }else if(identity==="pulse-cannon"){
    // Silver plates around a navy core, gold bands, and the pulse shining from the muzzle and three windows.
    dark.color.set("#2a3a86");dark.emissive.set("#142058");steel.color.set("#c4cbe4");steel.emissive.set("#3a4670");steel.emissiveIntensity=.3;steel.metalness=.45;
    const band=metal("#f6bc48","#8a5608",.3,"metal"),pulse=glowing("#52dcff");
    carve(shape,dark,kit=>{
      kit.tube([[0,-.12,0],[0,.0,0],[0,.95,0],[0,1.1,0]],[.12,.25,.25,.24],0,{sides:8});
      // Two rings and eight spokes before the light.
      for(const r of [.11,.2])kit.tube(Array.from({length:13},(_,i)=>[r*Math.sin(i*tau/12),1.385,r*Math.cos(i*tau/12)]),[.012,.012],0,{sides:3,out:[0,1,0]});
      for(let i=0;i<8;i++){const a=i*tau/8,s=Math.sin(a),c=Math.cos(a);kit.tube([[.12*s,1.385,.12*c],[.26*s,1.385,.26*c]],[.008,.012],0,{sides:3})}
    });
    carve(shape,steel,kit=>{
      // Four long plates, a broad muzzle and the sight on top.
      for(const a of [0,1,2,3].map(k=>k*Math.PI/2+Math.PI/4)){const s=Math.sin(a),c=Math.cos(a),at=(u,y,r)=>[r*s+u*c,y,r*c-u*s];kit.plate([at(-.13,.08,.25),at(.13,.08,.25),at(.15,.5,.29),at(.1,.92,.26),at(-.1,.92,.26),at(-.15,.5,.29)],{out:[s,0,c],rise:.09,bevel:.25,tint:0})}
      kit.tube([[0,.98,0],[0,1.06,0],[0,1.3,0],[0,1.36,0]],[.27,.36,.38,.33],0,{sides:10});
      kit.tube([[0,.3,.32],[0,.36,.42],[0,.78,.42],[0,.86,.32]],[.06,.09,.09,.06],0,{sides:6});
    });
    carve(shape,band,kit=>{
      for(const [y,r] of [[.03,.29],[.96,.3]])kit.tube([[0,y-.035,0],[0,y+.035,0]],[r,r],0,{sides:8});
      kit.tube(Array.from({length:13},(_,i)=>[.345*Math.sin(i*tau/12),1.37,.345*Math.cos(i*tau/12)]),[.035,.035],0,{sides:4,out:[0,1,0]});
    });
    carve(shape,pulse,kit=>{
      kit.tube([[0,1.33,0],[0,1.375,0]],[.27,.27],0,{sides:12});
      for(const a of [0,1,2,3].map(k=>k*Math.PI/2)){const s=Math.sin(a),c=Math.cos(a),at=(u,y)=>[.262*s+u*c,y,.262*c-u*s];kit.plate([at(-.05,.3),at(.05,.3),at(.05,.8),at(-.05,.8)],{out:[s,0,c],rise:.03,tint:0})}
    });
    fuse(shape,"pulse-cannon");
  }else if(identity==="living-branch"){
    dark.color.set("#8a5a36");steel.color.set("#62c42e");steel.emissiveIntensity=.16;grip(1.65,.3);
    for(const d of [-1,1]){
      add(shape,shaft,dark,.153*d,1.25,0,.066,.55,.066).rotation.z=-d*.68;
      add(shape,gem,steel,.347*d,1.49,0,.16,.36,.11).rotation.z=-d*.41;
      add(shape,gem,steel,.19*d,.66,0,.118,.31,.1).rotation.z=-d*.76;
    }
    add(shape,gem,steel,0,1.43,0,.15,.32,.16);
    fuse(shape,"living-branch");
  }else if(identity==="wave-lash"){
    // A stream of water that swings out of a gold-bound grip and breaks in a curl of foam.
    grip(.6,0);dark.color.set("#1c4cb4");dark.emissive.set("#0c2a70");steel.color.set("#58c8ff");steel.emissive.set("#1c80dc");steel.emissiveIntensity=.4;steel.roughness=.2;
    const band=metal("#ffca5a","#8a5a10",.3,"metal"),foam=glowing("#dcf8ff");
    const line=[[0,.28,0],[.16,.52,0],[.1,.8,.03],[-.14,1.02,0],[-.1,1.34,-.03],[.16,1.56,0],[.44,1.5,0],[.46,1.24,0],[.28,1.2,0],[.27,1.33,0]];
    carve(shape,steel,kit=>{
      pipe(kit,line,24,[.055,.1,.115,.105,.115,.125,.105,.08,.055,.02],{sides:7,flat:.6,out:[0,0,1]});
      kit.strand([-.06,1.2,0],[-.34,1.4,0],[-.3,1.66,0],.06,.04,0,{out:[0,0,1],steps:5});
      kit.strand([.1,.66,0],[.34,.74,0],[.42,.94,0],.055,.035,0,{out:[0,0,1],steps:5});
    });
    carve(shape,foam,kit=>{
      for(const [k,d] of [[1,.055],[1,-.055],[-.6,.05],[-.6,-.05]])pipe(kit,line.slice(1,8).map(([x,y,z],i)=>[x+k*[.05,.08,-.02,-.09,-.05,.03,.09][i],y+k*[-.02,.02,.05,.0,.08,.09,.02][i],z+d]),12,[0,.022,.03,.026,.03,.034,.02,0],{sides:3});
      for(const [x,y,r] of [[-.36,1.78,.05],[.56,1.72,.055],[.5,1.02,.04],[.68,1.5,.035]])kit.jewel(x,y,0,r,r*1.3,r,0);
    });
    carve(shape,band,kit=>{for(const y of [-.27,.26])kit.tube([[0,y-.045,0],[0,y,0],[0,y+.045,0]],[.075,.115,.075],0,{sides:8})});
    fuse(shape,"wave-lash");
  }else if(identity==="mirror-fan"){
    // Five mirrors in gold frames, spread from one hinge. Every other one is violet.
    grip(.62,0);steel.color.set("#f4c45c");steel.emissive.set("#8a5a14");steel.emissiveIntensity=.28;steel.metalness=.5;dark.color.set("#8a4ce0");dark.emissive.set("#4a1c9c");
    const glass=metal("#eadcff","#a884ea",.42,"metal");glass.roughness=.12;glass.metalness=.36;
    const leaf=(j,k)=>{const a=j*.4,s=Math.sin(a),c=Math.cos(a),long=1-.05*Math.abs(j);return [[0,.2],[.13,.62],[.15,.92],[0,1.3],[-.15,.92],[-.13,.62]].map(([x,y])=>{const u=x*k,v=(mix(.74,y,k))*long;return [u*c+v*s,.12+v*c-u*s,0]})};
    const mix=(a,b,t)=>a+(b-a)*t,fan=(kit,list,k,rise)=>{for(const j of list)kit.plate(leaf(j,k),{out:[0,0,1],both:true,rise,bevel:.3,tint:0})};
    carve(shape,steel,kit=>{fan(kit,[-2,-1,0,1,2],1,.035);for(const z of [-.05,.05])kit.jewel(0,.2,z,.14,.14,.07,0);loop(kit,[0,-.38,0],.08,.024,9,5)});
    carve(shape,glass,kit=>fan(kit,[-2,0,2],.8,.06));
    carve(shape,dark,kit=>fan(kit,[-1,1],.8,.06));
    fuse(shape,"mirror-fan");
  }else if(identity==="orbit-wheel"){
    // A golden orbit with five crescent teeth, a second one leaning through it, two moons and a ruby for a sun.
    dark.color.set("#a01c48");dark.emissive.set("#5a0a24");steel.color.set("#ffca54");steel.emissive.set("#9a5e10");steel.emissiveIntensity=.28;steel.metalness=.5;grip(.44,0);
    carve(shape,steel,kit=>{
      loop(kit,[0,.75,0],.5,.05,20,5);loop(kit,[0,.75,0],.36,.026,16,4,[.82,.5,0]);
      for(let i=0;i<5;i++){const a=tau*(i+.5)/5,at=(r,q)=>[r*Math.sin(a+q),.75+r*Math.cos(a+q),0];kit.strand(at(.46,-.28),at(.84,-.02),at(.82,.46),.085,.04,0,{out:[0,0,1],root:1,steps:6})}
      for(const [x,y,z,r] of [[.3,.75,.18,.07],[-.3,.75,-.18,.055]]){kit.jewel(x,y,z,r,r,r,0)}
      for(const d of [-1,1])kit.tube([[.0,.75,0],[.44*d,.75+.2*d,0]],[.022,.022],0,{sides:4});
      kit.tube([[0,.16,0],[0,.27,0]],[.09,.07],0,{sides:7});
    });
    carve(shape,dark,kit=>loop(kit,[0,.75,0],.43,.032,20,4));
    add(shape,gem,dark,0,.75,0,.16,.2,.14);
    fuse(shape,"orbit-wheel");
  }else if(weapon==="bow"){
    for(const sign of [-1,1]){
      for(let j=0;j<5;j++){
        const a=(j+.5)*.27;
        add(shape,shaft,j===4?steel:dark,sign*Math.sin(a),Math.cos(a)-.8,0,.054,.31,.054).rotation.z=sign*(Math.PI/2-a);
      }
      add(shape,shaft,steel,sign*.48,-.55,0,.012,.97,.012).rotation.z=Math.PI/2;
      if(hero.job==="archer"){
        // Dark wood in gold fittings: a swept tip, a band and a leaf on each limb.
        add(shape,spike,steel,sign*1.02,-.68,0,.075,.34,.075).rotation.z=sign*2.62;
        add(shape,shaft,steel,sign*.62,-.01,0,.082,.09,.082).rotation.z=sign*(Math.PI/2-.67);
        add(shape,gem,steel,sign*.3,.19,0,.2,.062,.07).rotation.z=-sign*.3;
      }
    }
    grip(.38,0);
    if(hero.job==="archer"){
      dark.color.set("#6e4128");dark.emissive.set("#3a1c0c");steel.color.set("#ffc04a");steel.emissive.set("#a86410");steel.emissiveIntensity=.3;
      add(shape,gem,steel,0,.2,0,.12,.17,.1);
      fuse(shape,"archer-bow");
    }
  }else if(weapon==="fists"){
    add(shape,box,dark,0,.07,0,.37,.48,.34);
    for(const x of [-.13,0,.13])add(shape,gem,steel,x,.31,0,.09,.16,.17);
    add(shape,shaft,steel,0,-.13,0,.246,.12,.246);
  }else if(weapon==="pike"){
    grip(3.25,.44);
    add(shape,gem,steel,0,2.23,0,.19,.65,.12);
    for(const sign of [-1,1])add(shape,spike,dark,sign*.18,2.03,0,.08,.62,.11).rotation.z=-sign*.55;
  }else if(weapon==="bazooka"){
    grip(.52,0);
    add(shape,shaft,dark,-.23,.48,0,.24,1.82,.24);
    for(const y of [-.38,.38,1.23,1.42])add(shape,shaft,steel,-.23,y,0,.276,.115,.276);
    add(shape,shaft,dark,-.23,1.49,0,.20,.05,.20);
    add(shape,box,dark,-.51,.16,0,.12,.24,.09);
    add(shape,gem,steel,-.53,.3,0,.086);
    if(hero.job==="gunner"){
      // Gunmetal in brass bands, with embers down the barrel.
      dark.color.set("#4a4650");dark.emissive.set("#1a1210");steel.color.set("#f2a838");steel.emissive.set("#9a5208");steel.emissiveIntensity=.3;steel.metalness=.5;
      add(shape,shaft,steel,-.23,1.36,0,.3,.05,.3);
      add(shape,box,steel,-.23,.8,.22,.16,.5,.1);
      add(shape,spike,steel,-.23,.86,-.25,.05,.2,.05);
      fuse(shape,"gunner-cannon");
      add(shape,shaft,new Flat({color:"#ff7a1c",toneMapped:false}),-.23,1.505,0,.15,.04,.15);
    }
  }else if (weapon === "star") {
    add(shape, star, steel, 0, 0.14, 0, 0.57).rotation.x = Math.PI / 4;
    add(shape, gem, dark, 0, 0.14, 0, 0.12);
  } else if (weapon === "axe") {
    grip(2.1, 0.46);
    for (const dir of [-1, 1]) {
      add(shape, head, steel, 0, 1.23, 0, dir, 1, 1);
      add(shape, head, dark, 0, 1.24, 0.012, dir * 0.78, 0.62, 1);
    }
    add(shape, gem, steel, 0, 1.26, 0, 0.22, 0.51, 0.22);
  } else if (weapon === "katana") {
    grip(0.68, 0);
    add(shape, shaft, steel, 0, 0.31, 0, 0.21, 0.065, 0.21);
    for (let j = 0; j < 6; j++)
      add(shape, box, steel, (hero.job==='samurai'?.003:.012) * j * j, 0.5 + j * 0.32, 0, 0.122, 0.35, 0.05).rotation.z = (hero.job==='samurai'?-.019:-.075) * j;
  } else if (weapon === "staff") {
    grip(2.7, 0.67);
    add(shape, halo, steel, 0, 2.15, 0, 0.49);
    add(shape, gem, steel, 0, 2.15, 0, 0.23, 0.37, 0.23);
  } else if (weapon === "spear") {
    grip(3.15, 0.74);
    steel.color.set("#e7f4ff");dark.color.set("#153e32");
    add(shape, gem, steel, 0, 2.43, 0, .205, .57, .095);
    add(shape, gem, dark, 0, 2.25, 0, .115, .24, .135);
    add(shape, box, steel, 0, 2.03, 0, 0.45, 0.082, 0.085);
  } else {
    grip(0.53, 0);
    add(shape, box, steel, 0, 0.29, 0, 0.71, 0.11, 0.12);
    add(shape, box, steel, 0, 0.96, 0, 0.265, 1.37, 0.085);
    add(shape, spike, steel, 0, 1.79, 0, 0.18, 0.42, 0.08);
    add(shape, box, dark, 0, 0.82, 0.048, 0.053, 0.98, 0.02);
  }
  // The imported hand socket has +Y forward, -X upward. Keep the silhouette outside the cape.
  shape.rotation.order = "ZXY";
  shape.rotation.z = weapon==="bazooka"?.08:weapon === "spear" ? 0.37 : weapon === "axe" ? 0.78 : 0.64;
  shape.rotation.y = weapon === "axe" || weapon === "staff" ? -0.45 : 0.79;
  if(identity)shape.rotation.y=.14;
  if(identity==="eclipse-scythe")shape.rotation.y=-.51;
  if(identity==="orbit-wheel"||identity==="wave-lash")shape.rotation.y=-.68;
  if(identity==="pulse-cannon")shape.rotation.z=.22;
  if(identity==="sunset-lyre")shape.rotation.set(.12,-.36,1.08);
  shape.position.z = 0.18;
  shape.traverse((mesh) => {
    if (!mesh.isMesh) return;
    mesh.material.userData.forged = true;
    mesh.castShadow = !mesh.material.transparent;
  });
  return shape;
}

function forkMesh(material) {
  const geometry = new Geometry(),
    p = new Attribute(new Float32Array(3 * 6 * 28), 3);
  geometry.setAttribute("position", p);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  const draw = (phase) => {
    let offset = 0;
    const line = (x, y, z, u, v, w, width) => {
      p.setXYZ(offset++, x - width, y, z + width);
      p.setXYZ(offset++, u - width, v, w + width);
      p.setXYZ(offset++, x + width, y, z - width);
      p.setXYZ(offset++, x + width, y, z - width);
      p.setXYZ(offset++, u - width, v, w + width);
      p.setXYZ(offset++, u + width, v, w - width);
    };
    let x = 0,
      z = 0;
    for (let j = 1; j <= 12; j++) {
      const y = (j - 1) * 0.55,
        u = Math.sin(j * 4.7 + phase) * (0.2 + j * 0.036),
        w = Math.cos(j * 8 + phase) * 0.4;
      line(x, y, z, u, y + 0.55, w, 0.052);
      if (j % 3 === 0) {
        let fx = x,
          fz = z;
        const sign = j % 2 ? 1 : -1;
        for (let k = 1; k <= 4; k++) {
          const tx = x + sign * k * 0.32 + Math.cos(phase + k) * 0.13,
            tz = z + Math.sin(k * 5 + phase) * 0.23;
          line(fx, y - (k - 1) * 0.29, fz, tx, y - k * 0.29, tz, 0.025);
          fx = tx;
          fz = tz;
        }
      }
      x = u;
      z = w;
    }
    p.needsUpdate = true;
  };
  return { mesh, draw };
}

export const palette = {
  bolt: "#51caff",
  fire: "#ff5724",
  ice: "#72dcff",
  wind: "#6bffc2",
  dark: "#b960ff",
  quake: "#ffb74a",
  gravity: "#bb72ff",
  volcano: "#ff7025",
};
// A self-contained effect owns its materials. Geometry is reused except for the animated bolt.
export function elementalFX(kind, position, source) {
  const root = new Group();
  root.name = "art-" + kind;
  root.position.copy(position);
  const color = palette[kind];
  if (!color) throw Error("Unknown art");
  const make = (t, additive = false) =>
    new Flat({
      color: t,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
      toneMapped: false,
      ...(additive ? { blending: Add } : {}),
    });
  const main = make(color),
    glow = make(kind === "fire" || kind === "volcano" ? "#ffdb58" : "#f0ffff", true);
  const parts = [];
  let animate, release;
  if (kind === "bolt") {
    const lightning = forkMesh(glow);
    root.add(lightning.mesh);
    const haze = new Mesh(lightning.mesh.geometry, main);
    haze.frustumCulled = false;
    root.add(haze);
    const plasma = make("#3eaeff", true);
    const channel = add(root, corona, plasma, 0, 3.3, 0, 1);
    const impact = add(root, orb, glow, 0, 0.65, 0, 0.55);
    const blast = add(root, halo, main, 0, 0.1, 0, 1);
    blast.rotation.x = -Math.PI / 2;
    animate = (t) => {
      lightning.draw(Math.floor(t * 9) * 1.76);
      const reach = Math.min(1, 0.08 + t * 7);
      lightning.mesh.scale.y = haze.scale.y = channel.scale.y = reach;
      lightning.mesh.position.y = haze.position.y = 6.6 * (1 - reach);
      channel.position.y = 6.6 * (1 - reach * 0.5);
      const pulse = (1 - t) * (0.6 + 0.4 * Math.sin(t * 25));
      channel.scale.x = channel.scale.z = 1 + 2 * pulse;
      plasma.opacity = 0.08 + 0.36 * pulse;
      impact.scale.setScalar(reach === 1 ? 0.22 + pulse : 0);
      impact.position.y = 0.55 + Math.sin(t * Math.PI) * 0.55;
      haze.scale.x = 1.24;
      haze.scale.z = 1.15;
      glow.opacity = t > 0.28 && t < 0.42 ? 0.08 : 1 - t * 0.5;
      main.opacity = (0.7 + 0.3 * Math.sin(t * 32)) * (1 - t);
      blast.scale.setScalar(0.3 + 1.35 * t);
    };
    release = () => {
      lightning.mesh.geometry.dispose();
      plasma.dispose();
    };
  } else if (kind === "wind") {
    const mist = make("#0cb583");
    const column = add(root, funnel, mist, 0, 1.65, 0, 1);
    release = () => mist.dispose();
    for (let k = 0; k < 6; k++) {
      const sweep = add(root, arc, k % 2 ? main : glow, 0, 0, 0, 1);
      sweep.rotation.order = "YXZ";
      parts.push(sweep);
    }
    animate = (t) => {
      const width = Math.sin(Math.PI * t) ** 0.35;
      column.rotation.y = t * 18;
      column.scale.x = column.scale.z = width;
      column.rotation.z = 0.1 * Math.sin(t * 12);
      mist.opacity = 0.29 * width;
      parts.forEach((mesh, k) => {
        const h = (k / 6 + t * 0.6) % 1;
        mesh.position.set(0.21 * Math.sin(h * 6 + t * 6), 0.15 + h * 3.1, 0);
        mesh.rotation.set(-1.37, k * 2.6 + t * 12, 0.2);
        mesh.scale.setScalar((0.35 + 1.17 * h) * width);
      });
    };
  } else if (kind === "ice") {
    for (let k = 0; k < 7; k++) {
      const a = (k * tau) / 7;
      const shard = add(
        root,
        gem,
        k % 3 ? main : glow,
        Math.sin(a) * 0.72,
        0.5,
        Math.cos(a) * 0.72,
        0.23,
        0.9,
        0.23,
      );
      shard.rotation.set(Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45);
      parts.push(shard);
    }
    animate = (t) =>
      parts.forEach((piece, k) => {
        const h = Math.min(1, t * 5) * (1 + 0.45 * Math.cos(k * 3));
        piece.scale.y = h * (1 + Math.max(0, t - 0.6));
        piece.position.y = h * 0.56 + Math.max(0, t - 0.58) * 1.8;
      });
  } else if (kind === "dark") {
    const dx = source.x - position.x,
      dz = source.z - position.z;
    for (let k = 0; k < 6; k++) parts.push(add(root, gem, k === 0 ? glow : main, 0, 1, 0, 0.21 - k * 0.024));
    animate = (t) =>
      parts.forEach((mesh, k) => {
        const f = Math.max(0, t * 1.36 - k * 0.071),
          u = Math.min(1, f);
        mesh.position.set(
          dx * u + Math.sin(u * Math.PI) * 1.4,
          1 + Math.sin(u * Math.PI) * 1.8,
          dz * u - Math.sin(u * Math.PI) * 0.65,
        );
        mesh.rotation.x = t * 7;
      });
  } else if (kind === "fire") {
    for (let k = 0; k < 7; k++) parts.push(add(root, spike, k % 2 ? main : glow, 0, 0.4, 0, 0.32, 1, 0.32));
    animate = (t) =>
      parts.forEach((mesh, k) => {
        const a = (k * tau) / 7 + t * 4;
        const h = (1 - t) * (0.9 + Math.abs(Math.sin(t * 8 + k)) * 1.6);
        mesh.scale.y = h;
        mesh.rotation.z = Math.sin(a) * 0.45;
        mesh.position.set(Math.sin(a) * (0.4 + t * 0.65), h * 0.48 + t, Math.cos(a) * (0.4 + t * 0.65));
      });
  } else if (kind === "quake") {
    const wave = add(root, halo, glow, 0, 0.07, 0, 0.3);
    wave.rotation.x = -Math.PI / 2;
    for (let k = 0; k < 6; k++) parts.push(add(root, box, main, 0, 0, 0, 0.26, 0.45, 0.29));
    animate = (t) => {
      wave.scale.setScalar(0.2 + 2.2 * t);
      parts.forEach((piece, k) => {
        const a = (k * tau) / 6;
        piece.position.set(
          Math.sin(a) * (t + 0.4),
          Math.sin(t * Math.PI) * (1 + (k % 2) * 0.5),
          Math.cos(a) * (t + 0.4),
        );
        piece.rotation.set(t * 5, k, t * 7);
      });
    };
  } else if (kind === "gravity") {
    main.color.set("#251338");
    glow.color.set(color);
    add(root, orb, main, 0, 1.1, 0, 0.82);
    for (let k = 0; k < 3; k++) parts.push(add(root, arc, glow, 0, 1.1, 0, 2));
    animate = (t) => {
      root.rotation.y = t * 7;
      parts.forEach((mesh, k) => {
        mesh.rotation.set(k + 1, t * 6 + k, 0);
        mesh.scale.setScalar(0.5 + (1 - t) * 1.8);
      });
    };
  } else {
    // A falling core with a tapered plume, timed to the 8.4-unit meteor drop.
    add(root, gem, glow, 0, 0, 0, 0.42);
    add(root, spike, main, 0, 1.15, 0, 0.46, 2.5, 0.46);
    animate = (t) => {
      root.position.y = position.y + 8.4 * (1 - t);
      root.rotation.y = t * 12;
    };
  }
  const life = kind === "volcano" ? 0.45 : kind === "bolt" ? 0.36 : kind === "dark" ? 0.65 : 0.56;
  const tick = (t) => {
    main.opacity = Math.min(1, (1 - t) * 2.6);
    glow.opacity = main.opacity * 0.88;
    animate(t);
  };
  tick(0);
  return {
    root,
    color,
    life,
    max: life,
    tick,
    dispose() {
      root.removeFromParent();
      release?.();
      main.dispose();
      glow.dispose();
    },
  };
}

// Short-lived signatures share the primitive buffers and two materials per cast.
export function emblemFX(kind,pos,yaw){
  const root=new Group(),color=kind==="rain"?0x68ffc2:kind==="lance"?0xc682ff:0xff7727;
  const gold=new Flat({color:0xfff1b1,transparent:true,depthWrite:false});
  const light=new Flat({color,transparent:true,depthWrite:false,side:DoubleSide});
  root.name="signature-"+kind;root.position.copy(pos);root.rotation.y=yaw;
  const life=kind==="dragon"?.86:.54;
  let move;
  if(kind==="rain"){
    for(let j=0;j<12;j++){
      const a=j*2.4,r=Math.sqrt(j)*.95;
      add(root,spike,j%2?gold:light,Math.cos(a)*r,0,Math.sin(a)*r,.085,1.45,.085).rotation.z=Math.PI;
    }
    move=t=>root.children.forEach((m,j)=>m.position.y=Math.max(-1,6-10*t+j%3));
  }else if(kind==="dragon"){
    for(let i=0;i<8;i++)add(root,gem,i%3?light:gold,0,1,-i*.48,.52-i*.04,.43-i*.034,.72);
    add(root,box,light,0,1,.48,.83,.55,1.18);
    for(const s of [-1,1]){
      add(root,spike,gold,s*.35,1.48,0,.15,.95,.15).rotation.z=-s*.47;
      add(root,gem,gold,s*.4,1.1,.79,.07,.12,.19);
      add(root,gem,light,s*1.09,1.12,-.94,1.36,.09,.58).rotation.z=s*.47;
    }
    move=t=>{root.position.copy(pos);root.translateZ(8*t);root.position.y+=.64*Math.sin(t*Math.PI);for(let j=1;j<8;j++)root.children[j].position.x=Math.sin(t*10-j*.72)*.07*j};
  }else if(kind==="lance"){
    add(root,shaft,light,0,1,3,.14,6,.14).rotation.x=Math.PI/2;
    add(root,gem,gold,0,1,6.5,.52,.52,1.66);
    move=t=>{root.scale.z=.12+Math.min(1,t*4);root.rotation.z=t*4};
  }else{
    add(root,arc,light,0,1,0,1.1).rotation.z=-.33;
    add(root,halo,gold,0,1,0,.82);
    move=t=>{root.position.copy(pos);root.translateZ(6*t);root.scale.x=1+t};
  }
  return {root,color,life,max:life,tick(t){move(t);light.opacity=.76*(1-t*t);gold.opacity=1-t*t},dispose(){root.removeFromParent();gold.dispose();light.dispose()}};
}

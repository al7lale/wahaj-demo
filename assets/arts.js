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
const moonEdge=contour(t=>[[-1.09*t,.14+.5*t-1.39*t*t,0],[-1.09*t,-.235+.125*t-.64*t*t,0]]);
const lash=contour(t=>{
 const x=Math.sin(t*tau)*.24,w=.078-.05*t;
 return [[x-w,t*1.18,0],[x+w,t*1.18,0]];
},20);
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
    steel.color.set("#ffcf66");dark.color.set("#912346");grip(.34,0);
    add(shape,gem,dark,0,.24,0,.46,.32,.145);
    add(shape,halo,steel,0,.24,.119,.15);
    for(const side of [-1,1]){
      add(shape,shaft,steel,side*.381,.61,0,.07,.83,.073).rotation.z=-side*.29;
      add(shape,gem,steel,side*.496,1.06,0,.135,.241,.105);
      add(shape,gem,dark,side*.493,1.06,.077,.068,.14,.063);
    }
    add(shape,box,steel,0,.93,0,.98,.073,.084);
    for(const d of [-1,1])add(shape,halo,steel,.43*d,1.13,0,.13);
    for(let j=-2;j<=2;j++)add(shape,box,steel,j*.119,.61,.025,.021,.69,.024);
  }else if(identity==="twin-sun"){
    grip(.48,0);steel.color.set("#ffc73c");dark.color.set("#167973");
    add(shape,crescent,steel,0,0,0,1,1,1);add(shape,box,steel,0,.19,0,.52,.088,.096);
    add(shape,gem,dark,0,.19,0,.117,.13,.11);add(shape,halo,steel,0,-.245,0,.108);
  }else if(identity==="dragon-claws"){
    dark.color.set("#ad2616");steel.color.set("#ffc445");
    add(shape,shaft,dark,0,.08,0,.265,.49,.264);
    for(const y of [-.15,.23])add(shape,shaft,steel,0,y,0,.3,.08,.3);
    for(const k of [-1,0,1])add(shape,spike,steel,k*.158,.405,0,.104,k?.36:.55,.128).rotation.z=-k*.2;
    for(const k of [-1,1]) add(shape,gem,steel,0,.04,k*.24,.13,.177,.068);
  }else if(identity==="eclipse-scythe"){
    dark.color.set("#311747");steel.color.set("#c786ff");
    grip(2.26,.29);
    add(shape,gem,steel,0,-.86,0,.102,.23,.1);
    add(shape,box,dark,.16,1.28,0,.79,.24,.19);
    add(shape,gem,steel,0,1.32,0,.21,.34,.16);
    add(shape,moonEdge,steel,0,1.28,0,-1.1,1.07,1);
    add(shape,moonEdge,dark,0,1.29,.012,-1.02,.88,1);
    add(shape,moonEdge,dark,0,1.325,.014,-.8,.59,1);
  }else if(identity==="hook-dagger"){
    grip(.44,0);
    add(shape,box,steel,0,.185,0,.51,.069,.09);
    add(shape,gem,steel,0,.49,0,.17,.39,.069);
    add(shape,spike,steel,.075,.82,0,.077,.34,.059).rotation.z=-.51;
    add(shape,gem,dark,0,.42,.048,.057,.194,.05);
    add(shape,halo,steel,0,-.24,0,.132);
  }else if(identity==="pulse-cannon"){
    dark.color.set("#123867");steel.color.set("#70dbff");
    add(shape,box,dark,0,.35,0,.45,.89,.36);
    add(shape,gem,steel,0,.46,0,.35,.45,.27);
    for(const d of [-1,1]){
      add(shape,box,dark,.188*d,.95,0,.14,.93,.24);
      add(shape,box,steel,.188*d,1.27,0,.158,.12,.27);
    }
    add(shape,gem,steel,0,1.12,0,.124,.35,.133);
    add(shape,shaft,steel,0,.15,0,.316,.083,.316);
  }else if(identity==="living-branch"){
    dark.color.set("#734323");steel.color.set("#88fa43");grip(1.65,.3);
    for(const d of [-1,1]){
      add(shape,shaft,dark,.153*d,1.25,0,.066,.55,.066).rotation.z=-d*.68;
      add(shape,gem,steel,.347*d,1.49,0,.16,.36,.11).rotation.z=-d*.41;
      add(shape,gem,steel,.19*d,.66,0,.118,.31,.1).rotation.z=-d*.76;
    }
    add(shape,gem,steel,0,1.43,0,.15,.32,.16);
  }else if(identity==="wave-lash"){
    grip(.66,0);dark.color.set("#08368b");steel.color.set("#65efff");
    add(shape,shaft,steel,0,.31,0,.118,.195,.125);
    add(shape,lash,steel,0,.38,0,1);
    add(shape,gem,steel,0,1.56,0,.105,.17,.11);
  }else if(identity==="mirror-fan"){
    grip(.62,0);steel.color.set("#fea4ff");dark.color.set("#6835c6");
    for(let j=-2;j<=2;j++){
      const a=j*.397,d=.77-.056*Math.abs(j);
      add(shape,gem,j%2?dark:steel,Math.sin(a)*d,.22+Math.cos(a)*d,0,.159,.47,.082).rotation.z=-a;
    }
    add(shape,halo,steel,0,.4,0,.236);
  }else if(identity==="orbit-wheel"){
    dark.color.set("#701335");grip(.44,0);
    add(shape,halo,dark,0,.75,0,.54);
    add(shape,halo,steel,0,.75,.012,.46);
    add(shape,gem,steel,0,.75,0,.18,.26,.13);
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      add(shape,spike,steel,.55*Math.sin(a),.75+.55*Math.cos(a),0,.129,.32,.096).rotation.z=.52-a;
    }
  }else if(weapon==="bow"){
    for(const sign of [-1,1]){
      for(let j=0;j<5;j++){
        const a=(j+.5)*.27;
        add(shape,shaft,j===4?steel:dark,sign*Math.sin(a),Math.cos(a)-.8,0,.054,.31,.054).rotation.z=sign*(Math.PI/2-a);
      }
      add(shape,shaft,steel,sign*.48,-.55,0,.012,.97,.012).rotation.z=Math.PI/2;
    }
    grip(.38,0);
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
    mesh.castShadow = true;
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

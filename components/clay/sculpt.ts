import {
  BufferGeometry, CatmullRomCurve3, Color, DataTexture, Float32BufferAttribute,
  Group, Mesh, MeshStandardMaterial, RepeatWrapping, RGBAFormat, SphereGeometry,
  Vector3, LinearFilter, MathUtils,
} from "three";
import { stickers } from "./stickers";

type XYZ = [number, number, number];
const { abs, sin, cos, exp, PI } = Math;
const { smoothstep, lerp, clamp } = MathUtils;

// Cross sections run from the chin to the crown. Z points toward the lens.
const skull = [
  [-1.58, .01, .01, .32], [-1.54, .23, .24, .34], [-1.43, .44, .43, .33],
  [-1.2, .65, .63, .21], [-.94, .79, .76, .12], [-.65, .90, .85, .045],
  [-.28, 1.01, .93, -.025], [.08, 1.025, .98, -.04], [.5, 1.04, .99, -.05],
  [.92, .967, .91, -.065], [1.24, .76, .73, -.08], [1.47, .4, .45, -.105],
  [1.54, .01, .01, -.1],
];

function section(rows: number[][], y: number) {
  const i = Math.max(1, rows.findIndex(row => row[0] >= y));
  const a = rows[Math.max(0, i - 2)], b = rows[i - 1], c = rows[i], d = rows[Math.min(i + 1, rows.length - 1)];
  const t = (y - b[0]) / (c[0] - b[0]);
  return [1, 2, 3].map(k => lerp(b[k], c[k], t * t * (3 - 2 * t))
    + .5 * t * (1 - t) * ((1 - t) * (c[k] - a[k]) - t * (d[k] - b[k])));
}

function smile(x: number) {
  return -.86 + .025 * x + .56 * x * x;
}

function face(angle: number, y: number) {
  const [rx, rz, center] = section(skull, y);
  const x = rx * sin(angle);
  let z = center + rz * cos(angle);
  if (cos(angle) < 0) return { x, y, z, color: new Color(0xc67b56) };
  const u = abs(x);
  const spot = (a: number, b: number, w: number, h: number) =>
    exp(-(((u - a) / w) ** 2 + ((y - b) / h) ** 2));
  const socket = spot(.413, .154, .285, .181);
  const cheek = spot(.55, -.23, .36, .31);
  const nose = spot(0, -.292, .183, .163);
  const wing = spot(.155, -.358, .095, .082);
  const nostril = spot(.113, -.408, .049, .031);
  const lip = y - smile(x);
  const edge = Math.hypot(x / .455, lip / (lip > 0 ? .085 : .15));
  const mouth = 1 - smoothstep(edge, .75, 1.12);
  const beard = smoothstep(-y, .38 + .32 * (1 - u), .92 + .22 * (1 - u))
    * (.68 + .21 * sin(110 * angle + 4 * sin(y * 50)) * cos(137 * y));
  const mustache = spot(.185, smile(x)+.177, .178, .055);
  const chin = spot(0, -1.27, .45, .235);

  z += .126 * cheek - .103 * socket + .063 * spot(.42, .45, .35, .19)
    + .203 * spot(0, -.112, .115, .377) + .317 * nose + .143 * wing - .053 * nostril
    + .087 * spot(0, -.81, .5, .32) + .09 * chin
    + .081 * exp(-(((edge - 1.035) * 4) ** 2)) - .12 * mouth
    - .035 * spot(.462, smile(x), .045, .072);
  const eyeX = (u-.415)*cos(.22) - (z-.697)*sin(.22);
  const eyeZ = (u-.415)*sin(.22) + (z-.697)*cos(.22);
  const lid = Math.hypot(eyeX/.218,(y-.131)/.19,eyeZ/.175);
  const color = new Color(0xdb996f)
    .lerp(new Color(0xd55a45), .55 * cheek + .46 * nose + .38 * wing)
    .lerp(new Color(0x804436), .49 * socket + .95 * nostril + .19 * spot(0, -.47, .19, .06))
    .lerp(new Color(0x352625), clamp(beard + .83 * mustache - .32*chin, 0, .92))
    .lerp(new Color(0xbe6650), .9 * (1 - smoothstep(edge, 1.05, 1.56)))
    .lerp(new Color(0x4c2425), mouth)
    .lerp(new Color(0x382628), .88 * smoothstep(y,.115,.222) * (1-smoothstep(lid,1,1.14)));
  return { x, y, z, color };
}

function surface(cols: number, rows: number, sample: (u: number, v: number) => {x: number; y: number; z: number; color?: Color}) {
  const geometry = new BufferGeometry();
  const positions = [], colors = [], uv = [], indices = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const u = i / cols, v = j / rows;
      const p = sample(u, v);
      positions.push(p.x, p.y, p.z);
      if (p.color) colors.push(p.color.r, p.color.g, p.color.b);
      uv.push(u, v);
      const k = j * (cols + 1) + i;
      if (i && j) indices.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
    }
  }
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  if (colors.length) geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Fine pits and meandering fingerprint ridges break up the plastic highlights.
function clayTexture() {
  const pixels = new Uint8Array(256 * 256 * 4);
  let seed = 413;
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const x = i * PI / 128, y = j * PI / 128;
    const ridge = sin(44 * x + 12 * sin(y + sin(x)) + 2 * sin(4 * y));
    const h = 110 + 20 * ridge + 48 * seed / 4294967296 + 25 * cos(7 * x) * sin(9 * y);
    pixels.set([h, h, h, 255], (256 * j + i) * 4);
  }
  const map = new DataTexture(pixels, 256, 256, RGBAFormat);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.repeat.set(4, 2);
  map.minFilter = map.magFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function sculpt() {
  const root = new Group(), head = new Group(), hair = new Group();
  root.add(head);
  head.add(hair);
  const texture = clayTexture();
  function clay(color: number, roughness = .81) {
    return new MeshStandardMaterial({ color, roughness, bumpMap: texture, bumpScale: .013 });
  }
  const skin = clay(0xda936d), flush = clay(0xdb8363), ear = clay(0xb15946);
  const black = clay(0x282528), curls = clay(0x333136);
  const tee = clay(0x292e31), rib = clay(0x202428), white = clay(0xfff3d6, .58);
  const pupil = clay(0x241a18, .36), gleam = new MeshStandardMaterial({ color: 0xffffff, emissive: 0x787878 });
  const faceClay = clay(0xffffff);
  faceClay.vertexColors = true;

  function add(parent: Group, geo: BufferGeometry, material: MeshStandardMaterial) {
    const mesh = new Mesh(geo, material);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const sphere = new SphereGeometry(1, 40, 28);
  // A rounded block: flatter than a sphere, so neighbouring teeth meet in a row.
  const block = surface(32, 24, (u, v) => {
    const a = (u - .5) * 2 * PI, b = (v - .5) * PI;
    const soft = (n: number) => Math.sign(n) * Math.pow(abs(n), .45);
    return { x: soft(cos(b)) * soft(sin(a)), y: soft(sin(b)), z: soft(cos(b)) * soft(cos(a)) };
  });
  function oval(parent: Group, material: MeshStandardMaterial, pos: XYZ, scale: XYZ) {
    const m = add(parent, sphere, material);
    m.position.set(...pos);
    m.scale.set(...scale);
    return m;
  }

  // Taper a swept section through hand-placed control points, using a local
  // parallel-transport frame so the locks stay round at sharp bends.
  function strand(parent: Group, material: MeshStandardMaterial, coords: XYZ[], radius: number, end = .03) {
    const path = new CatmullRomCurve3(coords.map(p => new Vector3(...p)));
    const steps = 32;
    const axes = path.computeFrenetFrames(steps, false);
    const points = path.getSpacedPoints(steps);
    const geo = surface(18, steps, (u, v) => {
      const j = Math.round(v * steps), a = 2 * PI * u;
      const r = radius * (end + (1 - end) * Math.pow(sin(PI * v ** .78), .6))
        * (1 + .045 * sin(5 * a + 4 * v));
      return points[j].clone().addScaledVector(axes.normals[j], cos(a) * r)
        .addScaledVector(axes.binormals[j], sin(a) * r);
    });
    return add(parent, geo, material);
  }

  const shape = surface(288, 196, (u, v) => face((u - .5) * 2 * PI, lerp(-1.58, 1.54, v)));
  add(head, shape, faceClay);

  const eyes: Group[] = [], eyebrows: Group[] = [];
  for (const side of [-1, 1]) {
    const s = side;
    const outer = oval(head, flush, [1.01*s,-.24,-.055],[.288,.397,.148]);
    outer.rotation.z = -.37*s;
    const inner = oval(head, ear, [1.082*s,-.214,.039],[.166,.257,.069]);
    inner.rotation.z = -.33*s;
    strand(head, flush, [[1.01*s,-.40,.117],[1.10*s,-.22,.119],[1.08*s,-.08,.112],[1.15*s,-.12,.133]],.048);
    oval(head, skin, [1.02*s,-.34,.111],[.062,.09,.048]);

    const eye = new Group(), gaze = new Group();
    eye.position.set(.415*s,.131,.697);
    eye.rotation.y = .22*s;
    head.add(eye);
    eye.add(gaze);
    oval(eye, white, [0,0,0],[.218,.19,.175]);
    oval(gaze, pupil, [0,-.009,.164],[.082,.083,.028]);
    oval(gaze, gleam, [.021,.02,.19],[.013,.013,.007]);
    eyes.push(gaze);
    const brow = new Group();
    head.add(brow);
    brow.position.set(.415*s,.51,.86);
    strand(brow, black, [[-.235*s,-.018,.085],[-.171*s,.011,.081],[.022*s,.016,.026],[.198*s,-.018,-.095],[.304*s,-.153,-.214]],.065,.15);
    eyebrows.push(brow);
  }

  // One even upper row, largest in the middle, tucked under the top lip.
  const enamel = new MeshStandardMaterial({ color: 0xffffff, roughness: .38, emissive: 0x3d3a36 });
  for (const side of [-1, 1]) {
    for (const [at, w, h] of [[.053,.053,.083],[.15,.046,.076],[.237,.043,.073],[.316,.038,.062]]) {
      const x = at * side, tooth = add(head, block, enamel);
      tooth.position.set(x, smile(x) + .12 - h, .922 - .8 * x * x);
      tooth.scale.set(w, h, .035);
      tooth.rotation.set(0, x * 1.25, x * .95);
    }
  }

  // Swept quiff, overlapping hand-rolled curls and short tapered sides.
  oval(hair, black, [0,1.056,-.17],[1.063,.66,.99]);
  for (const s of [-1,1]) {
    oval(hair, black, [.88*s,.68,-.17],[.254,.582,.61]).rotation.z = s*.15;
    for (let i=0;i<4;i++) {
      const z=.38-i*.244;
      strand(hair, curls, [[.7*s,1.3,z-.16],[.99*s,.97,z],[1.02*s,.61,z],[.978*s,.25,z-.08]],.124);
    }
  }
  for (let j=0;j<9;j++) {
    const x=(j-4)*.225, height=1.635-.44*x*x;
    const z=.64-.33*x*x;
    const fall = .888 + .121 * sin(j*2.6) - .31*x*x;
    strand(hair, j%3 ? black : curls, [
      [x-.15,height-.35,-.51], [x-.16,height-.075,.07],
      [x+.064,height,z-.18],[x+.157,height-.186,z+.13],
      [x+.05,height-.40,z+.193],[x-.155,fall,z+.127],
    ],.188+.024*cos(j*3));
  }
  strand(hair, curls, [[.85,1.28,.43],[.654,1.416,.76],[.4,1.215,.915],[.47,.874,.858],[.56,.745,.624]],.114);
  strand(hair, black, [[.05,1.23,.824],[-.27,1.18,.944],[-.54,.98,.86],[-.72,.852,.50]],.102);

  strand(hair, black, [[-.4,1.47,.614],[-.36,1.23,.836],[-.21,1.001,.886],[.009,.891,.789]],.085);
  strand(hair, curls, [[.15,1.52,.625],[.23,1.27,.858],[.357,1.007,.858],[.514,.869,.699]],.126);
  const neck = [
    [-2.95,.58,.48,-.18],[-2.61,.54,.51,-.125],[-2.31,.43,.43,-.12],
    [-1.79,.398,.415,-.11],[-1.47,.45,.434,-.12],[-1.08,.55,.49,-.1],
  ];
  const shirt = [
    [-5.1,2.28,1,0],[-3.75,2.08,.894,-.09],[-3.10,1.873,.789,-.103],
    [-2.84,1.64,.715,-.127],[-2.72,1.279,.67,-.128],[-2.52,.678,.586,-.12],
    [-2.47,.547,.53,-.12],
  ];
  function body(rows: number[][], fabric: boolean) {
    return surface(120, 64, (u,v)=>{
      const a = u * 2 * PI, y = lerp(rows[0][0],rows[rows.length-1][0],v);
      const [rx,rz,z] = section(rows,y);
      const fold = fabric ? .026 * sin(17*a + 2.7*y) + .015*cos(25*a-y) : 0;
      const shadow = fabric ? .065 : .66 * smoothstep(y,-2.47,-1.38);
      return {x: (rx+fold)*sin(a), y: y-(fabric ? .145* Math.max(0,cos(a))*v : 0),
        z:z+(rz+fold)*cos(a), color:new Color(1-shadow,1-shadow,1-shadow)};
    });
  }
  const neckClay = clay(0xd78c65);
  neckClay.vertexColors = true;
  add(root,body(neck,false),neckClay);
  const torso = add(root,body(shirt,true),tee);
  torso.scale.x = 1.09;
  torso.position.y = -.1;
  add(root,surface(100,16,(u,v)=>{
    const a=u*2*PI, b=v*2*PI;
    return {x:(.65+.073*cos(b))*sin(a),y:-2.61+.06*sin(b)-.143*cos(a),z:-.12+(.58+.059*cos(b))*cos(a)};
  }),rib);

  const { material, anchors } = stickers(face);
  const decals = new Mesh(shape,material);
  head.add(decals);

  function pose(time: number, pointerX: number, pointerY: number) {
    // Expose each puppet pose for two frames at 24 fps.
    const t = Math.floor(time*12)/12;
    const blink = Math.min(1, Math.abs(t % 4.5 - 3.75)*9);
    head.rotation.set(.019*sin(t*2.1) - pointerY*.042, pointerX*.088 + .025*sin(t*1.7), -.044+.023*sin(t*1.5));
    hair.rotation.z = .012*sin(3.2*t);
    eyes.forEach((eye,i)=>{
      eye.rotation.set(-pointerY*.29, pointerX*.49 + (i===0?1:-1)*.212,0);
      eye.parent!.scale.y = .08 + blink*.92;
      eyebrows[i].rotation.z = (i===0?1:-1)*(.025+.098*sin(t*2.2));
      eyebrows[i].position.y = .52 + (i ? .014 : .062) * sin(t*2.5);
    });
  }
  return { root, head, anchors, pose, texture };
}

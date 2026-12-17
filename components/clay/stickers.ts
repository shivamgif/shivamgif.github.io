import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace, Vector3 } from "three";

// Positions in the sculpt's cylindrical coordinates. Each sticker doubles as
// a camera focus point for the corresponding entry in content/cv.ts.
const designs = [
  // id, angle, height, label or icon, width, rotation, ink, paper
  ["msc", .6, -.2, "I ♥ RWTH", .56, .07, "#182437", "#ffffff"],
  ["msc-thesis", .6, -.47, "RGB", .3, -.14, "#ffffff", "#2b2350"],
  ["ita", .86, .05, "RL", .24, .16, "#21243c", "#ffcf33"],
  ["awt", .27, .71, "</>", .27, -.1, "#ffffff", "#2f6fed"],
  ["neurotx", .006, -.06, "NeuroTX", .54, -.05, "#142134", "#c9ed36"],
  ["imi", -.5, -.17, "pulse", .25, -.12, "#ffffff", "#eb4a47"],
  ["hci", -.8, -.1, "VR", .25, .1, "#ffffff", "#1f3967"],
  ["ror", -.5, -.46, "gem", .22, -.12, "#d41e39", "#ffffff"],
  ["webdesign", -.78, -.4, "cursor", .2, .12, "#1c2942", "#a0dde9"],
  ["bsc", -.2, .73, "B.Sc.", .29, .09, "#ffffff", "#17478b"],
] as const;

// Icons are drawn in a 200 x 200 box around the origin.
const icons: Record<string, ((ctx: CanvasRenderingContext2D) => void) | undefined> = {
  pulse(ctx) {
    ctx.stroke(new Path2D("M-82 4H-44L-22-52L14 56L38 4H82"));
  },
  gem(ctx) {
    ctx.fill(new Path2D("M-48-54H48L84-12L0 70L-84-12Z"));
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 7;
    ctx.stroke(new Path2D("M-84-12H84M-48-54L-30-12L0 70L30-12L48-54M-30-12L0-54L30-12"));
  },
  cursor(ctx) {
    ctx.fill(new Path2D("M-46-74L58 12L10 20L36 70L10 82L-14 32L-46 62Z"));
  },
};

export function stickers(face: (angle: number, y: number) => { x: number; y: number; z: number }) {
  const canvas = document.createElement("canvas");
  canvas.width = 4096;
  canvas.height = 2048;
  const ctx = canvas.getContext("2d")!;
  const anchors: Record<string, Vector3> = {};
  const px = canvas.width / (2 * Math.PI), py = canvas.height / 3.12;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.textBaseline = "middle";
  ctx.font = "900 128px Helvetica Neue, Arial, sans-serif";
  for (const [id,a,y,label,w,rotation,ink,paper] of designs) {
    const p = face(a,y);
    anchors[id] = new Vector3(p.x,p.y,p.z);
    const icon = icons[label];
    const text = icon ? 0 : ctx.measureText(label).width;
    const width = icon ? 220 : text + 84, height = icon ? 220 : 178;
    ctx.save();
    ctx.translate(canvas.width/2+a*px,(1.54-y)*py);
    // The sheet wraps a round head: undo the stretch so shapes keep their proportions.
    const scale = w*px/width;
    ctx.scale(scale/Math.max(.8,Math.hypot(p.x,p.z)),scale*py/px);
    ctx.rotate(rotation);
    // White die-cut border with a soft lift, then the coloured face.
    ctx.shadowColor = "#392a2277";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = "#fdfdf8";
    ctx.beginPath();
    ctx.roundRect(-width/2-18,-height/2-18,width+36,height+36,icon ? 128 : 66);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.roundRect(-width/2,-height/2,width,height,icon ? 110 : 50);
    ctx.fill();
    ctx.fillStyle = ctx.strokeStyle = ink;
    ctx.lineWidth = 20;
    if (icon) icon(ctx);
    else {
      let x = -text/2;
      for (const part of label.split(/(♥)/)) {
        ctx.fillStyle = part === "♥" ? "#ef263d" : ink;
        ctx.fillText(part,x,8);
        x += ctx.measureText(part).width;
      }
    }
    ctx.restore();
  }
  const atlas = new CanvasTexture(canvas);
  atlas.colorSpace = SRGBColorSpace;
  atlas.anisotropy = 4;
  const material = new MeshStandardMaterial({
    map: atlas, roughness: .56, transparent: true, alphaTest: .08, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });
  return { material, anchors };
}

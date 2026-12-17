import {
  DepthTexture, DirectionalLight, HemisphereLight, MathUtils, Mesh, OrthographicCamera,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3,
  WebGLRenderer, WebGLRenderTarget,
} from "three";
import { sculpt } from "./sculpt";

const { lerp } = MathUtils;
// The camera sits on an arc around the current sticker. Distances are in
// sculpt units, independently of the viewport and of the document's height.
const shots: Record<string, [number, number, number]> = {
  msc: [.59,.045,3.9], "msc-thesis": [.72,-.16,2.94], ita: [.98,.14,2.7],
  awt: [.3,.3,2.67], neurotx: [-.23,-.085,3.48], imi: [-.5,.06,2.7],
  hci: [-.9,.2,2.84], ror: [-.66,-.2,2.6], webdesign: [-.9,-.1,2.9],
  bsc: [-.36,.03,13.67],
};

// Depth of field, the seamless studio backdrop, and grain share one pass.
// The focused sticker stays sharp as the head tilts and turns.
const finish = `
uniform sampler2D plate;
uniform sampler2D depth;
uniform vec2 pixel;
uniform float focus, aperture, frame;
varying vec2 coord;
float random(vec2 p) {
  vec3 h = fract(p.xyx * vec3(.1031,.1030,.0973));
  h += dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
vec3 samplePlate(vec2 p) {
  vec4 clay = texture2D(plate,p);
  vec3 studio = mix(vec3(1.02,.79,.80),vec3(.99,.585,.665),p.y);
  return clay.rgb + studio * (1.-clay.a);
}
void main() {
  float d = texture2D(depth,coord).r;
  float distanceZ = 5. / (50. - d * 49.9);
  float coc = min(1.,max(0.,abs(focus-distanceZ)-.062)*aperture);
  float seed = random(gl_FragCoord.xy);
  vec3 c = samplePlate(coord);
  if(coc>.025 && d<.99999) {
    vec2 ray = vec2(cos(seed*6.28), sin(seed*6.28));
    for(int i=1;i<=16;i++) {
      float r = sqrt(float(i)/16.);
      vec2 loc = coord + ray * (coc*r*.012) * vec2(pixel.x/pixel.y,1.);
      c += samplePlate(loc);
      ray = mat2(-.7374,.6755,-.6755,-.7374) * ray;
    }
    c /= 17.;
  }
  c = c * .92 + vec3(.018,.012,.014);
  c *= 1. - .16*dot(coord-.5,coord-.5);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  float grain = random(gl_FragCoord.xy+frame);
  gl_FragColor.rgb += (grain-.5)*.045;
}`;

export function studio(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const puppet = sculpt();
  scene.add(puppet.root);

  const key = new DirectionalLight(0xffe6d0,2.26);
  key.position.set(4.6,6,5.7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:16});
  key.shadow.normalBias=.014;
  key.shadow.bias=-.0004;
  key.shadow.radius=3;
  const rim = new DirectionalLight(0x94bfff,4.28);
  rim.position.set(-4,2,-2);
  scene.add(key,rim,new HemisphereLight(0xfff9f0,0xc3ae9e,1.88));

  const camera = new PerspectiveCamera(25,1,.1,50);
  const buffer = new WebGLRenderTarget(1,1,{depthTexture:new DepthTexture(1,1)});
  const screen = new OrthographicCamera(-1,1,1,-1,0,1);
  const pass = new ShaderMaterial({
    uniforms: {
      plate:{value:buffer.texture}, depth:{value:buffer.depthTexture}, pixel:{value:new Vector2()},
      focus:{value:0}, aperture:{value:0}, frame:{value:0},
    },
    vertexShader: "varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader:finish,
  });
  const quad = new Mesh(new PlaneGeometry(2,2),pass);
  let width = 1, height = 1;
  function resize() {
    const scale = Math.min(devicePixelRatio,1.45,Math.sqrt(2200000/(innerWidth*innerHeight)));
    width = Math.max(1,Math.round(innerWidth*scale));
    height = Math.max(1,Math.round(innerHeight*scale));
    renderer.setSize(width,height,false);
    buffer.setSize(width,height);
    pass.uniforms.pixel.value.set(1/width,1/height);
  }
  resize();

  function view(id: string) {
    const compact = innerWidth < 740;
    const zoom = Math.max(1, .50*height/width);
    const center = new Vector3(0,compact ? -.98 : -.777,.28);
    const focus = new Vector3(0,.14,.90);
    let yaw=0, pitch=0, distance=14.42 * zoom, offset=0, blur=.235;
    if (shots[id]) {
      [yaw,pitch,distance] = shots[id];
      offset = compact ? .095 : .24;
      blur = distance > 8 ? .19 : 2.67;
      focus.copy(puppet.anchors[id]).applyQuaternion(puppet.head.quaternion);
      if (distance < 8) center.copy(focus);
      if (compact) distance *= 1.24;
    } else if (id==="work") {
      yaw = -.12; pitch = -.1; distance = 11; offset = .25; blur = .74;
    } else if (id==="contact") {
      yaw=.24; offset=innerWidth <= 900 ? 0 : -.24; distance=15; blur=.12;
    }
    return { center, focus, yaw, pitch, distance, offset, blur };
  }

  function render(from: string, to: string, t: number, x: number, y: number, seconds: number) {
    puppet.pose(seconds,x,y);
    const a = view(from), b = view(to);
    const yaw = lerp(a.yaw,b.yaw,t) - .063*x;
    const pitch = lerp(a.pitch,b.pitch,t) - .057*y;
    const radius = lerp(a.distance,b.distance,t);
    const center = a.center.lerp(b.center,t);
    camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    camera.position.multiplyScalar(radius).add(center);
    camera.lookAt(center);
    camera.setViewOffset(width,height,width*lerp(a.offset,b.offset,t),0,width,height);
    camera.updateMatrixWorld();
    pass.uniforms.focus.value = -a.focus.lerp(b.focus,t).applyMatrix4(camera.matrixWorldInverse).z;
    pass.uniforms.aperture.value = lerp(a.blur,b.blur,t);
    pass.uniforms.frame.value = Math.floor(seconds*12);
    renderer.setRenderTarget(buffer);
    renderer.clear();
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(quad,screen);
  }

  // Which sticker, if any, sits under a point given in CSS pixels.
  function pick(px: number, py: number) {
    let best: string | undefined, reach = Math.max(22, innerHeight*.032);
    for (const id in puppet.anchors) {
      const p = puppet.anchors[id].clone().applyMatrix4(puppet.head.matrixWorld).project(camera);
      const d = Math.hypot((p.x+1)/2*innerWidth - px, (1-p.y)/2*innerHeight - py);
      if (d < reach) { reach = d; best = id; }
    }
    return best;
  }

  function dispose() {
    scene.traverse(obj=>{
      if (obj instanceof Mesh) {
        obj.geometry.dispose();
        obj.material.map?.dispose();
        obj.material.dispose();
      }
    });
    puppet.texture.dispose();
    key.shadow.dispose();
    quad.geometry.dispose();
    pass.dispose();
    buffer.dispose();
    renderer.dispose();
  }
  return {render,resize,pick,dispose};
}

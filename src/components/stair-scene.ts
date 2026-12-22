// The course as a stair of paper: one printed sheet per topic, in the logo's colours. It opens out
// of a stack, the reader goes down it a sheet at a time, and it closes into a stack again.
// Same model as 3d/sheets.py (which renders the still pictures); units and axes are Blender's, Z up.
import {
  BatchedMesh,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  MeshLambertMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Quaternion,
  Raycaster,
  RedFormat,
  Scene,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

/** near: 0 the whole stair, 1 close to one sheet · at: which sheet is in front · shut: 1 one stack */
export type Pose = { near: number; at: number; shut: number };
/** Where the picture's square sits on the canvas, in CSS pixels. */
export type Frame = { cx: number; cy: number; size: number };

export const SHEETS = 29;
const COLS = 6;
const ROWS = 5;
const LAST = SHEETS - 1;
const MID = LAST / 2;
const STEP = (24 * Math.PI) / 180;
const RISE = 0.15;
const HUB = 0.1;
const LONG = 1.414;
const UP = new Vector3(0, 0, 1);
const ACROSS = new Vector3(1, 0, 0);
const TAN = 18 / 62; // a 62 mm lens on a 36 mm square

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rad = (d: number) => (d * Math.PI) / 180;

function sheet(i: number, color: Color): BufferGeometry {
  const nx = 10;
  const ny = 22;
  const wobble = (n: number) => Math.abs(Math.sin((i + 1) * n) * 43758.5453) % 1; // the same sheet every visit
  const droop = 0.1 + wobble(12.9898) * 0.05;
  const twist = (wobble(78.233) - 0.5) * 0.05;
  const pos: number[] = [];
  const uv: number[] = [];
  const tint: number[] = [];
  const index: number[] = [];
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  for (let j = 0; j <= ny; j++)
    for (let k = 0; k <= nx; k++) {
      const u = k / nx;
      const v = j / ny;
      pos.push(u - 0.5, v * LONG, -droop * v * v + twist * (u - 0.5) * v + 0.018 * Math.sin(v * 3.1) * Math.cos((u - 0.5) * 3));
      uv.push((col + 1 - u) / COLS, 1 - (row + v) / ROWS);
      tint.push(color.r, color.g, color.b);
    }
  for (let j = 0; j < ny; j++)
    for (let k = 0; k < nx; k++) {
      const a = j * (nx + 1) + k;
      index.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export class StairScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(30, 1, 0.5, 40);
  private key = new DirectionalLight(0xfffaf2, 2.35);
  private paper: BatchedMesh; // all the sheets in one draw; a matrix each
  private print: Texture;
  private ray = new Raycaster();
  private lift = new Float32Array(SHEETS);
  private target = new Vector3();
  private matrix = new Matrix4();
  private at = new Vector3();
  private flat = new Vector3();
  private turn = new Quaternion();
  private tilt = new Quaternion();
  private w = 1;
  private h = 1;
  private frame: Frame = { cx: 0, cy: 0, size: 1 };

  /** Throws when the browser has no WebGL, or draws it without a graphics card (it would stutter). */
  constructor(canvas: HTMLCanvasElement, print: ImageBitmap | HTMLImageElement, colors: [string, string, string]) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    const gl = this.renderer.getContext();
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(name)) {
      this.renderer.dispose();
      throw new Error('no graphics card');
    }
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    this.print = new CanvasTexture(print as HTMLImageElement);
    this.print.format = RedFormat;
    this.print.minFilter = LinearMipmapLinearFilter;
    this.print.magFilter = LinearFilter;
    this.print.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    const material = new MeshLambertMaterial({ map: this.print, vertexColors: true, side: DoubleSide });
    // The map is ink, not colour: white print on the sheet's own colour, a pale sheet from behind.
    material.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader
        .replace('#include <map_fragment>', 'float ink = gl_FrontFacing ? texture2D( map, vMapUv ).r : 0.0;')
        .replace(
          '#include <color_fragment>',
          'diffuseColor.rgb = mix( gl_FrontFacing ? vColor.rgb : mix( vColor.rgb, vec3( 1.0 ), 0.55 ), vec3( 1.0 ), ink );',
        );
    };
    const [a, b, c] = colors.map((x) => new Color(x));
    this.paper = new BatchedMesh(SHEETS, SHEETS * 11 * 23, SHEETS * 10 * 22 * 6, material);
    this.paper.castShadow = this.paper.receiveShadow = true;
    this.paper.perObjectFrustumCulled = this.paper.sortObjects = this.paper.frustumCulled = false;
    for (let i = 0; i < SHEETS; i++) {
      const t = (i / LAST) * 2;
      const g = sheet(i, t < 1 ? a.clone().lerp(b, t) : b.clone().lerp(c, t - 1));
      this.paper.addInstance(this.paper.addGeometry(g)); // instance i is sheet i
      g.dispose();
    }
    this.scene.add(this.paper);

    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.radius = 5;
    this.key.shadow.normalBias = 0.03;
    Object.assign(this.key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 18 });
    const front = new DirectionalLight(0xffffff, 0.75);
    front.position.set(-3, -6, 2.5);
    this.scene.add(this.key, this.key.target, front, new HemisphereLight(0xffffff, 0xbcd2ff, 1.55));
    this.camera.up.set(0, 0, 1);
  }

  size(w: number, h: number, frame: Frame, ratio: number) {
    this.w = w;
    this.h = h;
    this.frame = frame;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.camera.fov = (2 * Math.atan((TAN * h) / frame.size) * 180) / Math.PI;
    this.camera.aspect = w / h;
    this.camera.setViewOffset(w, h, w / 2 - frame.cx, h / 2 - frame.cy, w, h);
  }

  /** Draws a pose. `lean` is the pointer, -1..1 on both axes; `hover` a sheet to lift. True while a lift is still moving. */
  draw(p: Pose, lean: { x: number; y: number }, hover: number, dt: number): boolean {
    const near = ease(clamp(p.near));
    const out = ease(clamp((p.near - 0.4) / 0.6)) * (1 - ease(clamp(p.shut * 3)));
    let moving = false;
    for (let i = 0; i < SHEETS; i++) {
      const want = i === hover ? 1 : 0;
      this.lift[i] += (want - this.lift[i]) * (1 - Math.exp(-dt * 12));
      if (Math.abs(want - this.lift[i]) > 0.004) moving = true;
      const e = ease(clamp(p.shut * 1.5 - (1 - i / LAST) * 0.5)); // the last sheet lands first, the cover last
      const pull = ease(clamp(1 - Math.abs(i - p.at))) * out;
      const r = HUB * (1 - e) - (LONG / 2) * e + 1.2 * pull + 0.16 * this.lift[i] * (1 - e) * (1 - pull);
      const z = (MID - i) * RISE * (1 - e) + (-1.2 + (LAST - i) * 0.0085) * e + 0.2 * pull ** 4; // out first, then up over its neighbour
      const turn = Math.PI + (i - p.at) * STEP * (1 - e) + rad(1.8 * Math.sin(i * 2.3)) * e;
      const tilt = rad(-15 * pull + 3 * this.lift[i] * (1 - pull) * (1 - e));
      // a hub at height z turned by `turn`, the sheet r out along it, tilted, and flatter as it lands
      this.at.set(-Math.sin(turn) * r, Math.cos(turn) * r, z);
      this.turn.setFromAxisAngle(UP, turn).multiply(this.tilt.setFromAxisAngle(ACROSS, tilt));
      this.flat.set(1, 1, Math.max(0.001, 1 - e));
      this.paper.setMatrixAt(i, this.matrix.compose(this.at, this.turn, this.flat));
    }
    const shut = ease(clamp(p.shut));
    const level = (MID - p.at) * RISE;
    const el = rad(mix(mix(27, 40, near), 56, shut) - lean.y * 3 * (1 - shut));
    const az = rad(lean.x * 7 * (1 - near * 0.6) * (1 - shut));
    const d = mix(mix(8.1, 6, near), 4.3, shut);
    this.target.set(0, mix(-1.15 * near, 0, shut), mix(mix(-0.05, level - 0.25, near), -1.05, shut));
    const flat = d * Math.cos(el);
    this.camera.position.set(this.target.x + flat * Math.sin(az), this.target.y - flat * Math.cos(az), this.target.z + d * Math.sin(el));
    this.camera.lookAt(this.target);
    this.key.target.position.set(0, -0.3, this.target.z);
    this.key.position.set(4.2, -4.6, this.target.z + 6.8);
    this.renderer.render(this.scene, this.camera);
    return moving;
  }

  /** The sheet under a point of the canvas, or -1. */
  pick(x: number, y: number): number {
    // setViewOffset is already in the projection, so plain canvas coordinates are right
    this.ray.setFromCamera(new Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    const hit = this.ray.intersectObject(this.paper, false)[0];
    return hit?.batchId ?? -1;
  }

  dispose() {
    (this.paper.material as MeshLambertMaterial).dispose();
    this.paper.dispose();
    this.print.dispose();
    this.renderer.dispose();
  }
}

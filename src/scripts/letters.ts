// One cast of letters plays every shape on the page.
// A shape is a stack of flat layers, each with its own depth and spin. Layers are packed with
// Tamil letters, big ones first. WebGL draws the letters; the CPU only moves them.

type C2D = CanvasRenderingContext2D;
type Box = [cx: number, cy: number, w: number, h: number]; // fractions of the window
type Layer = { draw: (c: C2D) => void; ink?: string; z?: number; spin?: (t: number) => [number, number] };
type Shape = {
  w: number; h: number; wide: Box; tall: Box; layers: Layer[];
  max?: number;  // largest letter radius
  sway?: number; // how far the whole shape turns, in radians
  wave?: number; // height of a ripple running through it
  photo?: boolean;
};

const FONT = '"Anek Tamil"';

/** 12 vowels, 18 consonants, 216 combinations and the aytham: 247 letters. */
export function tamilLetters(): string[] {
  const vowels = [...'அஆஇஈஉஊஎஏஐஒஓஔ'];
  const consonants = [...'கஙசஞடணதநபமயரலவழளறன'];
  const signs = ['', 'ா', 'ி', 'ீ', 'ு', 'ூ', 'ெ', 'ே', 'ை', 'ொ', 'ோ', 'ௌ', '்'];
  return [...vowels, 'ஃ', ...consonants.flatMap((c) => signs.map((s) => c + s))];
}

const setWord = (c: C2D, text: string, slant = 0) => {
  c.font = `800 200px ${FONT}`;
  c.textAlign = 'center';
  const m = c.measureText(text);
  const k = Math.min(1100 / m.width, 330 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
  c.transform(k, 0, -slant * k, k, 600, 200 + ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * k) / 2);
  return { mid: (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2 };
};
const word = (text: string): Layer => ({ draw: (c) => { setWord(c, text); c.fillText(text, 0, 0); } });
const poly = (c: C2D, pts: number[][]) => {
  c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill();
};
const round = (c: C2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
};
const disc = (c: C2D, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const ring = (c: C2D, r: number, w: number) => { c.lineWidth = w; c.beginPath(); c.arc(300, 300, r, 0, 7); c.stroke(); };
const erase = (c: C2D, fn: () => void) => {
  c.globalCompositeOperation = 'destination-out'; fn(); c.globalCompositeOperation = 'source-over';
};

const side = { w: 600, h: 600, sway: 0.55, wide: [0.71, 0.5, 0.5, 0.84] as Box, tall: [0.5, 0.32, 0.92, 0.52] as Box };
const listed = { ...side, wide: [0.77, 0.5, 0.4, 0.72] as Box, tall: [0.5, 0.21, 0.8, 0.34] as Box };

const phone: Layer[] = [
  { z: -34, draw: (c) => { round(c, 155, 5, 290, 590, 50); erase(c, () => round(c, 181, 31, 238, 538, 30)); } },
  { z: 60, ink: 'accent', draw: (c) => round(c, 200, 70, 200, 165, 20) },
  { z: 26, draw: (c) => { for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) round(c, 200 + q * 71, 258 + r * 71, 58, 58, 15); } },
  { z: 44, draw: (c) => round(c, 200, 484, 200, 58, 29) },
];

export const WALL_WORD = 'சென்னை';
const WALL_SLANT = 0.1;
const half = (top: boolean) => (c: C2D) => {
  const { mid } = setWord(c, WALL_WORD, WALL_SLANT);
  c.fillText(WALL_WORD, 0, 0);
  c.globalCompositeOperation = 'destination-in';
  c.fillRect(-2000, top ? -2000 + mid : mid, 4000, 2000);
};

export const shapes: Record<string, Shape> = {
  face: { w: 1020, h: 901, layers: [], photo: true, wide: [0.67, 0.53, 0.72, 0.94], tall: [0.56, 0.36, 1.5, 0.56] },
  hello: { w: 1200, h: 400, layers: [word('வணக்கம்')], max: 8.5, wave: 9, wide: [0.5, 0.36, 0.94, 0.62], tall: [0.5, 0.34, 0.98, 0.4] },
  wall: {
    w: 1200, h: 400, max: 22, wide: [0.5, 0.34, 0.9, 0.58], tall: [0.5, 0.3, 1.02, 0.45],
    layers: [{ ink: '#fafafa', draw: half(true) }, { ink: '#e5243f', draw: half(false) }],
  },
  phone: { ...side, max: 17, layers: phone },
  play: {
    ...side, max: 26, sway: 0.3,
    layers: [
      { ink: 'accent', z: 10, draw: (c) => poly(c, [[225, 165], [225, 435], [450, 300]]) },
      { draw: (c) => ring(c, 288, 20), spin: (t) => [0.5 + Math.sin(t * 0.5) * 0.5, t * 0.8] },
      { draw: (c) => ring(c, 252, 16), spin: (t) => [t * 0.7, 0.6] },
      { draw: (c) => ring(c, 220, 12), spin: (t) => [1.1, -t * 1.1] },
    ],
  },
  p0: { ...listed, max: 17, layers: phone },
  p1: {
    ...listed, max: 20,
    layers: [
      { z: -30, draw: (c) => { round(c, 10, 90, 580, 420, 30); erase(c, () => c.fillRect(32, 158, 536, 330)); erase(c, () => [50, 84, 118].forEach((x) => disc(c, x, 125, 12))); } },
      { z: 60, ink: 'accent', draw: (c) => c.fillRect(56, 184, 230, 278) },
      { z: 25, draw: (c) => { c.fillRect(314, 184, 230, 60); c.fillRect(314, 266, 230, 30); c.fillRect(314, 316, 160, 30); round(c, 314, 398, 150, 64, 32); } },
    ],
  },
  p2: {
    ...listed, max: 24,
    layers: [
      { z: 20, draw: (c) => { c.beginPath(); c.moveTo(300, 5); c.bezierCurveTo(425, 110, 425, 290, 385, 420); c.lineTo(215, 420); c.bezierCurveTo(175, 290, 175, 110, 300, 5); c.fill(); erase(c, () => disc(c, 300, 200, 50)); } },
      { z: -30, draw: (c) => { poly(c, [[190, 290], [200, 420], [95, 485], [115, 370]]); poly(c, [[410, 290], [400, 420], [505, 485], [485, 370]]); } },
      { z: 30, ink: 'accent', draw: (c) => { poly(c, [[230, 440], [370, 440], [300, 598]]); disc(c, 300, 200, 34); } },
    ],
  },
  p3: {
    ...listed, max: 24,
    layers: [
      { z: 0, draw: (c) => { poly(c, [[300, 590], [130, 300], [212, 132], [388, 132], [470, 300]]); erase(c, () => { c.fillRect(293, 330, 14, 270); disc(c, 300, 310, 42); }); } },
      { z: 45, ink: 'accent', draw: (c) => c.fillRect(200, 25, 200, 82) },
    ],
  },
  end: { w: 1200, h: 400, layers: [word('முற்றும்')], max: 8.5, wave: 9, wide: [0.5, 0.33, 0.84, 0.54], tall: [0.5, 0.3, 0.98, 0.4] },
};

/** Where a shape sits in the window, in CSS pixels. */
export function place(s: Shape) {
  const W = innerWidth, H = innerHeight;
  const [cx, cy, w, h] = W > H ? s.wide : s.tall;
  const k = Math.min((W * w) / s.w, (H * h) / s.h);
  return { k, left: W * cx - (s.w * k) / 2, top: H * cy - (s.h * k) / 2, width: s.w * k, height: s.h * k };
}

/** Paints the word Chennai by hand, white over red, after the lettered walls of Perungudi. */
export function paintWall(letters: HTMLCanvasElement) {
  const d = Math.min(devicePixelRatio || 1, 2);
  const W = letters.offsetWidth, H = letters.offsetHeight;
  letters.width = W * d; letters.height = H * d;

  const { k, left, top } = place(shapes.wall);
  const tmp = Object.assign(document.createElement('canvas'), { width: W * d, height: H * d });
  const c = tmp.getContext('2d')!;
  c.scale(d, d); c.translate(left, top); c.scale(k, k);
  const { mid } = setWord(c, WALL_WORD, WALL_SLANT);
  const split = c.createLinearGradient(0, mid - 100, 0, mid + 100);
  split.addColorStop(0.5, '#fafafa'); split.addColorStop(0.5, '#e5243f');
  c.fillStyle = split; c.fillText(WALL_WORD, 0, 0);
  // dry-brush streaks inside the paint
  c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 420; i++) {
    c.strokeStyle = `rgba(13,13,13,${Math.random() * 0.16})`; c.lineWidth = 0.4 + Math.random() * 1.4;
    const x = (Math.random() - 0.5) * 1000, y = mid + (Math.random() - 0.5) * 260;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + Math.random() * 130, y - 6 + Math.random() * 6); c.stroke();
  }
  // copy in thin strips with a little drift, so edges look painted by hand
  const out = letters.getContext('2d')!;
  const strip = 2 * d;
  for (let y = 0; y < tmp.height; y += strip) {
    const n = (Math.sin(y * 0.045 / d) + Math.sin(y * 0.13 / d + 2) * 0.6 + (Math.random() - 0.5) * 0.7) * d;
    out.drawImage(tmp, 0, y, tmp.width, strip, n, y, tmp.width, strip);
  }
}

const VERT = `attribute vec4 p;attribute vec3 a;uniform vec2 r;uniform vec3 m;uniform float d;varying float g;varying vec3 c;
void main(){vec2 v=p.xy-m.xy;float l=length(v);float f=m.z*smoothstep(150.,0.,l);
vec2 q=p.xy+(l>0.?v/l:vec2(0.))*f*22.;gl_Position=vec4(q/r*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
gl_PointSize=p.z*(1.+f*.9)*d;g=p.w;c=a;}`;
const FRAG = `precision mediump float;uniform sampler2D t;varying float g;varying vec3 c;
void main(){float i=floor(g+.5);vec2 o=vec2(mod(i,16.),floor(i/16.));float k=texture2D(t,(o+gl_PointCoord)/16.).a;
gl_FragColor=vec4(c*k,k);}`;

function atlas() {
  const cv = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
  const c = cv.getContext('2d')!;
  c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = `800 48px ${FONT}`;
  tamilLetters().forEach((ch, i) => {
    const m = c.measureText(ch);
    const l = m.actualBoundingBoxLeft, w = l + m.actualBoundingBoxRight, u = m.actualBoundingBoxAscent, h = u + m.actualBoundingBoxDescent;
    const k = Math.min(56 / w, 56 / h);
    c.save();
    c.translate((i % 16) * 64 + 32, Math.floor(i / 16) * 64 + 32);
    c.scale(k, k);
    c.fillText(ch, l - w / 2, u - h / 2);
    c.restore();
  });
  return cv;
}

type Points = { x: number[]; y: number[]; r: number[]; layer: number[] };

/** Fills a layer with circles that do not overlap, largest first, by keeping a distance field. */
function pack(s: Shape, limit: number): Points {
  const out: Points = { x: [], y: [], r: [], layer: [] };
  const q = 2; // work at half size
  const w = s.w / q, h = s.h / q;
  s.layers.forEach((layer, li) => {
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const c = cv.getContext('2d', { willReadFrequently: true })!;
    c.scale(1 / q, 1 / q); c.fillStyle = c.strokeStyle = '#fff';
    layer.draw(c);
    const px = c.getImageData(0, 0, w, h).data;
    const dist = new Float32Array(w * h);
    const inside: number[] = [];
    for (let i = 0; i < dist.length; i++) if (px[i * 4 + 3] > 127) { dist[i] = 1e4; inside.push(i); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (dist[i]) dist[i] = Math.min(dist[i], (x ? dist[i - 1] : 0) + 1, (y ? dist[i - w] : 0) + 1, (x && y ? dist[i - w - 1] : 0) + 1.41, (y && x < w - 1 ? dist[i - w + 1] : 0) + 1.41);
    }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (dist[i]) dist[i] = Math.min(dist[i], (x < w - 1 ? dist[i + 1] : 0) + 1, (y < h - 1 ? dist[i + w] : 0) + 1, (x < w - 1 && y < h - 1 ? dist[i + w + 1] : 0) + 1.41, (y < h - 1 && x ? dist[i + w - 1] : 0) + 1.41);
    }
    for (let i = inside.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [inside[i], inside[j]] = [inside[j], inside[i]]; }
    const max = (s.max ?? 20) / q;
    for (let r = max; r > 1.1; r *= 0.82) {
      for (const i of inside) {
        if (dist[i] < r * 0.86 || out.x.length >= limit) continue;
        const cx = i % w, cy = (i / w) | 0, reach = Math.ceil(r + max);
        out.x.push(cx * q); out.y.push(cy * q); out.r.push(r * q); out.layer.push(li);
        for (let y = Math.max(0, cy - reach); y <= Math.min(h - 1, cy + reach); y++)
          for (let x = Math.max(0, cx - reach); x <= Math.min(w - 1, cx + reach); x++) {
            const e = Math.hypot(x - cx, y - cy) - r, n = y * w + x;
            if (e < dist[n]) dist[n] = e;
          }
      }
    }
  });
  return out;
}

/** Halftone of the portrait: brighter skin, bigger letter. */
function halftone(s: Shape, photo: HTMLImageElement, limit: number): Points {
  const out: Points = { x: [], y: [], r: [], layer: [] };
  const cv = Object.assign(document.createElement('canvas'), { width: s.w, height: s.h });
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(photo, 0, 0, s.w, s.h);
  const px = c.getImageData(0, 0, s.w, s.h).data;
  let area = 0;
  for (let i = 3; i < px.length; i += 4) if (px[i] > 127) area++;
  const step = Math.sqrt(area / limit) * 1.01;
  for (let row = 0, y = step / 2; y < s.h; y += step, row++)
    for (let x = row % 2 ? step : step / 2; x < s.w; x += step) {
      const i = ((y | 0) * s.w + (x | 0)) * 4;
      if (px[i + 3] < 128 || out.x.length >= limit) continue;
      const tone = (0.16 + 1.15 * Math.max(0, px[i] / 255 - 0.07) ** 0.85) * Math.min(1, (s.h - y) / 200);
      out.x.push(x); out.y.push(y); out.r.push(step * 0.9 * tone); out.layer.push(0);
    }
  return out;
}

export async function startLetters(canvas: HTMLCanvasElement, photo: HTMLImageElement, still: boolean) {
  const ctx = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true });
  if (!ctx) return null;
  const gl = ctx;
  await Promise.all([document.fonts.load(`800 48px ${FONT}`, 'அகணம்'), photo.decode()]);

  const N = innerWidth < 700 ? 6500 : 12000;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const uR = gl.getUniformLocation(prog, 'r'), uM = gl.getUniformLocation(prog, 'm'), uD = gl.getUniformLocation(prog, 'd');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const data = new Float32Array(N * 7); // x, y, size, letter, r, g, b
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  const P = gl.getAttribLocation(prog, 'p'), A = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(P); gl.vertexAttribPointer(P, 4, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 3, gl.FLOAT, false, 28, 16);

  const f32 = () => new Float32Array(N);
  const home = { x: f32(), y: f32(), s: f32(), layer: new Uint8Array(N) }; // place inside the shape, from its centre
  const off = { x: f32(), y: f32() }; // how far each letter still is from home
  const tint = new Float32Array(N * 3), speed = f32();
  const order = Uint32Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  for (let i = 0; i < N; i++) {
    data[i * 7] = Math.random() * innerWidth; data[i * 7 + 1] = Math.random() * innerHeight;
    data[i * 7 + 3] = i % 247; data[i * 7 + 4] = data[i * 7 + 5] = data[i * 7 + 6] = 1;
    speed[i] = 0.035 + Math.random() * 0.075;
  }

  const cache = new Map<string, Points>();
  const points = (n: string) => {
    if (!cache.has(n)) cache.set(n, shapes[n].photo ? halftone(shapes[n], photo, N) : pack(shapes[n], Math.min(N, 5200)));
    return cache.get(n)!;
  };

  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  let name = 'face', fg = '#fafafa', accent = '#e5243f';
  let clock = 0, last = 0, frame = 0, turnX = 0, turnY = 0;
  const mouse = { x: -999, y: -999, f: 0, fTo: 0, nx: 0, ny: 0 };

  // Position of every letter's home at this moment, after depth, spin and ripple.
  const at = { x: f32(), y: f32(), k: f32() };
  function pose() {
    const s = shapes[name];
    const b = place(s), cx = b.left + b.width / 2, cy = b.top + b.height / 2, lens = 1500 * b.k;
    const sway = still ? 0 : s.sway ?? 0;
    const ry = sway ? Math.sin(clock * 0.7) * sway * 0.7 + turnX * sway : 0, rx = sway ? turnY * sway * 0.7 : 0;
    const m = (s.layers.length ? s.layers : [{ z: 0 } as Layer]).map((l) => {
      const [ax, ay] = l.spin ? l.spin(still ? 0.8 : clock) : [0, 0];
      const a = ax + rx, e = ay + ry;
      return { ca: Math.cos(a), sa: Math.sin(a), ce: Math.cos(e), se: Math.sin(e), z: (l.z ?? 0) * b.k };
    });
    const wave = still ? 0 : (s.wave ?? 0) * b.k;
    for (let i = 0; i < N; i++) {
      const l = m[home.layer[i]], x = home.x[i];
      const y = wave ? home.y[i] + Math.sin(x * 0.007 / b.k + clock * 2.2) * wave : home.y[i];
      const y1 = y * l.ca - l.z * l.sa, z1 = y * l.sa + l.z * l.ca;
      const x2 = x * l.ce + z1 * l.se, z2 = -x * l.se + z1 * l.ce;
      const p = lens / (lens - z2);
      at.x[i] = cx + x2 * p; at.y[i] = cy + y1 * p; at.k[i] = p;
    }
  }

  function paint() {
    const s = shapes[name];
    const inks = (s.layers.length ? s.layers : [{} as Layer]).map((l) => rgb(!l.ink ? fg : l.ink === 'accent' ? accent : l.ink));
    for (let i = 0; i < N; i++) tint.set(inks[home.layer[i]], i * 3);
  }

  function aim() {
    const s = shapes[name], pts = points(name), k = place(s).k, n = pts.x.length;
    for (let j = 0; j < N; j++) {
      const i = order[j], p = j < n ? j : (Math.random() * n) | 0;
      home.x[i] = (pts.x[p] - s.w / 2) * k; home.y[i] = (pts.y[p] - s.h / 2) * k;
      home.s[i] = j < n ? pts.r[p] * (s.photo ? 2 : name === 'wall' ? 1.6 : 2.45) * k : 0; home.layer[i] = pts.layer[p];
    }
    paint(); pose();
    for (let i = 0; i < N; i++) { off.x[i] = data[i * 7] - at.x[i]; off.y[i] = data[i * 7 + 1] - at.y[i]; }
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(3, last ? (now - last) / 16.7 : 1);
    last = now; clock += dt / 60;
    const ease = still ? 1 : 1 - 0.92 ** dt;
    turnX += (mouse.nx - turnX) * ease; turnY += (mouse.ny - turnY) * ease; mouse.f += (mouse.fTo - mouse.f) * ease;
    const s = shapes[name];
    let busy = !still && !!(s.sway || s.wave) || Math.abs(mouse.fTo - mouse.f) > 0.01;
    pose();
    for (let i = 0, o = 0; i < N; i++, o += 7) {
      const k = still ? 1 : 1 - (1 - speed[i]) ** dt;
      const ox = off.x[i], oy = off.y[i], far = Math.abs(ox) + Math.abs(oy);
      off.x[i] = ox * (1 - k) + oy * 0.55 * k; // letters spiral home
      off.y[i] = oy * (1 - k) - ox * 0.55 * k;
      data[o] = at.x[i] + (still ? 0 : off.x[i]); data[o + 1] = at.y[i] + (still ? 0 : off.y[i]);
      const size = home.s[i] * at.k[i] + (still || far < 1 ? 0 : Math.min(far * 0.05, i % 9 ? 6 : 30));
      data[o + 2] += (size - data[o + 2]) * (still ? 1 : Math.min(1, k * 2.5));
      for (let j = 0; j < 3; j++) data[o + 4 + j] += (tint[i * 3 + j] - data[o + 4 + j]) * Math.min(1, k * 1.5);
      if (far > 0.3) busy = true;
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.uniform3f(uM, mouse.x, mouse.y, mouse.f);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, N);
    if (busy) wake(); else last = 0; // sleep once everyone is in place
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uR, innerWidth, innerHeight); gl.uniform1f(uD, d);
    aim(); wake();
  }
  resize();

  // Pack the other shapes while the visitor looks at the first one.
  const queue = Object.keys(shapes);
  const later = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn) : setTimeout(fn, 200));
  const prepare = () => { const n = queue.shift(); if (n) { points(n); later(prepare); } };
  later(prepare);

  return {
    resize,
    show(next: string, ink: string, ac: string) {
      if (next === name && ink === fg && ac === accent) return;
      fg = ink; accent = ac;
      if (next !== name) { name = next; if (next === 'wall' || next === 'face') mouse.fTo = 0; aim(); } else paint();
      wake();
    },
    point(x: number, y: number, lens: boolean) {
      Object.assign(mouse, { x, y, fTo: lens && !still ? 1 : 0, nx: (x / innerWidth) * 2 - 1, ny: 1 - (y / innerHeight) * 2 });
      wake();
    },
    leave() { mouse.fTo = 0; mouse.nx = mouse.ny = 0; wake(); },
    /** Kick every letter near a point outwards. They find their own way back. */
    burst(x: number, y: number) {
      if (still) return;
      for (let i = 0; i < N; i++) {
        const dx = data[i * 7] - x, dy = data[i * 7 + 1] - y, r = Math.hypot(dx, dy) + 1;
        const push = 420 * Math.exp(-r / 260) * (0.4 + Math.random());
        off.x[i] += (dx / r) * push; off.y[i] += (dy / r) * push;
      }
      wake();
    },
  };
}

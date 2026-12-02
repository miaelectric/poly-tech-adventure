// 손 랜드마크(21점) → 제스처 판별. camera/camera_V1.2/camera/gesture_classifier.py 를 TypeScript 로 옮긴 것.
// 랜드마크 번호: 0 손목 / 1~4 엄지(CMC, MCP, IP, TIP) / 5~8 검지 / 9~12 중지 / 13~16 약지 / 17~20 새끼

export type P = [number, number, number];

export type Gesture = "THUMB_UP" | "THUMB_DOWN" | "THUMB_LEFT" | "THUMB_RIGHT" | "FIST" | "NONE";

const CFG = {
  directionToleranceDeg: 40,
  thumbProtrudeRatio: 0.08,
  thumbStraightness: 0.8,
  fingerOpenRatio: 1.1,
  fingerStraightRatio: 0.75,
  thumbSideRatio: 0.25,
  thumbOutRatio: 0.45,
  thumbSideRatio2d: 0.22,
  thumbFaceCos: 0.7,
  imgStraightRatio: 0.85,
  imgOpenRatio: 1.15,
  imgLengthRatio: 0.55,
  imgAlignCos: 0.5,
  imgPalmVisible: 0.45,
  pointRatio: 1.3,
  pointReach: 1.4,
};

/** 검지~새끼 (MCP, PIP, TIP) */
const FINGERS: [number, number, number][] = [[5, 6, 8], [9, 10, 12], [13, 14, 16], [17, 18, 20]];
/** 주먹 외곽 판단용 MCP·PIP 관절 */
const KNUCKLES = [5, 6, 9, 10, 13, 14, 17, 18];

const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const xy = (p: P): P => [p[0], p[1], 0];

function straightness(a: P, b: P, c: P, d: P): number {
  const seg = dist(a, b) + dist(b, c) + dist(c, d);
  return seg > 1e-9 ? dist(a, d) / seg : 0;
}

function thumbExtended(lm: P[]): boolean {
  const palm = dist(lm[0], lm[9]);
  if (palm <= 1e-6) return false;
  const seg = dist(lm[2], lm[3]) + dist(lm[3], lm[4]);
  if (seg <= 1e-6 || dist(lm[2], lm[4]) / seg < CFG.thumbStraightness) return false;
  let ux = lm[4][0] - lm[2][0], uy = lm[4][1] - lm[2][1];
  const n = Math.hypot(ux, uy);
  if (n <= 1e-6) return false;
  ux /= n; uy /= n;
  const tip = lm[4][0] * ux + lm[4][1] * uy;
  const fist = Math.max(...KNUCKLES.map((j) => lm[j][0] * ux + lm[j][1] * uy));
  return tip - fist > CFG.thumbProtrudeRatio * palm;
}

function thumbDirection(lm: P[]): Gesture | null {
  const dx = lm[4][0] - lm[2][0], dy = lm[4][1] - lm[2][1];
  if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return null;
  const angle = (Math.atan2(-dy, dx) * 180) / Math.PI; // 오른쪽 0, 위 90, 왼쪽 ±180, 아래 -90
  const tol = CFG.directionToleranceDeg;
  if (Math.abs(angle - 90) <= tol) return "THUMB_UP";
  if (Math.abs(angle + 90) <= tol) return "THUMB_DOWN";
  if (Math.abs(angle) <= tol) return "THUMB_RIGHT";
  if (180 - Math.abs(angle) <= tol) return "THUMB_LEFT";
  return null;
}

function palmVisible(lm: P[], world: P[] | null): number | null {
  const p = lm.map(xy);
  const palm2d = dist(p[0], p[9]);
  const width2d = dist(p[5], p[17]);
  if (palm2d <= 1e-6) return null;
  let ratio = 1.2;
  if (world) {
    const ww = dist(world[5], world[17]);
    if (ww > 1e-9) ratio = dist(world[0], world[9]) / ww;
  }
  const expected = Math.max(palm2d, ratio * width2d);
  return palm2d >= CFG.imgPalmVisible * expected ? palm2d : null;
}

function imageExtended(lm: P[], world: P[] | null): boolean[] {
  const p = lm.map(xy);
  const wrist = p[0];
  const palm2d = palmVisible(lm, world);
  if (palm2d === null) return [false, false, false, false];
  return FINGERS.map(([mcp, pip, tip]) => {
    const a = p[mcp], b = p[pip], c = p[tip - 1], d = p[tip];
    const straight = straightness(a, b, c, d) > CFG.imgStraightRatio;
    const far = dist(d, wrist) > dist(b, wrist) * CFG.imgOpenRatio;
    const long = dist(a, d) > CFG.imgLengthRatio * palm2d;
    const fx = d[0] - a[0], fy = d[1] - a[1], px = a[0] - wrist[0], py = a[1] - wrist[1];
    const nf = Math.hypot(fx, fy), np = Math.hypot(px, py);
    const aligned = nf > 1e-6 && np > 1e-6 && (fx * px + fy * py) / (nf * np) > CFG.imgAlignCos;
    return straight && far && long && aligned;
  });
}

function fingersExtended(lm: P[], world: P[] | null): boolean[] {
  const src = world ?? lm;
  const wrist = src[0];
  let flags = FINGERS.map(([mcp, pip, tip]) => {
    const straight = straightness(src[mcp], src[pip], src[tip - 1], src[tip]) > CFG.fingerStraightRatio;
    const far = dist(src[tip], wrist) > dist(src[pip], wrist) * CFG.fingerOpenRatio;
    return straight && far;
  });
  if (world) {
    const img = imageExtended(lm, world);
    flags = flags.map((f, i) => f || img[i]);
  }
  return flags;
}

function pointRatio(src: P[], flat: boolean): number {
  const pts = flat ? src.map(xy) : src;
  const w = pts[0];
  const others = Math.max(...[12, 16, 20].map((t) => dist(pts[t], w)));
  return others > 1e-9 ? dist(pts[8], w) / others : 0;
}

function pointingKind(lm: P[], world: P[] | null): "3d" | "2d" | null {
  if (world && pointRatio(world, false) >= CFG.pointRatio) return "3d";
  const palm2d = palmVisible(lm, world);
  if (palm2d === null) return null;
  if (dist(xy(lm[8]), xy(lm[0])) < CFG.pointReach * palm2d) return null;
  return pointRatio(lm, true) >= CFG.pointRatio ? "2d" : null;
}

type Frame = { u: P; n: P; palm: number };

function palmFrame(src: P[]): Frame | null {
  const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a: P): P | null => {
    const n = Math.sqrt(dot(a, a));
    return n < 1e-9 ? null : [a[0] / n, a[1] / n, a[2] / n];
  };
  const palm = dist(src[0], src[9]);
  const y = unit(sub(src[9], src[0]));
  const w = sub(src[5], src[17]);
  if (!y || palm < 1e-9) return null;
  const k = dot(w, y);
  const u = unit([w[0] - k * y[0], w[1] - k * y[1], w[2] - k * y[2]]);
  if (!u) return null;
  const n: P = [y[1] * u[2] - y[2] * u[1], y[2] * u[0] - y[0] * u[2], y[0] * u[1] - y[1] * u[0]];
  return { u, n, palm };
}

function thumbOffsets(src: P[], flat = false): [number, number] | null {
  const pts = flat ? src.map(xy) : src;
  const fr = palmFrame(pts);
  if (!fr) return null;
  const d: P = [pts[4][0] - pts[5][0], pts[4][1] - pts[5][1], pts[4][2] - pts[5][2]];
  const lat = (d[0] * fr.u[0] + d[1] * fr.u[1] + d[2] * fr.u[2]) / fr.palm;
  const out = Math.abs(d[0] * fr.n[0] + d[1] * fr.n[1] + d[2] * fr.n[2]) / fr.palm;
  return [lat, out];
}

function thumbOpen(lm: P[], world: P[] | null): boolean {
  if (world) {
    const off = thumbOffsets(world);
    if (off) {
      const [lat, out] = off;
      if (lat > CFG.thumbSideRatio || (out > CFG.thumbOutRatio && lat > -0.05)) return true;
    }
    const fr = palmFrame(world);
    if (fr && Math.abs(fr.n[2]) >= CFG.thumbFaceCos) {
      const off2 = thumbOffsets(lm, true);
      if (off2 && off2[0] > CFG.thumbSideRatio2d) return true;
    }
    return false;
  }
  const off2 = thumbOffsets(lm, true);
  return !!off2 && off2[0] > CFG.thumbSideRatio2d;
}

/**
 * 주먹 + 엄지 방향 제스처.
 * lm: 화면 좌표 (x·y 같은 스케일, 픽셀 권장), world: MediaPipe 3D 월드 좌표(선택)
 */
export function classify(lm: P[], world: P[] | null): Gesture {
  if (lm.length !== 21) return "NONE";
  if (fingersExtended(lm, world).some(Boolean)) return "NONE";
  if (!thumbExtended(lm)) return "FIST";
  return thumbDirection(lm) ?? "FIST";
}

/** 손가락별 펴짐 [엄지, 검지, 중지, 약지, 새끼] */
export function fingerStates(lm: P[], world: P[] | null): boolean[] {
  if (lm.length !== 21) return [false, false, false, false, false];
  let others = fingersExtended(lm, world);
  if (!(others[0] && !others[1] && !others[2] && !others[3])) {
    const kind = pointingKind(lm, world);
    if (kind === "3d") others = [true, false, false, false];
    else if (kind === "2d") others = [true, ...others.slice(1)];
  }
  const thumb = others.some(Boolean) ? thumbOpen(lm, world) : thumbExtended(lm);
  return [thumb, ...others];
}

/** 손가락별 펴짐을 시간적으로 안정화 (최근 5프레임 중 3 이상 펴짐 → 펴짐, 1 이하 → 접힘) */
export class FingerFilter {
  private hist: boolean[][] = [];
  private state: boolean[] | null = null;
  private readonly window = 5;
  private readonly onVotes = 3;
  private readonly offVotes = 1;
  update(states: boolean[]): boolean[] {
    this.hist.push(states);
    if (this.hist.length > this.window) this.hist.shift();
    if (!this.state) this.state = [...states];
    else {
      for (let i = 0; i < this.state.length; i++) {
        const votes = this.hist.filter((h) => h[i]).length;
        if (votes >= this.onVotes) this.state[i] = true;
        else if (votes <= this.offVotes) this.state[i] = false;
      }
    }
    return [...this.state];
  }
  reset() { this.hist = []; this.state = null; }
}

/** 같은 값이 N프레임 연속이면 확정, 확정값이 바뀔 때만 반환 */
export class Stabilizer<T> {
  private hist: T[] = [];
  private cur: T | undefined;
  private readonly frames: number;
  constructor(frames: number) { this.frames = frames; }
  update(v: T): T | undefined {
    this.hist.push(v);
    if (this.hist.length > this.frames) this.hist.shift();
    if (this.hist.length < this.frames || this.hist.some((h) => h !== v)) return undefined;
    if (this.cur === v) return undefined;
    this.cur = v;
    return v;
  }
  current() { return this.cur; }
  reset() { this.hist = []; this.cur = undefined; }
}

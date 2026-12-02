// 웹캠 + MediaPipe Hand Landmarker 로 손동작을 실시간 인식하는 싱글턴 (브라우저 전용).
// 화면 전환(시작 → 게임 → 결과) 동안 카메라를 계속 켜 두려고 React 바깥 모듈 상태로 관리한다.
//
// 이벤트
//  - gesture: 주먹 + 엄지 방향(👍👎👈👉)·주먹이 3프레임 연속 같으면 확정, 바뀔 때만 발생
//  - count:   퀴즈용 손가락 개수(검지~새끼 중 하나 이상 펴졌을 때의 전체 개수, 아니면 0), 5프레임 안정화
// 좌표는 거울 기준: 내가 엄지를 내 오른쪽으로 향하면 THUMB_RIGHT.

import type { HandLandmarker } from "@mediapipe/tasks-vision";
import { FingerFilter, Stabilizer, classify, fingerStates, type Gesture, type P } from "./classifier";

export type HandStatus = "off" | "loading" | "ready" | "error";
export type HandEvent = { type: "gesture"; gesture: Gesture } | { type: "count"; count: number };

const WASM_PATH = "/mediapipe/wasm";
const MODEL_PATH = "/models/hand_landmarker.task";

type Listener<T> = (v: T) => void;

let status: HandStatus = "off";
let errorMsg = "";
let stream: MediaStream | null = null;
let video: HTMLVideoElement | null = null;
let landmarker: HandLandmarker | null = null;
let raf = 0;
let lastVideoTime = -1;
let runId = 0;
/** 최근 손 랜드마크 (거울 기준 0~1 정규화) — 미리보기 그리기용 */
let lastHand: { x: number; y: number }[] | null = null;
let lastGesture: Gesture = "NONE";

const eventListeners = new Set<Listener<HandEvent>>();
const statusListeners = new Set<() => void>();

const gestureStab = new Stabilizer<Gesture>(3);
const countStab = new Stabilizer<number>(5);
const fingerFilter = new FingerFilter();

function setStatus(s: HandStatus, msg = "") {
  status = s;
  errorMsg = msg;
  statusListeners.forEach((l) => l());
}

function emit(e: HandEvent) {
  eventListeners.forEach((l) => l(e));
}

export const hand = {
  get status() { return status; },
  get error() { return errorMsg; },
  get stream() { return stream; },
  get landmarks() { return lastHand; },
  get gesture() { return lastGesture; },

  onEvent(fn: Listener<HandEvent>) {
    eventListeners.add(fn);
    return () => { eventListeners.delete(fn); };
  },
  onStatus(fn: () => void) {
    statusListeners.add(fn);
    return () => { statusListeners.delete(fn); };
  },

  async start() {
    if (status === "loading" || status === "ready") return;
    const id = ++runId;
    setStatus("loading");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("이 브라우저는 카메라를 지원하지 않아요.");
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      if (id !== runId) { s.getTracks().forEach((t) => t.stop()); return; }
      stream = s;

      video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.srcObject = s;
      await video.play();

      if (!landmarker) {
        const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
        const fileset = await FilesetResolver.forVisionTasks(WASM_PATH);
        const opts = (delegate: "GPU" | "CPU") => ({
          baseOptions: { modelAssetPath: MODEL_PATH, delegate },
          runningMode: "VIDEO" as const,
          numHands: 1,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        try {
          landmarker = await HandLandmarker.createFromOptions(fileset, opts("GPU"));
        } catch {
          landmarker = await HandLandmarker.createFromOptions(fileset, opts("CPU"));
        }
      }
      if (id !== runId) return;
      setStatus("ready");
      loop();
    } catch (e) {
      if (id !== runId) return;
      hand.stop();
      const name = e instanceof Error ? e.name : "";
      const msg =
        name === "NotAllowedError" ? "카메라 권한이 거부됐어요. 브라우저 설정에서 허용해 주세요."
        : name === "NotFoundError" || name === "OverconstrainedError" ? "카메라를 찾을 수 없어요."
        : name === "NotReadableError" ? "다른 앱이 카메라를 사용 중이에요."
        : e instanceof Error && e.message ? e.message : "카메라를 켜지 못했어요.";
      setStatus("error", msg);
    }
  },

  stop() {
    runId++;
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    if (video) video.srcObject = null;
    video = null;
    lastVideoTime = -1;
    lastHand = null;
    lastGesture = "NONE";
    gestureStab.reset();
    countStab.reset();
    fingerFilter.reset();
    setStatus("off");
  },
};

function loop() {
  raf = requestAnimationFrame(loop);
  if (!video || !landmarker || video.readyState < 2) return;
  if (video.currentTime === lastVideoTime) return;
  lastVideoTime = video.currentTime;

  const res = landmarker.detectForVideo(video, performance.now());
  const norm = res.landmarks[0];
  if (!norm) {
    if (lastHand) {
      lastHand = null;
      lastGesture = "NONE";
      gestureStab.reset();
      countStab.reset();
      fingerFilter.reset();
    }
    return;
  }

  const w = video.videoWidth, h = video.videoHeight;
  // 거울 기준으로 뒤집기 (x → 1 - x), 픽셀 좌표로 변환해 x·y 스케일을 맞춤
  lastHand = norm.map((p) => ({ x: 1 - p.x, y: p.y }));
  const lm: P[] = norm.map((p) => [(1 - p.x) * w, p.y * h, p.z * w]);
  const wl = res.worldLandmarks[0];
  const world: P[] | null = wl?.length === 21 ? wl.map((p) => [-p.x, p.y, p.z]) : null;

  const g = gestureStab.update(classify(lm, world));
  if (g !== undefined) {
    lastGesture = g;
    emit({ type: "gesture", gesture: g });
  }

  const states = fingerFilter.update(fingerStates(lm, world));
  // 엄지만 세운 주먹(👍👈👉)이 '1번'으로 읽히지 않도록, 검지~새끼가 하나라도 펴졌을 때만 개수로 셈
  const count = states.slice(1).some(Boolean) ? states.filter(Boolean).length : 0;
  const c = countStab.update(count);
  if (c !== undefined) emit({ type: "count", count: c });
}

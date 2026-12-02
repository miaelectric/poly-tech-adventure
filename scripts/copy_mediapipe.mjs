// 손동작 조작용 MediaPipe WASM 파일을 public/ 로 복사한다 (설치·빌드 때 자동 실행).
// 설치된 @mediapipe/tasks-vision 버전과 항상 같은 WASM 을 쓰도록 저장소에는 커밋하지 않는다(.gitignore).
// 손 모델(public/models/hand_landmarker.task)은 저장소에 커밋되어 있다.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = `${root}node_modules/@mediapipe/tasks-vision/wasm/`;
const dst = `${root}public/mediapipe/wasm/`;

if (!existsSync(src)) {
  console.log("copy_mediapipe: @mediapipe/tasks-vision 이 설치되지 않아 건너뜀");
  process.exit(0);
}
mkdirSync(dst, { recursive: true });
for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) copyFileSync(src + f, dst + f);
console.log("copy_mediapipe: public/mediapipe/wasm 준비 완료");

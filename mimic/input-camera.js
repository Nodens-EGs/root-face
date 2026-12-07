// 入力：カメラ → 人の表情を推測
// 送る状態：smile / surprise / neutral / noface

// 1.0.0 以降は利用状況のデータを Google に送るため、送らない 0.10.35 に固定している
const LIB = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35";
const MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

// 調整するのはここ（0〜1）。反応しにくければ下げ、勝手に反応するなら上げる
const THRESHOLD = { smile: 0.5, surprise: 0.3 };
const RELEASE = 0.7;      // 一度反応したら、しきい値の0.7倍を下回るまで続ける
const INTERVAL_MS = 80;   // 認識の間隔。長くすると発熱が減る

export const startLabel = "カメラを開始";

export async function start({ emit, panel, fail }) {
  // 1. カメラ
  if (!navigator.mediaDevices) throw new Error("カメラを使うには https で開いてください");
  const stream = await openCamera();
  const track = stream.getVideoTracks()[0];
  try {
    const view = buildPanel(panel);
    view.video.srcObject = stream;
    await view.video.play();

    // 2. 認識モデル
    const landmarker = await loadModel();

    // 3. 読み取り → 推測 → 送る、を繰り返す
    let state = "neutral";
    let lastTime = -1;
    const timer = setInterval(() => {
      if (document.hidden || view.video.readyState < 2) return;
      if (view.video.currentTime === lastTime) return;
      lastTime = view.video.currentTime;
      try {
        const result = landmarker.detectForVideo(view.video, performance.now());
        const scores = readScores(result);
        state = guess(scores, state);
        view.update(scores);
        emit(state);
      } catch (e) {
        clearInterval(timer);
        track.stop();
        fail(e);
      }
    }, INTERVAL_MS);

    track.addEventListener("ended", () => {
      clearInterval(timer);
      fail(new Error("カメラが止まりました"));
    });
  } catch (e) {
    track.stop();
    throw e;
  }
}

// MediaPipe の出力を、笑顔と驚きの2つの点数にまとめる。顔がなければ null
function readScores(result) {
  const shapes = result.faceBlendshapes[0];
  if (!shapes) return null;
  const s = Object.fromEntries(shapes.categories.map((c) => [c.categoryName, c.score]));
  const brow = Math.max(s.browInnerUp, (s.browOuterUpLeft + s.browOuterUpRight) / 2);
  return {
    smile: (s.mouthSmileLeft + s.mouthSmileRight) / 2,
    surprise: Math.min(s.jawOpen, brow), // 口が開き、眉も上がっているとき
  };
}

// 点数 → 状態
export function guess(scores, previous) {
  if (!scores) return "noface";
  for (const name of ["smile", "surprise"]) {
    const limit = THRESHOLD[name] * (previous === name ? RELEASE : 1);
    if (scores[name] >= limit) return name;
  }
  return "neutral";
}

async function openCamera() {
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
    });
  } catch (e) {
    if (e.name === "NotAllowedError") throw new Error("カメラが許可されていません。ブラウザの設定で許可してください");
    if (e.name === "NotFoundError") throw new Error("カメラが見つかりません");
    throw new Error("カメラを開けません。他のアプリが使っていないか確認してください");
  }
}

async function loadModel() {
  try {
    const { FilesetResolver, FaceLandmarker } = await import(`${LIB}/vision_bundle.mjs`);
    const files = await FilesetResolver.forVisionTasks(`${LIB}/wasm`);
    const create = (delegate) => FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL, delegate },
      runningMode: "VIDEO",
      numFaces: 1,
      outputFaceBlendshapes: true,
    });
    return await create("GPU").catch(() => create("CPU"));
  } catch (e) {
    console.warn(e);
    throw new Error("認識モデルを読み込めません。通信環境を確認してください");
  }
}

// バーの中身：カメラ映像と点数のメーター（縦線がしきい値）
function buildPanel(panel) {
  const meter = (name, label) =>
    `<div class="meter"><span>${label}</span><div class="track">
      <i data-name="${name}"></i><b style="left:${THRESHOLD[name] * 100}%"></b></div></div>`;
  panel.innerHTML = `<video playsinline muted></video>
    <div class="meters">${meter("smile", "笑顔")}${meter("surprise", "驚き")}</div>`;
  const fills = panel.querySelectorAll("i");
  return {
    video: panel.querySelector("video"),
    update(scores) {
      for (const f of fills) f.style.width = `${(scores ? scores[f.dataset.name] : 0) * 100}%`;
    },
  };
}

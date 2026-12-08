// 全体の流れ：入力 →（状態）→ 対応表 →（表情）→ 画面
import { FACES } from "./faces.js";
import { RULES, HOLD_MS } from "./rules.js";

// 入力の差し替えはここ。URLの末尾に ?input=obstacle を付けても切り替わる
const DEFAULT_INPUT = "camera";
const INPUTS = {
  camera: () => import("./input-camera.js"),
  obstacle: () => import("./input-obstacle.js"),
};

const $ = (id) => document.getElementById(id);
let shown = null;      // 表示中の状態
let candidate = null;  // 切り替え待ちの状態
let timer = 0;

// 入力ファイルはこれを呼ぶだけでよい。何度呼んでも、変化したとき1回だけでもよい
function emit(state) {
  if (!Object.hasOwn(RULES, state)) {
    console.warn(`rules.js にない状態です: ${state}`);
    return;
  }
  if (state === candidate) return;
  clearTimeout(timer);
  candidate = state;
  if (state !== shown) timer = setTimeout(() => show(state), HOLD_MS);
}

function show(state) {
  shown = state;
  setFace(RULES[state]);
}

function setFace(key) {
  if ($("face").dataset.key === key) return; // 同じ表情なら描き直さない
  $("face").dataset.key = key;
  $("face").innerHTML = FACES[key].svg;
  $("now").textContent = FACES[key].label;
}

// 失敗したら通常の顔に戻し、もう一度始められるようにする
function fail(error) {
  console.warn(error);
  clearTimeout(timer);
  shown = candidate = null;
  setFace("normal");
  $("panel").replaceChildren();
  $("message").textContent = error.message;
  $("start").textContent = "もう一度";
  $("start").disabled = false;
  $("intro").hidden = false;
  $("bar").hidden = true;
}

// 表示中にスマホの画面が消えないようにする（非対応の機種では何もしない）
function keepScreenOn() {
  if (!document.hidden) navigator.wakeLock?.request("screen").catch(() => {});
}

async function init() {
  setFace("normal");
  const name = new URLSearchParams(location.search).get("input");
  const input = await INPUTS[Object.hasOwn(INPUTS, name ?? "") ? name : DEFAULT_INPUT]();
  $("start").textContent = input.startLabel;
  $("start").disabled = false;

  $("start").addEventListener("click", async () => {
    $("start").disabled = true;
    $("start").textContent = "準備中…";
    $("message").textContent = "";
    keepScreenOn();
    try {
      await input.start({ emit, panel: $("panel"), fail });
      $("intro").hidden = true;
      $("bar").hidden = false;
    } catch (e) {
      fail(e);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if ($("intro").hidden) keepScreenOn();
  });
  $("handle").addEventListener("click", () => {
    $("handle").textContent = $("bar").classList.toggle("closed") ? "▲" : "▼";
  });
}

init();

// 対応表：状態 → 表示する表情
// 左は入力ファイルが送ってくる状態の名前、右は faces.js の表情の名前。
// ロボットの性格を変えたいときは、ここを書き換える。
export const RULES = {
  // input-camera.js（人の表情を真似る）
  smile: "joy",
  surprise: "surprise",
  neutral: "normal",
  noface: "normal",

  // input-obstacle.js（進行ルート上の障害物・暫定）
  obstacle: "sad",
  clear: "joy",
};

// 同じ状態がこの時間（ミリ秒）続いたら表情を変える。ちらつき防止。
export const HOLD_MS = 500;

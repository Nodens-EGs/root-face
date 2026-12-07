// 入力：進行ルート上の障害物（暫定。今はボタンで代用）
// 送る状態：obstacle / clear

export const startLabel = "開始";

export async function start({ emit, panel }) {
  panel.innerHTML = `<button data-state="obstacle">障害物あり</button>
    <button data-state="clear">障害物なし</button>`;

  // 本物の障害物判定につなぐときは、この下を差し替えて emit("obstacle") か emit("clear") を呼ぶ
  panel.addEventListener("click", (e) => {
    const state = e.target.dataset.state;
    if (state) emit(state);
  });
}

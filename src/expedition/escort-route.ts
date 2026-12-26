import type { State } from "../world";
import { deliveredCargo } from "./cart-history";
import { roadGuide } from "./road-guide";

// An intact rope can carry a root ball. If it was torn, the people helped
// at the ferry can still lend a hand. Neither method records a relic imprint.
export function escortRoute(s: State) {
  const cargo = deliveredCargo(s);
  if (s.expedition.cleared !== 1 || !cargo) return;
  const rescue = s.adventure.rescueChoice;
  if (rescue === "roots" && cargo !== "scattered") return {
    label: "借篓绳 · 护根取签",
    hint: "满篓交药留下整绳。用山祠的护根结托签，不耗草，不取拓纸。",
    result: `车把式抛来护下的篓绳。你照守祠者教的护根结，把草根连泥兜起。${roadGuide(s)}从根下抽出了药签。`,
  };
  if (rescue === "supplies") return {
    label: "渡口援手 · 双人捞签",
    hint: "曾带回成株救人。请渡口脚夫帮忙，不耗草，不取拓纸。",
    result: (cargo === "scattered"
      ? "一个脚夫把两个药包的短绳接在一起，往腕上一缠。"
      : "一个脚夫接住你抛来的篓绳，往腕上一缠。") +
      "“山祠送下来的药救过咱渡口的人。这头我拉着！”你沉绳一兜，药签顺着斜绳滑到了石边。",
  };
}

import type { State } from "../../world";
import type { CliffMove } from "./record";

export function cliffReply(s: State, move: CliffMove) {
  const c = s.foundationJourney.cliff;
  switch (move) {
    case "wait":
      return "婉宁，我回来晚了。往后只要瞧见那两点光，我一定先接住你的绳。";
    case "race":
      return "我也想去外海。要不咱们一人挑一条路，看看谁先到？";
    case "amendSeal":
      return c?.rival === "fair"
        ? "陶师傅，烦您把这两张图叠起来，对着光瞧瞧。"
        : "陶师傅，您看这儿，底下还有一笔。劳您替我验验这道私押。";
    case "pass":
      return "陶师傅，不等头船了。我这儿有药，烦您指一指暗渠的入口。";
    case "he":
      return s.secretPact.aggressor === "rival"
        ? "贺崇！我还没跟你算完账呢。把左手给我！"
        : "贺崇，撑住！把胳膊搭到我肩上，咱们一块儿使劲！";
    case "rope":
      return c?.turns?.length && c.word === "wait"
        ? "婉宁，对不住，我来晚了！快把绳给我！"
        : "婉宁，我看见你了！把绳往我这儿抛！";
    case "reprint":
      return "是我剪了你的落款。重印的药钱我来出。你要是不放心，我就在这儿陪你一张张验。";
  }
}

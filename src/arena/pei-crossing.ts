import type { State } from "../world";
import { activityInterruption } from "../scene-activity";
import { answer, peiPath, raceOwner } from "./pei-path";

// The practice boats stay at the bridge. They cannot start or settle a race.
export function peiCrossing(s: State) {
  const { bridge, ford } = s.social.arena.races ?? {};
  if (!bridge || s.month < bridge.month + 12 || activityInterruption(s)) return;
  const path = peiPath(s);
  if (!path) return;
  const copied = path.bridge === "peer";
  const captain = raceOwner(s, "ford");
  const teaching = s.month >= path.goldenAt + 20 * 12;
  const stage = teaching ? "school" : path.stage;
  const years = Math.floor((s.month - bridge.month) / 12);
  const mark = copied
    ? bridge.move === "late"
      ? "那年你迟了一步。裴逐风把半幅剑拓摹在船头，最后一笔直入水底。"
      : "你失手打湿的拓纸还压在石下。裴逐风照着他那半幅摹本，刻了一只木舟。"
    : "那年你取了全拓。下游捞起的断石边，多了只小木舟，船底刻着裴逐风的名字。";
  const trade = captain === "peer"
    ? ford?.move === "late"
      ? "你错过古渡之约。裴逐风拿图换了探路船，头一趟便捎回一篓药。"
      : "古渡那场你输给了他。裴逐风换来的探路船，船头添了一盏引航灯。"
    : captain === "player"
      ? ford?.move === "loop"
        ? "当年你回缆引舟的那道弧，裴逐风刻在了新舟底下。如今他沿着暗流勘河床。"
        : "你画的水路还挂在棚下。裴逐风另画了一幅，满纸都是桥底的暗礁。"
      : copied
        ? "半幅摹本磨穿了。裴逐风筑基那天，剑气剖开水面，露出两排旧船桩。"
        : "断石横在浅滩上。裴逐风筑基那天，一道剑气绕过石背，折回了岸边。";
  const sea = captain === "peer"
    ? "小舟底下也刻着七块补板。裴逐风结丹后，驾着那条旧船去了归潮。"
    : "桥墩上多了两道并行的剑痕。裴逐风结丹后，循着这两道潮水去了归潮。";
  const school = captain === "peer"
    ? "七块补板钉成了渡棚的匾。新一班掌舵人正照着裴逐风的船样，教药童放舟。"
    : "桥下开了间水图坊。学徒描完裴逐风的暗礁图，又在图角添上了自己的名。";
  const line = { qi: mark, foundation: trade, golden: sea, school }[stage];
  const [title, icon] = {
    qi: copied ? ["半幅剑拓", "items/route-map"] : ["断石小舟", "nascent-journey/empty-skiff"],
    foundation: captain === "peer" ? ["探路船", "nascent-journey/empty-skiff"] : ["桥底水图", "items/route-map"],
    golden: ["归潮双痕", "items/sword-refined"],
    school: captain === "peer" ? ["新掌舵人", "nascent-journey/empty-skiff"] : ["水图坊", "items/route-map"],
  }[stage];
  // Before the ford this is a rehearsal of the same current.
  const later = path.stage === "golden";
  const outside = ford?.move !== "loop" && answer(s, "ford") === "cross";
  const clue = later
    ? "两股潮水一齐涨起，细叶夹在中间，竟没沾湿。"
    : captain && ford?.move === "loop"
      ? "中桩旁的麻绳打了个圈，另一头正往岸上爬。"
      : outside
        ? "中桩旁的浮叶打着转，外礁边的却已漂远。"
        : "外礁上露出一线白沙，中桩两侧的水却深得发青。";
  const success = later
    ? "木舟穿过两重浪，稳稳靠了岸。翻开船底，两道剑痕恰好各托住一边船舷。"
    : captain && ford?.move === "loop"
      ? "麻绳兜住回水，小舟打了个圈，连篙也没用便回了岸。"
      : outside
        ? "小舟擦过外礁，转眼已过浅滩。中桩旁那片叶子还在打转。"
        : "两股深水在中桩后合拢。木舟借势一冲，越过了那道沙脊。";
  return {
    stage, title, icon, years, line, clue, success,
    routes: later ? ["两浪之间", "迎着浪头"] : ["沿中桩", "贴外礁"],
    correct: later || !outside ? 0 : 1,
    failure: later ? "浪头一掀，木舟翻了个底朝天。" : outside
      ? "木舟绕着中桩兜起了圈子。" : "舟底沙沙作响，搁在了礁边。",
  };
}

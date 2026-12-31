import type { State } from "../world";
import { lives } from "../timeline/cultivators";

// Keep the witness in sight when the two swords come out. The duel alone
// owns the enemy tell, so spectators are silent until the exchange ends.
export function company(s: State) {
  const v = s.second!,
    h = s.high,
    t = s.secretPact;
  if (h) {
    if (
      h.scene === "ford" &&
      !h.duel &&
      !h.trip &&
      h.marks.some((x) => x === "fordRule" || x === "lesson-ruler") &&
      s.month < lives.gu.end &&
      s.month < lives.ye.end
    )
      return {
        name: "顾沧遥",
        words:
          "“我在这儿守了十九场大潮，手底下还漏过一股暗流。道友，借你的尺再量一回？”",
      };
    return;
  }
  if (v.duel && v.duel.foe !== "he") return;
  if (v.scene === "forge")
    return {
      name: "俞枭",
      words: "“看仔细了。头两道浪，是这么劈开的。第三道，我只来得及横刀。”",
    };
  if (v.scene === "outer" && (t.stage === "none" || !v.flags.alone))
    return {
      name: "叶照",
      words:
        t.stage === "none"
          ? "“要同去，就把分宝的规矩写在图背面。水一涨，可没工夫分说。”"
          : "“见到第七枚钉再落脚。回来的路，我给你们留着。”",
    };
  if (v.scene === "pact" && !v.flags.alone)
    return {
      name: "叶照",
      words: "“慢着！这枚玉简受法就碎，抄不出第二份。等我收了阵再开！”",
    };
  if (
    v.scene === "inn" &&
    t.savedYe &&
    v.flags.caughtYe &&
    !t.settled &&
    !v.flags.closedDebt &&
    !v.flags.duel
  )
    return {
      name: "贺崇",
      words:
        t.aggressor === "player"
          ? "“那根归绳救了她。可咱们三个人写下的字，还在这儿。”"
          : "“……是我先拔的剑。阵资之外，我再赔一份。”",
    };
  if (v.scene === "letter" && s.foundationJourney.cliff?.turns?.includes("he"))
    return {
      name: "贺崇",
      words: v.flags.closedDebt
        ? "“断潮你托过我的手，我认。可照玄那一剑，咱们还得分个明白。”"
        : "“刚才你若松手……来，拿这盏热的。我的手，已经端得住了。”",
    };
}

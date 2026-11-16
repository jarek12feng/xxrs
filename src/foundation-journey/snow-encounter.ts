import type { State } from "../world";
import { combatText } from "../combat/format";
import { combatUnit } from "../combat/scale";
import type { Move } from "../combat";

/** The deer reacts to the previous exchange. No hidden roll or separate progression flag. */
export function snowStance(s: State): "watching" | "braced" | "tracked" {
  const effect = s.foundationJourney.duel?.effect;
  return effect === "guard"
    ? "braced"
    : effect === "discern"
      ? "tracked"
      : "watching";
}
export function snowTell(s: State) {
  switch (snowStance(s)) {
    case "braced":
      return "你站稳后，霜角从身侧擦过。鹿身尚未转回，雪脊上的蹄印连成一线。";
    case "tracked":
      return "你辨出的落点与雪下实地相合。霜角鹿转身封住正面，侧腹却离开了采髓点。";
    default:
      return "霜角鹿正对着你，角下寒气凝成厚壳。它随着你的脚步转向，采髓点仍被挡在身后。";
  }
}
export function snowResponse(s: State): Move {
  return snowStance(s) === "watching" ? "discern" : "strike";
}
/** Optional old-gate practices help here, without making the private story a prerequisite. */
export function snowPractice(s: State) {
  const q = s.foundationJourney;
  return q.aftermath.snow ? q.sides.snow.outcome : "";
}
export function snowAdjustment(s: State, move: Move) {
  const d = s.foundationJourney.duel!,
    stance = snowStance(s);
  let damage = 0,
    incoming = 0,
    note = "";
  if (move === "strike") {
    if (stance === "watching") {
      damage -= 14;
      incoming += 6;
      note += "正面寒壳未散，追击被霜角顶回：伤害 −14、承伤 +6。";
    } else {
      damage += stance === "tracked" ? 8 : 6;
      incoming -= stance === "tracked" ? 3 : 5;
      note +=
        stance === "tracked"
          ? "循辨出的实地切入侧面：伤害 +8、承伤 −3。"
          : "借站稳后的冲势空隙转入侧面：伤害 +6、承伤 −5。";
    }
  }
  if (stance === "watching" && move === "guard") {
    incoming -= 5;
    note += "护住落脚处，霜角擦身而过：承伤 −5；下合鹿身来不及转回。";
  }
  if (stance === "tracked" && move === "discern") {
    damage -= 8;
    incoming += 4;
    note += "鹿群重新踏乱旧蹄印，停在原处辨认已无先机：伤害 −8、承伤 +4。";
  }
  const practice = snowPractice(s);
  if (practice === "public" && move === "discern" && stance !== "tracked") {
    damage += 3;
    incoming -= 2;
    note += "旧门辨痕法分清新旧蹄印：伤害 +3、承伤 −2。";
  }
  if (practice === "protect" && d.turn < 2) {
    incoming -= 3;
    note += "温蘅与你试过的引绳系法稳住退路：前两合承伤 −3。";
  }
  if (practice === "repair" && stance === "braced" && move === "strike") {
    damage += 4;
    note += "试架留引时练过的借力用于转身：伤害 +4。";
  }
  return { damage, incoming, note };
}
export function snowFieldNotes(s: State) {
  const q = s.foundationJourney;
  const practice = snowPractice(s);
  const unit = combatUnit(s.realm);
  return {
    observation: q.won.includes("deer")
      ? "鹿群退到雪脊，采髓点的寒气渐渐散开。寒髓晶仍须处理，取得主材并不等于已经突破。"
      : "鹿群总把霜角转向靠近的人，寒气在正面结壳；侧面的旧蹄印却会在冲过后露出来。采髓点被它们护在身后。",
    connection:
      practice === "public"
        ? combatText("已亲习旧门辨痕：换入辨影时分清新旧蹄印，伤害+3、承伤−2。", unit)
        : practice === "protect"
          ? combatText("已亲试备用引绳：采髓交锋前两合承伤−3。", unit)
          : practice === "repair"
            ? combatText("已试架新留引：守势后的反击伤害+4。", unit)
            : q.sides.snow.step === 3
              ? "旧门的事已有决定。季衡和温蘅仍在整理留引，你可以参与后续实践；也可以凭自己的功法继续采髓。"
              : "旧门的断绳与封门令还留在山下。季衡和温蘅各自记得一段往事；他们仍在旧门试绳、辨痕，琢磨如何带人走出风雪。",
  };
}

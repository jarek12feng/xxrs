import type { State } from "../../world";
import type { MessageDraft } from "../../correspondence/sources";
import { cause } from "../ruan/record";
import { pass, owes, type Decision, type Hearing } from "./record";
export const rulings: Record<Decision, string> = {
  cleared: "销案 · 准入内库",
  limited: "存疑 · 限行外库",
  penitent: "认责 · 暂扣渡牌",
  barred: "追雷 · 封名停渡",
};
export function finding(s: State, d: Decision) {
  if (d === "barred")
    return "北台已撤印，你仍强引劫雷。澄渊宗封存你的名帖。先补伤船所失，才准走外库。";
  if (d === "penitent")
    return "撤印后追雷，亲供在卷。补船之责减半。名留案上，偿毕只开外库。";
  if (d === "limited") return "孤证难断。此案封卷，澄渊宗只借外库的半面铜牌。";
  const c = cause(s);
  return (
    (c === "pact"
      ? "两人在生死帖上落了名，同上雷台。撤下追索令，原帖归还家属。"
      : c === "defend"
        ? "贺崇先越北界，护船者无过。把护潮房改过的那一行，改回来。"
        : "雷自天落，未过弟子印。除去阮芷名下的过失，复她师父的灯位。") +
    " 澄渊宗交付内库铜牌。"
  );
}
export function destination(h: Hearing) {
  if (owes(h)) return "渡牌扣在古渡归舟。可交药，或亲自替渡工补索。";
  return (
    "凭牌赴云外铸天炉，断桥旁看鸣潮密库的" +
    (pass(h) === "inner" ? "内" : "外") +
    "槽。"
  );
}
export function hearingMail(s: State, before?: State): MessageDraft[] {
  if (
    !before ||
    s.life !== before.life ||
    s.realm !== 3 ||
    s.status !== "alive"
  )
    return [];
  const j = s.nascentJourney,
    prev = before.nascentJourney,
    h = j.hearing;
  const invite = j.ruan?.end && !prev.ruan?.end && cause(s) !== "duel";
  const decided = h?.decision && !prev.hearing?.decision;
  const restored = h?.served && !prev.hearing?.served;
  if (!invite && !decided && !restored) return [];
  return [
    {
      id: invite ? "hearing:call" : restored ? "hearing:pass" : "hearing:order",
      title: invite
        ? "两宗公议 · 北台遗案"
        : restored
          ? "外库渡牌"
          : rulings[h!.decision!],
      kind: invite ? "invitation" : "reply",
      sender: "澄渊宗护潮房",
      destination: "story",
      reliability: "personal",
      expires: null,
      body: invite
        ? "阮芷已递上名帖。两宗借古渡公堂勘北台旧案。归舟上有一卷青封，展卷便可到堂。案结方放鸣潮密库的渡牌。"
        : (restored ? "伤船一项已销，旧案照存。" : finding(s, h!.decision!)) +
          destination(h!),
    },
  ];
}

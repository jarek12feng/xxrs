import { companionChronology } from "../../golden-story/companion";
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
export function ruanStatement(s: State) {
  const c = cause(s),
    r = s.nascentJourney.ruan!;
  if (c === "betray")
    return r.end === "admit"
      ? "原件在这儿。执事说，誊清了就烧。我怕少了「已撤印」三个字，没敢烧。"
      : "我师父已经松了手。请看这片焦帆，印子在下面，雷痕在上面。";
  const voice =
    c === "storm"
      ? "我替师父捧盘。第三声雷后，护潮房说是我的弟子印引错了雷。"
      : c === "defend"
        ? "北台是师父先跨出去的。掌灯的师叔要我把这句话咽回去。"
        : "师父上雷台那日，是我扶的。生死帖是他自己写的，最后一笔，把纸都划破了。";
  return (
    voice +
    (r.end === "ally"
      ? "新谱上有我们两人的押印。请把验过的旧痕一起入卷。"
      : r.end === "solo"
        ? "问剑时我输了一招。今日的证词，一个字也不改。"
        : "我只说亲眼见的。")
  );
}
export function archival(s: State) {
  const life = companionChronology(s);
  return !life || life.age >= (life.goldenAt === null ? 2400 : 6000);
}
export function suStatement(s: State) {
  if (archival(s))
    return s.ties?.loss?.proof === "record"
      ? "旧簿上有她逐行校过的墨点。"
      : "旧渡证词的末尾还有她的名字。";
  const l = s.ties!.loss!;
  const source =
    l.proof === "record"
      ? "原簿在这里。"
      : "这是阮芷在旧渡说的证词。我记了两份。";
  if (l.cause === "betray")
    return source + "请把他交印的时刻念一遍。再念一遍。我听着。";
  if (l.cause === "pact")
    return (
      source + "我认得帖上是他的字。等等，那是他留给我的家书。请还给我，别往下念了。"
    );
  if (l.cause === "storm")
    return (
      source +
      "贺崇缝这只盘套时，阮芷还没入门。你们摸摸夹层，雷是从里头穿出来的。"
    );
  return (
    source +
    (l.deed === "escort"
      ? "我夫君先越界。后来送伤者上岸的，也是眼前这位。两行都记上。"
      : "他先越的界。我替他领回遗物，该划掉的那一笔，请照划。")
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

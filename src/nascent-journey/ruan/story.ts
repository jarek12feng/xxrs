import type { State } from "../../world";
import type { Cause } from "../../ties/record";
import type { MessageDraft } from "../../correspondence/sources";
import { cause, duelDeath, usedArray, inherited, waxCost, type RuanMove } from "./record";

export const opening: Record<Cause | "duel", string> = {
  duel: "我替师父收剑时，剑尖上只有石粉。前辈，最后那一息，您当真收不住么？",
  pact: "帖是他自己签的。我只想知道，末雷散的时候，你们谁还能收手？",
  defend:
    "我在公簿上写了师父先越界。写完这行，护潮房就要把他的牌位搬出去。请前辈再走一回那招。",
  betray: "他交了印，手里连半张符也没有。你引雷时，可曾看见我站在他身后？",
  storm: "雷后只剩半块盘。执事说他带错了徒弟。前辈，您能把盘里这半招走完么？",
};
const evidence: Record<Cause | "duel", string> = {
  duel: "剑痕弯了半圈，第二道印记才落下。阮芷在两道痕迹之间压下小指，留出一线空隙。",
  pact: "两道符纹咬合在一处。第三重雷响之前，阳符就已封死退路。阮芷试着松手，指腹被符纸割开一道细口。",
  defend:
    "北台先有焦痕，护光迟了半拍。阮芷把尺压在界绳上，尺尾还留着一寸空白。",
  betray:
    "旧印压在焦痕下面。阮芷把手缩回袖里。「你明明还有一息能收回阳符。」",
  storm:
    "盘中只有一道从天而下的白痕。她把自己的弟子印放在断口，两道纹路隔着一指宽。",
};
export function suReply(s: State) {
  const l = s.ties?.loss;
  if (!l || l.heard === undefined) return "";
  if (!l.proof)
    return "苏婉宁捎回一张空白的拓纸，纸角写着「原簿或证人，请送到旧渡。」";
  if (l.cause === "betray" && s.nascentJourney.ruan?.end === "admit")
    return "苏婉宁在供词末页按下指印。「这张我收了。你的私信，请拿回去。」";
  if (l.cause === "betray")
    return "苏婉宁的呈书仍在两宗案头。她在末页写道「公议那日，我亲自来。」";
  if (l.cause === "pact")
    return "苏婉宁退回了同行的船票。「他在帖上写了名。我没有。」";
  if (l.cause === "storm")
    return "苏婉宁让人捎来半块青玉。「给阮芷。我在家里给他点灯。」";
  return l.deed === "escort"
    ? "苏婉宁托公船送来一把水尺。「只劳你送到驿口。」"
    : "苏婉宁收了证词，独自乘舟离岸。";
}
export function finalLine(s: State) {
  const e = s.nascentJourney.ruan?.end;
  if (duelDeath(s)) {
    if (e === "ally") return "我替你系三道归索。你把收剑的法子写下来，让下一对上台的人学。";
    if (e === "admit") return "借阵二字，我要写在师父的剑谱首页。再过十年，我会来讨这一剑。";
    return "古渡的石阶我会年年来扫。哪日这柄剑不再发抖，我再来找你。";
  }
  const byPact = s.ties?.loss?.cause === "pact";
  if (e === "ally")
    return byPact
      ? "师娘肯不肯见你，得问她。可我想再试试师父那招，改到两边都能收手为止。你肯陪我试，我就替你守回星墟的返标。"
      : "前辈，我把师父的半招补上了。劳您续完下半页吧。往后您下回星墟，我替您守着返标。";
  if (e === "admit")
    return "我会亲手把供词递上去，告诉他们你肯署名。别的就免了。你休想从我这儿拿走师父的谱。";
  if (e === "solo")
    return "我拦不住你那一招。把剑帖还我吧。往后在山门前遇见，也不必招呼了。";
  if (e === "part")
    return cause(s) === "betray"
      ? "那片焦帆我还留着。两宗堂上再见。"
      : "这盏灯我自己带回去。前辈不必再来了。";
  return "";
}
export function response(s: State) {
  const r = s.nascentJourney.ruan;
  if (r?.end) return finalLine(s);
  if (duelDeath(s) && usedArray(s)) return r?.trace
    ? "师父的剑先垂下，阵钉才亮。你肯把这句话写下来么？"
    : "我从台下捡来一枚阵钉。你按下它的时候，我师父的剑还举着么？";
  if (r?.trace && cause(s) === "storm")
    return "原来那道雷没走我的弟子印。师父在盘上还留了半招，前辈可愿同我补完？";
  if (r?.trace && cause(s) === "defend")
    return "尺尾还差一寸，我会照实画进公簿。前辈，您方才怎么护住台下那些人的？我也想学。";
  if (r?.trace)
    return cause(s) === "betray"
      ? "刚才这一息，你敢在两宗面前认么？"
      : "我可以把这道痕留进公簿。你肯把最后一式也留下，让下一对上台的人有路可退么？";
  if (r?.bout === "won") return "你胜了。可我问的那半招，还留在灯影里。";
  if (r?.bout === "left" || r?.bout === "lost")
    return "我在这儿候着。你若不愿再试，把灯印按进药泥也成。";
  return opening[cause(s)!];
}
export function traceLine(s: State) {
  const r = s.nascentJourney.ruan;
  if (!r?.trace) return "";
  return (
    (r.trace === "wax"
      ? "两枚灯印在药泥里慢慢显形。"
      : "你在她收势时分出一念，照见第二道残纹。") + evidence[cause(s)!]
  );
}
export function terms(s: State, a: RuanMove) {
  const early = s.nascentJourney.growth.cultivation < 600;
  switch (a) {
    case "ruanBout":
      return (
        "六合问剑，可手动或自动。第二合辨势可取证，负伤与药耗均无，收手后可再约。" +
        (inherited(s) ? "她学过你传给贺崇的回灯式，第二合抢攻会受反制。" : "")
      );
    case "ruanTrace":
      return (
        "耗灵草 " +
        waxCost(s) +
        " 株。" +
        (s.ties?.loss?.proof === "record"
          ? "有北台原簿，省去两株。"
          : waxCost(s) === 2
            ? "有旧证可对照，省去一株。"
            : "") +
        "无需交手。"
      );
    case "ruanAlly":
      return (
        (early ? "元婴初期每月打坐多得基础修为 0.04，另计修行效率。" : "") +
        "亲下回星墟时，阮芷护持前三合，每合抵消至多 6 点冲击。此后不再约剑。"
      );
    case "ruanSolo":
      return (
        (early
          ? "元婴初期每月打坐多得基础修为 0.06，另计修行效率。"
          : "已过元婴初期，无法再获初期打坐增益。") + "此后阮芷不再赴约或护持。"
      );
    case "ruanAdmit":
      if (duelDeath(s)) return "在阮芷的剑谱上亲笔认下借阵之事。此后她不再护索，亦不再约剑。";
      return "留下亲笔供词，阮芷会把它交给两宗。旧案不撤，双方不再约剑。";
    case "ruanPart":
      return "就此结束问剑，不再取证、结盟或独修此招。";
    default:
      return "";
  }
}
export function notices(s: State, before?: State): MessageDraft[] {
  if (
    !before ||
    s.life !== before.life ||
    s.status !== "alive" ||
    s.realm !== 3
  )
    return [];
  const r = s.nascentJourney.ruan;
  const invite =
    before.nascentSoul.ability !== "done" && s.nascentSoul.ability === "done" ||
    duelDeath(s) && !duelDeath(before);
  if (!invite && (!r?.end || before.nascentJourney.ruan?.end)) return [];
  const c = cause(s);
  if (!c) return [];
  const title = invite
    ? "灯下问剑"
    : r?.end === "ally"
      ? "可收的一招"
      : r?.end === "admit"
        ? c === "duel" ? "剑谱留名" : "两宗收讫"
        : "退还的剑帖";
  return [
    {
      id: invite ? "ruan:invite" : "ruan:reply",
      kind: invite ? "invitation" : "reply",
      title,
      received: s.month,
      body: invite
        ? (c === "duel" ? response(s) : opening[c]) +
          " 我带了北台两枚灯印，在古渡归舟旁等你。" +
          (inherited(s) ? "师父教过我回灯式，到时也请你看看。" : "")
        : c === "duel" ? finalLine(s) : r?.end === "admit"
          ? "两宗各收了一份。执事要把「已撤印」三个字刮掉，我让他重新誊了一遍。开堂那日，我会带着原件来。"
          : r?.end === "ally"
            ? "新谱已经抄了三本。你我各一，余下一本，留在北台。下回星墟时看桥边的灯，前三道绳结归我。"
            : r?.end === "solo"
              ? "你留下的那一招，我试到天明。灯芯断了两截，水面上总算只剩一道波纹。就此别过。"
              : finalLine(s),
      sender: "阮芷",
      reliability: "personal",
      destination: "story",
      expires: null,
    },
  ];
}

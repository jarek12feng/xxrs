import { identity,disputedPrize } from "../../relationships/identity";
import type { State } from "../../world";
import { cash } from "../holdings";
import { atSite, contenders } from "./contests";
import { due } from "./seasons";
import {
  cast,
  implement,
  ids,
  get,
  change,
  tier,
  active,
  lifeOf,
  purse,
  school,
  chronicled,
  titles,
  auctions,
  type Peer,
} from "./house";

export function offerNote(s: State) {
  if (!s.high) return "";
  const key = atSite(s);
  if (!key) return "";
  const bids = contenders(s, key);
  const price = (n: number) =>
    key === "gem" || key === "fire" ? n + "上品" : cash(n);
  return bids.length
    ? bids
        .slice(0, 2)
        .map(
          ({ id, offer, partner }) =>
            cast[id][0] + (partner ? "与贺崇合出" : "出") + price(offer),
        )
        .join("，") + (key==="gem" ? "。"+(get(s,bids[0]!.id)!.invested ? "已封泉，另留阵资。" : "晶心可作破界之锚。"):"。")+"离开此地，价高者得。"
    : "";
}
function plan(s: State, k: Peer) {
  const a = get(s, k)!,
    v = s.high!,
    rank = tier(s, k),
    life = lifeOf(s, k);
  if (!active(s, k)) return "旧笺至此，未再来信。";
  if (a.wound > s.month) return "闭关养伤，尚余" + (a.wound - s.month) + "月。";
  if (a.invested && !a.crystal)
    return (
      "封泉养晶，最快再过" +
      Math.max(0, a.invested + 360 - s.month) +
      "月开泉。"
    );
  if (life?.stage === "retreat") return "已入静室，正待破境。";
  if (rank === 3)
    return a.supreme
      ? "已留极品，待开阵。"
      : a.used
        ? "已动用极品护身。"
        : "留石温养" + implement(s, k) + "。";
  if (k === "sect" && !v.lives?.frost?.lastNeedle) return "还在寻那最后一针。";
  if (k === "su" && v.tide)
    return {
      marrow: "在寻灵髓。",
      root: "还缺一味主药。",
      brew: "已集齐灵药，正候炉期。",
      storm: "凝婴丹已成，静候雷至。",
      formed: "已结婴。",
    }[v.tide.step];
  if (k === "he" || k === "ruan") {
    if (a.tried >= 8) return "雷伤入骨，已封剑。";
    if (!v.marks.includes("wick") && !a.inherited)
      return "北台灯芯未定，暂缓问雷。";
  }
  if (k === "qin" && v.bladeTrial?.attempts === 12) return "刀脉已闭。";
  const year = chronicled(k);
  if (year)
    return (
      [...year.steps].reverse().find((row) => row[0] * 12 <= s.month)?.[2] ?? ""
    );
  const cost =
    rank === 2
      ? k === "qin" || (k === "he" && v.marks.includes("heHelp"))
        ? 9600
        : 13200
      : 0;
  const wait = due(s, k) - s.month;
  return (
    (cost > change(s, k)
      ? "尚缺" + cash(cost - change(s, k)) + "。"
      : wait > 0
        ? "再候" + wait + "月。"
        : "") + ["筹备筑基。", "筹备凝丹。", "备炉问雷。"][rank]
  );
}
export function journeys(s: State) {
  const houses = s.estate?.peers;
  if (!s.high || !houses) return [];
  return ids.flatMap((k) => {
    const h = get(s, k);
    if (!h) return [];
    const [name, , , home, art] = cast[k],
      tool = implement(s, k);
    const memories = auctions.flatMap((key) => {
      const d = houses.deals[key];
      if (!d || d.rival !== k) return [];
      return (
        titles[key] +
        (d.partner ? "（贺崇助资）" : "") +
        " · " +
        {
          passed: "收入囊中",
          yield: "你曾相让",
          lost: "赢了你一场",
          won: "被你夺走",
          buy: "你加价买下",
          shared: "与你分得",
        }[d.way]
      );
    });
    if (
      !memories.length &&
      !lifeOf(s, k) &&
      !["he", "su", "qin"].includes(k) &&
      s.realm < 3
    )
      return [];
    const w = purse(s, k),
      rel = h.relation;
    const title = [
      name,
      identity(s, k),
      ["炼气", "筑基", "金丹", "元婴"][tier(s, k)],
      home,
      rel < 0
        ? disputedPrize(s, k)
          ? "争宝有隙"
          : "旧怨未平"
        : rel >= 2 && s.high!.bond !== k && k !== "student"
          ? "有过交情"
          : "",
    ]
      .filter(Boolean)
      .join(" · ");
    const wallet =
      "下品 " +
      w.lower +
      "　中品 " +
      w.middle +
      "　上品 " +
      w.upper +
      "　极品 " +
      w.supreme;
    const origin = h.inherited ? "承了贺崇的沉月剑。" : "";
    const technique =
      k === "student"
        ? { blade: "听松剑经", breath: "归元息", spring: "长春诀" }[
            school(s, k)
          ]
        : art;
    const cultivation =
      technique +
      (h.art ? "精研" + h.art + "重" : "") +
      " · " +
      tool +
      (h.tool ? "重炼" + h.tool + "次" : "") +
      " · " +
      ["尚未开泉", "已开泉", "静室已成"][h.level] +
      "。";
    const memory = memories.join("，") + (memories.length ? "。" : "");
    return [
      {
        k,
        title,
        wallet,
        cultivation,
        story: origin + memory + plan(s, k),
        news: h.last,
      },
    ];
  });
}

export function echoOfPeers(s: State) {
  const h = s.estate?.peers;
  if (!h) return "";
  for (const key of [...auctions].reverse()) {
    const d = h.deals[key];
    if (!d || d.way === "passed") continue;
    const peer = h.people[d.rival]!,
      name = cast[d.rival][0];
    if (peer.assist && d.way === "yield")
      return (
        " 当年让出" +
        titles[key] +
        "换来的那枚私印，" +
        name +
        "替你压在了阵盘底下。"
      );
    if (d.way === "shared")
      return (
        " 那张平分" +
        titles[key] +
        "的旧契上，你与" +
        name +
        "的名字仍挨在一处。"
      );
    if (d.way === "won" && peer.relation < 0)
      return " " + titles[key] + "的旧匣上，" + name + "留下的裂痕还在。";
    if (d.way === "yield" && peer.crystal)
      return (
        " 旧笺里，" +
        name +
        "还记着那份" +
        titles[key] +
        "。三十年封泉，终于养出一枚极品。"
      );
  }
  return "";
}

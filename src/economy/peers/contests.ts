import type { State } from "../../world";
import type { Page } from "../../high-realms/page";
import { book } from "../market";
import { transfer, short, cash } from "../holdings";
import {
  get,
  active,
  pay,
  cast,
  marked,
  note,
  award,
  change,
  lifeOf,
  titles,
  eligible,
  tier,
  type Peer,
  type Prize,
  type Deal,
  ids,
} from "./house";
import { opinion } from "./seasons";
import { isRetreat } from "../../high-realms/retreat";

const lots: Record<Prize, { scene: string; use: string }> = {
  sand: { scene: "assembly", use: "起剑破罡" },
  bud: { scene: "seals", use: "雷劫首合护脉" },
  fire: { scene: "emerge", use: "破界时卸去反震" },
  gem: { scene: "keys", use: "得一极品" },
};
export const grade = (k: Prize) => k === "fire" || k === "gem";
export function atSite(s: State): Prize | undefined {
  const v = s.high!;
  if (v.trip || v.raid || v.council?.visit || !s.estate?.peers) return;
  return (Object.keys(lots) as Prize[]).find(
    (k) => lots[k].scene === v.scene && !s.estate!.peers!.deals[k],
  );
}
export function waiting(s: State, k: Peer) {
  const h = get(s, k);
  return (
    h &&
    active(s, k) &&
    h.wound <= s.month &&
    !["brewing", "retreat", "recovery"].includes(lifeOf(s, k)?.stage ?? "")
  );
}
// He may put up a stone for his wife or disciple, but cannot bid against
// her with the same stone. A failed pledge costs nobody a second payment.
function sponsor(s: State, key: Prize, id: Peer): Peer | "" {
  if (!waiting(s, "he")) return "";
  if (
    id === "su" &&
    marked(s, "suHe") &&
    (key === "bud" ? change(s, "he") >= 14400 : get(s, "he")!.upper >= 2)
  )
    return "he";
  if (
    id === "ruan" &&
    key === "gem" &&
    marked(s, "wick") &&
    // One pledge per lot. Su keeps one stone in reserve, so she
    // needs at least two of her own to take part in the gem bid.
    !(marked(s, "suHe") && waiting(s, "su") && tier(s, "su") >= 2 && get(s, "su")!.upper >= 2) &&
    get(s, "he")!.upper >= 2
  )
    return "he";
  return "";
}
const stake = (key: Prize) => (grade(key) ? 1 : 600);
export function contenders(s: State, key: Prize) {
  const list = eligible[key];
  return list
    .flatMap((id, i) => {
      if (!waiting(s, id) || tier(s, id) < 2) return [];
      const h = get(s, id)!,
        cash = change(s, id);
      const prepared = h.supreme || h.used || h.invested;
      // Sealing a spring ties up a household's reserves for thirty years.
      // A cultivator still missing an anchor will bid against the companions.
      const need = key==="gem" ? !prepared && tier(s,id)===3 :
        (id === "qin" && !marked(s, "qinIron")) ||
        (id === "su" &&
          !marked(s, "suLearn")) ||
        (id === "sect" && !marked(s, "tradedShell"));
      // A closing furnace pays a premium. If the cauldron is still months
      // away, a stocked household waits for the next batch instead.
      const imminent = h.next - s.month <= 18;
      const missing = Number(!h.stock) + Number(!h.tool);
      const reserve = Number(
        (id === "su" || id === "qin") && !(key === "fire" && need),
      );
      const pressure = h.relation < 0 ? 1 : 0;
      const premium =
        Number(need) +
        pressure +
        Number(key === "sand" && id === "he" && !!s.second!.flags.scar);
      const bid =
        1800 +
        300 *
          (premium +
            missing +
            Number(imminent) * 3 +
            Number(id === "he" && key === "sand" && !marked(s, "heBook")));
      const highBid =
        key === "gem" ? Math.min(4, 3 + premium - Number(!!prepared)) : 1 + Number(imminent) + premium;
      const base = grade(key)
        ? Math.min(h.upper - reserve, highBid)
        : Math.min(Math.floor((cash - 2400) / 300) * 300, bid);
      const partner = sponsor(s, key, id);
      const offer = base + (partner ? stake(key) : 0);
      return base > 0
        ? [
            {
              id,
              offer,
              partner,
              weight:
                offer * 100 +
                premium * 10 +
                missing * 3 +
                Number(imminent) * 4 +
                h.art +
                (key === "gem" ? (partner ? 25 : 0) + Math.max(0, 36 - Math.abs(h.next-s.month)) + (h.inherited ? 6 : 0) : 0) -
                i,
            },
          ]
        : [];
    })
    .sort((a, b) => b.weight - a.weight);
}
function vow(s: State, key: Prize, id: Peer) {
  const partner = s.high!.bond === id;
  if (id === "qin" && key === "gem")
    return partner
      ? "照晚掂了掂石匣。“咱俩的阵里，总得有一处是稳的。”"
      : "秦照晚压下玉牌。“这回，我要给自己留一条退路。”";
  if (id === "qin")
    return partner
      ? "照晚按住你的手。“听雪就差这一线。你那一炉，还等得么？”"
      : "秦照晚把刀搁在炉边。“这一炉，我也等了许多年。”";
  if (id === "su" && key === "gem")
    return partner
      ? "婉宁收起两张阵图。“今日谁得了它，另一个可别逞强。”"
      : "苏婉宁按住玉牌。“我也要过那道门。”";
  if (id === "su")
    return partner
      ? "婉宁把两只玉匣摆在一起。“可惜，只能装满一个。”"
      : "苏婉宁把潮图卷起。“我也有一场雷要渡。”";
  if(key==="gem" && id==="shen")return "沈渡虚抹去界闸上的一道白痕。“再开一次闸，我得拿它作锚。”";
  if(key==="gem" && id==="gu")return "顾沧遥掌心浮起半截断堤。“今日收了这枚，我便回去合堤。”";
  if(key==="gem" && id==="que")return "阙行舟抬高炉火。“这道裂缝，只有归墟的晶心封得住。”";
  if(key==="gem" && id==="ji")return "纪闻霜托起一朵覆霜的花。“晶心归我，雪岭这一圃药就能留下。”";
  if (id === "sect")
    return "骆清商将七根银针一字排开。“谁能从阵里取走莲髓，我便服谁。”";
  if (id === "he") return "贺崇敲了敲剑鞘。“你我各凭本事。”";
  if (id === "ruan") return "阮芷把半截灯芯缠在剑柄上。“今日写我的名字。”";
  return cast[id][0] + "的玉牌压在" + titles[key] + "旁。";
}
function parting(s: State, id: Peer) {
  const bonded = s.high!.bond === id;
  if (id === "qin")
    return bonded
      ? "照晚咽下喉间的血，没接你伸来的手。"
      : "秦照晚按住淌血的虎口。“下一炉，我还来。”";
  if (id === "su")
    return bonded
      ? "婉宁捂着伤腕，把两只玉匣分开。“你的，拿好。”"
      : "苏婉宁用衣袖裹紧伤腕。“这一笔，我记下了。”";
  if (id === "sect") return "七针尽落。骆清商收针时，袖口已透出血色。";
  if (id === "ruan" && get(s, id)?.inherited)
    return "阮芷带伤拾起沉月剑，像那年在北台一样，一言未发。";
  if (id === "que") return "阙行舟将断裂的护符缠在伤处，收剑下台。";
  return cast[id][0] + "收起裂开的护符，带伤离去。";
}
function resolve(
  s: State,
  key: Prize,
  id: Peer,
  price: number,
  way: Deal["way"],
) {
  const houses = s.estate!.peers!,
    h = get(s, id)!,
    high = grade(key),
    name = cast[id][0],
    item = titles[key];
  if (houses.deals[key]) throw Error("此物已有归属");
  const paid =
    way === "buy"
      ? price + (high ? 1 : 300)
      : way === "shared"
        ? Math.ceil(price / 2)
        : way === "won"
          ? 0
          : price;
  const mine = way === "buy" || way === "won";
  const partner = mine || way === "shared" ? "" : sponsor(s, key, id);
  const share = partner ? stake(key) : 0;
  if (!mine) {
    if (partner) {
      if (!pay(s, partner, high ? 0 : share, high ? share : 0))
        throw Error("助资不足");
      note(
        s,
        partner,
        "替" +
          name +
          "补上" +
          (high ? "一枚上品" : "六枚中品") +
          "，同取" +
          item +
          "。",
      );
    }
    if (!pay(s, id, high ? 0 : paid - share, high ? paid - share : 0))
      throw Error("阵资不足");
    if (key === "gem") award(s, id);
    else if (key === "bud") h.stock = Math.min(3, h.stock + 1);
    else h.tool = Math.min(2, h.tool + 1);
  } else if (key === "gem") transfer(s, 0, 0, 1);
  if (way === "buy" || way === "shared")
    transfer(s, high ? 0 : -paid, high ? -paid : 0);
  houses.deals[key] = { rival: id, way, price: paid, month: s.month, partner };
  opinion(
    s,
    id,
    way === "yield" || way === "shared"
      ? 2
      : way === "won"
        ? -2
        : way === "buy"
          ? -1
          : 0,
  );
  if (way === "won") {
    h.wound = s.month + 36;
    const r = lifeOf(s, id);
    if (r && r.stage === "seeking") r.due = Math.max(r.due, h.wound);
  }
  const line =
    way === "shared"
      ? name + "在契上又添了你的名字。两家各得半份" + item + "。"
      : mine
        ? way === "won"
          ? parting(s, id) + item + "归你。"
          : key === "gem"
            ? name + "撤下玉牌。晶心凝成一枚极品。商盟另印雷契，定域后可凭契引髓，燃晶也不失契。"
            : name + "撤下玉牌，把" + item + "让给了你。"
        : name +
          (partner ? "与贺崇合付" : "付了") +
          (high ? paid + "上品" : cash(paid)) +
          "，取走" +
          item +
          "。" +
          (way !== "yield"
            ? ""
            : h.relation < 2
              ? "旧怨稍解，回帖上仍未落印。"
              : h.assist
                ? "这份情，对方记下了。"
                : "回帖上多了一枚私印，待有上品时可请援。");
  note(s, id, line);
  return line;
}
export function peerChoices(p: Page) {
  const { s, v, b } = p,
    key = atSite(s);
  if (!key) return;
  const lead = contenders(s, key)[0];
  if (!lead) return;
  const { id, offer, partner } = lead,
    name = cast[id][0],
    item = titles[key],
    high = grade(key),
    price = offer + (high ? 1 : 300);
  const add = book(p, "旧约"),
    unit = (n: number) => (high ? n + "上品" : cash(n));
  const rival = get(s, id)!;
  if (key === "gem") {
    for (const action of p.list)
      if (isRetreat(action.id) || action.id === "seekSecond")
        action.hint += " · 归墟晶心将落槌";
    if (v.power < 1200 && !v.duel)
      p.frame.story += " 商盟亮出归墟晶心。旧约席上，唯有出价买下，才能在雷契上留名。";
  }
  const array = id === "sect";
  const rank = tier(s, id) === 3 ? 3 : 2;
  const a = p.fight(
    "challenge-" + key,
    array ? "破骆清商的七针阵" : "与" + name + "争" + item,
    array ? "七针残阵" : name,
    rank === 3 ? (key === "fire" ? 608 : 747) : key === "sand" ? 300 : 390,
    rank === 3 ? (key === "fire" ? 76 : 88) : key === "sand" ? 49 : 58,
    (w) => {
      b.last = resolve(s, key, id, offer, w ? "won" : "lost");
    },
    lots[key].use + (key === "gem" ? "，无雷契" : "") + " · 胜伤交情，退败则对方得宝",
    array ? "array" : "human",
  );
  a.foe!.realm = rank;
  if (rank !== s.realm) a.foe!.stage = rank === 3 ? 0 : 3;
  a.section = "旧约";
  a.side = true;
  add(
    "take-" + key,
    "加价取" + item,
    unit(price) + " · " + lots[key].use +
      (key === "gem" ? "与雷契，免战引雷髓 · 稍伤交情" : ""),
    () => {
      b.last = resolve(s, key, id, offer, "buy");
    },
    short(s, high ? 0 : price, high ? price : 0),
  );
  add(
    "yield-" + key,
    "把" + item + "让给" + name,
    "对方出" +
      unit(offer) +
      (rival.relation < 0
        ? " · 稍解旧怨"
        : rival.assist
          ? " · 结一份善缘"
          : " · 日后有余力可请援"),
    () => {
      b.last = resolve(s, key, id, offer, "yield");
    },
  );
  if (key !== "gem" && (!high || !(offer % 2)) && get(s, id)!.relation > 0) {
    const share = Math.ceil(offer / 2);
    add(
      "share-" + key,
      "与" + name + "合取" + item,
      "各付" + unit(share) + " · 双方各留半份",
      () => {
        b.last = resolve(s, key, id, offer, "shared");
      },
      short(s, high ? 0 : share, high ? share : 0),
    );
  }
  if (!v.duel) {
    const words = partner
      ? "贺崇把自己的玉牌与" + name + "的叠在了一处。"
      : vow(s, key, id);
    if (v.scene === "emerge") a.hint = words + " " + a.hint;
    else if (p.frame.story.length < 85) p.frame.story += " " + words;
  }
}
export function settleDeals(s: State, old: State) {
  const key = atSite(old);
  if (!key || old.high!.scene === s.high!.scene || s.estate?.peers?.deals[key])
    return;
  const lead = contenders(s, key)[0];
  if (!lead) return;
  const line = resolve(s, key, lead.id, lead.offer, "passed");
  s.log.unshift({ month: s.month, kind: "story", text: line });
  s.qiJourney.volume!.last += " " + line;
}
export function favorBlock(s: State, k: Peer) {
  const h = get(s, k);
  if (!h || !active(s, k)) return "音讯已断";
  if (h.assist) return "旧帖已清";
  if (h.relation < 0) return "旧怨未解";
  if (h.relation < 2)
    return s.high?.bond === k ||
      k === "student" ||
      (k === "su" && s.social.bonded)
      ? "还未许下助阵的私印"
      : "交情尚浅";
  if (!waiting(s, k)) return h.wound > s.month ? "尚在养伤" : "正在闭关或开炉";
  if (!h.upper) return "手头没有上品灵石";
  return s.high!.focus > 2 ? "阵盘容不下两重推演" : "";
}
export function favors(p: Page) {
  const { s, b, v } = p;
  if (!s.estate?.peers || v.duel) return;
  const add = book(p, "旧约");
  for (const id of ids) {
    const h = get(s, id);
    if (!h || !active(s, id) || h.assist) continue;
    const name = cast[id][0];
    if (!favorBlock(s, id)) {
      add(
        "favor-" + id,
        "请" + name + "助阵",
        "对方出一上品 · 下场推演加两重，消一次人情",
        () => {
          pay(s, id, 0, 1);
          h.assist = true;
          opinion(s, id, -1);
          v.focus = Math.min(4, v.focus + 2);
          const voices: Partial<Record<Peer, string>> = {
            su: "潮要退了。你放心落脚，我看着水。",
            qin: "阵盘给我。就这一回，别舍不得使。",
            he: "这一招我替你拆。下回上台，各凭本事。",
            student: "师父，这回让我来压阵。",
            wen: "先护心脉。其余的，等你回来再说。",
            ruan: "我替你照住退路。灯灭之前，记得回头。",
          };
          const word = voices[id] ?? "这回，换我来。";
          b.last = name + "把一枚上品按进阵盘。“" + word + "”";
          note(s, id, b.last);
        },
      );
    }
    if (h.relation < 0 && h.wound > s.month - 120 && h.wound > 0) {
      add(
        "settle-" + id,
        "给" + name + "送去护脉玉",
        h.wound > s.month
          ? "一上品 · 最多省两年伤期，稍解旧怨"
          : "一上品 · 旧伤已愈，送玉赔礼",
        () => {
          transfer(s, 0, -1);
          const r = lifeOf(s, id);
          if (r?.stage === "seeking" && r.due === h.wound)
            r.due = Math.max(s.month + 1, r.due - 24);
          h.wound = Math.max(0, h.wound - 24);
          h.assist = true;
          opinion(s, id, 1);
          b.last = name + "收了药，旧帖上的剑痕还在。";
          note(s, id, b.last);
        },
        short(s, 0, 1),
      );
    }
  }
}

import type { Page } from "../high-realms/page";
import { book } from "../economy/market";
import { transfer, short } from "../economy/holdings";
import { active, get } from "../economy/peers/house";
import { waiting } from "../economy/peers/contests";
import { isRetreat } from "../high-realms/retreat";

export function incoming(p: Page) {
  const { s, b, v, has, mark } = p,
    add = book(p, "旧约");
  if (v.diveBy && s.month <= v.diveBy && p.su && !has("sentTide")) {
    add(
      "postTide",
      "托舟送定水符，请婉宁改期",
      "十二中品 · 石盏的灯能再守六月，只此一回",
      () => {
        transfer(s, -1200);
        v.diveBy! += 6;
        mark("sentTide");
        b.last =
          "“符我收到了。下回满潮前，你再不来，我就自己上岸。”石盏之约改在第" +
          v.diveBy +
          "月。";
      },
      short(s, 1200),
    );
  }
  if (!p.list.some((a) => isRetreat(a.id))) return;
  if (
    (has("heHelp") || has("hePeace")) &&
    !has("ambushHe") &&
    !has("brokenVow") &&
    !has("heNote") &&
    !has("heDeclined") &&
    waiting(s, "he") &&
    get(s, "he")!.relation >= 0
  ) {
    add(
      "heReply",
      "照剑帖回他一式",
      "下场推演加一重 · 北台留帖",
      () => {
        mark("heNote");
        v.focus++;
        b.last =
          "纸背透出一道细痕，恰好截住你的后招。“下回到北台来。隔着纸，赢你没意思。”";
      },
      v.focus >= 4 ? "推演已足" : "",
    );
    add("hePass", "封剑入鞘，此次不试", "谢绝这回邀剑", () => {
      mark("heDeclined");
      b.last = "贺崇卷走剑帖。石上留了半寸剑痕，收得干干净净。";
    });
  }
  const k = v.bond;
  if (
    k === "none" ||
    !waiting(s, k) ||
    has("sharedLamp") ||
    has("sharedFire") ||
    has("ownPractice")
  )
    return;
  const su = k === "su";
  add(
    "pairPractice",
    su ? "与婉宁同听一夜潮" : "陪照晚守一夜炉",
    su
      ? "各记半卷潮声 · 出关再合卷，推演加一重"
      : "各炼一线刀火 · 出关再试锋，推演加一重",
    () => {
      mark(su ? "sharedLamp" : "sharedFire");
      b.last = su
        ? "“夫君，别看我的。”她把纸一折，压在茶盏下。“等你出关了再对。”"
        : "照晚敲掉刀上的火星。“你那一缕可别养灭了。到时候，拿它碰我的刀。”";
    },
  );
  add(
    "soloPractice",
    su ? "替她把灯送到船头" : "送她回北岭开炉",
    "这一回各自修行",
    () => {
      mark("ownPractice");
      b.last = su
        ? "她站在船头晃了晃灯。第二道浪来时，你也晃了晃袖中的光。"
        : "“正好。等我试成了，头一刀给你看。”她提起刀匣，踩着炉灰出了门。";
    },
  );
}

export function homecoming({ s, v, has, mark }: Page) {
  if (has("returnTea") || (!has("sharedLamp") && !has("sharedFire"))) return "";
  mark("returnTea");
  const su = has("sharedLamp"),
    present = active(s, su ? "su" : "qin");
  const line = su
    ? present
      ? " 婉宁揭开茶盏，两张纸拼出一道回流。“听，这一声，你漏了。”"
      : " 茶盏早已空了。她留下的半张纸上，多画了一道回流。"
    : present
      ? " 炉门一开，照晚的刀已贴着你的火线滑了过去。“这才算没白等。”"
      : " 炉中只余一线火。你依她当年的手势试了一刀。";
  if (v.focus >= 4) return line + " 推演已足。";
  v.focus++;
  return line + " 推演添了一重。";
}

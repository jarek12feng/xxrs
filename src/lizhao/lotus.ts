import type { State } from "../world";
import { companionMilestone } from "../golden-story/companion";
import { artifactReady } from "../equipment/control";
import { parting } from "../foundation-journey/tide-cliff/record";

const phases = ["pool", "clash", "dive", "root", "taken", "traded", "shared", "both", "lost", "left", "replaced"] as const;
export type Lotus = { phase: typeof phases[number]; at: number; su: boolean };
export type LotusMove = "contest" | "trade" | "share" | "dive" | "strike" | "guard" | "discern" | "brace" | "retreat" | "replace";

export function lotusSound(move: LotusMove, phase?: Lotus["phase"]) {
  if (phase === "lost") return "hurt";
  if (phase === "left") return "rest";
  if (phase === "clash") return "sword-parry";
  if (phase === "dive") return "tide-still";
  if (phase === "root") return move === "guard" ? "guard" : "discern";
  return "medicine";
}

export function lotusActive(lotus?: Lotus) {
  return !!lotus && ["pool", "clash", "dive", "root"].includes(lotus.phase);
}

export function validLotus(s: State) {
  if (!Object.hasOwn(s.lizhao, "lotus")) return true;
  const l = s.lizhao, b = l.lotus;
  if (s.version < 157 || !b || typeof b !== "object" || Array.isArray(b) ||
      Object.keys(b).some(k => !["phase", "at", "su"].includes(k)) ||
      !phases.includes(b.phase) || !Number.isSafeInteger(b.at) ||
      b.at < (s.goldenCore?.formedAt ?? 0) || b.at > s.month ||
      typeof b.su !== "boolean" || s.social.gender !== "male" || !l.cleared || !l.outerCleared) return false;
  if (b.su && (s.goldenStory?.companionConfirmedAt == null ||
      s.goldenStory.companionConfirmedAt > b.at || s.goldenStory.companionGoldenAt == null ||
      s.goldenStory.companionGoldenAt > b.at || !s.social.met || s.social.metMonth === null ||
      b.at - s.social.metMonth + 288 >= 6000)) return false;
  if (lotusActive(b)) return s.realm === 2 && l.location === "inner" &&
    !l.duel && l.allocation === "none" && !l.recovery && l.reagent === 2;
  return b.phase !== "replaced" || l.recipeVerified;
}

// A finished pool in an older save never creates a new harvest.
export function openLotus(s: State) {
  if (s.version < 157 || s.social.gender !== "male" || s.lizhao.lotus) return "";
  const su = s.goldenStory.companionConfirmedAt !== null && !s.ties?.loss &&
    companionMilestone(s)?.id === 4;
  s.lizhao.lotus = { phase: "pool", at: s.month, su };
  return "水底一朵还神莲开了。两名金丹圆满修士从对岸同时掠来。" +
    (su ? "一根细索先一步缠住花茎，执索的是苏婉宁。" : "") +
    "莲心的药引只够一人碎丹护神，离池便会错过。";
}

export function oldBox(s: State) {
  const story = s.story;
  if (story.choice === "gift") return "青石那只石匣里也只一枚丹。陆迟缩回手，你把丹递了过去。";
  if (story.choice === "self") return story.luchi === "distant"
    ? "独返青石那天，匣里也只一枚丹。"
    : "当年陆迟把手从匣沿收了回去。那枚筑基丹，你留给了自己。";
  return "";
}

export function lotusSpeech(s: State) {
  const b = s.lizhao.lotus;
  if (!b?.su) return "";
  switch (b.phase) {
    case "pool":
      if (parting(s) || s.ties?.choice === "release")
        return "道友，我也得备化婴的药。你我只谈这朵莲，分几成，先说定。";
      if (s.foundationJourney.bond === "covenant")
        return "夫君，别急着让。我也想结婴。你看底下，那根茎子分了岔。";
      return "我也要结婴。这一朵，我可不让。瞧，水底还有根茎子，敢不敢往下走？";
    case "clash": return "凭本事取！小心左边，剑影落在水里，真剑还在他袖中。";
    case "dive": return "上头这朵我收了。底下那朵归你。绳子在我手里，撑不住就扯两下。";
    case "root": return "侧过身！根下压着的那块石头要翻了！";
    case "taken": return "好快的一手！下回我可要抢在你前头了。";
    case "traded": return "辅药我收了。往后你有灵髓，我有药根，倒可以合开一炉。";
    case "both": return "两只药瓶，你挑一个。等我们都过了这关，再来比谁潜得深。";
    case "shared": return "这么分，咱俩都少半滴。我再教你个法子，雷落下时，借莲叶卸一卸劲。";
    case "lost": return "先坐下，别运气。你袖子里的药瓶还在。";
    default: return "";
  }
}

export function lotusWard(s: State) {
  const phase = s.lizhao.lotus?.phase;
  if (phase === "shared") return 1;
  return phase && ["taken", "traded", "both", "replaced"].includes(phase) ? 2 : 0;
}
export const lotusLeaf = (s: State) => ["shared", "both"].includes(s.lizhao.lotus?.phase ?? "");

export function lotusSituation(s: State) {
  const b = s.lizhao.lotus;
  if (!b) return "";
  if (b.phase === "pool") return oldBox(s) +
    "两名金丹圆满修士各据一岸。护丹的还神莲只熟了一朵，底下另有一枝，没入黑水。";
  if (b.phase === "clash") return "左岸剑影先至，水面却没破。右岸的网已张开，三处绳结只一处吃力。";
  if (b.phase === "dive") return "潮水直压顶门，水下两道倒影，只有一道逆水摇曳。";
  if (b.phase === "root") return "石根翻起，花茎绷成一线。再等一息，整枝莲都要卷进石缝。";
  return s.lizhao.last;
}

interface Choice {
  move: LotusMove;
  label: string;
  next: Lotus["phase"];
  reply: string;
  injury?: number;
  months?: number;
  stones?: number;
  herbs?: number;
}
export function lotusChoices(s: State): Choice[] {
  const l = s.lizhao, b = l.lotus;
  if (!b || s.version < 157 || s.social.gender !== "male" || l.duel) return [];
  if (l.location === "harbor" && l.recipeVerified && b.phase === "lost")
    return [{ move: "replace", next: "replaced", months: 6, stones: 24, herbs: 4,
      label: "等下番莲熟 · 换一份还神莲露，碎丹稳定 +2",
      reply: "半年潮汛已过。你付了药船的工钱，亲手滤去莲心的毒沫，取一滴莲露炼入金丹。碎丹稳定 +2。" }];
  if (l.location !== "inner" || !lotusActive(b)) return [];
  const peer = b.su ? "苏婉宁" : "对岸修士";
  const leaf = "初雷首合守势可卸雷";
  if (b.phase === "pool") return [
    { move: "contest", next: "clash", label: "抢断剑网 · 独取稳定 +2，失手伤势 +1", reply: "你踏上水面，两道剑光同时压下。" },
    { move: "trade", next: "traded", label: "以一瓶辅药换莲 · 辅药 −1，稳定 +2",
      reply: "你拔开辅药瓶塞。两岸修士先后收剑，" + peer + "接过药瓶，将莲蓬推了过来。辅药 −1，莲露炼入金丹，碎丹稳定 +2。" },
    { move: "share", next: "shared", label: "合力分炼 · 各半份，稳定 +1，" + leaf,
      reply: "你与" + peer + "各引一线丹火。莲露一分为二，叶底浮出一道引雷纹。半滴炼入金丹，碎丹稳定 +1，" + leaf + "。" },
    { move: "dive", next: "dive", label: "让出此莲，潜取第二朵 · 稳定 +2，" + leaf + "，失手伤势 +2",
      reply: peer + "摘下水面那朵，抛来一根绳索。你循着分岔的莲茎潜入黑水。" },
  ];
  const main = s.journey.main;
  const has = (id: "spiritPearl" | "tideSeal") =>
    s.treasures.artifacts.includes(id) && artifactReady(s, id);
  const choices: Choice[] = [];
  const retreat: Choice = {move:"retreat", next:"left", label:"松手退回池边 · 放弃莲露，无伤", reply:"你松手退到石阶上。莲花已被收走，两份辅药仍在。"};
  const miss = (move: LotusMove, label: string, reason: string) => {
    const injury = b.phase === "clash" ? 1 : 2;
    choices.push({ move, next: "lost", injury, label: label + " · 失手伤势 +" + injury,
      reply: reason + "你退回池边。伤势 +" + injury + "，两瓶辅药还在。验方后可向离照港药船另订一份莲露。" });
  };
  const take = (move: LotusMove, label: string, reply: string) =>
    choices.push({ move, next: "taken", label, reply: reply + "一滴莲露炼入金丹，碎丹稳定 +2。" });
  const reach = (move: LotusMove, label: string, reply: string) =>
    choices.push({ move, next: "root", label, reply, herbs: move === "guard" && l.preparation !== "ward" ? 2 : 0 });
  const pair = (move: LotusMove, label: string, reply: string) =>
    choices.push({ move, next: "both", label, herbs: move === "strike" && main !== "blade" ? 2 : 0,
      reply: reply + "你与" + peer + "各取一朵，照着叶脉演过一遍引雷法。莲露炼入金丹，碎丹稳定 +2，" + leaf + "。" });
  if (b.phase === "clash") {
    if (main === "blade") take("strike", "剑经挑断绳结", "剑锋沿绷紧的绳头一转，整张网落进水里。");
    else miss("strike", "迎剑影反击", "剑影一触便散，藏在袖中的真剑擦伤了你。");
    take("discern", "辨出受力的绳结", "你弹开吃力的那一结，借收网之力把莲心引进掌中。");
  } else if (b.phase === "dive") {
    if (main === "breath" || has("spiritPearl")) reach("discern", main === "breath" ? "归元分念辨真枝" : "定神珠照见真枝", "倒影散尽，真正的莲茎就在腕下。");
    else miss("discern", "伸手试探倒影", "你去够那枝摇曳的莲，头顶暗流已将你撞回石阶。");
    reach("guard", l.preparation === "ward" ? "护潮符贴壁避潮" : "以草封脉，贴壁避潮", "你护住金丹，贴着石壁让过潮头。水一退，第二朵莲已近在眼前。");
  } else {
    if (main === "spring") pair("brace", "长春诀托住莲根", "新根攀上腕骨，牵着一朵莲花浮出水面。");
    else if (has("tideSeal")) pair("brace", "镇潮印压住石根", "镇潮印落下，水流一顿，第二朵莲浮上来。");
    else miss("brace", "守在石根下", "石根压住退路，最后一缕护体灵气也被冲散。");
    pair("strike", main === "blade" ? "御剑隔水断茎" : "以草裹指，截断花茎", "花茎应声而断。你握住莲蓬，借绳索翻身上岸。");
  }
  return [...choices, retreat];
}

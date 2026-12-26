import type { Move } from "../expedition/content";
import { contestFoes, xuContestInvitation } from "./content";
import type { SectContest } from "./state";

// The first notice may have been declined. Only a full sweep proves a prior win over Xu.
export function contestInvitation(t: SectContest) {
  if (t.edition < 2) return xuContestInvitation;
  return t.best === 3
    ? "我领药队过了三趟窄栈，练了点新东西。十年后松间石台，想再向你这位魁首讨教。"
    : "如今药队由我领头了。山栈上练了几步，十年后内比，你来试试？";
}

const returningPeers = [
  {
    ...contestFoes[0],
    sight: "许砚舟沉肩，鞋边的松针却往侧面滚了半圈。",
    greeting: "领队才晓得，栈道上最怕有人从侧面挤进来。你看我这步，拦得住么？",
    opening: "来，往旁边挤！我得给后头的人留条道。",
    pattern: ["discern", "guard", "strike"] as Move[],
    tells: ["他一沉肩，掌影还在正面，鞋底却在你左边擦响。", "横步一停，双掌挟着风一齐压来。", "两掌推到尽头，转身时肋下空了半尺。"],
    misses: ["你迎上那道掌影，许砚舟已经从侧面抹过你的袖口。", "许砚舟双脚钉住石台，掌风压得你退了一步。", "许砚舟收肘回身，肋下那道空隙合上了。"],
    after: "许砚舟用鞋尖沿石缝又划了一遍：“再多让半步，押车的兄弟可就踩空了。”",
  },
  {
    ...contestFoes[1],
    sight: "温序拢起双袖，袖缘鼓了两次，中间没落下去。",
    greeting: "守炉那三天三夜，我没数过几回吐纳，炉火竟一次都没断。你贴近些，听得出我在哪儿换气么？",
    opening: "听见了？嗯，还有一股回劲呢。",
    pattern: ["guard", "discern", "strike"] as Move[],
    tells: ["双袖同时鼓起，灵压迎面撞来。", "袖口垂下去，背后却又响起一线风声。", "两股气一齐散去，胸前一时没有遮拦。"],
    misses: ["两袖一震，温序的气劲撞上你肩头。", "袖口的风散了，余劲从身后卷回来。", "温序吸进一口气，身前又鼓起一道风墙。"],
    after: "温序吐尽余气，伸指在掌上划了两圈：“接上容易，散得还是快了些。”",
  },
  {
    ...contestFoes[2],
    sight: "沈砺先比了个收剑的手势，剑柄离身，胸前空着。",
    greeting: "下山访剑，老先生三年只肯教我收剑。如今我倒舍不得把这招留到最后了。",
    opening: "今日先从收剑起。请！",
    pattern: ["strike", "guard", "discern"] as Move[],
    tells: ["剑柄离身，剑锋还在鞘中，胸前露出空隙。", "长剑出鞘，锋芒直贯中路。", "剑光在右，左侧的松针却齐齐折断。"],
    misses: ["剑锷横回胸前，你错过了拔剑前的空当。", "剑锋压住中路，沈砺连进两步。", "右侧的剑光一散，左袖已被剑气挑起。"],
    after: "沈砺把剑按回鞘里，在脚下的松针间又走了一遍起手式。",
  },
] as const;

export function contestPeer(t: SectContest) {
  const roster = t.edition > 1 ? returningPeers : contestFoes;
  return roster[t.results.length];
}

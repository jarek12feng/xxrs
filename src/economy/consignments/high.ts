import type { State } from "../../world";
import { companions, type Companion } from "../../combat/companion-relic";
import { rareRelics } from "../../combat/rare";
import { forgeBlock, forgeMonths, receiveCompanion } from "../companion";
import { quoteSettlement, settleResources } from "../index";
import type { Consignment } from "./types";

const fit = {
  blade: {
    case: "听松抢攻可顺手藏剑，转守时一并出鞘。",
    drum: "听松须先收剑转守，才好借鼓反攻。",
    banner: "听松若只顾抢攻，幡上引不来魂火。",
  },
  spring: {
    case: "长春转守能放剑，先得抢攻蓄剑。",
    drum: "长春守势养息时也能蓄响。",
    banner: "长春辨影破招引魂，势危时转守续命。",
  },
  breath: {
    case: "归元辨影可放剑，须先抢攻藏锋。",
    drum: "归元守后若接辨影，会错过一响回锋。",
    banner: "归元辨影破招可引魂，当心这合受创更重。",
  },
};

export function highLots(s: State): Consignment[] {
  const v = s.high;
  if (!v || (s.realm !== 2 && s.realm !== 3)) return [];
  const golden = s.realm === 2;
  const reward = { herbs: 3 };
  const prefix = golden ? "golden-" : "soul-";
  const main = s.journey.main;
  const active = s.estate?.forge?.active;
  const rare = s.treasures.rare?.bonded;
  const current = active
    ? companions[active].name
    : rare
      ? rareRelics[rare].name
      : "";
  const stance = s.outerSea.method === "clear" || s.conclave.method === "still";
  const late =
    v.scene === "auction" &&
    !!s.estate?.auction &&
    s.month + forgeMonths > s.estate.auction;

  function relic(id: Companion): Consignment {
    const item = companions[id];
    const blocked =
      forgeBlock(s, id) || (late ? "铸器需六个月，余下拍期不足" : "");
    const advice = stance
      ? "主修招暂歇，仍可用灵契。"
      : main === "blade" || main === "spring" || main === "breath"
        ? fit[main][id]
        : "";
    return {
      id: prefix + id,
      name: item.name,
      kind: "法器",
      use: item.hint,
      fit:
        active === id
          ? "已与此器结契。"
          : advice +
            (current
              ? "改契会换下" + current + "，旧器仍在。"
              : "灵契只能结一件。"),
      price: item.price,
      months: forgeMonths,
      blocked,
      grant() {
        if (blocked) throw Error(blocked);
        receiveCompanion(s, id, false);
        return item.name + "已入囊，去行装结契后方可借力。";
      },
    };
  }
  // Only ordinary forge orders are eligible. The auction draw uses this exact order.
  return [
    relic("case"),
    relic("drum"),
    relic("banner"),
    {
      id: prefix + "herbs",
      name: "灵草三株",
      kind: "灵药",
      use: golden
        ? "自炼凝婴丹可用其中两株，仍须备齐活根与主辅药。"
        : "可供斗法施术，长春合炼灵药也需两株。",
      fit:
        (main === "spring" ? "长春可化药回春。" : "先看所学招式是否耗草。") +
        (v.useHerbs ? "自动斗法可用草。" : "自动斗法留草，仍可手动施术。"),
      price: golden ? 1200 : 16000,
      blocked: quoteSettlement(s, {}, reward).error,
      grant() {
        const { error } = settleResources(s, {}, reward);
        if (error) throw Error(error);
        return (
          "三株灵草入囊，现有" + s.herbs + "株。整备时可选自动斗法是否用草。"
        );
      },
    },
  ];
}

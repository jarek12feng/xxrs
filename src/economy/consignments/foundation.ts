import type { State } from "../../world";
import { combatUnit } from "../../combat/scale";
import { techniques } from "../../techniques";
import { prepaidLesson } from "./lesson";
import { quoteSettlement, retailPrices, settleResources } from "../index";
import { harvestMaterials, materialPrice, materialStock } from "../realm";
import type { Consignment } from "./types";

function herbNotes(s: State): Consignment {
  const lesson = prepaidLesson(s, "herb");
  const support = s.journey.support;
  const active = support === "herb";
  const armor = "护体 +" + combatUnit(s.realm);
  return {
    id: "foundation-herb",
    name: "《辨草录》注本",
    kind: "功法",
    use: "须有心得二。成交耗两株灵草研修一阶，辅修时" + armor + "。",
    fit: active
      ? "正用此篇，研成即可护体。"
      : (support
          ? "须换下《" + techniques[support].name + "》。"
          : "须换上此篇。") + "辨影后可耗草使引香截脉。",
    price: 120,
    blocked: lesson.blocked,
    grant() {
      lesson.train();
      const rank = s.growth.training.herb === 1 ? "熟练" : "通达";
      return (
        "耗灵草两株，《辨草录》已至" +
        rank +
        "。" +
        (active
          ? "下场斗法" + armor + "。"
          : "去行装换作辅修，护体增益才会生效。")
      );
    },
  };
}

export function foundationLots(s: State): Consignment[] {
  if (s.realm !== 1 || !s.second) return [];
  const { flags } = s.second;
  const { main, support, equipped } = s.journey;
  const stock = materialStock(s, 1);
  const reward = { herbs: 18 };
  const marrowBlock = stock + 4 > 1e9 ? "药囊装不下四株灵蕴草" : "";
  return [
    {
      id: "foundation-marrow",
      name: "灵蕴草四株",
      kind: "灵材",
      use: "凝丹所需的辅药。主药凝露芝心仍须另寻。",
      fit:
        "囊中已有" +
        stock +
        "株。" +
        (main === "spring"
          ? "你修长春诀，两月可采四株。"
          : "自己采齐四株要四个月。"),
      price: materialPrice(1) * 6,
      blocked: marrowBlock,
      grant() {
        if (marrowBlock) throw Error(marrowBlock);
        harvestMaterials(s, 4);
        return (
          "四株灵蕴草已封存，共有" + materialStock(s, 1) + "株。留待凝丹开炉。"
        );
      },
    },
    {
      id: "foundation-herbs",
      name: "灵草十八株",
      kind: "灵药",
      use: "可疗伤、稳脉。以药催息每重伤需两株、二十石。",
      fit:
        "囊中已有" +
        s.herbs +
        "株。" +
        (main === "spring"
          ? "长春守势可耗草回气。"
          : support === "herb"
            ? "引香截脉每次耗一株。"
            : "整备时也可按六株添购。"),
      price: reward.herbs * retailPrices.herbs,
      blocked: quoteSettlement(s, {}, reward).error,
      grant() {
        const { error } = settleResources(s, {}, reward);
        if (error) throw Error(error);
        return "十八株灵草入囊，共有" + s.herbs + "株。可留待疗伤、稳脉。";
      },
    },
    herbNotes(s),
    {
      id: "foundation-ward",
      name: "护身符一张",
      kind: "灵材",
      use: "成交即贴身，下场斗法每合减伤，退走也会消散。",
      fit:
        (main === "blade" ? "可抵去部分反击时的伤势。" : "只护一战。") +
        (equipped === "sword" ? "听松灵剑仍可照常御使。" : "不占御器之力。"),
      price: 80,
      blocked: flags.reserve ? "衣襟内已有护身符" : "",
      grant() {
        if (flags.reserve) throw Error("衣襟内已有护身符");
        flags.reserve = true;
        return "护身符已贴入衣襟，下场斗法每合减伤。用后可在整备时再买。";
      },
    },
  ];
}

import type { State } from "../../world";
import {
  applyEquipmentChange,
  equipmentChangeError,
} from "../../equipment/operations";
import { auxiliaryTurnDescription, treasures } from "../../equipment/catalog";
import { controlCosts, equipmentControl } from "../../equipment/control";
import { bellOffer } from "../../puzzles/water-legacy";
import { medicines } from "../../medicines/catalog";
import { applyDailyMedicine, dailyMedicineQuote } from "../../medicines/use";
import { techniqueCosts } from "../../techniques";
import { prepaidLesson } from "./lesson";
import { controlCapacity, senseLimit } from "../../spirit/profile";
import { quoteSettlement, settleResources } from "../index";
import { herbOrder, retailPrices } from "../prices";
import type { Consignment } from "./types";

function bell(s: State): Consignment {
  const offer = bellOffer(s);
  const change = { kind: "acquire", id: "bell" } as const;
  const blocked =
    equipmentChangeError(s, change) ||
    (s.qiJourney.gates !== 1
      ? "须在淬脉后、凝元前铸钟"
      : !offer
        ? "须先解开淬脉泉或石涧外渠的水纹"
        : "");
  const free = equipmentControl(s).remaining;
  const cost = controlCosts.bell;
  return {
    id: "qi-bell",
    name: treasures.bell.name,
    kind: "法器",
    use:
      "凭水纹铸钟三月，随匣一株灵草。御使后" +
      auxiliaryTurnDescription("bell", 1, 1) +
      "。",
    fit:
      (s.journey.main === "spring"
        ? "长春守势可兼顾回气。"
        : s.journey.equipped === "sword"
          ? "听松灵剑的反击会略弱。"
          : "若常用守势，可借钟卸力。") +
      "御器余" +
      free +
      "点，钟占" +
      cost +
      "点。" +
      (free < cost ? "须先腾位。" : ""),
    // Even with a low rival bid, only the bundled herb can be discounted.
    price: (offer?.price ?? 16) + retailPrices.herbs,
    months: 3,
    blocked: blocked || quoteSettlement(s, {}, { herbs: 1 }).error,
    grant() {
      if (blocked) throw Error(blocked);
      const { error } = applyEquipmentChange(s, change);
      if (error) throw Error(error);
      settleResources(s, {}, { herbs: 1 });
      return "镇岳钟与一株灵草入囊。御使后守势卸力，反击稍弱。";
    },
  };
}

function notes(s: State): Consignment {
  const lesson = prepaidLesson(s, "guard");
  const active = s.journey.support === "guard";
  return {
    id: "qi-notes",
    name: "护身诀注本",
    kind: "功法",
    use: "须先学护身诀，心得二。成交即耗两株灵草研修一层，辅修时护体 +1。",
    fit: active
      ? "正用护身诀，研成便能护体。"
      : "研成后须在坊市换用护身诀。" +
        (s.journey.support ? "会替下现有辅修。" : ""),
    price: techniqueCosts.train.stones + 3,
    blocked: lesson.blocked,
    grant() {
      lesson.train();
      return (
        "耗两株灵草，护身诀已至熟练。" +
        (active ? "下场交锋护体 +1。" : "到坊市整备换用，方能增益护体。")
      );
    },
  };
}

function medicine(s: State, id: "clarity" | "healing"): Consignment {
  // This single dose is taken at the stall. Never consume a stored bottle.
  const dose = () => ({
    month: s.month,
    injury: s.injury,
    sense: s.sense,
    realm: s.realm,
    spirit: s.spirit,
    growth: {
      medicines: { ...s.growth.medicines, [id]: 1 },
      lastMedicineMonth: s.growth.lastMedicineMonth,
    },
  });
  const quote = dailyMedicineQuote(dose(), id);
  const capacity =
    controlCapacity(s.sense + quote.sense) - controlCapacity(s.sense);
  const clarity = id === "clarity";
  return {
    id: "qi-" + id,
    name: medicines[id].name,
    kind: "灵药",
    use: clarity
      ? "当场服下，神识最多 +2，三月内不能再服养神药。"
      : "当场服下，最多消去两层伤势，不耗年月。",
    fit: clarity
      ? quote.error
        ? "待药力可化时再服。"
        : "此刻可得神识 +" +
          quote.sense +
          (capacity ? "，御器容量 +" + capacity + "。" : "，御器容量不变。")
      : s.injury
        ? "可省静养" + quote.healed + "月。"
        : "眼下无伤，留钱备药更好。",
    price: retailPrices[id],
    blocked: quote.error,
    grant() {
      if (quote.error) throw Error(quote.error);
      const current = dose();
      const taken = applyDailyMedicine(current, id);
      if (taken.error) throw Error(taken.error);
      s.sense = current.sense;
      s.injury = current.injury;
      s.growth.lastMedicineMonth = current.growth.lastMedicineMonth;
      return clarity
        ? "服下清心丹，神识 +" +
            taken.sense +
            (s.sense === senseLimit(s.realm, s.spirit)
              ? "。炼气神识已满，可在坊市整备御器。"
              : "。第" + taken.nextUseMonth + "月药性散尽。")
        : "回春散化开，伤势 −" +
            taken.healed +
            "。" +
            (s.injury
              ? "尚须静养" + s.injury + "月。"
              : "伤口已合，可再动身。");
    },
  };
}

export function qiLots(s: State): Consignment[] {
  if (s.realm !== 0 || !s.qiJourney.volume) return [];
  const order = herbOrder(2)!;
  return [
    bell(s),
    notes(s),
    medicine(s, "clarity"),
    medicine(s, "healing"),
    {
      id: "qi-herbs",
      name: "灵草八株",
      kind: "灵药",
      use: "炼化晶髓需两株，另寻玉髓芝开炉还要四株。",
      fit:
        (s.journey.main === "spring"
          ? "长春守势可耗草回气。"
          : "还可循坡采药。") +
        "囊中已有" +
        s.herbs +
        "株。",
      price: order.cost.stones,
      blocked: quoteSettlement(s, {}, order.reward).error,
      grant() {
        const { error } = settleResources(s, {}, order.reward);
        if (error) throw Error(error);
        return "八株灵草入囊，现有" + s.herbs + "株。可留作炼药或研修。";
      },
    },
  ];
}

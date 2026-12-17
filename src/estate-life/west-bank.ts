import {
  formatResourceAmount,
  type ResourceAmounts,
  type Resource,
} from "../economy";
import type { State } from "../world";

// The last consignment settles the existing three-basket contract. Neither the
// clue nor reading it is a claim. Old saves without the rescue choice stay silent.
const crossings = {
  roots: {
    action: "rootFord",
    object: "篓底的青绳",
    image: "ziyun-root",
    clue: "青绳穿过一把白须，留了半指余地。守祠妖修当年教你的，正是这个护根结。药童挑开篱门。“祠下分来的苗就走这条浅汊。您也会打这个结？”",
    label: "结绳护根，踏浅汊送药",
    reward: { ward: 1 },
    receipt:
      "你照祠下的老法子结好三束药根，涉过浅汊。药童从河西圃里拔起一支竹签，背面正是缺的半枚朱印。岑霁把拼好的签压到秤盘上。掌柜一把一把往盘里添药，秤杆终于平了。药童塞给你一瓶丹药。“头一畦分株炼的，您收着。”",
  },
  supplies: {
    action: "poleFerry",
    object: "收签上的篙印",
    image: "medicine-tag",
    clue: "朱印旁有三道浅痕。你循着刻痕敲了三下，篱外有人撑船靠岸。“温蘅姑娘在渡口给伤者敷药那年，船家就立了规矩，三声篙响，见药便停。上来吧，河西还有一处小埠。”",
    label: "应篙声，乘药船直抵河西",
    reward: { healing: 1, stones: 8 },
    receipt:
      "药船穿过芦荡，停在药庐后窗下。药童把缺的半枚朱印从窗缝递出来。回庄时船家把两张签往秤旁一按。“掌柜的，河西也付过药钱。”药童抱住补齐的药包。岑霁将回春散和余下的工钱一并递给你。",
  },
} as const satisfies Record<
  string,
  {
    action: string;
    object: string;
    image: string;
    clue: string;
    label: string;
    reward: ResourceAmounts;
    receipt: string;
  }
>;

export type CrossingAction =
  (typeof crossings)[keyof typeof crossings]["action"];
export const crossingActions = Object.values(crossings).map(
  (entry) => entry.action,
);
export const isCrossing = (action: string): action is CrossingAction =>
  crossingActions.some((key) => key === action);

export function westBank(s: State) {
  const { work, completed } = s.estateLife;
  if (completed.escort || work?.kind !== "escort" || work.progress !== 2)
    return;
  const choice = s.adventure.rescueChoice;
  if (choice === "roots" || choice === "supplies") return crossings[choice];
}

export function crossingPay(reward: ResourceAmounts) {
  return Object.entries(reward)
    .map(([k, n]) => formatResourceAmount(k as Resource, n))
    .join("、");
}

import {
  formatResourceAmount,
  type ResourceAmounts,
  type Resource,
} from "../economy";
import type { State } from "../world";

// An old connection can resolve the final seal directly. Neither the
// clue nor reading it is a claim. Old saves without the rescue choice stay silent.
const crossings = {
  roots: {
    action: "rootFord",
    object: "篓底的青绳",
    image: "ziyun-root",
    clue: "青绳穿过一把白须，留了半指余地。守祠妖修当年教你的，正是这个护根结。药童挑开篱门。“祠下分来的苗就走这条浅汊。您也会打这个结？”",
    label: "借护根结，引药气合印",
    reward: { ward: 1, stones: 480 },
    receipt:
      "你以真元催动护根结，隔水唤醒了河西的同根苗。药童从河西圃里拔起一支竹签，背面正是缺的半枚朱印。岑霁把拼好的签压到秤盘上。掌柜一把一把往盘里添药，秤杆终于平了。药童塞给你一瓶丹药。“头一畦分株炼的，您收着。”",
  },
  supplies: {
    action: "poleFerry",
    object: "收签上的篙印",
    image: "medicine-tag",
    clue: "朱印旁有三道浅痕。你循着刻痕敲了三下，篱外有人撑船靠岸。“温蘅姑娘在渡口给伤者敷药那年，船家就立了规矩，三声篙响，见药便停。上来吧，河西还有一处小埠。”",
    label: "应篙声，循水破禁",
    reward: { healing: 1, stones: 480 },
    receipt:
      "第三声篙响，你循水声一指点破禁制。药船直入芦荡，停在药庐后窗下。药童把缺的半枚朱印从窗缝递出来。回庄时船家把两张签往秤旁一按。“掌柜的，河西也付过药钱。”药童抱住补齐的药包。岑霁将回春散和破禁的酬金一并递给你。",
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

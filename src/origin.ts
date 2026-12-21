import type { Path } from "./chapter";
import type { ResourceAmounts } from "./economy";
import type { State } from "./world";

// A childhood skill survives a change of manual. It never grants a technique.
export const origins = {
  wood: {
    name: "长春",
    craft: "识草",
    trail: "循叶香出雾",
    method: "medicine",
    route: "medicine",
    benefit: "辨影后守势卸力。凝元后可护根救人。",
    clue: "湿布上粘着几粒碎叶。捻开一闻，苦中带甜。",
    crossing: "泥里的鞋印兜了个圈，叶背的断茎却一路淌着甜汁。你循着那股苦甜味，找到了山祠。",
    remedy: "你把嫩叶揉进湿布，青瘴刚贴上布面便散了。",
    practice: [
      { name: "循根过涧", result: "草尖全朝一处倒，根须却横着爬过浅滩。你顺着根须踩上暗石，把药篓递给对岸的许照岚。" },
      { name: "辨香引泉", result: "风里那点苦甜味忽浓忽淡。你拨开水草，一线活水从石下冒出来。许照岚把空篓扣在泉边，篓底忽地一震。" },
    ],
  },
  sword: {
    name: "青锋",
    craft: "听风",
    trail: "听风穿雾",
    method: "ward",
    route: "wander",
    benefit: "守后反击截势。凝元后可追贼护渡。",
    clue: "你屈指一弹篓沿。回声里夹着一线细响，和风过剑脊时一样。",
    crossing: "脚印尽头，风声从身后折了回来。你侧身让过一股回风，循着那线细响，一步跨到祠前。",
    remedy: "你并指迎风，顺着风势吐尽一口气，肩背渐渐暖了。",
    practice: [
      { name: "弹石听隙", result: "你弹出一枚石子，听见两声脆响。第二声落下时，你并指从两道阵风间划过，石门开了一线。" },
      { name: "截风断环", result: "风声折返三次，石壁上的铜环也跟着转了三周。你在第四响前按住铜环，挡路的阵风倏然一停。" },
    ],
  },
} as const;

export function forestPass(path: Path, ready: boolean) {
  const origin = origins[path];
  return {
    ...origin,
    outcome: (ready ? "" : origin.remedy) + origin.crossing,
  };
}

export const originProspects = {
  sturdy: "根骨 8，可从蛇尾下夺回延寿活根，也能徒手扳开石缝取钥。",
  insightful: "悟性 8，研读至心得 3 可从泉底银纹悟分流法，日后救人兼截剑。",
  perceptive: "灵台清明，有效神识达 10 可辨泉底银纹，走通两关本路还能提前赴约。",
} as const;
export const originTalents = {
  sturdy: { months: 0, reward: {}, hint: "根骨 8 · 当月走完", result: "你提气赶在天黑前走完了这一段。" },
  insightful: { months: 1, reward: { stones: 4 }, hint: "悟性 8 · 灵石 +4", result: "你把沿途关窍画在路引背面，行脚商付了四枚灵石，照着拓了一份。" },
  perceptive: { months: 1, reward: { herbs: 1 }, hint: "灵台清明 · 灵草 +1，走通两关且有效神识达 10 可提前赴约", result: "石缝里一丝灵息轻轻一动。你扒开浮土，采得一株灵草。" },
} as const;

export function originPractice(s: Pick<State, "path" | "aptitude" | "qiJourney">) {
  const origin = origins[s.path], step = origin.practice[s.qiJourney.gates];
  if (!step) return;
  const talent = originTalents[s.aptitude];
  const reward: ResourceAmounts = talent.reward;
  return {
    route: origin.route,
    name: origin.name + " · " + step.name,
    months: talent.months,
    reward,
    hint: talent.hint + (talent.months ? " · 一月" : ""),
    result: step.result + talent.result,
  };
}

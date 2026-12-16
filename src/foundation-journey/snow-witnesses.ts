import type { State } from "../world";
import {
  snowHandedOver,
  snowHands,
  snowPouchAge,
  snowStitch,
  snowHealerArt,
  type SnowPull,
} from "./snow-reunion";

export function snowWitnesses(s: State, pull?: SnowPull, withJi = false) {
  const step = s.foundationJourney.sides.snow.step;
  if (
    s.foundationJourney.location !== "snow" ||
    s.foundationJourney.duel ||
    s.secretPact.site !== "away" ||
    step === 3
  )
    return [];
  const { watch, healer, watchArt } = snowHands(s);
  const later = snowHandedOver(s);
  const years = (snowPouchAge(s) ?? 0) >= 20 * 12;
  const stitch = pull && snowStitch(s);
  const gesture = step === 1 ? "rope" : step === 2 && withJi ? "bow" : "page";
  return [
    {
      id: "snow-jiheng",
      label: watch,
      speaker: watch,
      kind: "person" as const,
      x: 34,
      y: 44,
      foot: { x: 34, y: 86 },
      actor: later ? watchArt : `/art/reunions/ji-${gesture}.webp`,
      speech: later
        ? [
            "碑上写着全队撤回。可季衡留下的那张纸上，怎么只点了主门的人？",
            "我在上头接应。绳要是吃紧，你就拉两下。",
            "季衡留下的那卷里，西门一栏空着。如今总算试过了。",
          ][step]!
        : step === 0
          ? "碑上这四个字，是我回来后让人刻的。那天守主门的人都回来了。我以为西门也是。"
          : step === 1
            ? "来，绳给我。下头看不清就停，你喊一声，我在上边听着。"
            : "方才那一下，我在上头也觉着了。西门能接人。你写见证的时候，把我没来过这一句也写上。",
    },
    {
      id: "snow-wenheng",
      label: healer,
      speaker: healer,
      kind: "person" as const,
      x: 67,
      y: 62,
      foot: { x: 67, y: 89 },
      actor: snowHealerArt(s, pull),
      speech: stitch
        ? pull === "tight"
          ? stitch.stop
          : stitch.reply
        : later
          ? [
              "这是温蘅留下的诊页。抄到归队册上，这几行就剩了一个圈。",
              "绳头要留长些。这一句，温蘅在页脚写了两遍。",
              "这行小字是她家的门牌。温蘅留过话，摹副本时得遮起来。",
            ][step]!
          : step === 0 && years
            ? "慢着……这药囊还在？我都换了三回针匣了。来，帮我压一压诊页，别叫风卷走。"
            : step === 0
              ? "那年我用这本子记伤。你看，这几行名字抄到归队册上，就剩了一个圈。原页我一直带着。"
              : step === 1
                ? "纸给我吧，别带下去。你袖口要是湿透了，就上来换。手冻僵了，绳就在眼前也抓不住。"
                : "我的名字照写。这一行是她家的门牌。她还得在那儿过日子呢。",
    },
  ];
}

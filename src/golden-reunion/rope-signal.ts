import type { State } from "../world";
import { companionChronology } from "../golden-story/companion";
import { formatLifeMonths } from "../progression/cultivation";

export type RopeReply = "draw" | "ease";

// A later solo trip to the shoal and the invitation to the deep gallery are
// downstream of this meeting. Only her earlier surveys can inform this work.
export function suSounding(s: State) {
  const g = s.goldenStory,
    q = s.foundationJourney;
  const at = g.reunion.metAt,
    formed = g.companionGoldenAt;
  if (
    at === null ||
    formed === null ||
    g.companionConfirmedAt === null ||
    at < g.companionConfirmedAt ||
    g.companionConfirmedAt < formed ||
    at > s.month ||
    !g.companionLetters.includes(4) ||
    companionChronology(s)?.goldenAt !== formed
  )
    return;
  const months = at - formed;
  const elapsed = months
    ? "距她结丹已过 " + formatLifeMonths(months) + "。"
    : "她这个月才结丹。";
  // Freeze the technique at the meeting. Waiting between attempts cannot swap the signal.
  if (months >= 120) {
    const turns = q.heroine.map === "detour";
    const page = turns ? "绕开药舍的那段弯路" : "旧图上的公共干道";
    return {
      approach: "ward",
      reply: turns ? "ease" : "draw",
      elapsed,
      gesture: "她单手解开旧结，把尺递给你，又在绳尾打了两个小结。",
      proposal: turns
        ? "咱们当初给药舍绕了个弯。水路也能绕。你来稳浪？"
        : "你把水稳一稳，尺让我来读。我想试试这两个结。",
      assignment:
        "你稳住回流，我来量桩底。来，把绳搭在手上。隔着水也能听见的。",
      plan:
        "苏婉宁指过" +
        page +
        "，手指一折，把图上的两道水线比到绳上。你稳住回流，她放下双结尺。",
      sign: turns
        ? "两道绳结绷成了一线。石桩拦住了绳子，水尺还差半尺才能绕过弯。"
        : "她手里的两道绳结先后浮起。绳腹松松垮在水里，尺底正被拖离石桩。",
      success: turns
        ? "你放出半尺，苏婉宁捻住第二个结。水尺绕过桩脚，点进一汪静水。"
        : "你收紧半尺，苏婉宁指尖一弹。桩下的水深顺着绳子传到你掌心。",
      answer: turns
        ? "船能从这儿转弯了。咱们又绕出了一条路。"
        : "听见了？你手里那一下轻响，就是船底过桩的余量。",
      miss: turns
        ? "绳结卡在桩边，尺尖翘了起来。苏婉宁隔着水抖了抖绳头。「咱们得给它留个拐弯的地方。」"
        : "你再放半尺，水尺就飘过了石桩。苏婉宁收回湿绳。「这回绳都没绷直，量着的是水面。」",
    } as const;
  }
  return {
    approach: "survey",
    reply: "ease",
    elapsed,
    gesture: "她解开旧结，把尺交到你手里。手背上还托着一滴没洒的水。",
    proposal:
      "我来压浪。上回散功时，学会了一点一点地松手。你替我看水下的影子？",
    assignment: "你来看双影，我压住这阵浪。绳子的另一头，交给你了。",
    plan: "苏婉宁把尺交到你手里。她沿着尺绳一点点散开丹元，浪矮了半尺。水下露出两道影子。",
    sign: "她并起两指，浪头一寸寸变矮。绳结已勒进掌心，水尺悬在新水面上，尺影和倒影尚未相接。",
    success: "你放出半尺，尺尖点水，两道影子合成了一道。潮隙下显出一条灵脉。",
    answer: "瞧，还是这只手。如今连一滴水也能托住。",
    miss: "你又收紧半尺，水尺反倒悬得更高。苏婉宁仰头看着尺尖。「水落了，咱们的尺还在天上呢。」",
  } as const;
}

export function matchingSignal(s: State) {
  const r = s.goldenStory.reunion;
  if (r.stage !== "planned") return;
  const skill = suSounding(s);
  if (skill && skill.approach === r.approach) return skill;
}

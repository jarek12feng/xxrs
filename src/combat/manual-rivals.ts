import {
  mainCombatArt,
  manualArts,
  manuals,
  prepareManual,
  returnedForce,
  supportCombatArt,
  type MainForm,
  type ManualArt,
  type SupportForm,
} from "./manual-arts";
import type { Choice, style } from "./rival-style";
import type { Move } from "./types";

// A rival spends one point built by its own earlier exchanges. Only committed
// player actions inform the response. The medicine comes from its artifact.
export function supportSkill(book: SupportForm, attack: number): Choice {
  const id = supportCombatArt[book];
  const { after, move } = manualArts[id];
  const cast = prepareManual(id, { previous: after, tell: move, opponent: "human" }, attack, 0);
  const guard = book === "guard", herb = book === "herb";
  return {
    ...cast,
    tactic: "support",
    response: guard ? "strike" : herb ? "guard" : "discern",
    interruptible: true,
    spend: 1,
    invoke: herb,
    brokenPower: book === "lantern" ? 0 : cast.power,
    sign: guard ? "两重罡气将合，抢入接缝可破护身诀。"
      : herb ? "药香里藏着细针，护住气脉可断回流。"
      : "两束紫光正追着脚步，辨清灯芯可截断照夜篇。",
    score: v => {
      if (guard) return v.history === "ss" && v.remaining < .7 ? 125 : -1;
      if (herb) return v.pools.uses && v.remaining < .65 && v.history?.endsWith("d") ? 101 : -1;
      return v.history === "gg" ? 103 : -1;
    },
  };
}

const lessons = {
  blade: {
    follow: "pineVolley",
    response: "guard",
    lead: "剑尖斜挑，后剑紧跟前剑。",
    sign: "三点剑光错开，真锋隐在最后一点。",
  },
  spring: {
    follow: "springBloom",
    response: "strike",
    lead: "藤梢贴地卷来，根须尚浅。",
    sign: "根须抽出新芽，截断藤脉可阻回气。",
  },
  breath: {
    follow: "returnWave",
    response: "discern",
    lead: "双袖一拂，气刃绕开正面。",
    sign: "双掌虚合，正等你送劲过去。破开掌势可阻返震。",
  },
} as const;

// Only a committed setup advances focus. The opponent cannot see the
// player's pending command. Answering the tell can interrupt the release.
export function manualDuelist(base: ReturnType<typeof style>, main: MainForm, attack: number) {
  const lesson = lessons[main],
    spring = main === "spring",
    breath = main === "breath";
  const focus = breath ? 2 : 1;
  const cast = (id: ManualArt, previous: Move | "none", tell: Move) =>
    prepareManual(id, { opponent: "human", previous, tell }, attack, 0);
  const first = mainCombatArt[main];
  const follow = manualArts[lesson.follow];
  const skills: Choice[] = [
    ...(breath
      ? [
          {
            tactic: "probe",
            name: "抱元守一",
            response: "strike",
            power: -3,
            block: 3,
            cost: 0,
            gain: 1,
            sign: "双袖抱圆，正将一口气收拢。",
            score: (v) => (!v.pools.focus && v.pools.mana >= 4 ? 70 : -1),
          } satisfies Choice,
        ]
      : []),
    {
      ...cast(first, breath ? "guard" : "none", manualArts[first].move),
      tactic: breath ? "build" : "probe",
      response: lesson.response,
      sign: lesson.lead,
      gain: 1,
      invoke: spring,
      score: (v) =>
        v.pools.focus === focus - 1 && v.pools.mana >= 4 && (!spring || v.pools.uses >= 2) ? (breath ? 120 : 70) : -1,
    },
    {
      ...cast(lesson.follow, follow.after, follow.move),
      reflect: breath ? returnedForce : undefined,
      tactic: "finish",
      sign: lesson.sign,
      response: main === "blade" ? "discern" : "strike",
      spend: focus,
      interruptible: main !== "blade",
      invoke: true,
      score: () => 120,
    },
    ...base.skills
      .filter((s) => !["probe", "build", "finish", "rest"].includes(s.tactic))
      .map((s) => ({ ...s, gain: 0, invoke: false })),
    {
      tactic: "rest",
      name: spring ? "收藤调息" : breath ? "敛息" : "收剑调息",
      response: "strike",
      cost: 0,
      power: -3,
      restore: 2,
      sign: "对方收势回灵。",
      score: (v) => (v.pools.mana < 4 ? 65 : 0),
    },
    {
      tactic: "probe",
      name: manuals[main].basic,
      response: lesson.response,
      cost: 0,
      power: 0,
      restore: 1,
      score: () => 35,
    },
  ];
  return {
    technique: manuals[main].technique,
    color: manuals[main].color,
    skills,
    focus,
    focusName: breath ? "归息" : base.focusName,
    artifact: {
      ...base.artifact,
      uses: spring ? 2 : base.artifact.uses,
      hint: spring ? "两份药气，缚形、抽青各用一份" : follow.name + "时发动",
    },
  };
}

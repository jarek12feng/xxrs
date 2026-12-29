import type { Move } from "./types";
import type { TechniqueMove, TechniqueForm, TechniqueSource } from "./technique-move";
import type { Choice } from "./rival-style";

const halls = { jian: "hallSword", dan: "hallFlow" } as const;
const wells = { blade: "wellSword", spring: "wellRoot", breath: "wellAxis" } as const;
const cores = { blade: "coreSword", spring: "coreSeed", breath: "coreOrbit" } as const;

type Source = "太白剑经" | "双流养息诀" | "剑经分流" | "长春续脉" | "归元定枢" | "剑意金丹" | "生生金丹" | "混元金丹";
type Form = "blade" | "spring" | "breath";
type Lesson = {
  name: string;
  after: Move;
  move: Move;
  medium: string;
  herbs: number;
  main: Form;
  source: TechniqueSource & { technique: Source };
  form: TechniqueForm;
  setup: string;
  hint: string;
};
export const lineageArts = {
  hallSword: {
    name: "剑气归一",
    after: "guard",
    move: "strike",
    medium: "sword",
    herbs: 0,
    main: "blade",
    source: { technique: "太白剑经", school: "blade", color: "#c2ebff" },
    form: { gesture: "thrust", effect: "unite" },
    setup: "先守势蓄剑，待剑光合拢再抢攻",
    hint: "太白剑经 · 守后合剑破势，收剑迟，若扑空会遭重击",
  },
  hallFlow: {
    name: "双流合璧",
    after: "discern",
    move: "guard",
    medium: "spell",
    herbs: 0,
    main: "spring",
    source: { technique: "双流养息诀", school: "renew", color: "#82f3cd" },
    form: { gesture: "gather", effect: "twins" },
    setup: "先辨清流向，再合袖运转双流",
    hint: "双流养息诀 · 辨后合袖迎重击，一流卸力，一流反攻，不耗草也不回气",
  },
  wellSword: {
    name: "分水截流",
    after: "discern",
    move: "strike",
    medium: "sword",
    herbs: 0,
    main: "blade",
    source: { technique: "剑经分流", school: "blade", color: "#9ddcff" },
    form: { gesture: "thrust", effect: "divide" },
    setup: "先辨清两股回流交点，再递剑截流",
    hint: "剑经分流 · 辨后击中交点可分开来势，借剑护住侧身",
  },
  wellRoot: {
    name: "续脉还青",
    after: "strike",
    move: "guard",
    medium: "binding",
    herbs: 1,
    main: "spring",
    source: { technique: "长春续脉", school: "renew", color: "#b5ef88" },
    form: { gesture: "gather", effect: "vein" },
    setup: "先抢攻留痕，再沿断脉收势",
    hint: "长春续脉 · 攻后耗草 1 续脉，守住重击后回气，失手仍耗草",
  },
  wellAxis: {
    name: "井心定枢",
    after: "strike",
    move: "discern",
    medium: "spell",
    herbs: 0,
    main: "breath",
    source: { technique: "归元定枢", school: "spell", color: "#8be2fa" },
    form: { gesture: "release", effect: "axis" },
    setup: "先抢攻引动回流，再辨静止的阵心",
    hint: "归元定枢 · 攻后辨明虚实，定住回流，对傀儡和阵流尤为有效",
  },
  coreSword: {
    name: "霜影照锋",
    after: "guard",
    move: "discern",
    medium: "sword",
    herbs: 0,
    main: "blade",
    source: { technique: "剑意金丹", school: "blade", color: "#c1efff" },
    form: { gesture: "thrust", effect: "frost" },
    setup: "先守住中门，再分念御剑追影",
    hint: "剑意金丹 · 守后追斩真身，遇虚招剑光齐落，迎重击则丹锋散乱",
  },
  coreSeed: {
    name: "金莲破土",
    after: "discern",
    move: "strike",
    medium: "binding",
    herbs: 0,
    main: "spring",
    source: { technique: "生生金丹", school: "renew", color: "#ffdf85" },
    form: { gesture: "gather", effect: "lotus" },
    setup: "先辨出气机薄处，再催丹火生莲",
    hint: "生生金丹 · 辨后抢攻，破势时丹火催莲，不耗草，撑过本合才能回气",
  },
  coreOrbit: {
    name: "两仪回澜",
    after: "strike",
    move: "guard",
    medium: "spell",
    herbs: 0,
    main: "breath",
    source: { technique: "混元金丹", school: "spell", color: "#77eedd" },
    form: { gesture: "release", effect: "orbit" },
    setup: "先抢攻引出反扑，再守势转动两仪",
    hint: "混元金丹 · 攻后迎重击，以两重丹纹卸力回击，虚招无力可借",
  },
} as const satisfies Record<string, Lesson>;
export type LineageArt = keyof typeof lineageArts;
export function isLineageArt(id: string): id is LineageArt {
  return Object.hasOwn(lineageArts, id);
}

// Reading these three records neither grants a new item nor changes saved battles.
export function lineageAccess(s: {
  realm: number;
  journey: { branch: "none" | keyof typeof halls; rank: number };
  foundationJourney?: { inheritance: "none" | Form };
  daoLineage?: { form: Form };
}) {
  const { branch, rank } = s.journey;
  const well = s.foundationJourney?.inheritance;
  return {
    hall: rank && branch !== "none" ? halls[branch] : undefined,
    well: s.realm >= 1 && well && well !== "none" ? wells[well] : undefined,
    core: s.realm >= 2 && s.daoLineage ? cores[s.daoLineage.form] : undefined,
  };
}
export type LineageAccess = ReturnType<typeof lineageAccess>;
export function lineageReady(
  id: LineageArt,
  access: LineageAccess | undefined,
  main: string | null,
  active: boolean,
) {
  return (
    access?.core === id || (active && main === lineageArts[id].main && (access?.hall === id || access?.well === id))
  );
}
export function orbitReturn(incoming: number) {
  return Math.min(11, Math.floor(Math.max(0, incoming) * 0.5));
}
export function prepareLineage(
  id: LineageArt,
  tell: Move,
  array: boolean,
  damage: number,
  incoming: number,
  cost: number,
): TechniqueMove & { note: string } {
  const { name, form, source, move } = lineageArts[id];
  const hit = (power: number, block: number, note: string, heal = 0) => ({
    name,
    source,
    form,
    cost,
    power,
    block,
    note,
    heal,
  });
  const answered = move === tell;
  switch (id) {
    case "hallSword":
      return answered ? hit(7, -3, "两剑并作一线，直入中门，收势稍迟。") : hit(-4, -8, "剑锋合得太迟，肩头露空。");
    case "hallFlow":
      return answered ? hit(4, 5, "两股灵流错开，一股托住重劲，一股撞回。") : hit(-4, 1, "合袖只兜住一缕余风。");
    case "wellSword":
      return answered
        ? hit(3, 7, "剑指点在交汇处，两股来势贴身分开。")
        : hit(-3, -3, "逆流撞在剑脊上，剑尖偏了半寸。");
    case "wellRoot":
      return answered
        ? hit(-Math.ceil(damage * 0.45), 3, "断处接上，清气沿腕脉回流。", 13)
        : hit(-Math.ceil(damage * 0.5), 0, "断痕一错，药气散尽。");
    case "wellAxis":
      return answered
        ? hit(array ? 10 : 4, 5, array ? "井纹定住阵枢，灵元穿过阵眼。" : "石心不动，虚影从两侧滑过。")
        : hit(-3, -3, "错认了转动的枢影。");
    case "coreSword":
      return answered
        ? hit(Math.ceil(damage * 0.38), -2, "霜影分列，数道丹锋齐钉真身。")
        : hit(-6, -7, "剑影追空，反扑直入丹田。");
    case "coreSeed":
      return answered ? hit(2, 0, "丹火破土，莲心一缕金光回到胸前。", 8) : hit(-5, -3, "莲苞未开，丹火已散。");
    case "coreOrbit": {
      const force = answered ? orbitReturn(incoming) : 0;
      return force ? hit(force, force, "两重丹纹反转，借来劲回击。") : hit(-4, 0, "丹纹空转，无劲可借。");
    }
  }
}

// The NPC uses its own sect's name, tell and mana pool. No player progress
// or uncommitted action is available to this selector.
const rivalForms = {
  frost: {
    id: "coreSword",
    name: "霜痕追影",
    history: "gg",
    response: "discern",
    sign: "两行霜痕分开，雪屑只在一道剑影下扬起。辨清真锋可破。",
  },
  orbit: {
    id: "coreOrbit",
    name: "卸潮回澜",
    history: "ss",
    response: "discern",
    sign: "双掌一顺一逆，正等你再送一股力。辨清回流可破。",
  },
  axis: {
    id: "wellAxis",
    name: "墨枢锁步",
    history: "dd",
    response: "strike",
    sign: "八道墨线只差一笔，抢攻执笔的手可断阵。",
  },
  lotus: {
    id: "coreSeed",
    name: "凝露开莲",
    history: "gg",
    response: "guard",
    sign: "盘沿露珠已结成莲。守住迎面一击可截断回流。",
  },
} as const;
export type RivalForm = keyof typeof rivalForms;
export function lineageFinisher(key: RivalForm, focus: number, attack: number, cost: number): Choice {
  const f = rivalForms[key],
    art = lineageArts[f.id];
  const skill = prepareLineage(f.id, art.move, false, attack, 0, cost);
  return {
    tactic: "finish",
    name: f.name,
    form: art.form,
    cost,
    spend: focus,
    sign: f.sign,
    response: f.response,
    power: key === "orbit" ? 0 : skill.power,
    block: skill.block,
    heal: skill.heal,
    brokenPower: 0,
    reflect: key === "orbit" ? orbitReturn : undefined,
    interruptible: true,
    score: (v) => (v.history === f.history ? 130 : -1),
  };
}

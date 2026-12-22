import type { ArtContext, CombatArt } from "./arts";

export type Sign = "rain" | "edge" | "root";
export type Insight = Partial<Record<Sign, number>>;
export const signNames = { rain: "分雨", edge: "藏锋", root: "回生" };
type Form = {
  name: string;
  main: string;
  tool: "vial" | "sword";
  sign: Sign;
  art: CombatArt;
  hint: string;
  ready: (c: ArtContext) => boolean;
  hit: (
    damage: number,
    incoming: number,
    healing: number,
    extra: number,
    hp: number,
    max: number,
  ) => { damage: number; incoming: number; healing?: number; text: string };
};
const forms: Form[] = [
  {
    name: "孤锋",
    main: "blade",
    tool: "sword",
    sign: "edge",
    art: "swordRush",
    hint: "辨影后追剑，气势过半多削两成，半势以下多削五成。未击倒时多承伤。",
    ready: (c) => c.previous === "discern" && !c.swordPursuit,
    hit: (d, i, _, extra, hp, max) => {
      const desperate = hp * 2 <= max;
      return {
        damage: Math.floor(d * (desperate ? 1.5 : 1.2)) + extra,
        incoming: i + 4,
        text: desperate ? "半势以下，孤注一剑，剑光直透中门。" : "循虚影追入，收剑露出空门。",
      };
    },
  },
  {
    name: "回澜剑",
    main: "blade",
    tool: "vial",
    sign: "rain",
    art: "swordRush",
    hint: "守后追剑，借瓶中回流卸力反击，少一成剑势。",
    ready: (c) => c.previous === "guard" && !c.swordPursuit,
    hit: (d, i, _, extra) => ({
      damage: Math.floor(d * 0.9),
      incoming: i - 8 - extra,
      text: "剑走回弧，瓶中水气卷走反震。",
    }),
  },
  {
    name: "枯荣",
    main: "spring",
    tool: "vial",
    sign: "root",
    art: "vialStream",
    hint: "辨影后运瓶，溢出的回气化为荆刺反击。仍耗一株草。",
    ready: (c) => c.previous === "discern",
    hit: (d, i, h, extra, hp, max) => {
      const overflow = hp > i ? Math.max(0, Math.floor(h - (max - hp + i))) : 0;
      return {
        damage: d + (overflow ? overflow * 2 + extra : 0),
        incoming: i,
        text: overflow ? "药气满溢，青刺沿瓶口倒卷。" : "药气尽数回身，瓶口没有抽芽。",
      };
    },
  },
  {
    name: "棘刃",
    main: "spring",
    tool: "sword",
    sign: "edge",
    art: "springBind",
    hint: "抢攻后借伤口或石隙里的剑痕催藤，藤上生刃，牵制减弱。仍耗一株草。",
    ready: (c) => c.previous === "strike" && (c.opponent !== "array" || !!c.exposedRoots),
    hit: (d, i, _, extra) => ({ damage: d + 10 + extra, incoming: i + 4, text: "剑痕里抽出青藤，藤刺沿着裂口扎深了几分。" }),
  },
  {
    name: "分雨斩",
    main: "breath",
    tool: "sword",
    sign: "rain",
    art: "qiWave",
    hint: "守后以剑引气刃，遇虚招分斩两侧。重压下剑气难分。",
    ready: (c) => c.previous === "guard" && c.tell === "discern",
    hit: (d, i, _, extra) => ({
      damage: Math.floor(d * 1.35) + extra,
      incoming: i + 2,
      text: "剑尖分开两道气刃，虚实两影同时散去。",
    }),
  },
  {
    name: "纳川",
    main: "breath",
    tool: "vial",
    sign: "root",
    art: "qiWave",
    hint: "守后迎重压放气刃，以瓶吞劲。舍两成攻势卸去重压，站稳后回气。",
    ready: (c) => c.previous === "guard" && c.tell === "guard",
    hit: (d, i, _, extra) => ({
      damage: Math.floor(d * 0.8),
      incoming: i - 11,
      healing: 5 + extra,
      text: "瓶口收住乱气，一股暖流沿腕脉回转。",
    }),
  },
];

export function learnedForm(main: string | null, tool: string, insight?: Insight) {
  return insight && forms.find((f) => f.main === main && f.tool === tool && insight[f.sign]);
}
export function activeForm(c: ArtContext, id: CombatArt) {
  if (!c.mainActive || !c.insight) return;
  const form = learnedForm(c.main, c.tools.find((t) => t === "sword" || t === "vial") ?? "", c.insight);
  if (form?.art === id && form.ready(c)) return form;
}

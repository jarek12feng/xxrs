import type { Move } from "../combat";
import { realmPrice } from "../economy/realm";
import { formatStones, stoneBalanceLimit } from "../economy/stones";
import type { State } from "../world";
import { masters, type Master } from "./masters";
import type { Bout } from "./shadow-duel";

export const shadowGoals = {
  escort: {
    name: "护送药童",
    action: "替他挡招",
    hint: "分担两击，胜时留四成气势。挡招须破招，自己多受一击，守势可卸力。",
    end: "药童从阵石后探头，抱着药箱跑出了阵。",
  },
  herbs: {
    name: "保全药篓",
    action: "分神收药",
    hint: "分神少削势，破招后封存一株，守后辨影可封两株。保住两株再胜。",
    end: "篓口扎紧了。掀开湿布，两株药苗都还带着露。",
  },
  rush: {
    name: "限合破阵",
    action: "冒险蓄锋",
    hint: "蓄锋时多受伤、少削势。接连破两招才能放锋，反击或术法放锋更强。",
    end: "阵门将闭，一线锋芒从门缝里贯了出去。",
  },
} as const;
const seaGoals = {
  escort: { ...shadowGoals.escort, name: "护持渡船", action: "替渡船挡招", end: "潮印落在船尾三尺外。最后一篙点下，船已过堤。" },
  herbs: { ...shadowGoals.herbs, name: "抢救潮生灵草", action: "分神封根", end: "你翻开封好的两团海泥，草根上还挂着水珠。" },
  rush: shadowGoals.rush,
};
const gateGoals = {
  escort: { ...shadowGoals.escort, name: "接引归舟", action: "替归舟挡印", end: "山河印落下前，最后一艘归舟穿过了界隙。" },
  herbs: { ...shadowGoals.herbs, name: "保住两岸灵根", action: "隔界护根", end: "印影散尽。两株灵草扎进断脉，两岸的泉眼重新出了水。" },
  rush: shadowGoals.rush,
};
// A remembered master's trial keeps the stakes of that encounter even after a breakthrough.
export const goalsFor = (foe: string) => foe === "seal" ? gateGoals : foe === "gu" ? seaGoals : shadowGoals;

export type ShadowGoal = keyof typeof shadowGoals;
export type ShadowVow = {
  goal: ShadowGoal;
  month: number;
  turns: number;
  hp: number;
  maxHp: number;
  herbs: number;
};
export type Challenge = { goal: ShadowGoal; count: number; charged: boolean; note: string };
export function rushLimit(foe: string) {
  return foe === "seal" ? 6 : 5;
}
export function validVows(vows: ShadowVow[], foe: Master, month: number) {
  return (
    Array.isArray(vows) &&
    vows.length > 0 &&
    vows.length <= 3 &&
    vows.every(
      (v) =>
        v &&
        typeof v === "object" &&
        Object.keys(v).length === 6 &&
        typeof v.goal === "string" &&
        Object.hasOwn(shadowGoals, v.goal) &&
        [v.month, v.turns, v.hp, v.maxHp, v.herbs].every(Number.isSafeInteger) &&
        v.month >= 0 &&
        v.month <= month &&
        v.hp > 0 &&
        v.hp <= v.maxHp &&
        v.turns >= 1 &&
        v.turns <= 10 &&
        v.herbs >= 0 &&
        v.herbs <= 3 &&
        (v.goal !== "rush" || (v.turns >= 2 && v.turns <= rushLimit(foe))) &&
        (v.goal !== "escort" || v.hp * 5 >= v.maxHp * 2) &&
        (v.goal !== "herbs" || v.herbs <= 1),
    ) &&
    new Set(vows.map((v) => v.goal)).size === vows.length
  );
}
export function canCommit(r: Bout) {
  const c = r.challenge;
  if (!c || c.charged || r.outcome !== "ongoing") return false;
  if (c.goal === "rush") return !c.count && r.battle.turn + 1 < rushLimit(r.foe);
  return c.count < 2 && (c.goal !== "herbs" || r.herbs > 0);
}
export function goalEffect(
  c: Challenge | undefined,
  commit: boolean,
  move: Move,
  art: boolean,
  answered: boolean,
) {
  if (!c) return;
  const phase = "exchange" as const;
  const note = "";
  if (c.charged && answered) return { phase, note, damage: move === "strike" || art ? 34 : 16, incoming: 0 };
  if (!commit) return;
  if (c.goal === "escort") return { phase, note, damage: 0, incoming: move === "guard" ? 2 : 7 };
  if (c.goal === "herbs") return { phase, note, damage: -10, incoming: 0 };
  return { phase, note, damage: -12, incoming: 5 };
}

// Each goal is a separate simulation. Stored herbs come from the three lent by the array,
// after the turn's actual healing/art cost, and cannot pay for a later spell.
export function goalProgress(
  r: Bout,
  commit: boolean,
  move: Move,
  answered: boolean,
  remaining: number,
  swept: boolean,
) {
  const c = r.challenge;
  if (!c) return;
  const next = { ...c, charged: false, note: "" };
  if (c.charged) {
    next.note = answered ? "放锋贯阵" : "锋芒散尽";
    if (answered) next.count++;
  } else if (commit) {
    if (!answered) next.note = "失手，未能分心";
    else if (c.goal === "escort") {
      next.count += swept ? 2 : 1;
      next.note = r.foe === "seal" ? "截下山河印" : r.foe === "gu" ? "挡下潮印" : swept ? "一击护他出阵" : "挡下飞石";
    } else if (c.goal === "herbs") {
      const pair = swept || (r.previous === "guard" && move === "discern");
      const saved = Math.min(remaining, 2 - c.count, pair ? 2 : 1);
      next.count += saved;
      next.note = saved ? "封存 " + saved + " 株" : "灵草已耗尽";
    } else {
      next.charged = true;
      next.note = "锋藏袖底";
    }
  }
  return next;
}

export function goalResult(r: Bout) {
  const c = r.challenge;
  if (!c) return "";
  if (r.outcome === "loss") return "阵影未破";
  if (c.goal === "escort") {
    if (c.count < 2) return "只挡下 " + c.count + " / 2 击";
    if (r.battle.hp * 5 < r.battle.maxHp! * 2) return "气势不足四成";
  } else if (c.goal === "herbs") {
    if (c.count < 2) return "只保住 " + c.count + " / 2 株";
  } else {
    if (r.battle.turn > rushLimit(r.foe)) return "阵门已闭";
    if (!c.count) return "未能放锋";
  }
  return "";
}
export function goalReward(s: State, foe: Master) {
  const amount = Math.min(stoneBalanceLimit - s.stones, realmPrice(6, masters[foe].realm));
  return { amount, label: amount ? "灵石 +" + formatStones(amount) : "灵石已满" };
}

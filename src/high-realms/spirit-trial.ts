import type { State } from "../world";
import type { CombatAdjustment } from "../combat";
import { learned } from "../insights/lessons";

// Each sign has a real and reflected source. Read the already rolled
// exchange. Declining the wager leaves every regular combat move intact.
const tests: Record<string, [string, string, string, string, string]> = {
  jade: ["inkstone", "墨峰", "水面", "水下", "循砚底焦痕，压住沉下去的一峰"],
  sky: ["shuttle", "剑痕", "迎光", "背光", "剑光只是虚影，循背光一痕穿隙"],
  disk: ["starRuins", "铁环", "先鸣", "后鸣", "内环慢一刻，截住后声"],
  twin: ["starRuins", "侧盘", "顺转", "逆转", "扣住逆转的侧盘"],
  frost: ["palace", "霜花", "向阳", "背阴", "莲根不见日光，取背阴一枝"],
  etch: ["forge", "炉纹", "泛红", "泛青", "余火泛红，青纹里才有雷声"],
  jadeGuard: ["undercurrent", "蛟鳞", "随潮", "逆潮", "循回水折返，掀起逆鳞"],
  inverted: ["starSea", "星贝", "向日", "背日", "翻看背日的星谱"],
  bone: ["skyWall", "剑痕", "深陷", "浅浮", "循浅痕贴影错身"],
  spine: ["thunderWell", "雷线", "外放", "内收", "循倒响引雷归心"],
  threshold: ["lastStep", "脚印", "快半拍", "慢半拍", "避开抢在前面的脚步"],
};
export function spiritTrial(s: State, key: string, roll: number) {
  const row = tests[key];
  if (!row || !learned(s, row[0])) return;
  const [, thing, falseSign, trueSign, rule] = row;
  const left = roll % 2 === 0;
  return {
    tell:
      thing +
      " · 左" +
      (left ? trueSign : falseSign) +
      "，右" +
      (left ? falseSign : trueSign),
    rule,
    branches: ([true, false] as const).map((side) => {
      const hit = side === left;
      const adjustment: CombatAdjustment = {
        phase: "exchange",
        damage: hit ? 50 : -30,
        incoming: hit ? -25 : 35,
        note: hit ? thing + "·借势反震" : thing + "·误中虚影",
      };
      return {
        id: side ? "traceLeft" : "traceRight",
        name: "引" + (side ? "左" : "右") + thing,
        hit,
        adjustment,
      };
    }),
  };
}

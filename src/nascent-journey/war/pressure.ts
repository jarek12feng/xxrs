import { rivalResponses, rivalUnderPressure } from "../../combat";
import { gateBeat, breakSeal, type MasterBeat } from "../../field-signs/master-beats";
import type { BattleState, Move } from "../../combat";
import type { State } from "../../world";
import { heChongArt } from "../../secret-pact/practice";
import { lastStand, answerLastStand } from "./last-stand";
import type { Field } from "./record";

interface Pressure {
  response: Move;
  sign: string;
  counter?: true;
  seal?: MasterBeat;
  /** Result text for interrupting a last stand, never shown before answering. */
  broken?: string;
}

const tide: Record<Move, string> = {
  guard: "石屑从脚边跳起，浪脊已经高过了头顶。",
  strike: "潮头刚落，对方手肘抬高，肋下漏了一线。",
  discern: "三道身影掠过水面，只有一道踩出了涟漪。",
};
const frost: Record<Move, string> = {
  guard: "四周霜柱同时向内倾倒，脚下的冰面在响。",
  strike: "霜刃全钉在了地上，纪闻霜拔刀时肩头一沉。",
  discern: "冰棱映出六张脸，只有一处呵出了白气。",
};
const seal: Record<Move, string> = {
  guard: "大印还在半空，脚下的门石已陷下三寸。",
  strike: "沈渡虚抬手召印，胸前那道金纹断开了。",
  discern: "门里门外各有一方大印，只有一方落着灰。",
};

// Recompute from the committed exchange only. The same position must telegraph
// the same opening after a reload, regardless of which button is hovered.
export function pressure(
  s: State,
  field: Field,
  b: BattleState,
  hp: number,
  enemy: number,
  usual: Move,
  previous?: Move,
): Pressure {
  if (field === "inviteQue" || field === "inviteRiser") {
    const que = field === "inviteQue";
    const response = !que && previous ? rivalResponses.draw[previous] : usual;
    const sign = que ? {
      strike:"刀尚在鞘，阙行舟用拇指去挑绳结，胸口空了半尺。",
      discern:"鞘里连响两声，只有后一道刀风卷起了水珠。",
      guard:"刀背贴着潮头压来，整座石台猛然一沉。",
    } : tide;
    return {response,sign:(que && previous ? "莫重招。" : "") + sign[response]};
  }
  if (field === "he" && b.turn === 1 && s.conclave.rival?.wick?.choice === "teach")
    return {response:"discern",sign:"回灯式。贺崇左手托住剑影，灯焰只在右边颤了一下。"};
  const ice = field === "valley" || field === "trialBank" || field === "inviteJi";
  const siege = field === "siege" || field === "inviteShen";
  const signs = siege ? seal : ice ? frost : tide;
  if(siege && b.turn % 3 === 2){
    const window=gateBeat(b.turn,b.enemy*2<=enemy);
    return { response:window.move, sign:window.title+"。"+window.tell, seal:window };
  }
  if (field === "he" && b.turn === 2) {
    const art = heChongArt(s);
    if (art === "wind")
      return {
        response: "discern",
        sign: "回风扣。中路忽然一轻，两股风各裹着一道剑影，只有左边溅起了水。",
      };
    if (art === "cord")
      return {
        response: "guard",
        sign: "悬鞘式。贺崇左手一绞，剑鞘缠住了缆索，脚下整条石阶都掀了起来。",
      };
  }

  // Only the rush at mid-bout can be turned back. A decisive read returns
  // the blow. Bracing instead buys the next exchange at the cost of damage.
  if (b.turn === (siege ? 4 : 3) && b.hp * 5 <= hp * 2) {
    const hidden = b.enemy * 5 >= enemy * 2 || b.hp * 4 <= hp || ice;
    const sign = siege
      ? hidden
        ? "两方大印一齐压落，只有一方在门上投下了影子。"
        : "沈渡虚双手催印，护心的金纹尽数离身。"
      : ice
        ? "纪闻霜连人带冰撞来，只有一道倒影还在喘息。"
        : hidden
          ? "两道剑光贴面而来，只有一道带着潮声。"
          : "对方追出半步，剑尖逼近咽喉，胸前已无遮拦。";
    return { response: hidden ? "discern" : "strike", sign, counter: true };
  }

  // The three seals, He Chong's learned technique and the mid-bout reversal
  // have their own stakes. Never replace them when both fighters are low.
  if (b.turn > 0 && rivalUnderPressure(b.enemy, enemy))
    return lastStand(field, previous, usual);

  let response = usual;
  if (b.turn === 1 && b.hp * 100 <= hp * 78 && field !== "inviteJi" && field !== "inviteGu") {
    // The opponent presses an early advantage instead of resetting.
    response = ice ? "discern" : siege ? "strike" : "guard";
    return { response, sign: "对方紧跟一步。" + signs[response] };
  }
  if (b.turn >= 2 && b.enemy * 2 <= enemy && b.hp * 2 > hp) {
    response = ice ? "guard" : siege ? "strike" : "discern";
    return { response, sign: "对方退了半步。" + signs[response] };
  }
  return { response, sign: signs[response] };
}

export function answerPressure(p: Pressure, move: Move, turn: number) {
  if (p.seal) return breakSeal(p.seal,move);
  if (p.broken) return answerLastStand(p.response, move, p.broken);
  if (p.counter) {
    if (move === p.response)
      return { damage: 30, incoming: -18, note: "你借来势反送一击。" };
    if (move === "guard")
      return { damage: -22, incoming: -32, note: "你让出半步，卸去冲势。" };
    if (move === "discern")
      return {
        damage: -40,
        incoming: 6,
        note: "你分神去寻虚影，正面的劲力已到胸前。",
      };
    return { damage: -12, incoming: 6, note: "你一击扑空，后劲撞上肩头。" };
  }
  if (move !== p.response && turn > 0)
    return { damage: -10, incoming: 5, note: "慢了一拍，余劲未卸。" };
}

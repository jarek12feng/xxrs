import { qiRouteCount } from "../qi-journey/preparation";
import type { State } from "../world";

export const windLineDamage = 30;
const arts = ["windLine", "exposeGate"] as const;
export const isFlowArt = (action: string) => arts.some((art) => art === action);
export const flowMoves = ["guardFlow", "readFlow", "breakFlow", ...arts] as const;
type FlowMove = (typeof flowMoves)[number];
export const isFlowMove = (action: string): action is FlowMove => flowMoves.some((move) => move === action);
export const isFlowAction = (action: string) => action === "withdrawFlow" || isFlowMove(action);

function usedRope(s: State) {
  const a = s.adventure;
  return a.step === "done" && a.method === "guide" && a.rescueChoice !== "legacy";
}

export function windLead(s: State) {
  if (s.qiJourney.narrative.pursuit === "returned") return "卢雁回赠的绳结一动，你听出了风口。";
  if (s.social.gender !== "male" || s.path !== "sword") return "";
  if (usedRope(s)) return "山祠救人时，归绳也是这样颤了两下。";
  return qiRouteCount(s, "sect") ? "和山场试刀时一样，风声里藏了一拍。" : "";
}

function gateLead(s: State) {
  if (s.qiJourney.narrative.pursuit === "reclaimed") return "从段厉手中讨回的札记，末页圈出的正是这道暗槽。";
  if (s.social.gender !== "male" || s.aptitude !== "perceptive") return "";
  if (usedRope(s) && s.qiJourney.traces?.includes("splitCone")) return "和山祠断门一样，明劲过后还有一道暗劲。";
  return qiRouteCount(s, "wander") ? "古阵里见过这种双影，真门落在暗处。" : "";
}

// The two openings are situational. The usual guard/read/break solution stays intact.
/** A trained recovery needs a real prior setback. No effect on an unhurt crossing. */
export function flowRecovery(s: State, expected?:string) {
  const p = s.secretPact, h = p.hazard, main = s.journey.main;
  if (!h || h.hp >= 100 || !main || !s.growth.training[main]) return;
  const tactic = main === "blade" && (expected === "breakFlow" || expected === "guardFlow")
    ? ["剑锋挑开余劲",12] as const
    : main === "spring" && expected === "guardFlow" ? ["回春护脉",16] as const
    : main === "breath" && expected === "readFlow" ? ["分念引回散气",12] as const : undefined;
  if (tactic) return {name:tactic[0], hp:Math.min(100-h.hp,tactic[1])};
}
export function flowArt(s: State) {
  const p = s.secretPact,
    h = p.hazard;
  if (!h || p.site !== "zhaoxuan") return;
  if (p.trial === "crossing" && p.preparation === "light" && !h.turn && !h.progress) {
    const lead = windLead(s);
    if (lead)
      return {
        action: "windLine" as const,
        label: "听风 · 迎风引绳落钉",
        detail:
          lead +
          `护体 −${windLineDamage}，让叶照钉稳退路。` +
          (s.qiJourney.vaultFind === "cutPin" ? "贺崇若拔剑，可借钉救人截剑。" : "争宝时仍可借力。"),
        advance: 1,
        damage: windLineDamage,
        text: `你迎风踏出半步，肩上一沉。绳头一颤，再一颤。“这里！”叶照循声落钉，归绳绷直，贺崇攀绳过了第一道风。护体 −${windLineDamage}，阵钉已稳。`,
      };
  }
  const entering = p.trial === "crossing" && h.progress === 1;
  const leaving = (p.trial === "escape" || p.trial === "stabilize") && h.progress < 2;
  if (entering || leaving) {
    const lead = gateLead(s);
    if (lead)
      return {
        action: "exposeGate" as const,
        label: s.qiJourney.narrative.pursuit === "reclaimed" ? "石涧札记 · 勘破重门" : "灵台清明 · 勘破重门",
        detail: lead + (entering ? "绕过假门，带两人直抵内室。" : "循暗劲踏出阵门，走完余下归路。"),
        advance: 3 - h.progress,
        damage: 0,
        text: entering
          ? "你把归绳往暗处一送。眼前的石门碎成两道虚影，绳头落上了内室石阶。"
          : "你合眼等那股暗劲扫过脚背，朝来处跨了一步。身后石门轰然合拢，落下的却只有一片光影。",
      };
  }
}

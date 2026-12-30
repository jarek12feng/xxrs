import { hasEquippedRelic } from "./equipment";
import type { State } from "./world";
import { cultivationStageIndex } from "./progression";
import { mainTraining } from "./growth";

export interface OpponentRealm {
  realm: 0 | 1 | 2 | 3;
  stage: number;
}
const stages = ["前期", "中期", "后期", "圆满"];
export const opponentRealmName = (enemy: OpponentRealm) =>
  `${enemy.realm === 3 ? "元婴" : enemy.realm === 2 ? "金丹" : enemy.realm === 1 ? "筑基" : "炼气"}${stages[enemy.stage]}`;

export const majorRealmLead = (s: Pick<State, "realm">, enemy: OpponentRealm) =>
  Math.max(0, s.realm - enemy.realm);

// These are earned capabilities, not extra rewards or a random chance to ignore a realm.
export function realmPressure(
  s: State,
  enemy: OpponentRealm,
  cooperation = false,
) {
  const playerStage = cultivationStageIndex(s);
  const gap =
    enemy.realm > s.realm
      ? 4 + enemy.stage
      : enemy.realm < s.realm
        ? 0
        : Math.max(0, enemy.stage - playerStage);
  const methods: string[] = [];
  if (
    s.realm === 1 &&
    s.foundationJourney.inheritance !== "none" &&
    s.journey.main === s.foundationJourney.inheritance &&
    mainTraining(s) === 2
  )
    methods.push("沉井传承与主修相合");
  if (hasEquippedRelic(s, 2))
    methods.push("二阶灵器");
  if (s.high && s.realm >= 2 && s.high.focus >= 2) methods.push("两重推演");
  if (cooperation) methods.push("道侣合力");
  const uncovered =
    enemy.realm > s.realm ? gap : Math.max(0, gap - methods.length);
  const lead = majorRealmLead(s, enemy);
  return {
    gap,
    methods,
    uncovered,
    damageFactor: Math.pow(0.65, uncovered),
    incomingExtra: uncovered * 8,
    description: lead ? `${opponentRealmName(enemy)}。你高出${["", "一", "两", "三"][lead]}个大境界，对方压不住你的灵息。`
      : `${opponentRealmName(enemy)}。${gap ? `高出${enemy.realm > s.realm ? "一个大境界" : `${gap}个小境界`}；${methods.length ? methods.join("、") + "支撑越阶" : "尚无越阶机缘"}。${uncovered ? `尚有境界压制：伤害降至 ${Math.round(Math.pow(0.65, uncovered) * 100)}%，承伤 +${uncovered * 8}。` : "已能抵住境界压制，仍须应对招式。"}` : "没有境界压制，胜负取决于构筑与应对。"}`,
  };
}

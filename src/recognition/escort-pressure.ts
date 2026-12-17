import { cartHelp, forkArrival } from "../arena/cart-banner";
import type { State } from "../world";
import { herbMarten } from "../qi-journey/herb-marten";
import { majorRealmLead } from "../realm-pressure";
import { realmStageLabel } from "../progression";
import type { RecognitionAction } from "./rules";

/** Only the optional mountain escort uses this encounter. The original trial remains a fight. */
export function escortPressure(s: Pick<State, "realm">) {
  if (!majorRealmLead(s, herbMarten)) return null;
  if (s.realm === 1) return {
    action: "放开筑基灵息",
    outcome: "你放开灵息，篓绳齐齐一振。逐香灵貂缩回前爪，退到草间。背药的少年松开手，篓子在肩头稳稳当当。",
  };
  if (s.realm === 2) return {
    action: "以丹元护住全队",
    outcome: "丹元从队首铺到队尾。逐香灵貂还没跃上山道，便转身钻进草里。末尾的药工隔着山弯喊道：“这边也没风了！”",
  };
  return {
    action: "分念照看山口",
    outcome: "你在山口照看药队，神念已随篓铃越过前坡。逐香灵貂转身退开，药队一路穿过林间。",
  };
}

export function escortPassage(before: State, after: State, action: RecognitionAction) {
  const pressure = escortPressure(before);
  if (!("tier" in action) || action.tier !== 0 || action.method !== "skill" ||
      !pressure || after.status !== "alive" || after.pending || after.social.scene ||
      after.month !== before.month + 1 || after.stones <= before.stones) return;
  return { realm: after.realm, gender: after.social.gender, cultivation: realmStageLabel(after), outcome: pressure.outcome + (cartHelp(before) === "fork" ? forkArrival : "") };
}

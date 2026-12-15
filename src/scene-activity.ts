import { nascentJourneyBusy } from "./nascent-journey/state";
import { nascentActive } from "./nascent-soul/rules";
import { qiNarrativeActive, qiNarrativeBattle } from "./qi-journey/narrative";
import { pactActivity } from "./secret-pact/state";
import type { State } from "./core";
export type EncounterOwner =
  "nascentJourney" | "lizhao" | "nascent" | "qi" | "road" | "foundation" | "contest" | "golden" | "sea" | "conclave";
/** Read-only ownership shared by navigation and feedback. Not command authorization. */
export function combatOwner(s: State): EncounterOwner | "arena" | null {
  if (s.itemGrowth?.golden?.duel) return s.lizhao.location === "harbor" ? "lizhao" : "sea";
  if (s.itemGrowth?.trial) return "foundation";
  if (s.spirit?.trial) return s.spirit.trial.source === "well" ? "foundation" : "sea";
  if (nascentActive(s)) return "nascent";
  if (s.lizhao.duel) return "lizhao";
  if (qiNarrativeBattle(s)) return "qi";
  if (s.secretPact.hazard) return "foundation";
  if (s.conclave.duel) return "conclave";
  if (s.outerSea.duel) return "sea";
  if (s.goldenCore.duel) return "golden";
  if (s.sectContest.duel) return "contest";
  if (s.foundationJourney.duel) return "foundation";
  if (s.qiJourney.duel) return "qi";
  if (s.expedition.duel) return "road";
  if (s.social.arena.duel) return "arena";
  return null;
}
/** Local bouts own their own receipts, but share the full-screen combat layout. */
export function usesCombatLayout(s: State) {
  const owner = combatOwner(s);
  return (!!owner && owner !== "arena") || !!s.nascentJourney.people?.duel || !!s.nascentJourney.ruan?.duel || !!s.nascentJourney.war?.fight || !!s.nascentJourney.fourth?.duel ||
    s.nascentJourney.starRecovery?.fight?.mode === "spar";
}
export function sceneOwner(s: State): EncounterOwner | null {
  if(nascentJourneyBusy(s))return "nascentJourney";
  if(s.qiJourney.cultivation?.work)return "qi";
  if(s.treasures.auction?.entered && !s.treasures.auction.closed)return s.treasures.auction.venue === "golden" ? "sea" : s.treasures.auction.venue === "market" ? "road" : "foundation";
  if (s.itemGrowth?.golden?.duel) return s.lizhao.location === "harbor" ? "lizhao" : "sea";
  if (s.itemGrowth?.trial) return "foundation";
  if (s.spirit?.trial) return s.spirit.trial.source === "well" ? "foundation" : "sea";
  if (s.lizhao.location !== "away" || s.wayfaring.passage?.route.startsWith("lizhao:")) return "lizhao";
  if (nascentActive(s) || (s.realm === 3 && s.nascentSoul.ability !== "done")) return "nascent";
  if (qiNarrativeActive(s)) return "qi";
  if (pactActivity(s.secretPact) || s.secretPact.site === "zhaoxuan" || s.secretPact.site === "brokenStele") return "foundation";
  if (s.wayfaring.trip) return "foundation";
  if (s.wayfaring.passage)
    return s.wayfaring.passage.route.startsWith("sea:") ? "sea" : "conclave";
  const combat = combatOwner(s);
  if (combat && combat !== "arena") return combat;
  if (s.realm >= 2 && s.conclave.location !== "away") return "conclave";
  if (s.realm >= 2 && s.outerSea.location === "guild") return "sea";
  if (s.realm >= 2 && s.outerSea.location === "ruins") return "sea";
  if (s.realm === 1 && s.sectContest.stage === "entered") return "contest";
  if (s.realm === 1 && s.goldenCore.expedition !== "idle") return "golden";
  if (s.realm === 0 && s.qiJourney.node) return "qi";
  return null;
}
/** Places where a monthly activity must wait for an explicit player response. */
export function activityInterruption(s: State, options: { allowWhileMoored?: boolean; allowNascentJourney?: boolean } = {}): string {
  if (s.status !== "alive") return "此生已结束，可读取进度或回看履历";
  if (s.qiJourney.cultivation.work) return "先完成眼前行功、炼丹或师门事务，也可就眼前之事收手";
  if (s.pending || s.social.scene) return "先回应眼前的事件，再继续修行";
  if (!options.allowNascentJourney && nascentJourneyBusy(s)) return "先在元婴行旅现场收念返航，再安顿修行";
  if (combatOwner(s)) return "当前交锋尚未结束，请先了结此番交锋，或循现场退路撤离";
  if (s.wayfaring.trip || (s.wayfaring.passage && !options.allowWhileMoored))
    return "行程尚未结束，请继续行程，或循现场退路折返";
  if (
    qiNarrativeActive(s) || pactActivity(s.secretPact) || s.qiJourney.node ||
    s.goldenCore.expedition !== "idle" ||
    s.outerSea.location === "ruins" ||
    s.conclave.location === "vault"
  )
    return "仍在探索现场，请先完成此段探索或撤回整备";
  if (s.treasures.auction?.entered && !s.treasures.auction.closed)
    return "拍卖尚未结束，请先完成竞价或离场";
  return "";
}

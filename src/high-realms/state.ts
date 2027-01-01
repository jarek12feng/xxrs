import { validHomeward, type Homeward } from "./homeward";
import { validCourt, type Court } from "./court-record";
import { relationshipMarks,validReplies } from "../relationships/record";
import { validDisclosures, type Disclosure } from "../economy/peers/exchange";
import { validInscriptions } from "../abode/inscriptions";
import { heartMemory, type HeartAnswer } from "./heart-mirror";
import { past } from "../economy/fortune";
import { oldPromises } from "./old-promises";
import { validPassage, type Passage } from "./passage";
import { validCouncil, type Council } from "./council";
import { validRaid } from "./raid";
import type { Front } from "../nascent-journey/war/record";
import { validLives, type Lives } from "./lives";
import { lineageMarks } from "./lineage";
import { fieldMarks, validTrip, type Trip } from "./itinerary";
import type { State } from "../world";
import { validReadings, type Readings, validRival, type BattleState, type Move, combatUnit } from "../combat";
// Progress at the entrance to each scene. A save may also be made between
// two actions in the same place (for instance, before and after meditation).
const stages: Record<string, readonly number[]> = {};
function register(sceneNames: string, ...values: number[]) {
  for (const scene of sceneNames.split(" ")) stages[scene] = values;
}
register(
  "return lamp twins needle answer chase ash sea blood question cross moon shell seal furnace forge imprint",
  0,
);
register("auction", 299);
register("bid", 300);
register("assembly", 300, 599);
register(
  "witness trade contest champion prize ambush pearl mirror echo rescue bell",
  599,
);
register("bed", 599, 600);
register("he wick forgeRace pool lotusDuel assay root mend parcel ridge", 600);
register("seals", 600, 899);
register("promise vow brew thunder", 900);
register("test", 900, 1200);
register("refill heart storm1 storm2 storm3", 1200);
register("tomb ford", 599);
register("snowYard snowEcho pactPort", 600);
const golden = Object.keys(stages);
register(
  "afterbolt emerge tea north disciple reckoning lands forgeLand valley stele middle",
  0,
);
register(
  "peaks release verdict confession ridgeEnd duel surrender",
  600,
);
register("keys contract forgeHome", 600, 1200);
register("twoPlaces", 1199);
register("oldBlade", 600);
register("petition", 1200);
register("windLetter", 2399);
register("onePlace", 599);
register("lightning fourth echoSky truthSky", 1200);
register("note", 1200, 1799);
register("summit", 1799);
register("late", 1799, 1800);
register("half", 1800);
register("one", 1800, 2399);
register("gate stayConfirm split protect navigate mark beyond finish", 2400);
register("oldHome oldFerry oldHall oldCourt oldRoad", 2399);
register("crossing otherGate separateTide", 2400);
register("lands forgeLand valley stele", 0, 600);
const soul = Object.keys(stages).filter((x) => !golden.includes(x));
export type Duel = BattleState & Readings & {
  effect: Move | "";
  source: string;
  roll: number;
  name: string;
};
const volumeMarks =
  "suDew suMissed qinIron ironUsed borrowPage betrayedPage settledPage pageReturned forceStorm scarTool toolFixed greetHe heTide splitStudy witnessName slowFire windTheory spareInk sectSeat teacher discipleLaw masterSeal sharedDraft sharedStone stoneTorn rebuttal seaArchive separateSu".split(
    " ",
  );
const recent =
  "tracedDoor starGift suStayed namedFerry taughtChild quietChild savedChisel handBack heldCup".split(
    " ",
  );
const restored =
  "undertow carved cable echoArt sharedBook snowTrail snowNeedle paidLetter drugPact drugPaid drugStolen drugRestored ambushHe lifeDuel rehearsed earlyLand northDone oldCrystal oldSpring oldAtlas oldBolt oldAnchor innerJade heldJade helpedQin bladeRescue qinScald qinCross suCross returnAid loneStep sentChart walkedHome publicSeat oldLetter heardTrial brokenVow legacyRival sharedStars leasedSpring furnaceToken gaveStone".split(
    " ",
  );
export const roadMarks =
  "fordRule oldAlly oldFeud closedTestimony oldDebt oldKnife oldFord oldCart suOriginal suRubbing suConcede suRace suSold suAhead suTurned suWaited postGuard bladePlan lostWatch".split(
    " ",
  );
export const flags = fieldMarks.concat(
  relationshipMarks,
  ["fordShared", "fordKept", "legacyXiao"],
  roadMarks,
  recent,
  restored,
  volumeMarks,
  "lamp wen lostWen print needle cut ember account kill lie forgive qinDead qinCut qinHelp qinHurt qinReturn qinBond qinFriend qinDepart qinOpen qinGift qinTrial together suAid suLoss suPromise suTrade suHe suLearn heHelp heBook heDead hePeace wick trap debt ink kept map copper peak lore root leaf iron original spare storm proof blade pearl seal shame altar saved share scar widow broken stars flame crystal vein atlas thunder qinThunder spent pilot open starbook returnFire still seize sharp well joined heClosed suClosed stage1 stage2 stage3 stamp jointSky teachMap sworn pearlPact qinOffer skillSeen rootUsed ashMark proofDone openTrial scarLight knock splitDone protectDone markDone ally spring second bell skill ward".split(
    " ",
  ),
);
export type Path = "none" | "force" | "earth" | "mind";
export interface High {
  court?: Court;
  homeward?: Homeward;
  disclosures?: Disclosure[];
  inscriptions?: import('../abode/inscriptions').Inscription[];
  heart?: HeartAnswer;
  passage?: Passage;
  council?: Council;
  raid?: Front;
  spentTool?: "tideBlade" | "tideSeal" | "spiritPearl";
  diveBy?: number;
  opening?: number;
  thunderBy?: number;
  gateBy?: number;
  bladeTrial?: { due: number; attempts: number; formed: number; paid: number };
  lives?: Lives;
  tide?: import("./companion").TidePath;
  trip?: Trip;
  routes?: import("./expeditions").Routes;
  puzzleOffset?: number;
  drafts?: import("./puzzles").Draft[];
  auto: "style" | "aggressive" | "balanced" | "cautious";
  useHerbs: boolean;

  scene: string;
  started: number;
  formed: number;
  bond: "none" | "qin" | "su";
  wedding: number;
  marks: string[];
  power: number;
  work: number;
  wins: number;
  losses: number;
  tries: number;
  focus: number;
  bid: number;
  due: number;
  rival: "su" | "he" | "qin" | "sect";
  funds: Record<"su" | "he" | "qin" | "sect", number>;
  duel: Duel | null;
  destiny: Path;
  end: "none" | "ascend" | "stay" | "teach";
  residual: number;
  relic: "none" | "ink" | "shuttle";
}
export function freshHigh(s: State): High {
  const { he, su, qin } = s.second!.cash;
  const married = s.foundationJourney.bond === "covenant";
  return {
    auto: "style",
    useHerbs: !!s.second?.useHerbs,
    scene: "return",
    started: s.month,
    formed: 0,
    bond: married ? "su" : "none",
    wedding: married ? s.month : 0,
    marks: [],
    power: 0,
    work: 0,
    wins: 0,
    losses: 0,
    tries: 0,
    focus: 0,
    bid: 0,
    due: 0,
    rival: "sect",
    funds: { he, su, qin, sect: 3000 },
    duel: null,
    destiny: "none",
    end: "none",
    residual: 0,
    relic: "none",
  };
}
// v192 kept the last bolt pending all the way to the tea scene. Only put it
// back on the platform if no time has elapsed and no encounter is in progress.
export function restoreLastBolt(s: State) {
  const v = s.high;
  if (v?.scene === "emerge" && v.formed === s.month && !v.duel &&
      !v.trip && !v.raid && !v.council?.visit && !v.lives?.student &&
      !v.marks.some(k => ["stage1", "teacher", "discipleLaw"].includes(k)) &&
      !s.qiJourney.volume?.visits?.some(row => row.at === "return"))
    v.scene = "afterbolt";
}

export function validHigh(s: State, version: number) {
  if (!Object.hasOwn(s, "high")) return true;
  const v = s.high,
    n = (x: number, m = 1e9) => Number.isSafeInteger(x) && x >= 0 && x <= m;
  if (
    !v ||
    version < 171 ||
    (v.scene === "stayConfirm" && (version < 182 || (!Array.isArray(v.marks) || !v.marks.includes("returnFire")) || v.duel !== null || !!v.trip)) ||
    s.second?.scene !== "end" ||
    !s.qiJourney?.volume ||
    s.realm < 2 ||
    !(s.realm === 2 ? golden : soul).includes(v.scene) ||
    !stages[v.scene]?.includes(v.power) ||
    !n(v.started, s.month) ||
    !n(v.formed, s.month) ||
    !!v.formed !== (s.realm === 3) ||
    !n(v.wedding, s.month) ||
    !["qin", "su", "none"].includes(v.bond) ||
    !!v.wedding !== (v.bond !== "none") ||
    !["ascend", "stay", "teach", "none"].includes(v.end) ||
    !["none", "force", "earth", "mind"].includes(v.destiny) ||
    !["none", "ink", "shuttle"].includes(v.relic)
  )
    return false;
  if (
    !Array.isArray(v.marks) ||
    new Set(v.marks).size !== v.marks.length ||
    v.marks.some((f) => !flags.includes(f)) ||
    !n(v.power, s.realm === 2 ? 1200 : 2400) ||
    !v.funds ||
    Object.keys(v.funds).length !== 4 ||
    !["su", "he", "qin", "sect"].every((k) => n(v.funds[k as High["rival"]])) ||
    !["su", "he", "qin", "sect"].includes(v.rival) ||
    ![
      v.work,
      v.wins,
      v.losses,
      v.tries,
      v.focus,
      v.bid,
      v.due,
      v.residual,
    ].every((x) => n(x)) ||
    v.focus > 4
  )
    return false;
  if (
    (v.bond === "su") !== (s.foundationJourney.bond === "covenant") ||
    (v.bond === "qin" &&
      (!v.marks.includes("qinBond") ||
        s.social.bonded ||
        v.marks.some((f) =>
          ["qinDead", "qinFriend", "qinDepart"].includes(f),
        ))) ||
    (s.status === "complete") !== (v.end !== "none") ||
    (v.scene === "finish") !== (v.end !== "none") ||
    (v.end === "ascend" && v.power !== 2400)
  )
    return false;
  if (
    !["style", "aggressive", "balanced", "cautious"].includes(v.auto) ||
    typeof v.useHerbs !== "boolean"
  )
    return false;
  if (!validLives(s, version) || !validInscriptions(s, version) || !validDisclosures(s, version) || !validTrip(s, version)) return false;
  if (
    !validPassage(s, version) ||
    !validCouncil(s, version) ||
    !validRaid(s, version)
  )
    return false;
  const has = (k: string) => v.marks.includes(k);
  if (v.scene === "afterbolt" && (
    version < 193 || v.formed !== s.month || v.duel !== null || v.trip ||
    v.raid || v.council?.visit || has("stage1") || has("teacher") || has("discipleLaw")
  )) return false;
  if(!validReplies(s,version) || !validHomeward(s,version) || !validCourt(s))return false;
  if (Object.hasOwn(v, "heart") && (
    version < 183 || !v.heart || !has("storm") ||
    !["carry", "cut"].includes(v.heart.choice) ||
    v.heart.memory !== heartMemory(s).id
  )) return false;
  if (
    version < 175 &&
    (v.marks.some((m) => restored.includes(m)) ||
      ["opening", "thunderBy", "bladeTrial"].some((k) => Object.hasOwn(v, k)) ||
      [
        "tomb",
        "snowYard",
        "snowEcho",
        "pactPort",
        "oldHome",
        "oldFerry",
        "oldHall",
        "oldCourt",
        "oldRoad",
        "otherGate",
      ].includes(v.scene))
  )
    return false;
  if (
    version < 177 &&
    (["ford", "oldBlade", "petition", "windLetter", "separateTide"].includes(
      v.scene,
    ) ||
      v.marks.some((m) => roadMarks.includes(m)))
  )
    return false;
  if (
    (v.scene === "separateTide" &&
      (v.bond === "su" ||
        !has("returnFire") ||
        has("suWaited") ||
        has("suTurned") ||
        has("suAhead"))) ||
    (has("suOriginal") &&
      (!has("suLearn") || !has("stage1") || !!v.council?.seats.steles)) ||
    (has("suSold") && !has("suLearn")) ||
    (has("suRubbing") && (!has("stage1") || has("suOriginal")))
  )
    return false;
  if (
    (v.scene === "oldBlade" && !has("firstDomain")) ||
    (v.scene === "petition" && !has("twoDomains")) ||
    (v.scene === "windLetter" && (!has("openTrial") || has("walkedHome"))) ||
    ((has("fordShared") || has("fordKept")) &&
      (version < 181 ||
        has("fordShared") === has("fordKept") ||
        (!has("lesson-ruler") && !has("fordRule")) ||
        !s.conclave.introduced ||
        v.scene === "ford")) ||
    (has("fordRule") && v.power < 599 && s.realm === 2) ||
    (s.realm !== 3 && roadMarks.some((m) => m !== "fordRule" && has(m))) ||
    ((has("suAhead") || has("suTurned") || has("suWaited")) &&
      (v.bond === "su" || v.power !== 2400 || !has("returnFire"))) ||
    ((has("suAhead") || has("suTurned")) && !has("suLearn")) ||
    (has("suConcede") && (!has("atlas") || !has("well") || !has("suLearn"))) ||
    (has("closedTestimony") &&
      (!has("proof") || !has("publicSeat") || has("sharedDraft"))) ||
    (has("suRace") &&
      (!has("well") || (!has("suConcede") && !has("suOriginal")))) ||
    (has("oldKnife") && (!has("oldAlly") || !oldPromises(s).knife)) ||
    (has("oldCart") && (!has("oldAlly") || !oldPromises(s).cart)) ||
    (has("oldFord") && (!has("oldAlly") || !oldPromises(s).ford)) ||
    (has("lostWatch") && !(has("shame") || has("pilot") || has("scar"))) ||
    (has("oldDebt") && (!has("oldAlly") || !oldPromises(s).debt)) ||
    (has("postGuard") && !has("pilot") && !has("shame")) ||
    (has("bladePlan") &&
      (v.bond !== "qin" ||
        !v.bladeTrial?.formed ||
        !has("openTrial") ||
        has("sharp") ||
        has("qinThunder"))) ||
    [
      ["oldKnife", "oldFord", "oldDebt", "oldCart"],
      ["oldAlly", "oldFeud"],
      ["suAhead", "suTurned", "suWaited"],
      ["suOriginal", "suSold", "suConcede"],
    ].some((group) => group.filter(has).length > 1)
  )
    return false;
  if (version < 176 && v.marks.some((m) => recent.includes(m))) return false;
  if (has("starGift") && (has("sharp") || v.bond !== "su" || !has("suLearn")))
    return false;
  if (v.scene === "otherGate" && !v.passage && !has("markDone")) return false;
  if (
    Object.hasOwn(v, "opening") &&
    (!n(v.opening!, s.month) || !v.formed || v.opening! < v.formed)
  )
    return false;
  if (
    Object.hasOwn(v, "gateBy") && (version<182 || !n(v.gateBy!) || !n(v.thunderBy!) || v.gateBy!==v.thunderBy!+1440)
  ) return false;
  if (
    Object.hasOwn(v, "thunderBy") &&
    (!n(v.thunderBy!) || !v.formed || v.thunderBy! < v.formed || v.power < 1200)
  )
    return false;
  const qt = v.bladeTrial;
  if (
    Object.hasOwn(v, "bladeTrial") &&
    (!qt ||
      !n(qt.due) ||
      qt.due < v.started ||
      !s.lizhao.cleared ||
      (qt.formed && qt.formed >= 454 * 12) ||
      !n(qt.formed, s.month) ||
      !n(qt.attempts, 12) ||
      !n(qt.paid) ||
      qt.paid !== qt.attempts * 9600 ||
      (qt.formed && (!qt.attempts || qt.due !== qt.formed)))
  )
    return false;
  if (
    [
      ["cable", "carved"],
      ["taughtChild", "quietChild"],
      ["namedFerry", "heldCup"],
      ["snowTrail", "snowNeedle"],
      ["drugPaid", "drugStolen"],
      ["heldJade", "innerJade"],
      ["heBook", "sharedBook", "echoArt"],
      ["loneStep", "qinCross", "suCross"],
    ].some((g) => g.filter(has).length > 1) ||
    (has("suStayed") && (!has("starGift") || has("firstSu"))) ||
    (has("namedFerry") && !has("cable") && !has("carved")) ||
    ((has("taughtChild") || has("quietChild")) && !has("walkedHome")) ||
    (has("tracedDoor") && (version<183 || !v.inscriptions?.length || !v.formed)) ||
    (has("savedChisel") && !has("lesson-pear")) ||
    (has("legacyXiao") &&
      (version < 201 || v.duel?.source !== "blood" || v.duel.name !== "俞枭" || !!v.duel.rival)) ||
    (has("legacyRival") &&
      (!has("scar") ||
        v.duel?.source !== "marrow" ||
        v.duel.name !== "阮芷")) ||
    (has("furnaceToken") && !has("drugPaid")) ||
    (has("gaveStone") && has("sharp")) ||
    (has("lifeDuel") && (!has("heDead") || has("ambushHe"))) ||
    (has("publicSeat") &&
      ((!has("sharedDraft") && !has("closedTestimony")) || !has("proof"))) ||
    (has("rehearsed") && !has("qinGift")) ||
    (has("bladeRescue") && !has("rehearsed")) ||
    (has("oldLetter") && !has("suAid")) ||
    ((has("qinCross") || has("suCross") || has("loneStep")) &&
      (!has("markDone") || (!has("jointSky") && !has("qinShared")))) ||
    (has("returnAid") && !has("taughtLamp")) ||
    (has("sentChart") && (!has("teachMap") || has("sharp"))) ||
    (has("drugRestored") && !has("drugStolen")) ||
    ((has("drugPaid") || has("drugStolen")) && !has("drugPact")) ||
    (has("echoArt") &&
      (!has("undertow") || (!has("cable") && !has("carved")))) ||
    (has("ambushHe") && !has("heDead")) ||
    (has("paidLetter") && !has("snowTrail")) ||
    (has("oldCrystal") &&
      (!has("twinPlate") || !has("stars") || !has("iron"))) ||
    (has("oldSpring") &&
      (!has("lesson-shed") ||
        !has("spring") ||
        (!has("vein") && !has("leasedSpring")))) ||
    (has("oldAtlas") &&
      (!has("lesson-snow") || !has("well") || !has("atlas"))) ||
    (has("oldBolt") &&
      ((!has("lesson-ruler") && !has("fordRule")) || !has("thunder"))) ||
    (has("oldAnchor") &&
      (!has("lesson-lamp") ||
        !has("open") ||
        (!has("sharp") &&
          !past(s, "gateGem") &&
          !has("firstSu") &&
          !has("starGift") &&
          !has("sentChart") &&
          !has("bladePlan")))) ||
    (has("suCross") && !has("jointSky")) ||
    (has("qinCross") && !has("qinShared")) ||
    (v.scene === "otherGate" &&
      !v.passage &&
      !has("jointSky") &&
      !has("qinShared"))
  )
    return false;
  if (
    has("scarTool") !== Object.hasOwn(v, "spentTool") ||
    (v.spentTool !== undefined &&
      (!["tideBlade", "tideSeal", "spiritPearl"].includes(v.spentTool) ||
        (!has("toolFixed") && s.treasures.artifacts.includes(v.spentTool))))
  )
    return false;
  if (
    Object.hasOwn(v, "diveBy") &&
    (version < 173 ||
      !n(v.diveBy!) ||
      v.diveBy! < v.started ||
      !["pearl", "mirror"].includes(v.scene))
  )
    return false;
  if (
    (has("separateSu") && s.ties?.choice !== "release") ||
    (has("ironUsed") && !has("qinIron")) ||
    (has("qinIron") && !has("qinGift")) ||
    (has("betrayedPage") && (!has("borrowPage") || has("pageReturned"))) ||
    (has("pageReturned") && !has("borrowPage")) ||
    (has("settledPage") && !has("betrayedPage")) ||
    (has("toolFixed") && !has("scarTool")) ||
    (has("scarTool") && !has("forceStorm")) ||
    (has("suMissed") && !has("suLoss")) ||
    (has("heTide") && !has("greetHe")) ||
    (has("witnessName") && !has("windTheory")) ||
    (has("suDew") && (has("leaf") || has("lotusLost") || has("pearlPact"))) ||
    has("forceStorm") !== has("scarTool") ||
    (has("sharedStone") && (!has("qinThunder") || has("stoneTorn"))) ||
    (has("sharedDraft") && !has("proof")) ||
    (has("teacher") && has("discipleLaw"))
  )
    return false;
  if (Object.hasOwn(v, "tide")) {
    const t = v.tide;
    if (
      version < 173 ||
      !t ||
      !n(t.start, s.month) ||
      t.start < v.started ||
      !n(t.due) ||
      t.due < t.start ||
      !n(t.paid) ||
      !n(t.attempts, 100) ||
      !n(t.cleared, 3) ||
      !n(t.formed, s.month) ||
      (t.start + 72 > t.formed && t.formed !== 0) ||
      t.paid % 1200 !== 0 ||
      t.attempts * 7200 > t.paid ||
      (t.attempts === 0 && t.cleared !== 0) ||
      !["marrow", "root", "brew", "storm", "formed"].includes(t.step) ||
      !s.lizhao.cleared ||
      !!t.formed !== has("suLearn") ||
      !!t.formed !== (t.step === "formed") ||
      !!t.formed !== (t.cleared === 3) ||
      (t.formed && (!t.attempts || t.formed < t.due))
    )
      return false;
  }
  if (
    version < 173 &&
    v.marks.some((m) => volumeMarks.includes(m) || lineageMarks.includes(m))
  )
    return false;
  if (
    v.scene === "bid" &&
    (v.bid < 2400 ||
      v.bid > 10800 ||
      v.bid % 1200 ||
      v.funds[v.rival] < v.bid - 600)
  )
    return false;
  if (
    s.social.gender !== "male" ||
    s.realm > 3 ||
    v.started < (s.goldenCore.formedAt ?? 0) ||
    (v.formed && v.formed < v.started) ||
    (v.wedding && v.wedding < v.started) ||
    (s.realm === 2
      ? v.power !== s.outerSea.cultivation
      : !s.nascentSoul.emerged ||
        !s.nascentSoul.thunder.cleared ||
        !has("storm")) ||
    (v.bond === "qin") !== has("qinBond") ||
    (has("wen") && has("lostWen")) ||
    (has("thunder") && has("qinThunder")) ||
    (has("suAid") && has("suLoss")) ||
    (has("jointSky") &&
      (v.bond !== "su" || !has("suLearn") || has("teachMap"))) ||
    (has("suHe") && (s.social.bonded || !has("heHelp") || !has("wick"))) ||
    (has("proofDone") && (!has("proof") || !has("altar"))) ||
    ((version < 172 || v.relic !== "none") &&
      ((v.destiny === "force") !== (v.relic === "shuttle") ||
        (v.destiny === "earth") !== (v.relic === "ink"))) ||
    (v.power >= 1800 && v.destiny === "none") ||
    (v.end !== "none" &&
      (v.power !== 2400 ||
        !has("returnFire") ||
        (v.end !== "stay" &&
          !has("markDone") &&
          !(v.end === "teach" && has("missedGate"))))) ||
    (v.residual &&
      (!(["storm2", "storm3"].includes(v.scene) ||
          (version>=182 && !v.trip && ((v.scene==="protect" && has("splitDone")) ||
            (["navigate","mark"].includes(v.scene) && has("protectDone"))))) ||
        v.duel ||
        v.residual > 1e6)) ||
    (v.scene === "brew" && (!s.lizhao.reagent || !s.nascentSoul.marrow)) ||
    (v.scene === "contract" &&
      (s.social.bonded ||
        !has("qinTrial") ||
        !has("forgive") ||
        has("lie") ||
        has("qinFriend")))
  )
    return false;
  if (
    (["prize", "champion"].includes(v.scene) &&
      s.conclave.wins !== (v.scene === "prize" ? 3 : 2)) ||
    (["contract","forgeHome"].includes(v.scene) && v.power===1200 && !has("keyWait")) ||
    (v.scene === "forgeHome" && v.bond !== "qin") ||
    (v.scene === "refill" &&
      (!s.nascentSoul.failures ||
        s.nascentSoul.pills ||
        s.nascentSoul.brews !== 1)) ||
    (has("newPill") && s.nascentSoul.brews < 2) ||
    (has("missedGate") &&
      (!has("knock") || v.end !== "teach" || has("markDone")))
  )
    return false;
  if (s.realm === 3) {
    if (
      (v.scene === "finish" && v.end === "none") ||
      (v.scene === "beyond" && !has("markDone")) ||
      (v.scene === "protect" && !has("splitDone")) ||
      (["mark", "navigate"].includes(v.scene) && !has("protectDone")) ||
      (["split", "protect", "navigate", "mark", "beyond"].includes(v.scene) &&
        (!has("knock") || v.power !== 2400))
    )
      return false;
  }
  if (
    (v.scene === "lotusDuel" && has("lotusLost")) ||
    (v.scene === "assay" &&
      (!s.lizhao.cleared || s.lizhao.recipeVerified || !s.lizhao.reagent)) ||
    (v.scene === "twoPlaces" &&
      ["stars", "spring", "well"].filter(has).length < 2) ||
    (v.scene === "onePlace" && !["stars", "spring", "well"].some(has)) ||
    (has("lotusLost") && has("leaf")) ||
    (has("cutLamp") && !has("heDead"))
  )
    return false;
  const d = v.duel;
  if (
    s.realm === 2 &&
    ((v.power >= 300 && s.outerSea.cleared !== 2) ||
      (v.power >= 600 && s.conclave.depth !== 2) ||
      (v.power >= 900 && !s.nascentSoul.trialWon) ||
      (["heart", "storm1", "storm2", "storm3"].includes(v.scene) &&
        !s.nascentSoul.thunder.practiced) ||
      (v.scene.startsWith("storm") && !has("storm")) ||
      (["storm2", "storm3"].includes(v.scene) && !d && !v.residual) ||
      (v.scene === "vow" &&
        (!s.social.bonded || s.foundationJourney.bond !== "promised")))
  )
    return false;
  if (d === null) return true;
  return (
    !!d &&
    s.status === "alive" &&
    typeof d.name === "string" &&
    typeof d.source === "string" &&
    n(d.turn, 11) &&
    n(d.roll, 99) &&
    d.combatScale === combatUnit(s.realm) &&
    (d.enemyScale === d.combatScale || (version >= 192 && s.realm === 3 && d.enemyScale === combatUnit(2))) &&
    n(d.maxHp!, 1e6) &&
    n(d.maxEnemy!, 1e7) &&
    !d.turn === (d.effect === "") &&
    n(d.hp, d.maxHp) &&
    n(d.enemy, d.maxEnemy) &&
    d.hp > 0 &&
    d.enemy > 0 &&
    ["", "guard", "strike", "discern"].includes(d.effect) &&
    validReadings(d, version) &&
    validRival(version, d, d.name, d.effect)
  );
}

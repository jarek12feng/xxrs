import {anticipated,prediction} from "../combat";
import { spiritReadiness } from "../spirit/profile";
import type { State } from "../world";
import type { Move, TurnExchange } from "../combat";

const forms = {
  spring: {
    label: "以活根接印",
    clue: "先护体避火，三轮破三印，护体至少余 16。",
    tell: "渡劫气势不高于一半时，护体可挡雷并回满一次。",
    bind: "你以掌贴住石阶，裂纹里长出细根。余印从根尖落到腕上，结成一粒青芽。",
    trigger: "青芽沿臂攀上肩头。雷光顺根须入土，丹田里重新涌起一股热流。",
  },
  blade: {
    label: "截火炼剑印",
    clue: "第一轮迎火破纹，让火痕留在剑上，再守神、破印。",
    tell: "合劫首合护体，次合破开雷脉，一剑断劫。护体若被封，剑印不亮。",
    bind: "你把剑上灼痕压入裂隙。石印挨次落在刃背，剑锋里藏了一声闷雷。",
    trigger: "剑背上的火痕骤亮。你贴着护光斩进云心，最后一重雷脉从中断开。",
  },
  breath: {
    label: "分念收双影",
    clue: "迎火连守两轮心神，丹元须满。",
    tell: "紫电首合辨势，分开虚实，整重雷劫从身侧穿过。",
    bind: "你让两道呼吸各追一道钟声。余印顺着回声叠入眉心，一明一暗。",
    trigger: "你循第二声钟响侧过身去。虚雷缠住了真雷，两股紫电一道落进空谷。",
  },
} as const;
export type SealArt = keyof typeof forms;

// These are durable facts. Changing manuals later must not invalidate an earned seal.
function source(s: State, form: SealArt) {
  const q = s.qiJourney;
  if (form === "spring" && q?.springFind === "liftRoot") return "赤须参";
  if (form === "blade" && q?.vaultFind === "cutPin") return "截流手";
  if (form === "breath" && q?.springFind === "traceEcho") return "分流法";
  return s.foundationJourney?.inheritance === form ? "沉井传承" : "";
}

export function sealPlan(s: State) {
  const form = s.journey.main;
  if (form !== "spring" && form !== "blade" && form !== "breath") return;
  const earned = source(s, form);
  if (!earned) return;
  const trial = s.nascentSoul.trial;
  // The first bell rings through the fire. Holding the mind twice costs five
  // body and one mind, but preserves the full twelve units of core energy.
  const ready =
    trial &&
    (form === "breath"
      ? trial.turn === 2 &&
        trial.body === 13 &&
        trial.power === 12 &&
        trial.mind >= spiritReadiness(s).trialMind - 1
      : trial.turn === 3 &&
        trial.seals >= 3 &&
        trial.seals < 6 &&
        (form === "spring" ? trial.body >= 16 : trial.power <= 7));
  return { ...forms[form], form, source: earned, ready: !!ready };
}

export function validSealArt(s: State, version: number) {
  const n = s.nascentSoul;
  const b = n?.thunder?.battle;
  if (
    Object.hasOwn(b ?? {}, "rootSpent") &&
    (!b ||
      b.rootSpent !== true ||
      n?.sealArt !== "spring" ||
      b.kind !== "tribulation" ||
      b.ruleset !== 3 ||
      // A mixed build can spend its spring seal, then rewind this wave by
      // breaking the breath shell. Rewinding must not restore the seal.
      (!b.turn && !b.wave && !(version >= 127 && b.effect &&
        s.daoLineage?.form === "breath" && s.journey?.main === "breath" &&
        s.fieldPractice?.golden?.spent)))
  )
    return false;
  if (!Object.hasOwn(n ?? {}, "sealArt")) return true;
  const art = n.sealArt;
  return (
    version >= 125 &&
    s.realm >= 2 &&
    n.trialWon &&
    !n.trial &&
    typeof art === "string" &&
    Object.hasOwn(forms, art) &&
    !!source(s, art)
  );
}

function readySeal(s: State) {
  const {
    sealArt,
    thunder: { battle: b },
  } = s.nascentSoul;
  if (b?.kind !== "tribulation" || b.ruleset !== 3) return;
  switch (sealArt) {
    case "spring":
      if (!b.rootSpent && b.hp * 2 <= b.maxHp) return sealArt;
      break;
    case "blade":
      // Four actions only reveal the next move. A fifth alternating action
      // means the guard itself has already been read and intercepted.
      if (b.wave === 2 && b.turn === 1 && b.effect === "guard" &&
          !(b.cadence?.split(".").length === 5 && (anticipated(b)??prediction(b,"storm")) === "strike")) return sealArt;
      break;
    case "breath":
      if (b.wave === 1 && b.turn === 0) return sealArt;
  }
}

export function sealTell(s: State) {
  const art = s.nascentSoul.sealArt;
  if (!art) return "";
  const b = s.nascentSoul.thunder.battle;
  if (
    !b ||
    (art === "blade" &&
      b.kind === "tribulation" &&
      b.ruleset === 3 &&
      b.wave === 2 &&
      !b.turn)
  )
    return forms[art].tell;
  switch (readySeal(s)) {
    case "spring":
      return "腕上青芽已醒，护体可挡雷回满气势，仅此一次。";
    case "blade":
      return "剑印已亮，此合破开雷脉可断劫。";
    case "breath":
      return forms.breath.tell;
    default:
      return "";
  }
}

const stances = {
  spring: "guard",
  blade: "strike",
  breath: "discern",
} as const;
export function sealStrike(s: State, move: Move) {
  const art = readySeal(s);
  if (art && stances[art] === move) return art;
}

// A basic stance triggers the seal in place of its normal exchange. No herb or active art is spent.
export function releaseSeal<T extends TurnExchange & { note: string }>(
  s: State,
  move: Move,
  exchange: T,
) {
  const art = sealStrike(s, move);
  if (!art) return exchange;
  const b = s.nascentSoul.thunder.battle!;
  return {
    ...exchange,
    // The awakened seal supersedes the price shown for an ordinary stance.
    ...(b.flanks === "watch" ? {
      plan: art === "spring" ? "应印 · 挡雷回满气势" : "应印 · 截断雷脉",
      counter: undefined,
    } : {}),
    incoming: 0,
    herbs: 0,
    correct: true,
    note: forms[art].trigger,
    damage: art === "spring" ? exchange.damage : b.enemy,
    healing: art === "spring" ? b.maxHp - b.hp : 0,
  };
}

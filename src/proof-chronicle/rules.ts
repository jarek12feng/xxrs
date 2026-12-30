import { qinError, settleQin, type QinAction } from "../qin-zhaowan/rules";
import {peerAward, peerError, type PeerAction} from "../foundation-journey/peer-invitations";
import {draw} from "../combat";
import {vaultPool,vaultPrize,vaultOptions} from "../sect-return/reward";
import {atHall} from "../sect-return/rules";
import { hallError, type HallAction } from "../sect-return/rules";
import { homeMemory, homeVisit } from './home-years';
import type { State } from '../world';
import { breakthroughError } from '../foundation';
import { goldenBreakthroughError } from '../progression/breakthrough';
import { bloodError, bloodRecord, type BloodAction } from "../outer-sea/false-letter";
import { sealHistory, type SealChoice } from "../secret-pact/inner-seal";
import { activityInterruption, sceneOwner } from '../scene-activity';
import { choseToTeach } from '../nascent-journey/ending-resolution';
import { heartImages, pearRecord, proofGate } from './reflection';
import { chronicleFacts, deliberateReturn, ambitions, vows, type Fact, type Vow } from './content';

export type ChronicleAction =
  | {kind:"cache";box:keyof typeof vaultPool}
  | HallAction
  | PeerAction
  | QinAction
  | {kind:"readCopy"; choice:"sangCopy"}
  | BloodAction
  | { kind: "seal"; choice: SealChoice }
  | { kind: "pear"; choice: "pearKnot" | "pearBook" }
  | { kind: 'home'; choice: 'leaveHome' | 'returnHome' }
  | { kind: 'waitHome' }
  | { kind: 'vow'; choice: Vow }
  | { kind: 'golden'; choice: 'shareCharts' | 'sealCharts' }
  | { kind: 'reflect'; fact: Fact; keep: boolean };

export function hasFact(s: State, fact: Fact) {
  return !!s.proofChronicle?.entries.some(entry => entry.fact === fact);
}

export function recordFact(s: State, fact: Fact) {
  if (hasFact(s, fact)) return;
  (s.proofChronicle ??= { entries: [] }).entries.push({ fact, month: s.month, realm: s.realm });
}

export { pearRecord };

export function swornVow(s: State) {
  return s.proofChronicle?.entries.find(entry => Object.hasOwn(vows, entry.fact))?.fact as Vow | undefined;
}

export function awayMonths(s: State) {
  return s.realm === 0 ? Math.max(0, (s.proofChronicle?.homeReturnAt ?? 0) - s.month) : 0;
}

export function proofAtRitual(s: State) {
  if (s.realm === 0 && hasFact(s, 'pouch')) {
    if (!hasFact(s, 'returnHome') && !hasFact(s, 'leaveHome')) return 'home';
    if (awayMonths(s)) return 'waitHome';
  }
  if (s.realm === 1 && hasFact(s, 'foundation')) {
    if (!swornVow(s)) return 'vow';
    if (!hasFact(s, 'shareCharts') && !hasFact(s, 'sealCharts')) return 'golden';
  }
  return null;
}

export function proofRitualError(s: State) {
  const need = proofAtRitual(s);
  if (need === 'home') return '先回复' + homeVisit(s).sender + '，再服丹叩关';
  if (need === 'waitHome') return `药乡尚有${awayMonths(s)}月归期，暂缓行功`;
  if (need === 'vow') return '先立下筑基道誓';
  if (need === 'golden') return '先交代共行旧稿的去处';
  return '';
}

export function chronicleActionError(s: State, a: ChronicleAction) {
  if (s.status !== 'alive' || s.pending || s.social.scene) return '先料理眼前之事';
  if(a.kind==="qin")return qinError(s,a);
  if(a.kind==="readCopy") return a.choice==="sangCopy" && s.version>=157 &&
    s.realm===0 && s.social.gender==="male" && s.adventure.step==="ferry" &&
    s.qiJourney.narrative.initiation.arrival==="unloaded" && !hasFact(s,"sangCopy")
    ? "" : "引荐帖已收妥";
  if(a.kind==="peer" || a.kind==="laurel") return peerError(s,a);
  if(a.kind==="cache"){
    if(!atHall(s)||s.realm!==3||(!hasFact(s,"judgeInk")&&!hasFact(s,"cutInk"))||vaultPrize(s))return "后山石匣尚未开启或已取宝";
    return a.box==="book"||a.box==="artifact"&&s.outerSea.attuned&&s.conclave.attuned?"":"须先温养镇潮印和定神珠";
  }
  if (a.kind==="hall") return hallError(s,a);
  if(a.kind==="blood"){
    if(s.realm!==2 || s.social.gender!=="male" || !s.outerSea.met || s.outerSea.location!=="ferry" ||
      s.ascension || s.rift?.phase==="active" || s.shortLoops.work || sceneOwner(s) || activityInterruption(s) || bloodRecord(s))
      return "须在外海古渡查清伪帖";
    return bloodError(s,a);
  }
  if (a.kind === "seal") {
    if (s.realm < 2 || s.social.gender !== "male" || s.secretPact.trial !== "complete" ||
        s.ascension || s.shortLoops.work || s.rift?.phase === "active" || sceneOwner(s) ||
        activityInterruption(s) || s.nascentJourney.ending.snapshot || s.nascentJourney.ending.outcome !== "none")
      return "须了结照玄逆流，结丹后在静室入定";
    const { first, deep } = sealHistory(s);
    if (a.choice === "sealHeart") return s.realm === 3 && first && !deep ? "" : "元婴分念方能越过第二重剑阵";
    return !first && (a.choice === "sealTrace" || a.choice === "sealEdge") ? "" : "外封只可破一次";
  }
  if (a.kind === "pear") {
    const j = s.nascentJourney;
    return s.realm === 3 && j.location === "orchard" && !j.travel && !j.ending.snapshot && j.ending.outcome === "none" &&
      s.social.gender === "male" && s.month >= 1200 && hasFact(s, "pouch") && !pearRecord(s) &&
      (a.choice === "pearBook" || a.choice === "pearKnot") && !s.ascension && s.rift?.phase !== "active" &&
      !activityInterruption(s, {allowNascentJourney:true}) ? "" : "须带青线药囊，在百年后的药乡梨园亲量一次";
  }
  if (a.kind === 'reflect') {
    const j = s.nascentJourney;
    return s.realm === 3 && (j.location === 'gate' || j.location === 'home') && j.pilgrimage.monument && !j.travel &&
      !j.ending.snapshot && j.ending.outcome === 'none' && typeof a.keep === 'boolean' && proofGate(s).next?.fact === a.fact &&
      !activityInterruption(s, { allowNascentJourney: true }) ? '' : '须到天门案前逐一辨认心象';
  }
  const rite = s.ascension?.step === 3;
  if (a.kind === 'vow') {
    if (Object.hasOwn(ambitions,a.choice) && (s.version < 157 || s.social.gender !== "male")) return "此处无此誓";
    const quietHome = s.foundationJourney.location === 'home' && !activityInterruption(s);
    return s.realm === 1 && hasFact(s, 'foundation') && !swornVow(s) && (rite || quietHome) && Object.hasOwn(vows, a.choice) ? '' : '筑基后须在行前居立誓';
  }
  const ready = !s.ascension && !activityInterruption(s) && (s.realm === 0 ? !breakthroughError(s) : !goldenBreakthroughError(s));
  if ((!rite && !ready && a.kind !== 'waitHome') || proofAtRitual(s) !== a.kind) return '须在破境前交代此事';
  if (a.kind === 'home') return ['leaveHome', 'returnHome'].includes(a.choice) ? '' : '未识别的回信';
  if (a.kind === 'golden') return ['shareCharts', 'sealCharts'].includes(a.choice) ? '' : '未识别的交代';
  return a.kind === 'waitHome' ? '' : '未识别的纪事行动';
}

export function runChronicle(input: State, a: ChronicleAction, id: string, month: (s: State) => State) {
  if (chronicleActionError(input, a)) return input;
  let next = structuredClone(input);
  if (a.kind==="cache"){
    const roll=draw(input.seed);
    const pool=vaultOptions(input,a.box);
    next.seed=roll.seed;
    recordFact(next,pool[Math.floor(roll.value*pool.length)]!);
  } else if (a.kind === 'waitHome') {
    const remaining = awayMonths(input);
    for (let i = 0; i < remaining && next.status === 'alive' && !next.pending && !next.social.scene; i++) next = month(next);
  } else if (a.kind === 'reflect') {
    const record = next.proofChronicle!;
    if (!record.images) {
      record.images = heartImages(input).map(entry => entry.fact);
      record.reflectionMode = 'intent';
    }
    (record.reflections ??= {})[a.fact] = a.keep;
  } else {
    recordFact(next, a.choice);
    if (a.kind === "qin") settleQin(next,a);
    if (a.kind === "peer" || a.kind === "laurel") peerAward(next,a);
    if (a.kind === "hall" && a.verdict) recordFact(next,a.verdict);
    if (a.kind === "hall" && a.choice === "wenSeal" && a.useWard) next.workshop.ward--;
    if (a.choice === 'returnHome') next.proofChronicle!.homeReturnAt = next.month + 3;
  }
  next.seen = [...input.seen, id].slice(-512);
  return next;
}

export const vowInjuryLimit = 6;

export function vowRecoil(s: State, fact: Fact) {
  const vow = swornVow(s);
  return (!s.second && fact === 'ferryBreak' && (vow === 'shelter' || vow === 'witness')) ||
    (fact === 'pactSeize' && vow === 'keeping') ||
    (fact === 'lizhaoSeize' && (vow === 'witness' || vow === 'keeping'));
}

export function vowRecoilQuote(s: State, fact: Fact) {
  if (!vowRecoil(s, fact)) return '';
  return s.injury < vowInjuryLimit ? '违誓伤势 +1' : '违誓反噬，伤势已达上限';
}

export function chronicleView(s: State) {
  return (s.proofChronicle?.entries ?? []).slice().reverse().map(entry => {
    const [title, sentence, detail] = entry.fact === 'teach' && choseToTeach(s.nascentJourney.ending)
      ? deliberateReturn : chronicleFacts[entry.fact];
    const home = homeMemory(s, entry);
    const year = Math.floor(entry.month / 12) + 1;
    const season = ['春', '夏', '秋', '冬'][Math.floor(entry.month % 12 / 3)];
    return { ...entry, title, date: `道途第${year}年 · ${season}`, sentence: home?.sentence ?? sentence.replace('{name}', () => s.name),
      detail: home?.detail ?? detail };
  });
}

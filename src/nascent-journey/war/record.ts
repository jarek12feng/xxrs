import { companionYears } from "../../friend-journey/years";
import type { State } from "../../world";
import type { BattleState, Move } from "../../combat";
import type { JourneyPlace } from "../state";
export const fronts = {
  furnace: {
    name: "界源晶",
    site: "云外铸天炉",
    deadline: 60,
    sect: "澄渊宗",
    benefit: "裂界 +5",
    detail: "炉脚冷下来，青晶才露出尖角。澄渊宗已在断桥那头立了三座冰窑。",
  },
  valley: {
    name: "上古灵脉",
    site: "无春药谷",
    deadline: 96,
    sect: "照霜门",
    benefit: "打坐每月基础修为 +0.12",
    detail: "旧井底下长了一层白霜。照霜门要把整道泉眼引到北麓。",
  },
  steles: {
    name: "太虚古图",
    site: "无字碑林",
    deadline: 144,
    sect: "澄渊宗",
    benefit: "定标 +3，另可循图潜入一处敌营",
    detail: "拓纸上的星位错了半寸。揭下碑底的旧蜡，才看得见绕过各宗岗哨的路。",
  },
  trialBank: {
    name: "九霄雷髓",
    site: "试航岸",
    deadline: 480,
    sect: "照霜门",
    benefit: "护婴 +6",
    detail:
      "空舟走过的水面一夜不平。照霜门在下游张了十九张网，只收那一道紫光。",
  },
  gate: {
    name: "定界神石",
    site: "旧界闸",
    deadline: 900,
    sect: "澄渊宗",
    benefit: "定标 +4",
    detail:
      "闸腹露出半截石心，三百年前那批凿痕还在。守闸人拿来的契上，竟有两宗的印。",
  },
} as const;
export type Front = keyof typeof fronts;
export const places = Object.keys(fronts) as Front[];
export const frontAt = (place: JourneyPlace): Front | undefined =>
  Object.hasOwn(fronts, place) ? (place as Front) : undefined;
export const sides = {
  house: "执掌本门",
  league: "结盟小宗",
  wander: "独行客卿",
  force: "以力夺关",
} as const;
export type Side = keyof typeof sides;
export const challenges = {
  inviteJi: "请纪闻霜试剑",
  inviteGu: "请顾沧遥出掌",
  inviteQue: "与阙行舟赌一刀",
  inviteRiser: "接古渡新魁的战帖",
  inviteShen: "以一身修为接五桩",
} as const;
export type Guest = keyof typeof challenges;
export const isGuest = (k: string): k is Guest => Object.hasOwn(challenges, k);
export type Field = Front | "he" | "siege" | Guest;
export type Answer = "won" | "lost" | "left" | "proof" | "legacy";
export type Invitations = Partial<Record<Guest, { at: number; answer: Answer }>>;
export type Method = "win" | "barter" | "map" | "claim" | "pledge" | "trace";
export interface War {
  origin: "thunder" | "legacy";
  at: number;
  opened?: number;
  north?: "first" | "same" | "late";
  feud?: "slain" | "honor" | "ambush" | "defeated" | "exile" | "truce";
  invitations?: Invitations;
  borrowed?: true;
  closed?: number;
  side?: Side;
  signed?: number;
  /** Month the player tended the injured signalman before the forge was sealed. */
  scout?: number;
  claims: Partial<Record<Front, { at: number; method: Method }>>;
  losses: Partial<Record<Front, number>>;
  siege?: "broke" | "ceded" | "shared";
  finale?: number;
  ceded?: Front;
  fight?: { field: Field; fair?: boolean; battle: BattleState; previous?: Move };
}
export const isFront = (k: string): k is Front => Object.hasOwn(fronts, k);
export const pendingHe = (w?: War) => !!w?.north && !w.feud;
// Reopening the register years later must not change who was at the duel.
export function suAbsentAtDuel(s: State) {
  const when = s.nascentJourney?.war?.closed ?? s.month;
  const { known, age, lifespan } = companionYears(s);
  return s.social.gender === "male" && known && age - (s.month - when) >= lifespan;
}
export const suGrief = (s: State) =>
  ["honor", "ambush"].includes(s.nascentJourney?.war?.feud ?? "");
export const oathBroken = (s: State) =>
  s.nascentJourney?.war?.feud === "ambush";
export const occupied = (w: War, k: Front, month: number) =>
  w.opened !== undefined &&
  (month >= w.opened + fronts[k].deadline || w.losses[k] !== undefined);
export function benefits(w?: War) {
  const c = w?.claims;
  const has = (k: Front) => w?.ceded !== k && !!c?.[k];
  if (!c) return [0, 0, 0];
  const final = w.siege === "broke" ? 2 : 0;
  const shen = w?.invitations?.inviteShen?.answer;
  return [
    (has("furnace") ? 5 : 0) + final + (shen === "won" ? 3 : 0),
    (has("trialBank") ? 6 : 0) + final + (shen === "legacy" ? 3 : 0),
    (has("gate") ? 4 : 0) + (has("steles") ? 3 : 0) + final + (shen === "proof" ? 3 : 0),
  ];
}
export const spoils = (w?: War) => (w ? places.filter((k) => w.claims[k]) : []);
export const canTend = (w: War, month: number) =>
  w.scout === undefined && !w.claims.furnace && !occupied(w, "furnace", month);
export const warMoves = {
  ...challenges,
  proveShen: "合用遗迹所悟，截住余波",
  learnShen: "接下守闸人的分压诀",
  reconcileHe: "撕去生死帖，与贺崇和解",
  borrowHe: "留阵抢攻，签生死帖",
  hearCouncil: "拆开三宗来帖",
  challengeHe: "了结北台旧怨",
  honorHe: "应她所请，撤阵决斗",
  ambushHe: "拒绝撤阵，借阵抢攻",
  banishHe: "让出头筹，逐他出境",
  house: "接本门太上长老印",
  league: "为七家小宗立盟",
  wander: "不受印，留客卿牌",
  force: "当众折帖，独自争关",
  recoverSite: "借旧地所悟取宝",
  tendScout: "先替执旗弟子裹伤",
  takeSite: "趁封山前取走",
  raidSite: "迎战守阵长老",
  tradeSite: "出资换契",
  secretSite: "循古图绕阵",
  aidSite: "调宗门人手接应",
  fightSiege: "迎战封门老祖",
  cedeSiege: "舍去一件重宝，改走侧门",
  shareSiege: "请七家小宗共开侧门",
  warGuard: "守住阵心",
  warRead: "辨出真身",
  warStrike: "追击空门",
  warRetreat: "撤出战圈",
} as const;
export type WarMove = keyof typeof warMoves;
export const isWar = (k: string): k is WarMove => Object.hasOwn(warMoves, k);
const all: JourneyPlace[] = ["ferry", ...places];
export const warSites = Object.fromEntries(
  Object.keys(warMoves).map((k) => [k, all]),
) as Record<WarMove, JourneyPlace[]>;
export const warTurns = {
  warGuard: "guard",
  warRead: "discern",
  warStrike: "strike",
} as const;
export const isWarTurn = (k: string): k is keyof typeof warTurns =>
  Object.hasOwn(warTurns, k);
export const FEUD_MONTHS = 36;

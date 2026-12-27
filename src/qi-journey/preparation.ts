import { returnInvitation } from "./invitation";
import { shrinePractice } from "../opening-combat/early-craft";
import { orbitPath, orbitAmbush, orbitTerms } from "./orbit-path";
import { originPractice } from "../origin";
import { springBeats } from "./valley-trial";
import { herbMarten, herbMartenPattern, herbMartenTells } from './herb-marten';
import type {Move} from '../combat';
import { quoteSettlement, settleResources, type ResourceAmounts } from "../economy";
import type { State } from "../world";
export const preparationIds = ["medicine", "sect", "wander"] as const;
export type PreparationRoute = (typeof preparationIds)[number];
export type PreparationAction =
  `prep:${PreparationRoute}:${"prepare" | "careful" | "bold" | "orbit" | "origin" | "trial" | "invite"}`;
export type PreparationProgress = Record<PreparationRoute, number>;
export const freshPreparation = (): PreparationProgress => ({
  medicine: 0,
  sect: 0,
  wander: 0,
});
export const preparationRoutes = {
  medicine: {
    name: "药谷修行",
    steps: ["备护身药", "选路采药", "护药实战"],
    purpose: "许照岚带你识兽采药，再由你独自护住药篓。",
    cost: "备药耗灵草 2；稳妥走水路另耗灵草 2，或凭神识 8 辨踪。",
    benefit: "气势上限 +6",
    reward: "带回灵草 4，学会识兽护身。",
  },
  sect: {
    name: "宗门试炼",
    steps: ["领试刀帖", "练卸力", "山场试刀"],
    purpose: "山场上悬着四枚铜铃。执事递来试刀帖。「破他一招，响一声。四响取帖。能当场缴刀，也算你赢。」",
    cost: "须入门、贡献 2；以灵草 2 敷腕试刀，或凭剑意 4 硬接并受伤 1。",
    benefit: "基础护甲 +1",
    reward: "完成得灵石 8、贡献 2；练成卸力诀，永久护甲 +1。",
  },
  wander: {
    name: "散修探索",
    steps: ["整备勘路", "破解外围禁制", "独闯古阵"],
    purpose: "自行筹资勘路，不依附宗门；到内府阶段可请裴铸讲解阵枢。",
    cost: "勘路耗灵石 4、需心得 2；神识 8 辨阵，或耗灵石 8、承受伤势 1 强破。",
    benefit: "基础伤害 +1",
    reward: "完成得灵石 10；练成内府辨影，永久伤害 +1。",
  },
} as const;
/** Completed routes are durable choices; specialty is derived, not a new save field. */
export function qiRouteCount(s: State, route: PreparationRoute) {
  return s.qiJourney.preparations.reduce(
    (n, p) => n + (p[route] === 3 ? 1 : 0),
    0,
  );
}
export function qiRoutePower(s: State) {
  const medicine = qiRouteCount(s, "medicine"),
    sect = qiRouteCount(s, "sect"),
    wander = qiRouteCount(s, "wander");
  return { hp: medicine * 6, armor: sect, damage: wander, medicine, sect, wander };
}
// Familiarity survives the appointment, including when interrupted mid-trial.
// Only preparation opens early. Entry still needs 240 and the inner vault map.
export function preparationMinimum(s: State, route: PreparationRoute) {
  const q = s.qiJourney;
  if (!q.gates) return 120;
  return q.gates === 1 && q.preparations[0]?.[route] === 3 ? 180 : 240;
}

export function firstPreparationMinimum(s: State) {
  return Math.min(...preparationIds.map(route => preparationMinimum(s, route)));
}

export function invitedRoute(s: State) {
  return preparationIds.find(route =>
    s.qi >= preparationMinimum(s, route) && returnInvitation(s, route));
}

export function familiarPractice(s: State) {
  const q = s.qiJourney;
  if (s.realm || q.gates !== 1 || q.node || q.essence || q.cultivation.work ||
      preparationReady(s)) return;
  return preparationIds.find(route => s.qi >= preparationMinimum(s, route) && q.preparations[1]?.[route]) ??
    invitedRoute(s) ?? preparationIds.find(route => s.qi >= preparationMinimum(s, route) && q.preparations[0]?.[route] === 3);
}

export const repeatedPractice = {
  medicine: "辨泉养脉，回满气势，缠住石臂",
  sect: "借试刀步抢进，先削势 18，不回气",
  wander: "循阵眼看清石像首合，回气 16",
} as const;

export function preparationReady(s: State) {
  return (
    s.qiJourney.gates >= 2 ||
    preparationIds.some(
      (k) => s.qiJourney.preparations[s.qiJourney.gates]![k] === 3,
    )
  );
}
export function isPreparationAction(a: string): a is PreparationAction {
  return /^prep:(medicine|sect|wander):(prepare|careful|bold|orbit|origin|trial|invite)$/.test(a);
}
function preparationRequirementError(s: State, a: PreparationAction) {
  const [, route, step] = a.split(":") as [string, PreparationRoute, string];
  const q = s.qiJourney;
  if (q.gates >= 2 || q.essence) return "当前材料已取得，不再需要准备路线";
  const minimum = preparationMinimum(s, route);
  if (s.adventure.step !== "done" || s.qi < minimum)
    return `先完成寻人历练，并修至 ${minimum} 修为`;
  const progress = q.preparations[q.gates]![route];
  if (progress === 3) return "此番历练已成";
  if (step === "prepare") {
    if (progress !== 0) return "准备已经完成，继续下一步";
    if (route === "medicine")
      return !q.people.scout
        ? "先认识许照岚"
        : s.herbs < 2
          ? "护身药需要灵草 2"
          : "";
    if (route === "sect")
      return s.journey.branch === "none"
        ? "先加入丹堂或剑院"
        : s.journey.contribution < 2
          ? "先做师门差事取得贡献 2"
          : "";
    return s.study < 2 ? "勘路需要心得 2" : s.stones < 4 ? "勘路需灵石 4" : "";
  }
  if (step === "origin") {
    if (progress !== 1) return "先完成这条路线的整备";
    return originPractice(s)?.route === route ? "" : "此处用不上你的少时所长";
  }
  if (step === "orbit") {
    if (progress !== 1) return "先完成这条路线的整备";
    return orbitPath(s)?.route === route ? "" : "须贯通小周天，研修并运起对应的主诀";
  }
  if (step === "careful" || step === "bold") {
    if (progress !== 1) return "先完成这条路线的整备";
    if (route === "medicine")
      return step === "careful"
        ? s.herbs < 2
          ? "沿水路采药需要灵草 2 护身"
          : ""
        : s.sense < 8
          ? "辨踪需要神识 8"
          : "";
    if (route === "sect")
      return step === "careful"
        ? s.herbs < 2
          ? "敷腕需要灵草 2"
          : ""
        : s.mastery < 4
          ? "硬接需要剑意 4，伤势将增加 1"
          : "";
    return step === "careful"
      ? s.sense < 8
        ? "辨阵需要神识 8"
        : ""
      : s.stones < 8
        ? "强破需要灵石 8，伤势将增加 1"
        : "";
  }
  if (step === "invite" && !returnInvitation(s, route)) return "此时没有这封邀约";
  if (progress !== 2) return "先完成整备与沿途选择";
  if (!s.journey.main) return "先装配主修功法";
  if (s.injury >= 3) return "先养伤至 2 以下";
  return "";
}
export function preparationQuote(s: State, a: PreparationAction) {
  const [, route, step] = a.split(":") as [string, PreparationRoute, string];
  const cost: ResourceAmounts = step === "invite" ? { ...returnInvitation(s, route)?.cost } :
    step === "orbit" ? { ...orbitPath(s)?.cost } : {};
  if (step === "prepare") {
    if (route === "medicine") cost.herbs = 2;
    if (route === "sect") cost.contribution = 2;
    if (route === "wander") cost.stones = 4;
  } else if (step === "careful" && (route === "medicine" || route === "sect")) cost.herbs = 2;
  else if (step === "bold" && route === "wander") cost.stones = 8;
  const practice = step === "origin" ? originPractice(s) : undefined;
  const reward: ResourceAmounts = practice?.route === route ? practice.reward : {};
  return { months: practice?.months ?? 1, settlement: { cost, reward }, error: preparationRequirementError(s, a) || quoteSettlement(s, cost, reward).error };
}
export const preparationError = (s: State, a: PreparationAction) => preparationQuote(s, a).error;
export function settlePreparation(s: State, a: PreparationAction) {
  const quote = preparationQuote(s, a);
  if (quote.error || settleResources(s, quote.settlement.cost, quote.settlement.reward).error) return false;
  const [, route, step] = a.split(":") as [string, PreparationRoute, string];
  const q = s.qiJourney,
    p = q.preparations[q.gates]!;
  if (step === "prepare") {
    p[route] = 1;
    q.last =
      route === "medicine"
        ? q.gates
          ? "许照岚拈起一片揉破的药叶：“上回药篓翻了，青蟒压根没追我，倒跟着这叶子游了半里。”她把剩下的护身药包好。"
          : "你与许照岚备好护身药。下一程要穿过兽径采药，再独自护药归来。"
        : route === "sect"
          ? "你以两点贡献换了试刀帖。刀客将厚木桩往身前一立。「四只铃，师弟想先听哪一只？」"
          : "你花灵石 4 整备行装。阵风卷起石屑，打得石门劈啪作响。";
    const path = orbitPath(s);
    if (path?.route === route) q.last += path.discovery;
    const practice = originPractice(s);
    if (practice?.route === route) q.last += "沿途可用少时所长「" + practice.name + "」。";
  } else if (step === "origin") {
    q.last = originPractice(s)!.result;
    p[route] = 2;
  } else if (step === "orbit") {
    const path = orbitPath(s)!;
    q.last = path.outcome + orbitTerms(path, shrinePractice(s)?.route === route);
    (q.orbitSetups ??= []).push(route);
    p[route] = 2;
  } else if (step === "careful" || step === "bold") {
    if ((route === "sect" || route === "wander") && step === "bold")
      s.injury = Math.min(6, s.injury + 1);
    p[route] = 2;
    q.last =
      route === "medicine"
        ? q.gates ? (step === "careful" ? "你用护身药走过浅滩，在泉边留好了退路。" : "你循新旧水痕找到泉眼，记下了青蟒出没的支流。") : step === "careful"
          ? "你用护身药沿浅水绕过兽径，带回了药篓。"
          : "你辨清新旧足迹，从下风处采药归来。"
        : route === "sect"
          ? step === "careful"
            ? "你用药泥敷腕，贴着桩面一转。刀背打在木头上，震得一串松针落地。"
            : "你以剑硬接，虎口裂开一道口子。伤势 +1。刀势尽处，握刀的手露在桩外。"
          : step === "careful"
            ? "你辨明灵流方向，破去外围禁制。"
            : "你耗灵石 8 强破禁制，伤势 +1。";
    q.last += "前方尚有阻拦，须亲自闯过；也可先回山休整。";
  } else {
    const invitation = step === "invite" ? returnInvitation(s, route) : undefined;
    if (invitation && route === "wander") q.people.smith = true;
    q.valleyTrial = route === "medicine" && q.gates === 1
      ? { observed: invitation ? 1 : 0, lured: !!invitation } : null;
    q.trial = route;
    const lesson = shrinePractice(s);
    const ambush = orbitAmbush(s, route);
    q.trialProgress = invitation?.progress ?? (lesson?.route === route || ambush ? 1 : 0);
    q.route =
      route === "medicine"
        ? "medicine"
        : route === "wander"
          ? "array"
          : s.journey.main === "blade"
            ? "sword"
            : "medicine";
    q.node = 1;
    q.last = ambush ? (lesson?.route === route ? lesson.opening : "") + ambush.name + " · " + orbitTerms(ambush, lesson?.route === route) : invitation?.arrival ?? (lesson?.route === route ? lesson.opening : `${preparationRoutes[route].name}：最后一场须由你独自应对。失败可恢复后重试，不必重做已完成的准备。`);
  }
  return true;
}
export const trialSabreName = (gates: number) => gates ? "守帖刀客" : "试招刀客";

export function preparationEnemy(s: State) {
  const q=s.qiJourney;
  const route=q.trial ?? 'medicine';
  // The second visit to the valley is guarded by the spring python, whose
  // reflection opening differs from the marten's three pounces.
  const medicine = q.gates
    ? {name:'护泉青鳞蟒',identity:'spring-python',kind:'妖兽',image:'/art/scene2d/spring-python-v1.png',trait:q.valleyTrial ? '药草生在泉眼石缝。可循水配药引开青蟒，也可辨清泉涌、稳身取草；直接击退它同样能取药。' : '守泉而非护药：正确应对三次，辨清倒影与水下的真身，便能驱走青蟒取草。也可直接击退。',pattern:springBeats.map(beat => beat.move),tells:q.valleyTrial ? springBeats.map(beat => beat.tell) : ['水面倒影先动，真身仍盘在泉口草下。','蛇尾横扫泉口，草叶被压出一道水痕。','吐息后鳞甲短暂张开，露出颈下鳞缝。','盘身收紧，泉面再次漾开倒影。']}
    : {...herbMarten,trait:'顺着来势护篓三次便能脱身，也可直接击退灵貂。',pattern:herbMartenPattern,tells:herbMartenTells};
  const definitions={
    medicine,
    sect:{name:trialSabreName(q.gates),identity:'escort-raider',kind:'人族',image:'/art/characters/raider.webp',trait:'他横刀挡在试帖前。破招四次，或先将他击退，即可取帖。',pattern:['guard','discern','strike','guard'] as Move[],tells:['刀客忽然矮身，刀气贴地直奔脚踝。','桩旁两道人影同时举刀，只有一侧的树枝往下沉了沉。','刀客挥刀落空，空门露出。','刀背符光大盛，一记重击直落肩头。']},
    wander:{name:'兕面铜卫',identity:'outer-bronze-guard',kind:'傀儡',image:'/art/bestiary/bronze.webp',trait:'破阵目标：正确辨影三次，拆除三个枢点；也可击碎铜卫使阵势停转。',pattern:['discern','guard','discern','strike'] as Move[],tells:['左侧阵线闪过假光，真枢点藏在铜臂下。','牛首一低，两条铜臂横扫而来。','阵线重接，铜臂上的红光一明一暗。','胸前铜甲张开散热，露出烧红的内核。']},
  };
  return {...definitions[route],hp:q.gates?90:60,attack:q.gates?16:13,realm:0 as const,stage:q.gates?2:1};
}
/** Trial count stays in one place so quotes and settlement cannot drift. */
export function qiTrialTarget(s: State) {
  return s.qiJourney.trial === 'sect' ? 4 : 3;
}
/** The objective reads differently once the valley guardian is no longer the marten. */
export function qiTrialObjective(s: State) {
  const q = s.qiJourney;
  return q.trial === 'sect'
    ? '破招鸣铃'
    : q.trial === 'medicine'
      ? q.gates
        ? '辨明泉眼'
        : '药篓护持'
      : '拆解枢点';
}
export function preparationTrialStep(s: State, route: PreparationRoute) {
  if (route === 'sect' && s.qiJourney.gates > 0) return '夺取内府试帖';
  if (route === 'wander' && s.qiJourney.gates > 0) return '破解古阵';
  return route === 'medicine' && s.qiJourney.gates > 0
    ? '辨泉实战'
    : preparationRoutes[route].steps[2];
}
export function completePreparation(s: State) {
  const q = s.qiJourney,
    r = q.trial!;
  if (!q.gates && q.orbitSetups?.includes(r)) {
    q.orbitSetups = q.orbitSetups.filter(route => route !== r);
    if (!q.orbitSetups.length) delete q.orbitSetups;
  }
  q.preparations[q.gates]![r] = 3;
  if (r === "medicine") {
    s.herbs += 4;
    q.people.beastLesson = true;
  }
  if (r === "sect") {
    s.stones += 8;
    s.journey.contribution += 2;
  }
  if (r === "wander") {
    s.stones += 10;
    q.people.constructLesson = true;
  }
  q.valleyTrial = null;
  q.trial = null;
  q.node = 0;
  q.duel = null;
  q.route = null;
  q.last += r === 'medicine'
    ? ` 你带回四株灵草。${q.gates ? '泉涌之中也能稳住气息，这份从容会随你走进内府。' : '往后再遇妖兽，辨清它的起手，收势时便知道从哪里卸力。'}（灵草 +4，气势上限 +6）`
    : ` ${preparationRoutes[r].name}已完成。${preparationRoutes[r].reward}`;
}

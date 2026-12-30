import { dutyMentor } from "./mentors";
import { cartHelp } from "../arena/cart-banner";
import { realmPrice } from "../economy/realm";
import { quoteSettlement, settleResources } from "../economy";
import { pactEarnedTrust } from "../secret-pact/rules";
import type { State } from "../world";
import { cultivationStageIndex } from "../progression";
import { workshopLock } from "../workshop/rules";
import type { DeedTier, Method, Office } from "./state";
import { escortEcho, escortPressure, forkEcho, oldRoadReflection } from "./escort-pressure";
export type RecognitionAction =
  | { kind: "inner" | "appoint" | "defer" | "resign" }
  | { kind: "undertake" | "routine"; tier: DeedTier; method: Method };
export const hasExperience = (s: State) =>
  s.expedition.cleared >= 1 ||
  s.qiJourney.preparations.some((p) => Object.values(p).some((v) => v === 3));
export const hasOldRoad = (s: State) =>
  s.realm === 1 && (s.adventure.road.surveyed || s.expedition.cleared === 3);
export const currentOffice = (s: State): Office =>
  s.recognition.affiliation === s.journey.branch ? s.recognition.office : 0;
export function eligibleOffice(s: State): Office {
  if (s.realm >= 2) return 0;
  if (
    s.realm === 1 &&
    s.foundationJourney.cultivation >= 200 &&
    s.foundationJourney.growth.refined &&
    (s.recognition.deeds.some((d) => d.tier === 1) || pactEarnedTrust(s))
  )
    return 2;
  return (s.realm >= 1 || cultivationStageIndex(s) >= 1) && hasExperience(s)
    ? 1
    : 0;
}
export function officeName(s: State, tier: Office = currentOffice(s)) {
  if (tier === 1 && s.realm)
    return { none: "勘脉客卿", dan: "丹房掌炉", jian: "剑阵执事" }[s.journey.branch];
  return tier === 2
    ? { none: "勘脉主事", dan: "丹房主事", jian: "剑堂主事" }[s.journey.branch]
    : tier === 1
      ? { none: "受邀领队", dan: "护药领队", jian: "护送领队" }[
          s.journey.branch
        ]
      : "未任职";
}
export function identity(s: State) {
  if(s.qiJourney?.volume && s.realm>=1 && s.journey.branch!=="none")return s.realm===1?"内门弟子":s.realm===2?"金丹真人":"元婴老祖";
  return s.journey.branch === "none"
    ? "散修"
    : s.recognition.innerMonth !== null
      ? "内门弟子"
      : s.journey.rank
        ? "外门弟子"
        : "记名弟子";
}
export function jobName(s: State, tier: DeedTier) {
  if (s.realm && tier === 0) return "故道听铃";
  return {
    none: ["领队过山口", "探查旧阵灵压", "合勘深山灵脉"],
    dan: ["独护一篓药", "主持护脉药会", "引地火炼制灵丹"],
    jian: ["独领山口药队", "主持旧阵试剑", "镇压深山剑煞"],
  }[s.journey.branch][tier]!;
}
export function mountainEscortSkill(s: State) {
  if (escortPressure(s)) return "pressure";
  if (cultivationStageIndex(s) >= 2) return "breath";
  if (s.sense >= 8 && s.study >= 2) return "sight";
  return null;
}
export function recognitionQuote(s: State, a: RecognitionAction) {
  let error = workshopLock(s)
      ? "先处理眼前之事或结束历练，再来商议任用与行程"
      : "",
    months = 0,
    herbs = 0,
    stones = 0,
    contribution = 0;
  if (!error && s.adventure.step !== "done") error = "先救回药工，再来商议行程";
  if (s.outerSea.location !== "home") error ||= "先回听松，再与药队商议行程";
  if (s.realm >= 2 && a.kind !== "resign" && !("tier" in a && a.tier === 0))
    error ||= "山中已有后辈执掌行牌，可回访故道";
  if (a.kind === "inner") {
    error ||=
      s.journey.branch === "none"
        ? "先拜入师门"
        : s.recognition.innerMonth !== null
          ? "已入内门"
          : !hasOldRoad(s)
            ? "筑基后重返青嶂，打通旧阵或踏勘归路，再回山受录"
            : "";
  } else if (a.kind === "appoint") {
    const level = eligibleOffice(s);
    error ||= !level
      ? "修至炼气中期，亲自完成一次护送或成长路线实战"
      : currentOffice(s) >= level
        ? "已受此职"
        : level === 2 &&
            s.journey.branch !== "none" &&
            s.recognition.innerMonth === null
          ? "先回师门受录内门"
          : "";
  } else if (a.kind === "resign") {
    error ||= !currentOffice(s) ? "眼下未任职" : "";
  } else if (a.kind === "defer") {
    error ||= s.recognition.deferred ? "已记下暂缓之意" : "";
  } else if (a.kind === "undertake" || a.kind === "routine") {
    if (
      ![0, 1, 2].includes(a.tier) ||
      !["supplies", "skill"].includes(a.method)
    )
      return {
        error: "未知差事或行路办法",
        months,
        herbs,
        stones,
        contribution,
        settlement: { cost: {}, reward: {} },
      };
    const done = s.recognition.deeds.some((d) => d.tier === a.tier);
    if (s.realm && a.tier === 0 && done) error ||= "山口已有后辈接手，旧事已记入行牌";
    error ||=
      s.realm < 2 && currentOffice(s) < (a.tier === 2 ? 2 : 1) ? "先接受相应任用" : "";
    error ||=
      a.tier >= 1 && !hasOldRoad(s) ? "先以筑基之力打通旧阵或踏勘归路" : "";
    error ||=
      a.tier >= 1 &&
      s.journey.branch !== "none" &&
      s.recognition.innerMonth === null
        ? "先受录内门，再主持此事"
        : "";
    error ||=
      a.tier === 2 &&
      (s.foundationJourney.cultivation < 200 ||
        !s.foundationJourney.growth.refined)
        ? "筑基中期亲自取材炼元后，方可主持深山修行"
        : "";
    error ||=
      a.kind === "routine"
        ? !done
          ? "先亲自办成此事，再循熟路简办"
          : ""
        : done
          ? "此事已记入履历；可选择熟路差事"
          : "";
    error ||= s.injury > 2 ? "先静养至伤势 2 或以下" : "";
    months = 1;
    const help = a.tier === 0 ? cartHelp(s) : undefined;
    const allowance = a.method === "supplies" ? a.tier + 2 : 0;
    herbs = allowance - (allowance && help === "bell" ? 1 : 0);
    // Skill replaces supplies only after actual practice, never by an empty title.
    const skilled =
      a.tier === 0
        ? mountainEscortSkill(s)
        : a.tier === 1
          ? s.journey.main !== null && s.growth.training[s.journey.main] >= 1
          : s.journey.main !== null &&
            s.growth.training[s.journey.main] === 2 &&
            s.foundationJourney.inheritance === s.journey.main;
    error ||=
      a.method === "skill" && !skilled
        ? a.tier === 0
          ? "需神识 8、心得 2；或修至炼气后期"
          : a.tier === 1
            ? "需装配熟练或通达的主修功法"
            : "需装配与沉井传承相合的通达主修"
        : "";
    error ||=
      s.herbs < herbs ? `需灵草 ${herbs}；可采药、购草或另选凭本领行事` : "";
    if (s.realm < 2) {
      stones =
        (a.kind === "routine" ? [8, 12, 16] : [12, 18, 24])[a.tier]! + allowance * 2;
      if (help === "fork" && a.method === "skill") stones += 2;
      contribution = s.journey.branch === "none" ? 0 : 1;
      if (s.journey.branch === "none") stones += 2;
    }
  } else error ||= "未知任用事项";
  if (s.realm < 2 && (a.kind === "routine" || a.kind === "undertake")) stones = realmPrice(stones, a.tier > 0 ? 1 : 0);
  const settlement = { cost: { herbs }, reward: { stones, contribution } };
  error ||= quoteSettlement(s, settlement.cost, settlement.reward).error;
  return { error, months, herbs, stones, contribution, settlement };
}
export function runRecognition(
  input: State,
  a: RecognitionAction,
  id: string,
  tick: (s: State) => State,
): State {
  const quote = recognitionQuote(input, a);
  if (quote.error) return input;
  let s = structuredClone(input);
  if (quote.months) {
    s = tick(s);
    if (s.status !== "alive" || s.pending || s.social.scene) {
      s.recognition.last =
        s.status === "alive"
          ? s.realm >= 2 ? "行前有信，山口之行暂缓。药材未动。" : "行前有信，暂缓出发。药材未动，报酬未领。"
          : "寿元已尽，此行未成。";
      return finish();
    }
  }
  const r = s.recognition;
  const { speaker, successor } = dutyMentor(s);
  if (a.kind === "inner") {
    r.innerMonth = s.month;
    const dan = s.journey.branch === "dan";
    const words = successor
      ? "旧阵的回执在这儿。烦您在名册上落个款。"
      : dan
        ? "过旧阵时都能分神护人了，还怕看不住一炉药？这回你来主炉吧，我替你看药。"
        : "青嶂的剑阵还缺个主阵的人。阵眼那柄剑，你可敢接？";
    r.last = (dan ? speaker + "将你的名字录入内门册" : speaker + "将内门名册摊开") +
      "：“" + words + "”内门已受录，可主持" +
      (dan ? "护脉药会" : "旧阵试剑") + "；借丹房炼化筑基主材，贡献由 8 减为 6。";
  } else if (a.kind === "appoint") {
    r.office = eligibleOffice(s);
    r.affiliation = s.journey.branch;
    r.deferred = false;
    if (
      !r.appointments.some(
        (x) => x.tier === r.office && x.affiliation === r.affiliation,
      )
    )
      r.appointments.push({
        tier: r.office as 1 | 2,
        affiliation: r.affiliation,
        month: s.month,
      });
    r.last =
      `${officeName(s)}之职已受。` +
      (s.realm === 1
        ? speaker + "递来行牌。“" + {
          dan: "这面刻着火纹，凭它开炉。炉火一转青，你就接手。",
          jian: "试剑时把行牌嵌进阵眼。剑光一起，我在阵外替你掠阵。",
          none: "这面行牌能开旧阵。请道友探一探，山下那两股灵压可出自同一条脉？",
        }[s.journey.branch] + "”"
        : successor
        ? speaker + "双手奉上行牌：“出行的名册已备好，劳您过目。”"
        : s.journey.branch === "dan"
        ? "温蘅把药册交给你：“用什么药，遇险往哪儿退，你自己拿主意。回来记得跟我说说。”"
        : s.journey.branch === "jian"
          ? "季衡将行牌递来：“这趟你带队。挑好路了，先说给押尾的人听。”"
          : "药队管事将行牌交给你：“听说你亲自闯过险路。这一程，有劳领路。”") +
      (s.realm ? "闭关前随时可交还行牌。" : "可先备药稳行，也可凭所学护住队伍；闭关前随时可交还行牌。");
  } else if (a.kind === "defer") {
    r.deferred = true;
    r.last = "你暂缓任用，先去修行。日后有意，再来商议。";
  } else if (a.kind === "resign") {
    r.office = 0;
    r.deferred = true;
    r.last = s.realm >= 2 ? "你解下旧行牌。新领队把它挂在车头，和自己的那面并排。" :
      "你交还行牌，腾出时间闭关远行。旧日亲历仍记在册中，日后也可再来受职。";
  } else if (a.kind === "undertake" || a.kind === "routine") {
    if (settleResources(s, quote.settlement.cost, quote.settlement.reward).error) return input;
    if (a.kind === "undertake")
      r.deeds.push({
        tier: a.tier,
        method: a.method,
        affiliation: s.journey.branch,
        month: s.month,
      });
    let outcome =
      a.method === "supplies"
        ? s.realm >= 2 ? `你拣出灵草 ${quote.herbs} 株，教药童沿叶脉剖开。草汁滴进滚水，一锅护脉汤分到了末车。` : `你用灵草 ${quote.herbs} 备好护脉药，带众人沿缓路稳行。`
        : a.tier === 0
          ? escortPressure(input)?.outcome ?? (mountainEscortSkill(input) === "breath"
            ? "你以自身灵息托住山口逆流，让背药的人逐个通过。药篓里的灵草一株也没动。"
            : "你辨清山口灵流，领众人循着平缓处穿过。药篓里的灵草一株也没动。")
          : a.tier === 1
            ? "你展开筑基灵息，探入曾逼你退回的旧阵。三道灵压循指尖而回，阵图上多出一道暗纹。"
            : "你将沉井所学运过回流，循着山根勾出两道暗脉。灵光从脚下一直亮到山巅。";
    if (a.tier === 0 && a.method === "skill") outcome += escortEcho(input) + forkEcho(input);
    const help = a.tier === 0 ? cartHelp(input) : undefined;
    if (help === "bell" && a.method === "supplies")
      outcome += "车尾铃响，众人一齐收脚。药篓没颠，省下一株灵草。";
    if (s.realm >= 2) {
      r.last = outcome + oldRoadReflection(input, a.method);
      return finish();
    }
    if (a.tier > 0) {
      const preparation = a.method === "supplies" ? `你以灵草 ${quote.herbs} 株护住经脉。` : "";
      if (s.journey.branch === "jian")
        outcome = preparation + (a.tier === 1 ? "你并指引动旧阵，以本命剑诀接下阵眼吐出的三道剑光。" : "你借沉井回流之势，将散逸的剑煞一道道压回山腹。");
      else if (s.journey.branch === "dan")
        outcome = preparation + "你引来一线地火。丹炉三鸣，余火退入地底，炉中凝出一颗青丹。";
      else if (preparation)
        outcome = preparation + (a.tier === 1 ? "阵纹反卷，你贴着灵压最薄处落笔，拓出了藏在石下的阵眼。" : "你将药气沉入泉眼，两缕白雾从山腰腾起，标出了灵脉的去向。");
    }
    if (s.journey.branch === "dan" && a.tier === 1)
      outcome =
        a.method === "supplies"
          ? `你用灵草 ${quote.herbs} 调和药性，${speaker}在旁看药，由你坐镇药炉。成药交给药工，送往沿路药站。`
          : `你以筑基灵息稳住炉火，按熟习的行功法调和药力。${speaker}验过成药，点头让药工装篓送出。`;
    r.last =
      `${jobName(s, a.tier)}：${outcome}` +
      (a.kind === "undertake"
        ? a.tier ? "此事已记入履历，往后可循例再办。" : s.realm ? "山口交给后辈，各处已有接应。" : "归来时，药工问你：“下回几时起行？”此事已记入履历，往后可循熟路简办。"
        : "旧路已熟，此番不再逐处停留试探。") +
      `灵石 +${quote.stones}${quote.contribution ? "，贡献 +1" : ""}；耗时一月。`;
  }
  return finish();
  function finish() {
    s.seen = [...s.seen, id].slice(-512);
    s.log.unshift({ month: s.month, kind: "story", text: s.recognition.last });
    s.log = s.log.slice(0, 180);
    return s;
  }
}

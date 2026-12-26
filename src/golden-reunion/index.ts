import { gifts, giveLine, knotEffect, knotVoice, publicThanks, privateThanks, surveyHerbs, surveyPay, type SuGift } from "./gifts";
import { harvestMaterials, materialStock } from "../economy/realm";
import { matchingSignal, suSounding, type RopeReply } from "./rope-signal";
import { hasFact } from "../proof-chronicle/rules";
import { reunionLetterEcho } from "../correspondence/history";
import type { State } from "../world";
import { companionChronology } from "../golden-story/companion";
import { companionIntimacy } from "../companion-voice";
import { artifactReady } from "../equipment";
import { quoteSettlement, type ResourceAmounts } from "../economy";
import type { ReunionApproach } from "./state";
export type ReunionAction =
  | { kind: "invite" | "meet" | "anchor" | "depart" | "useAbility" }
  | { kind: "cross"; signal?: RopeReply }
  | { kind: "plan"; approach: ReunionApproach }
  | { kind:"give"; gift:SuGift }
  | { kind: "share"; sharing: "public" | "private" };
export const reunionKnown = (s: State) =>
  s.social.gender === "male" &&
  s.goldenStory.companionGoldenAt !== null &&
  s.goldenStory.companionConfirmedAt !== null &&
  s.goldenStory.companionLetters.includes(4);
export const reunionAvailable = (s: State) =>
  reunionKnown(s) && (companionChronology(s)?.age ?? 6000) < 6000;
export function reunionCapability(s: State, approach: ReunionApproach | null) {
  const active = (id: "tideSeal" | "spiritPearl" | "tideBlade") =>
    s.treasures.artifacts.includes(id) && artifactReady(s, id);
  if (approach === "ward" && active("tideSeal"))
    return { name: "镇潮印", support: "镇潮印压住回流，省去一月反复布锚" };
  if (approach === "ward" && s.outerSea.method === "clear")
    return { name: "澄息法", support: "澄息法缓住潮息，省去一月反复布锚" };
  if (approach === "survey" && active("spiritPearl"))
    return { name: "定神珠", support: "定神珠映清水下双影，省去一月复测" };
  if (approach === "survey" && s.spirit.manual === "learned")
    return { name: "分念诀", support: "分念诀同时照看尺影与归绳，省去一月复测" };
  if (approach === "edge" && active("tideBlade"))
    return { name: "潮纹剑", support: "潮纹剑沿罡隙切开旧桩，省去一月换位" };
  return null;
}
export function reunionSupport(s: State, approach: ReunionApproach | null) {
  return reunionCapability(s, approach)?.support ?? "";
}

/** Only both authors' navigable page reached the ferrymen; no private notes travelled. */
export function hasPublicReunionChart(s: State) {
  return s.foundationJourney.heroine.map !== "none" && hasFact(s, "shareCharts");
}

export function reunionAnchorPlan(s: State, approach: ReunionApproach | null) {
  if (hasPublicReunionChart(s))
    return { months: 1, note: "合署图上已有外桩的阵印，只需一月校绳。" };
  const support = reunionSupport(s, approach);
  return support
    ? { months: 1, note: support + "。" }
    : { months: 2, note: "用普通绳尺沿堤布锚，需两月。" };
}

export function reunionQuote(s: State, a: ReunionAction) {
  const r = s.goldenStory.reunion;
  let error = "",
    months = 0,
    herbs = 0, stones = 0;
  const reward: ResourceAmounts = {};
  if (!reunionAvailable(s))
    error = "须先核验苏婉宁的凝丹来信，并有可靠的在世近况";
  if (
    a.kind !== "invite" &&
    (s.outerSea.location !== "ferry" ||
      !s.outerSea.met ||
      s.conclave.location !== "away")
  )
    error ||= "循现有海路到外海古渡，再续此约";
  switch (a.kind) {
    case "invite":
      if (r.stage !== "none") error ||= "会面之约已记下";
      break;
    case "meet":
      if (r.stage !== "invited") error ||= "先托驿使约在古渡见面";
      break;
    case "plan":
      if (
        !["met", "planned"].includes(r.stage) ||
        !["ward", "survey", "edge"].includes(a.approach)
      )
        error ||= "此时不能更换分工";
      break;
    case "anchor":
      months = reunionAnchorPlan(s, r.approach).months;
      if (r.stage !== "planned") error ||= "先商定分工，归绳只需布设一次";
      break;
    case "useAbility":
      months = 1;
      herbs = 2;
      if (r.stage !== "planned") error ||= "先商定分工；已布归绳者沿原路实测即可";
      if (!reunionSupport(s, r.approach)) error ||= "尚无可用的法门或法宝。换个分工，或先去系归绳。";
      break;
    case "cross":
      months = 1;
      if ("signal" in a && (!matchingSignal(s) || (a.signal !== "draw" && a.signal !== "ease")))
        error ||= "眼下没有这段绳讯，先与苏婉宁商定分工";
      if (!["planned", "anchored"].includes(r.stage))
        error ||= "先商定分工，再观察侧堤潮势";
      break;
    case "share":
      if (r.stage !== "resolved" || !["public", "private"].includes(a.sharing))
        error ||= "实测完成后再商议路图";
      else if (a.sharing === "public") {
        if (materialStock(s,2) > 1e9-surveyHerbs) error ||= "凝露灵草已近上限，腾出四株的位置再来领。批注和酬谢仍为你留着。";
      } else reward.stones = surveyPay;
      break;
    case "give":
      if (r.stage !== "shared" || r.given || (a.gift !== "lamp" && a.gift !== "seal"))
        error ||= "议定路图后，临行只送一件修行礼。";
      else stones = gifts[a.gift].price;
      break;
    case "depart":
      if (r.stage !== "shared") error ||= "先议定此次成果，再各赴前程";
      break;
    default:
      error ||= "未知同行行动";
  }
  const settlementError = quoteSettlement(s, { herbs, stones }, reward).error;
  if (a.kind === "share" && settlementError)
    error ||= "灵石已近上限，腾出八枚中品灵石的位置再来领。批注和酬谢仍为你留着。";
  else error ||= settlementError;
  return { error, months, stones, herbs, reward };
}
export const reunionAbility = {
  ward: { label: "丹元分潮 · 镇住脉眼", result: "你以丹元截住两股逆流，苏婉宁将水尺直插脉眼。尺尖穿过石堤，在百丈外的水下闪了一闪。" },
  survey: { label: "神识辨影 · 锁定真脉", result: "你看清两道尺影只有一道逆水而行。苏婉宁循你指尖一挑，幻影散去，露出水下灵脉。" },
  edge: { label: "御剑切开潮隙", result: "你驾潮纹剑劈开罡隙。苏婉宁将尺尖压进剑痕，赶在潮隙弥合前拓下了整条灵脉。" },
} as const;
export const approachNames = {
  ward: "稳住回流",
  survey: "辨清双影",
  edge: "切开旧桩",
};
/** Mutates only the command-owned draft after time/resource settlement. */
export function applyReunion(s: State, a: ReunionAction): string {
  const r = s.goldenStory.reunion;
  switch (a.kind) {
    case "invite":
      r.stage = "invited";
      r.last =
        "你托药路驿使回信，约在外海古渡见面。苏婉宁在回笺上画了个绳结：“我往古渡再测一回侧堤。你忙完再来，认准旧结旁边新接的那截线。”";
      break;
    case "meet":
      r.stage = "met";
      r.metAt = s.month;
      r.last =
        "苏婉宁把尺绳搁在石台上。旧结还在，绳尾新接了一截线。" +
        (suSounding(s)?.elapsed ?? "") + reunionLetterEcho(s);
      break;
    case "plan":
      r.approach = a.approach;
      r.stage = "planned";
      r.last = matchingSignal(s)?.plan ?? {
        ward: "你负责稳住回流，她分神校准水尺；两人各留一股灵力照看退路。",
        survey:
          "你辨水下双影，她以金丹灵力撑住侧堤；遇到看不清的落点，先退回绳结处。",
        edge: "你认准旧桩下的潮隙，苏婉宁在剑锋旁悬起水尺，等你出剑。",
      }[a.approach];
      break;
    case "anchor":
      r.stage = "anchored";
      r.last = (hasPublicReunionChart(s)
        ? "苏婉宁自阵外抛下归绳，你顺手接住，照合署图上的白记号系回外桩。你们用一月校过里侧的绳。"
        : reunionSupport(s, r.approach)
          ? reunionAnchorPlan(s, r.approach).note + "你们一月系好归绳。"
          : "你们从外桩往里逐段布锚，往返两个月。") +
        "苏婉宁往回拽了拽尺绳：“先别走。等浪再低一尺。”";
      break;
    case "useAbility":
      r.stage = "resolved";
      r.last = `你运起${reunionCapability(s, r.approach)!.name}。${reunionAbility[r.approach!].result}你们用灵草2护住连续行功的经脉，一月完成此次实测，省下了逐段布锚的往返。苏婉宁在图上添了新线：“你看，水底下还有一道灵脉。下回我要顺着它走到底。”`;
      break;
    case "cross":
      if (a.signal) {
        const reading = matchingSignal(s)!;
        if (a.signal === reading.reply) {
          r.stage = "resolved";
          r.last = reading.success + "苏婉宁抬眼望你。「" + reading.answer + "」";
        } else {
          r.mistakes = Math.min(100, r.mistakes + 1);
          r.last = reading.miss + "用去一月，未伤身，仍可重测或先布锚。";
        }
      } else if (r.stage === "planned") {
        r.mistakes = Math.min(100, r.mistakes + 1);
        r.last =
          "侧浪遮住落点，苏婉宁与你同时收势退回石台。没有受伤，也没丢行装，但这一月未能留下可靠读数。“先系归绳。再往下探，连你的神识也得卷进去。”";
      } else {
        r.stage = "resolved";
        r.last = `你以${approachNames[r.approach!]}接住这段潮势，苏婉宁完成另一侧的测读。尺影穿透堤底，照出了一条暗藏的灵脉。她把两人的读数并排写下：“旧图上的空白，这次终于能落笔了。”你也记下了自己运器与收息的差别。`;
      }
      break;
    case "share":
      r.stage = "shared";
      r.sharing = a.sharing;
      if (a.sharing === "public") harvestMaterials(s,surveyHerbs);
      r.last =
        a.sharing === "public"
          ? "你们同意公开安全落点，私修批注各留一份。勘界堂送来" + publicThanks + " 株作为复测酬谢。苏婉宁添了校图年月：“后来人照着走，也得知道潮路会变。”"
          : "你们暂留完整测图，先把危险落点告知勘界堂，待下次复核再议公开。勘界堂支付勘路报酬" + privateThanks + "。苏婉宁收起底图：“可以。没验稳的地方，连我的神识都探不到底。”";
      break;
    case "give":
      r.given = a.gift;
      r.last = giveLine(s,a.gift);
      break;
    case "depart":
      r.returnKnot = true;
      r.stage = "departed";
      r.departedAt = s.month;
      r.last =
        "苏婉宁把归潮结系在你腕上。「" + knotVoice(s) + "」" +
        (companionIntimacy(s) === "ordinary" ? "她把古渡的信路添在图角。" : "她将古渡的信路写在你掌心。") +
        "「下回见面，也让我见识见识你的新本事。」" + knotEffect;
      break;
  }
  return r.last;
}
export function reunionFollowup(s: State) {
  const r = s.goldenStory.reunion;
  const letter = r.given ? gifts[r.given].letter : "";
  return letter + (r.sharing === "public"
    ? "勘界堂已将新图拓入玉简。灵脉尽头的那处裂隙，我还得去看一眼；你那份修行批注，我另收着，没交给刻图的人。那段旧绳我带走了，等下次见面再换。"
    : "下游的回流还须再看，整图且不急着刻。险处已告诉勘界堂，底图我收着。等你得闲，再一起走一回。");
}

/** The receiving teaching system needs only the topic supported by actual field notes. */
export function reunionTeaching(s: State): 'ground'|'spirit'|'method'|null {
  const r=s.goldenStory.reunion;
  if(!['resolved','shared','departed'].includes(r.stage) || !r.approach)return null;
  return {ward:'ground',survey:'spirit',edge:'method'}[r.approach] as 'ground'|'spirit'|'method';
}

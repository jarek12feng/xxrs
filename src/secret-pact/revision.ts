import { crossEntrance, entranceCurrent } from "./entrance-current";
import { boatmanReply, foreignLedgers, hasFreightPapers, type LedgerSite } from './foreign-ledger';
import { pactCompensation, flowMistakeDamage } from "./values";
import type { State } from "../world";
import type { SecretPact } from "./state";
import { pactActivity } from "./state";
export type PactRevisionAction =
  | "guardFlow"
  | "readFlow"
  | "breakFlow"
  | "retryFlow"
  | "withdrawFlow"
  | "notice"
  | "preparePursuit"
  | "confront"
  | "witness"
  | "identityAccept"
  | "identityDecline"
  | "observeScale"
  | "foreignNews"
  | "askBoatman"
  | "replyHome"
  | "keepHome";
export const revisionActions: readonly string[] = [
  "guardFlow",
  "readFlow",
  "breakFlow",
  "retryFlow",
  "withdrawFlow",
  "notice",
  "preparePursuit",
  "confront",
  "witness",
  "identityAccept",
  "identityDecline",
  "observeScale",
  "foreignNews",
  "askBoatman",
  "replyHome",
  "keepHome",
];
export const hasPactMaterial = (s: State) =>
  ["salamander", "deer", "frontier"].some((x) =>
    s.foundationJourney.won.includes(x as never),
  );
export function pactDestinationError(
  s: State,
  site: Exclude<SecretPact["site"], "away">,
) {
  const q = s.foundationJourney,
    p = s.secretPact;
  if (s.realm !== 1) return "筑基时再赴此行";
  if (pactActivity(p)) return "先完成眼前险阵，或沿退路撤回";
  if (q.rescue > 0 && q.rescue < 4) return "先完成古道接应，来信没有期限";
  return site === "zhaoxuan"
    ? q.cultivation < 200 || q.ferry < 4 || !hasPactMaterial(s)
      ? "筑基中期完成三地任一路取材，再赴照玄"
      : !["promised", "inside", "betrayed", "resolved"].includes(p.stage)
        ? "先与叶照约定同行"
        : p.trial === "complete"
          && !(p.outcome === "retreated" && !p.settled) ? "照玄历练已完成"
          : ""
    : p.pursuit !== "notified" || p.settled
      ? "尚无待处理的断碑驿来信"
      : "";
}
/** Called only after the shared travel engine has paid and completed the route. */
export function arrivePactSite(
  s: State,
  site: Exclude<SecretPact["site"], "away">,
) {
  if (pactDestinationError(s, site)) return false;
  s.secretPact.site = site;
  s.secretPact.last =
    site === "zhaoxuan"
      ? "你抵达照玄外的石阶。叶照指着退路，等你决定怎样备阵。"
      : "你走进断碑驿。驿主留出空院，要求先说清旧约，再论争端。";
  return true;
}
export { flowMistakeDamage } from './values';
export function flowCue(s: State) {
  const p = s.secretPact,
    h = p.hazard;
  if (!h) return "";
  const entrance = entranceCurrent(p);
  if (entrance) return entrance;
  const expected = ["guardFlow", "readFlow", "breakFlow"][h.progress]!;
  if (p.site === "brokenStele")
    return {
      expected,
      text:
        expected === "guardFlow"
          ? "对手横剑压来，先护住身前。"
          : expected === "readFlow"
            ? "剑影绕向侧面，辨清实招再应对。"
            : "来招已尽，趁空隙反击迫他退开。",
    };
  return {
    expected,
    text:
      expected === "guardFlow"
        ? "逆流正压向归绳，先护住阵脚。"
        : expected === "readFlow"
          ? "两道回流相交，须辨出仍与出口相连的细流。"
          : "阵隙已露，趁回流未合切开出口。",
  };
}
export function revisionQuote(s: State, a: PactRevisionAction) {
  const p = s.secretPact,
    q = s.foundationJourney;
  let error = "",
    herbs = 0,
    stones = 0,
    months = 0;
  if (["guardFlow", "readFlow", "breakFlow", "withdrawFlow"].includes(a))
    error = p.hazard ? "" : "眼前没有交锋或险阵";
  else if (a === "retryFlow") {
    months = 1;
    error =
      p.site !== "zhaoxuan" ||
      !["crossing", "escape", "stabilize"].includes(p.trial) ||
      p.hazard
        ? "先抵达照玄待完成的通路"
        : s.injury > 2
          ? "先养伤至 2 或以下"
          : "";
  } else if (a === "notice")
    error =
      p.pursuit !== "pending" ||
      p.site !== "away" ||
      (q.rescue > 0 && q.rescue < 4)
        ? "在安全地点交接后再收信，古道接应期间暂缓"
        : "";
  else if (a === "preparePursuit") {
    herbs = 2;
    error =
      p.pursuit !== "notified" || p.pursuitPrepared || p.hazard
        ? "此时无需再备应战药包"
        : "";
  } else if (a === "confront") {
    months = 1;
    error =
      p.site !== "brokenStele" ||
      p.pursuit !== "notified" ||
      p.settled ||
      p.hazard
        ? "先到断碑驿对质"
        : s.injury > 2
          ? "先养伤至 2 或以下"
          : "";
  } else if (a === "witness") {
    error =
      p.site !== "brokenStele" ||
      p.pursuit !== "notified" ||
      p.settled ||
      p.hazard
        ? "先在断碑驿当面核对旧约"
        : "";
    if (p.aggressor === "player") {
      herbs = 6;
      stones = pactCompensation;
    }
  } else if (a === "identityAccept" || a === "identityDecline")
    error =
      p.story.identity !== "none" ||
      q.location !== "home" ||
      !s.adventure.road.surveyed
        ? "青嶂开路后回行前居交接"
        : "";
  else if (a === "observeScale")
    error =
      p.story.scale || q.location !== "ferry" || q.ferry < 2
        ? "进入沉井后可核对旧刻度一次"
        : "";
  else if (a === "foreignNews") {
    const site = q.location;
    if (site !== "estate" && site !== "frontier" && site !== "snow") error = "到当地核对原件";
    else if (!q.won.includes(({estate:"salamander",snow:"deer",frontier:"frontier"} as const)[site])) error = "先完成当地取材";
    else if (p.story.news.includes(site)) error = "此处已经核对过";
  } else if (a === "askBoatman") {
    if (q.location !== "frontier" || !hasFreightPapers(p.story.news)) error = "核过药庄货单和古道药签后，可在古道问陶泊";
    else if (p.story.askedBoatman) error = "陶泊已经答过这件事";
  }
  else if (a === "replyHome" || a === "keepHome")
    error =
      p.story.letter !== "none" || q.location !== "home" || !q.epilogue
        ? "筑基归山交接后再处理家书"
        : "";
  if (
    [
      "identityAccept",
      "identityDecline",
      "observeScale",
      "foreignNews",
      "askBoatman",
      "replyHome",
      "keepHome",
    ].includes(a) &&
    p.site !== "away"
  )
    error = "回到对应的交接地点再谈";
  if (
    p.hazard &&
    !["guardFlow", "readFlow", "breakFlow", "withdrawFlow"].includes(a)
  )
    error = "先结束眼前交锋";
  return { error, herbs, stones, months };
}
export function applyRevision(s: State, a: PactRevisionAction) {
  const p = s.secretPact,
    q = s.foundationJourney;
  if (["guardFlow", "readFlow", "breakFlow"].includes(a)) {
    const h = p.hazard!,
      cue = flowCue(s);
    const correct = !!cue && a === cue.expected;
    const crossing = crossEntrance(p,a);
    h.turn++;
    if (crossing) {
      h.progress += crossing.advance;
      h.hp -= crossing.damage;
    } else if (correct) h.progress++;
    else h.hp -= flowMistakeDamage(p);
    p.last = crossing?.text ?? (
      p.site === "brokenStele"
        ? correct
          ? "你接住这一招，逼对手退开一步；驿主在旁记下交锋。"
          : "你误判了来剑，护体被切开；仍可收剑退回院门整备。"
        : correct
          ? "你顺着来势稳住灵元，护着身后的人向出口挪了一段。"
          : "你错过回流的空隙，护体被撕开；归路仍在，可以撤回整备。");
    if (h.progress >= 3) {
      p.hazard = null;
      if (p.site === "brokenStele") {
        p.settled = true;
        p.pursuit = "closed";
        p.last =
          "交锋结束，你停手收剑。驿主与叶照各留一份止争约，双方不再追索玉简。" +
          (p.aggressor === "player"
            ? "叶照见你收了剑，却仍不肯与你同行。"
            : "叶照把贺崇先动手的经过写进约书，请驿主见证。");
      } else if (p.trial === "crossing") {
        p.trial = "division";
        p.last = (crossing?.text ?? "") +
          "叶照接住归绳，贺崇挡住最后一股回流。三人进入内室，石台只有一枚受法即碎的玉简，无法分抄。贺崇按着旧伤：“此法能补我的经脉，我不能轻易让。”";
      } else {
        p.trial = "complete";
        p.last = p.manual
          ? "你用自己的灵元接续内外逆流，稳住离府通路。护脉法仍归你，持续运转的实测也已完成。"
          : "你虽未得到玉简，仍将归绳稳在阵隙中，循着回流走出风口。灵元在持续逆流中运转不散，这番功夫没有白费。";
      }
    } else if (h.hp <= 0 || h.turn >= 6) {
      p.hazard = null;
      s.injury = Math.min(6, s.injury + 2);
      p.last += crossing ? " 你们退回阵外，伤势 +2。先前的取材成果仍在，石门后的玉简尚未见到。" :
        ` 本场败退，伤势 +2，${p.manual ? "已得主材和护脉法保留" : "此前所得主材保留"}。养伤后可重试，未计作完成。`;
    }
    return;
  }
  if (a === "withdrawFlow") {
    p.hazard = null;
    p.last = p.site === "brokenStele"
      ? "你收剑退回院门。驿主收起笔，止争约尚未签定。此番较量用去的一月已过，未添伤势。"
      : "你沿预留归绳退到安全石台，没有新增伤势；已用月份不退。险阵尚未完成，整备后可重试。";
    return;
  }
  if (a === "retryFlow" || a === "confront") {
    p.hazard = { hp: 100, progress: 0, turn: 0 };
    p.last =
      a === "confront"
        ? (p.manual ? "贺崇败后仍在治伤，托同阶护路修士持原信对质。" : "贺崇能够自行赶路，持原信到驿中对质。") +
          (p.aggressor === "rival" ? "你指出先毁约者，约定只论胜负，胜后互不追索。" : "叶照只证明你先动手的事实。你接受院中止争较量；胜出不会恢复她的信任。")
        : "你重新系好归绳，进入尚未完成的逆流通路。";
    return;
  }
  if (a === "notice") {
    p.pursuit = "notified";
    p.last =
      "安全交接时，驿主送来断碑驿对质书。" +
      (p.aggressor === "rival"
        ? (p.manual ? "贺崇仍不甘失去补脉法；" : "贺崇仍持着玉简，却担心你日后追索；") + "叶照愿出示他先毁约的记录，你并不欠他玉简。"
        : "贺崇要求你为先夺玉简交代；叶照不会替你遮掩。") +
      "可先整备、借见证人谈判、赴约较量或暂缓，无期限，不牵连苏婉宁。";
    return;
  }
  if (a === "preparePursuit") {
    p.pursuitPrepared = true;
    p.last = "灵草 2 配成应战药包；断碑驿失误承伤由 45 降至 35。";
    return;
  }
  if (a === "witness") {
    p.settled = true;
    p.pursuit = "closed";
    const agreement = p.manual ? "护路修士带走止争约，答应交还贺崇。" : "贺崇当着驿主的面签下了止争约。";
    p.last = p.aggressor === "player"
      ? `你承认先毁约，交出六株灵草与${pactCompensation}枚下品灵石作治伤补偿。${agreement}叶照仍拒绝同行。`
      : `叶照逐项核对石门前的旧约，证明贺崇先夺宝。你无需赔付。${agreement}`;
    return;
  }
  if (a === "identityAccept" || a === "identityDecline") {
    p.story.identity = a === "identityAccept" ? "accept" : "decline";
    p.last =
      (s.journey.branch !== "none"
        ? "温蘅不再把你排进新弟子的轮值，邀请你日后带队护药。"
        : "温蘅以听松宗名义邀你合作护药，明确散修仍无宗籍。") +
      (a === "identityAccept"
        ? "你答应在方便时接应药队，不许下随叫随到的承诺。"
        : "你说明仍要远行，婉拒固定职责；求教与合作的门仍开着。") +
      "师长提醒：中期取材之后，还须在照玄的持续逆流中检验灵元，才能稳步迈向后期。";
    return;
  }
  if (a === "observeScale") {
    p.story.scale = true;
    p.last =
      "你把拓纸压在水痕上。水位正对得上，旧刻记的灵潮却比今日高出一截。" +
      (s.social.gender === "male" && q.heroine.meeting !== "none" && !["away","missing","shelter"].includes(q.whereabouts) ? "回到井口，苏婉宁接过拓纸，在两道痕迹旁写下“旧测法可与今日一样？”，又添上井壁的方位。" : "你在拓痕旁写下“旧测法可与今日一样？”，又添上井壁的方位。");
    return;
  }
  if (a === "foreignNews") {
    const site = q.location as LedgerSite;
    p.story.news.push(site);
    p.last = foreignLedgers[site].receipt;
    if (site !== 'snow' && hasFreightPapers(p.story.news))
      p.last += ' 青篷七！药庄末页记着货损的那艘船，正是陶泊押的。';
    return;
  }
  if (a === "askBoatman") {
    p.story.askedBoatman = true;
    p.last = boatmanReply;
    return;
  }
  p.story.letter = a === "replyHome" ? "reply" : "keep";
  p.last =
    "旧信上说，那年新来的学徒已经能独自看晒药场了。至于家里近来怎样，药队的人也说不上来。" +
    (a === "replyHome"
      ? "你写下行前居的地址，把回信交到送信人手里：“劳烦先问问，他们还在不在老药铺。”"
      : "你将旧信收入行囊，暂不托人投递。") +
    (s.social.gender === "male" && q.heroine.meeting !== "none" && !["away","missing","shelter"].includes(q.whereabouts) ? "苏婉宁摊开自己新补的路图，与你各说下一程的打算。" : s.social.gender === "female" && q.target === "companion" && q.whereabouts === "rescued" ? "尹照川收好新补的阵图，与你各说下一程的打算。" : "");
}

import { flowRecovery, flowArt, flowMoves, isFlowAction, isFlowArt, isFlowMove } from "./flow-arts";
import { practicedMove, injuredWrist } from "./practice";
import { crossEntrance, entranceCurrent } from "./entrance-current";
import { boatmanReply, foreignLedgers, hasFreightPapers, type LedgerSite } from './foreign-ledger';
import { pactCompensation, flowMistakeDamage, yeHoldsExitLine } from "./values";
import type { State } from "../world";
import type { SecretPact } from "./state";
import { pactActivity, pactTrialComplete } from "./state";
import { pactSparAtInn, pactSparCue, pactSparResponse, pactSparUnlocked } from "./sparring";
export type PactRevisionAction =
  | typeof flowMoves[number]
  | "retryFlow"
  | "spar"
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
  ...flowMoves,
  "retryFlow",
  "spar",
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
    : !pactSparUnlocked(p) && (p.pursuit !== "notified" || p.settled)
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
    site === "brokenStele"
      ? pactSparAtInn(s.secretPact)
        ? "院里响了一声收剑。贺崇右手提着剑，朝你抬了抬剑首。"
        : "你走进断碑驿。驿主留出空院，将原信平铺在廊下：“先认一认字，再谈你们的事。”"
      : s.secretPact.trial === "division"
        ? "你沿已经走通的阵门回到内室。玉简仍在，贺崇的钱袋也没动。叶照把分取簿递回你手里。"
        : s.secretPact.stage === "promised"
          ? "你抵达照玄外的石阶。叶照指着退路，等你决定怎样备阵。"
          : "风口还在两级石阶之间。你踩回原来的落脚处，把行囊扣紧。";
  return true;
}
export { flowMistakeDamage } from './values';
/** The stone-platform record can be reread even after a later letter replaces the last receipt. */
export function pactDivisionRecord(p: SecretPact): string {
  switch (p.outcome) {
    case "yield":
      return `叶照的分取簿上有两行：贺崇受法，你收下 ${pactCompensation} 枚下品灵石。末尾是贺崇左手写的名字。`;
    case "exchange":
      return "分取簿记着当年的议价。你受了照玄护脉法，贺崇收了治伤的补偿。";
    case "won":
      return "你已学得照玄护脉法。叶照在旧约末尾补了一句：“议价未毕，贺崇先拔剑。”";
    case "seized":
      return "你已学得照玄护脉法。旧约末尾记着你先动了玉简。见证人一栏里，叶照的名字还在。";
    case "retreated":
      return p.aggressor === "player" ? "玉简留在贺崇手里。叶照记下了你伸手夺简、又空手退开的经过。"
        : "玉简留在贺崇手里。叶照记下了他先夺简的经过，旧约上没有你答应赔付的字样。";
    case "left":
      return "你退出分取时，玉简还在石台正中。叶照收起你的那份旧约，没给谁记下一笔欠账。";
    default:
      return "";
  }
}
export function flowCue(s: State) {
  const p = s.secretPact,
    h = p.hazard;
  if (!h) return "";
  const entrance = entranceCurrent(p);
  if (entrance) return entrance;
  const practiced = practicedMove(s);
  if (practiced) return practiced;
  if (pactSparAtInn(p)) return pactSparCue(h.progress, injuredWrist(s));
  const expected = ["guardFlow", "readFlow", "breakFlow"][h.progress]!;
  if (p.site === "brokenStele")
    return {
      expected,
      text:
        expected === "guardFlow"
          ? "剑脊横在你胸前，又向下沉了半寸。你脚后就是门槛。"
          : expected === "readFlow"
            ? "两道剑影掠过院墙，左边的影子先动，右边的鞋底却碾响了砂石。"
            : "剑尖扫过门柱，木屑还在落。对方手腕外翻，一时收不回剑。",
    };
  return {
    expected,
    text:
      expected === "guardFlow"
        ? yeHoldsExitLine(p)
          ? "叶照在门外把绳收紧。迎面的风往内推，归绳仍贴着石阶。"
          : "归绳贴地绷直，迎面的风推得你靴跟往后滑。"
        : expected === "readFlow"
          ? "两股风在石阶上打旋。一股卷着石粉往里走，另一股从门缝里带来草腥气。"
          : "两股风错开了一瞬。门外一线天光落在你脚边，正一点点收窄。",
  };
}
export function revisionQuote(s: State, a: PactRevisionAction) {
  const p = s.secretPact,
    q = s.foundationJourney;
  let error = "",
    herbs = 0,
    stones = 0,
    months = 0;
  if (isFlowArt(a))
    error = flowArt(s)?.action === a ? "" : "此处无可借用的风声或阵影";
  else if (isFlowAction(a))
    error = p.hazard ? "" : "眼前没有交锋或险阵";
  else if (a === "spar")
    error = pactSparAtInn(p) && pactSparUnlocked(p) && !p.sparred
      ? "" : "只有让贺崇受法并出府后，才能到断碑驿与他切磋一次";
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
  if (p.hazard && !isFlowAction(a)) error = "先结束眼前交锋";
  return { error, herbs, stones, months };
}
export function applyRevision(s: State, a: PactRevisionAction) {
  const p = s.secretPact,
    q = s.foundationJourney;
  if (isFlowMove(a)) {
    const h = p.hazard!,
      cue = flowCue(s);
    const progress = h.progress;
    const heldOutside = yeHoldsExitLine(p);
    const sparring = pactSparAtInn(p);
    const art = isFlowArt(a) ? flowArt(s) : undefined;
    const correct = !!art || (!!cue && a === cue.expected);
    const crossing = art ?? crossEntrance(p, a);
    const recovery = !crossing && correct && cue ? flowRecovery(s, cue.expected) : undefined;
    if (art?.action === "windLine") p.preparation = "anchor";
    h.turn++;
    if (crossing) {
      h.progress += crossing.advance;
      h.hp -= crossing.damage;
    } else if (correct) h.progress++;
    else h.hp -= flowMistakeDamage(p);
    const practiced = cue && "miss" in cue ? (correct ? cue.success : cue.miss) : undefined;
    p.last = practiced ?? (sparring ? pactSparResponse(progress, correct, injuredWrist(s)) : crossing?.text) ?? (
      p.site === "brokenStele"
        ? correct
          ? "你接住这一招，逼对手退开一步；驿主在旁记下交锋。"
          : "你误判了来剑，护体被切开；仍可收剑退回院门整备。"
        : correct
          ? "你稳住灵元，沿着归绳往外挪了一段。"
          : heldOutside
            ? "逆流打偏了你的脚步。外头的叶照接稳绳尾，你借着这一把力站住。"
            : "你错过回流的空隙，护体被撕开；归路仍在，可以撤回整备。");
    if (recovery && h.progress < 3) {
      h.hp += recovery.hp;
      p.last += recovery.name + "，护体 +" + recovery.hp + "。";
    }
    if (h.progress >= 3) {
      p.hazard = null;
      if (sparring) {
        p.sparred = true;
      } else if (p.site === "brokenStele") {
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
          "叶照接住归绳，贺崇挡住最后一股回流。三人进入内室。玉简底下刻着八个字：“一人受诀，简随脉解。”贺崇把右手往袖里藏了藏，用左手解下钱袋：“我的剑还能握几年，全看这一回。我带了二百四十枚灵石。能把这门法让给我么？”";
      } else {
        p.trial = "complete";
        p.last = (art?.text ?? "") + (heldOutside
          ? "你踏上门外石台，叶照解开拴在桩上的绳结，将绳头抛还给你。"
          : "你踏上门外石台，绷紧的归绳忽然松了。") +
          "腕间那一股灵元仍循着方才的路转了一周。照玄逆流历练已成。" + pactDivisionRecord(p);
        if (pactSparUnlocked(p)) p.last += "贺崇把剑插回鞘：「等我能用右手拔剑了，去断碑驿练。你路过就来试试。」";
      }
    } else if (h.hp <= 0 || h.turn >= 6) {
      p.hazard = null;
      if (sparring) {
        p.last += " 贺崇收剑，退回砖线外。你可再试一次。";
      } else {
        s.injury = Math.min(6, s.injury + 2);
        p.last += crossing ? " 你们退回阵外，伤势 +2。先前的取材成果仍在，石门后的玉简尚未见到。" :
          ` 本场败退，伤势 +2，${p.manual ? "已得主材和护脉法保留" : "此前所得主材保留"}。养伤后可重试，未计作完成。`;
      }
    }
    return;
  }
  if (a === "withdrawFlow") {
    p.hazard = null;
    p.last = pactSparAtInn(p) ? "你放低剑尖。贺崇也收了剑。"
      : p.site === "brokenStele"
      ? "你收剑退回院门。驿主收起笔，止争约尚未签定。此番较量用去的一月已过，未添伤势。"
      : "你循归绳退到安全石台，没有新增伤势；已用月份不退。险阵尚未完成，整备后可重试。";
    return;
  }
  if (a === "spar") {
    p.hazard = { hp: 100, progress: 0, turn: 0 };
    p.last = "贺崇用右手拇指顶开剑格：「头一剑，还是照玄门前那一剑。看好了。」";
    return;
  }
  if (a === "retryFlow" || a === "confront") {
    p.hazard = { hp: 100, progress: 0, turn: 0 };
    p.last =
      a === "confront"
        ? (p.manual ? "贺崇败后仍在治伤，托同阶护路修士持原信对质。" : "贺崇能够自行赶路，持原信到驿中对质。") +
          (p.aggressor === "rival" ? "你指出先毁约者，约定只论胜负，胜后互不追索。" : "叶照只证明你先动手的事实。你接受院中止争较量；胜出不会恢复她的信任。")
        : yeHoldsExitLine(p)
          ? "叶照在门外等你，手边是重系好的归绳。你等她扯紧绳尾，才重新踏进回风。"
          : "你重新系好归绳，进入尚未完成的逆流通路。";
    return;
  }
  if (a === "notice") {
    p.pursuit = "notified";
    p.last =
      "断碑驿送来一封对质书。" +
      (p.aggressor === "rival"
        ? (p.manual ? "贺崇在信里又提起补脉法。" : "贺崇在信里问你，还要不要追索玉简。") + "叶照另附了一张短笺：“他先拔剑，我记在旧约上了。我去作证。”"
        : "贺崇要你当面交代夺简的事。旧约抄本上有叶照的落款，写着你先伸手的时辰。") +
      "驿主在信末添了一行：“要对旧约，还是到院中比剑，二位自定。哪日得空，哪日来。”";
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
    const accept = a === "identityAccept";
    if (s.journey.branch === "none") {
      p.last = accept
        ? "你应下同路时护送药队。温蘅把你的名字写在散修一栏，宗籍册仍合着。"
        : "你婉拒了邀约。温蘅收起散修名册。「无妨，路过山门，记得来喝茶。」";
    } else {
      p.last = accept
        ? "你答应得空时带队护药。温蘅在你名下添了一行小字。「先问归期，再派人送信。」"
        : "你婉拒了固定职责。温蘅把护药册合上。「你安心修行，山下的事我另找人。」";
    }
    if (s.realm === 1 && !pactTrialComplete(p) && q.cultivation < 400)
      p.last += "温蘅叮嘱道：「到了中期，取材凝练灵元，还得过照玄那道逆流。」";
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

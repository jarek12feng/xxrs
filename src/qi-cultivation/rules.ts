import { formatStones } from "../economy/stones";
import { escortSeal } from "./escort-seal";
import { pullThread, sealKnot } from "./pouch-knot";
import { shoulderCurrent } from "./road-insight";
import { middleArt } from "./first-breath";
import { tendFurnace } from "./pill-furnace";
import { crossedSeal, loosenCrossedSeal } from "./relic-seal";
import { materialError, spendMaterials } from "../economy/realm";
import { dutyIncome, dutyTerms } from "../preparation-rates";
import { dutyCase, dutyEnd, sectService } from "./sect-service";
import { isDuty } from "./duties";
import type { State } from "../world";
import { advanceMonths } from "../timeline";
import {
  quoteSettlement,
  settleResources,
  type ResourceAmounts,
} from "../economy";
import { practiceFailed, type Undertaking } from "./state";
import { rootTarget, tendRoots } from "./herb";
export type CultivationAction =
  `cultivation:${"heat" | "coolFire" | "extract" | "blend" | "condense" | "warm" | "cool" | "bind" | "shelter" | "detour" | "rope" | "restore" | "omit" | "annotate" | "begin" | "relic" | "herb" | "herbs" | "watch" | "copy" | "circulate" | "channelCurrent" | "escortSeal" | "pullLeft" | "pullRight" | "spread" | "ease" | "brace" | "harvest" | "wash" | "discern" | "treat" | "escort" | "compare" | "rush" | "withdraw"}`;
const ids = [
  "heat",
  "coolFire",
  "extract",
  "blend",
  "condense",
  "warm",
  "cool",
  "bind",
  "shelter",
  "detour",
  "rope",
  "restore",
  "omit",
  "annotate",
  "begin",
  "relic",
  "herb",
  "herbs",
  "watch",
  "copy",
  "circulate",
  "channelCurrent",
  "escortSeal",
  "pullLeft",
  "pullRight",
  "spread",
  "ease",
  "brace",
  "harvest",
  "wash",
  "discern",
  "treat",
  "escort",
  "compare",
  "rush",
  "withdraw",
];
export const isCultivationAction = (a: string): a is CultivationAction =>
  a.startsWith("cultivation:") && ids.includes(a.slice(12));
export const cultivationActive = (s: State) => !!s.qiJourney.cultivation?.work;
export function cultivationQuote(s: State, a: CultivationAction) {
  const k = a.slice(12),
    p = s.qiJourney.cultivation,
    w = p?.work;
  let error = "",
    months = 0;
  const cost: ResourceAmounts = {};
  const duty = k === "herbs" || k === "copy" || k === "watch" ? dutyTerms(s.realm,k) : undefined;
  const material = duty?.material;
  if (
    s.conclave.location !== "away" ||
    s.outerSea.location !== "home" ||
    s.goldenCore.expedition !== "idle" ||
    s.sectContest.duel ||
    s.lizhao.location !== "away" ||
    s.itemGrowth.trial ||
    s.itemGrowth.golden.duel ||
    s.spirit.trial ||
    s.secretPact.hazard ||
    (s.treasures.auction?.entered && !s.treasures.auction.closed) ||
    s.status !== "alive" ||
    (s.pending && !(s.pending.kind === "relic" && !p.relic)) ||
    s.social.scene ||
    s.social.arena.duel ||
    s.expedition.duel ||
    s.foundationJourney.duel ||
    s.qiJourney.node ||
    s.qiJourney.narrative.location !== "home" ||
    s.ascension ||
    s.wayfaring.trip ||
    s.wayfaring.passage
  )
    error = s.outerSea.location !== "home" && (k === "watch" || k === "copy" || k === "herbs") ? "先循海路回听松" : "先结束眼前的行程或交锋";
  if (["begin", "relic", "herb", "herbs", "watch", "copy"].includes(k)) {
    if (w) error ||= "先完成或退出眼前事务";
    if (k === "relic") {
      if (s.pending?.kind !== "relic" || p.relic)
        error ||= "眼前没有尚未破开的遗府封丹阵";
      if (s.injury >= 3) error ||= "伤势已重，先退出遗府养伤，再沿旧路回来破禁";
    } else if (k === "begin") {
      months = 6;
      if (s.realm || p.middle) error ||= "小周天已经贯通";
      if (s.qi < 119) error ||= "先积累至119修为，再尝试贯通小周天";
      if (
        !s.journey.main ||
        (s.growth.training[s.journey.main] ?? 0) < 1 ||
        s.study < 2
      )
        error ||= "需心得2，并将主修功法研至熟练。可在洞府研读，再去功法中研修";
      if (s.injury) error ||= "先养好伤势，行功不可带伤强冲";
    } else if (k === "herb") {
      months = 6;
      cost.stones = 6;
      if (s.realm || s.qiJourney.gates < 2)
        error ||= "先走通凝元内府，才能沿内府药图寻找玉髓芝";
      if (p.roots >= 99) error ||= "主药已足够，先开炉";
      if (s.injury >= 3) error ||= "先养伤至2以下";
    } else {
      months = 1;
      if (s.journey.branch === "none") error ||= "师门委托只向正式弟子开放";
      Object.assign(cost, duty?.cost);
      if (material) error ||= materialError(s, material.tier, material.count);
      if (s.injury >= 3) error ||= s.realm ? "先将伤势养至 2 或以下再主持阵务" : "先养伤至2以下再承接差事";
    }
  } else if (!w && !(k === "withdraw" && s.pending?.kind === "relic"))
    error ||= "眼前没有正在进行的事务";
  else if (w && k !== "withdraw") {
    const allowed: Record<Undertaking, string[]> = {
      alchemy: ["heat", "coolFire", "extract", "blend", "condense"],
      circulation: ["channelCurrent", "circulate", "spread", "ease"],
      relic: ["circulate", "spread", "ease", "wash", "escortSeal", "pullLeft", "pullRight"],
      herb: ["brace", "harvest", "wash", "discern"],
      herbs: ["warm", "cool", "bind"],
      watch: ["shelter", "detour", "rope"],
      copy: ["restore", "omit", "annotate"],
    };
    if (!allowed[w.kind].includes(k)) error ||= "此处不能这样做";
    if ((k === "pullLeft" || k === "pullRight") && !sealKnot(s)) error ||= "匣角无可循的线结";
    if (k === "escortSeal") error ||= escortSeal(s)?.error ?? "交纹间找不到青嶂的水势";
    if (k === "channelCurrent")
      error ||= shoulderCurrent(s)?.error ?? "此时引不出青嶂的水势";
    if (k === "wash" && (w.kind === "herb" || w.kind === "relic")) {
      if (w.kind === "relic" && !crossedSeal(w)) error ||= "石匣纹路相合，草汁还渗不进去";
      cost.herbs = 2;
    }
    if (k === "discern" && w.kind === "herb" && s.sense < 8)
      error ||= "辨清地下灵流需要神识8；也可布绳护根或用药液缓流";
  }
  error ||= quoteSettlement(
    s,
    cost,
    duty ? { stones: duty.income, contribution: 2 } : {},
  ).error;
  return { error, months, cost, material };
}
export function runCultivation(
  input: State,
  a: CultivationAction,
  id: string,
  tick: (s: State) => State,
): State {
  const q = cultivationQuote(input, a);
  if (q.error) return input;
  const elapsed = advanceMonths(structuredClone(input), q.months, {
    tick,
    interrupt: (s) => (s.status !== "alive" || s.pending ? "interrupted" : ""),
  });
  const s = elapsed.state,
    p = s.qiJourney.cultivation,
    k = a.slice(12);
  const note = (text: string) => {
    p.last = text;
    s.qiJourney.last = text;
    s.log.unshift({ month: s.month, kind: "story", text });
    s.log = s.log.slice(0, 180);
    s.seen = [...input.seen, id].slice(-512);
    return s;
  };
  if (elapsed.stopped && q.months > 0)
    return note(
      "行程暂缓：已过年月记入寿元，尚未扣料或领取报酬。先处理眼前之事。",
    );
  if (settleResources(s, q.cost).error) return input;
  if (q.material) spendMaterials(s, q.material.tier, q.material.count);
  if (["begin", "relic", "herb", "herbs", "watch", "copy"].includes(k)) {
    const kind: Undertaking =
      k === "begin" ? "circulation" : (k as Undertaking);
    p.work = {
      kind,
      vigor: kind === "circulation" || kind === "relic" ? 12 : 10,
      progress: 0,
      pressure: kind === "herb" ? 2 : isDuty(kind) ? s.seed % 3 : 0,
      prepared: false,
      turn: 0,
    };
    const service = isDuty(kind) && sectService(s.realm, kind);
    if (service) return note(service.opening);
    return note(
      kind === "relic"
        ? "阵压到 5 或灵息耗尽会受伤。失手后可重新解封。"
        : kind === "circulation"
          ? "半年收心行功，丹田渐满。第一股灵息涌到肩井，经脉便绷紧了。"
          : kind === "herb"
            ? "循内府药图寻药半年，终于找到玉髓芝。根须缠在地下灵流中，强采会折根。先稳住灵流，再分段取出。"
            : kind === "herbs"
              ? "药已送到山下。三位病人症状不同，需要辨清药性再施治；不能把整包药随手分掉。"
              : kind === "watch"
                ? "夜路有三段险坡。山风会吹乱灯火；辨清路标、护稳灯盏，再带队越过。"
                : "旧卷有三处异文。对照原签后誊入，切勿凭猜测抄写。",
    );
  }
  const w = p.work!;
  if (k === "withdraw") {
    p.work = null;
    if (s.pending?.kind === "relic") {
      s.pending = null;
      s.story.stage = "resolved";
      s.story.choice = "missed";
      s.story.luchi = "distant";
      return note(input.story.choice === "missed"
        ? "你合上丹匣，独自退出遗府。再来时要从头解封。"
        : "你退出遗府。陆迟独自往里走去。此后陆迟不再为你护法，仍可独自回来解封取丹。");
    }
    return note(
      "你收手退回。已用物资与年月不退，未领取成果；可以休整后重新尝试。",
    );
  }
  w.turn++;
  let text = "";
  if (k === "pullLeft" || k === "pullRight") {
    const result = pullThread(s, k);
    if (!result) return input;
    text = result;
  } else if (k === "escortSeal") {
    const plan = escortSeal(s);
    if (!plan || plan.error) return input;
    w.progress = plan.progress;
    w.pressure = plan.pressure;
    w.vigor = plan.vigor;
    text = plan.result;
  } else if (k === "channelCurrent") {
    const current = shoulderCurrent(s);
    if (!current || current.error) return input;
    w.progress += current.progress;
    w.pressure -= current.relief;
    w.vigor -= current.cost;
    text = current.result;
  } else if (crossedSeal(w) && (k === "circulate" || k === "spread" || k === "wash")) {
    text = loosenCrossedSeal(w, k, s.memories.crossing);
  } else if (w.kind === "circulation" || w.kind === "relic") {
    if (k === "circulate") {
      w.progress += 2;
      w.pressure += 2;
      w.vigor -= 2;
      text =
        w.kind === "relic"
          ? "整股灵息剥离两重封纹，阵压随之升高。"
          : "整股灵息通过经脉，脉压随之升高。";
    }
    if (k === "spread") {
      w.progress++;
      w.pressure++;
      w.vigor--;
      text =
        w.kind === "relic"
          ? "你沿纹引流，剥离一重封印。"
          : "灵息分股慢行，周天推进一段。";
    }
    if (k === "ease") {
      w.pressure = Math.max(0, w.pressure - 3);
      w.vigor--;
      text = "你暂缓推进，散开积压的灵息。";
    }
  } else if (w.kind === "herb") {
    text = tendRoots(w, k);
  } else if (w.kind === "alchemy") {
    text = tendFurnace(w, k);
  } else if (isDuty(w.kind)) {
    const situation = dutyCase(s.realm, w.kind, w.pressure);
    w.vigor--;
    if (k === situation.answer) {
      w.progress++;
      text = situation.success;
      w.pressure = (w.pressure + 1) % 3;
    } else {
      w.vigor -= 3;
      text = `${situation.mistake}余力额外减少3。`;
    }
  }
  if (practiceFailed(w)) {
    const injury =
      w.kind === "circulation" || w.kind === "relic" || w.kind === "herb";
    p.work = null;
    if (injury) s.injury = Math.min(6, s.injury + 1);
    return note(
      `${text} ${injury ? "气息失稳，你及时收手，伤势+1。" : w.kind === "alchemy" ? "丹液失去药性，这一炉未能成丹，投入的主辅药已耗尽。" : s.realm ? "阵势暂歇，守阵人已接手。" : "事务未能交付，没有取得报酬。"}已完成的其他历练保留，可休整后再试。`,
    );
  }
  const target = w.kind === "circulation" || w.kind === "relic" ? 6 : w.kind === "herb" ? rootTarget : 3;
  if (w.progress >= target) {
    if (w.kind === "alchemy") {
      if (settleResources(s, {}, { pills: 1 }).error) return input;
      s.crafted++;
      text =
        "筑基丹炼成。玉髓芝主药与辅药已凝为一枚丹，入炉的材料不会返还；叩关仍须圆满、稳固根基与无伤经脉。";
    } else if (w.kind === "relic") {
      p.relic = true;
      text = (k === "escortSeal" ? text : "") +
        "六重封纹逐一熄灭，丹匣完好打开。匣里躺着一枚筑基丹，匣底的丹方和内府图也完好无损。";
    } else if (w.kind === "circulation") {
      p.middle = true;
      const previousRoot = s.foundation;
      s.qi = Math.max(120, s.qi);
      s.foundation = Math.min(24, s.foundation + 4);
      text = (k === "channelCurrent" ? text : "") +
        `小周天贯通，炼气中期已成！药谷历练已开放。根基+${s.foundation - previousRoot}。` + middleArt(s);
    } else if (w.kind === "herb") {
      p.roots++;
      text =
        "玉髓芝连同完整主根收入药匣。筑基主药+1；可自行研习丹方开炉，也可携药请丹师炼制。";
    } else {
      const reward = dutyIncome(s, w.kind);
      if (settleResources(s, {}, { stones: reward, contribution: 2 }).error)
        return input;
      s.journey.duties++;
      if (w.kind === "herbs") s.foundation = Math.min(24, s.foundation + 1);
      if (w.kind === "copy") s.study = Math.min(4, s.study + 1);
      text = `${s.realm ? text : ""}${dutyEnd(s.realm, s.month, w.kind)}。${s.realm ? "山门拨给" : ""}灵石+${s.realm ? formatStones(reward) : reward}，贡献+2。`;
    }
    p.work = null;
  }
  return note(text);
}

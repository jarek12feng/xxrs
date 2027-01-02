import { requireCounter } from "../combat/cross-current";
import { canPrepare } from "../insights/prepare";
import { breakthroughRoad, crossingExit, offerArt } from "./breakthrough-roads";
import { trialBuild } from "../progression/trial-strength";
import { upperGate } from "../progression/trial-preparation";
import { traceChoice } from "./chamber-trace";
import { offerOrders } from "../economy/consignments/orders";
import { herbPreference } from "../combat/herb-hints";
import { forgeBlade } from "./tide-blade";
import { formatLifeMonths } from "../progression/cultivation";
import { stageGain } from "../progression/combat-gains";
import {receiving} from "../household/record";
import {growPlot} from "../household/grove";
import { swapNote, linkNote, volumeLoadout } from "../equipment/volume-loadout";
import { incoming, homecoming } from "../relationships/letters";
import { secondKey } from "../relationships/replies";
import { isRetreat } from "./retreat";
import { afterRetreat } from "../abode/seasons";
import { growRoot } from "../abode/garden";
import { lostUse } from "../economy/fortune";
import { risks, ventures, settleVenture } from "../economy/ventures";
import { openHouses } from "../economy/peers/house";
import { settlePast, seasonOfPeers } from "../economy/peers/seasons";
import { peerChoices, settleDeals, favors } from "../economy/peers/contests";
import { peerTrials } from "./peer-trials";
import { account, history } from "../economy/holdings";
import { sale } from "../economy/sales";
import { manage, defend } from "../abode/plans";
import { inheritance } from "../economy/legacy";
import { record, knows } from "../economy/holdings";
import { contracts } from "../economy/funding";
import { exchange } from "../economy/market";
import { settleChange, purseChange } from "../economy/holdings";
import { closeAuction } from "./bidding";
import { harvest } from "../abode/cycles";
import { independentTide, seekAtlas } from "./atlas";
import { road, signs } from "./road";
import { beginPassage, separated, observePassage } from "./passage";
import {
  advanceCouncil,
  invitation,
  visitCouncil,
  contestGate,
  gateDispute,
} from "./council";
import { raid } from "./raid";
import { exchangeMoves } from "../economy/peers/exchange";
import { sluice, waterBoard } from "../puzzles/shallows";
import { beginLives, advanceLives } from "./life-month";
import { encounters } from "./letters";
import {
  bladeMonth,
  companionGate,
  startTide,
  tideMonth,
  tideNote,
} from "./companion";
import { readiness } from "../combat/game";
import { newVictoryText } from "../equipment/victory-arts";
import type { State } from "../world";
import type { VolumeCommand } from "../first-volume/rules";
import { volumeMonth } from "../chapter";
import { advanceMonths } from "../timeline";
import { artifactIds, artifactReady } from "../equipment/control";
import { openRival, combatUnit } from "../combat";
import { page, items, type Page } from "./page";
import { returnHome } from "./return";
import { sea } from "./sea";
import { formation } from "./formation";
import { soul } from "./soul";
import { combat } from "./combat";
import { explore, prepareTravel, openPaths } from "./explore";
import { onHomeRoad } from "./homeward";
const finalScenes = ["stayConfirm", "split", "protect", "navigate", "mark", "beyond", "finish"];
// Brief encounters cannot be put on hold by work, visitors or an expedition.
// Existing saves already on a side trip or in combat must still be able to return.
function immediate(p: Page) {
  const { v } = p;
  if (v.trip || v.raid || v.council?.visit || v.duel) return false;
  return v.scene === "afterbolt" || v.scene === "lotusDuel" || v.scene.startsWith("storm") ||
    onHomeRoad(v);
}
function stage(s:State){
  const p=storyStage(s)
  if(receiving(s) || immediate(p))return p;
  if(s.estate?.history?.planted&&!p.v.trip&&!p.v.raid&&!p.v.council?.visit&&!gateDispute(p)&&!p.list.some(a=>a.id==="guardLotus")&&!finalScenes.includes(p.v.scene)&&p.v.scene!=="crossing") risks(p,true)
  return p
}
function storyStage(s: State) {
  const p = page(s);
  if (p.v.scene === "crossing") {
    observePassage(p);
    return p;
  }
  if (contestGate(p)) return p;
  if (p.v.raid) {
    raid(p);
    return p;
  }
  if (p.v.council?.visit) {
    visitCouncil(p);
    return p;
  }
  if (p.v.trip) {
    explore(p);
    return p;
  }
  if (p.v.scene === "separateTide") {
    independentTide(p);
    return p;
  }
  if (road(p)) {
    if (p.v.scene === "oldBlade") encounters(p);
    return p;
  }
  if (s.realm === 2) {
    returnHome(p);
    if (!p.frame.title) sea(p);
    if (!p.frame.title) formation(p);
  } else soul(p);
  if (receiving(s) || immediate(p)) return p;
  if (finalScenes.includes(p.v.scene)) return p;
  encounters(p);
  defend(p);
  risks(p);
  peerChoices(p);
  signs(p);
  invitation(p);
  return p;
}
export function highMusic(s: State) {
  const v = s.high!;
  if (!v.duel) {
    if (v.trip) return stage(s).frame.music;
    if (!v.raid && !v.council?.visit) {
      if (v.scene === "cross") {
        if (v.marks.includes("proof")) return "last-manuscript" as const;
        if (v.marks.includes("spareInk")) return "mist-lamp" as const;
      }
      if (v.scene === "windLetter") return "crooked-stroke" as const;
      if (v.scene === "beyond" && v.marks.includes("loneStep")) return "parting" as const;
    }
    if (v.scene === "seals" && s.injury && v.tries) return "parting" as const;
    if (v.scene === "finish" && v.end !== "ascend")
      return "margin-answered" as const;
    if (v.scene === "emerge") return "sky-reply" as const;
    if (v.scene === "lamp") return "herb-lamplight" as const;
    return stage(s).frame.music;
  }
  if (v.duel.source === "seals") return "sky-weight" as const;
  if (v.scene.startsWith("storm"))
    return v.scene === "storm1"
      ? ("sky-weight" as const)
      : v.scene === "storm2"
        ? ("split-echo" as const)
        : ("heavens-close" as const);
  if (
    ["takeCore", "openVault", "wakeSoul", "mirrorArt"].includes(v.duel.source)
  )
    return "split-echo" as const;
  if (["protect", "split", "mark", "rescue"].includes(v.scene))
    return "heavens-close" as const;
  if (v.scene === "contest" || v.scene === "north")
    return "last-banner" as const;
  return "crossing-blades" as const;
}
export function validEncounterSource(s: State) {
  const d = s.high?.duel;
  if (!d) return true;
  const e = stage(s).list.find((a) => a.id === d.source)?.foe;
  return (
    !!e &&
    d.maxHp! <=
      readiness(s).hp * (s.high!.marks.includes("brokenShell") ? 1.6 : 1) &&
    (["storm2", "storm3"].includes(s.high!.scene) ||
      (s.high!.scene === "storm1" && s.high!.marks.includes("brokenShell")) ||
      d.maxHp === readiness(s).hp) &&
    e.name === d.name &&
    d.enemyScale === combatUnit(e.realm) &&
    e.hp * d.enemyScale === d.maxEnemy &&
    !!d.rival === (!s.high!.marks.includes("legacyXiao") && !!openRival(s.version, d.name).rival)
  );
}
function prepare(p: Page) {
  const { s, v, add, buy, b, equip } = p;
  if (
    s.status !== "alive" ||
    v.scene.startsWith("storm") ||
    [
      "twins",
      "needle",
      "answer",
      "question",
      "echo",
      "rescue",
      "bid",
      "surrender",
      "navigate",
      "beyond",
    ].includes(v.scene)
  )
    return;
  const i = p.list.length,
    rate = s.realm === 2 ? 1200 : 16000;
  const retry = finalScenes.includes(v.scene);
  if (!retry && !v.raid && !gateDispute(p)) prepareTravel(p);

  if (!retry && !v.trip && !v.raid && !gateDispute(p)) {
    exchange(p);
    sale(p);
    offerOrders(s, p.add);
    if (!["auction", "bid"].includes(v.scene)) {
      manage(p);
      exchangeMoves(p);
      inheritance(p);
      ventures(p);
      favors(p);
      incoming(p);
    }
  }
  if (s.injury) {
    add(
      "rest",
      "闭关养伤",
      "伤势尽去",
      () => {
        s.injury = 0;
        b.cue = "routine-cultivate";
        b.last = "经脉里的淤血已散。";
      },
      "",
      s.injury * 3,
    );
    buy("heal", "请医修接脉", rate, 0, "立刻疗愈", () => {
      s.injury = 0;
      b.last = "伤口合拢。";
    });
  }
  buy("herbs", "购灵草", rate, 0, "三株", () => {
    s.herbs += 3;
    b.last = "灵草收入药匣。";
  });
  if (v.focus < 4) {
    const review = () => {
      v.focus++;
      b.cue = "discern";
      b.last = retry ? "你把指尖按上裂痕。掌心记住了这一击。" : "演过一重变化，入阵即用。";
    };
    const benefit = "识起手、增攻防 " + v.focus + "/4" +
      (["gate","heart","split","protect"].includes(v.scene) ? " · 连战每过一关减一重" : " · 两重可抵一小境界");
    const repeat = !retry && v.tries >= 2 && v.focus === 0 && !v.trip && !v.raid;
    const cost = repeat ? rate : rate * 2;
    const terms = benefit + (v.trip ? " · 四重可借首道余劲破招" : "") + (repeat ? " · 循上次败招，首重减半" : "");
    if (retry) add("focus","循裂痕推演", benefit, review, "", 2);
    else buy("focus","推演阵势",cost, 2, terms,review);
    if (repeat && !gateDispute(p)) {
      buy(
        "reviewPair",
        s.injury ? "养伤，连推两重" : "循败招连推两重",
        cost + rate * 2,
        3 * s.injury + 4,
        "首重减半 · 下次交锋可抵一小境界",
        () => {
          const healed = s.injury > 0;
          s.injury = 0;
          v.focus += 2;
          b.cue = "discern";
          b.last = (healed ? "旧伤已愈。" : "") + "前两次失手处，你已各拆出一招。";
        },
      );
    }
    if (s.injury && v.tries && !v.trip && !v.raid && !gateDispute(p)) {
      const recover = () => {
        s.injury = 0;
        review();
        b.last = "旧伤已愈。" + b.last;
      };
      const time = 3*s.injury + 2;
      if(retry)add("recoverArt","静养，循裂痕推演",benefit,recover,"",time);
      else buy("recoverArt","养伤时推演一重",cost,time,terms,recover);
    }
  }
  if (v.scene !== "pool") forgeBlade(p);
  if (v.spentTool && !p.has("toolFixed")) {
    const tool = v.spentTool;
    const repair = () => {
      p.mark("toolFixed");
      b.last = items[tool] + "的裂痕消失了，可以重新御使。";
    };
    buy(
      "repairTool",
      "接回" + items[tool] + "的灵纹",
      rate * 3,
      3,
      "修复后可重新御使",
      repair,
    );
    if (p.has("qinIron") && !p.has("ironUsed"))
      add(
        "patchTool",
        "熔掉照晚所赠玄铁",
        "不再留作试料",
        () => {
          p.mark("ironUsed");
          repair();
        },
        "",
        1,
      );
  }
  if (!v.trip && !v.raid) volumeLoadout(s, add, retry);
  const equipmentStart = p.list.length;
  for (const k of artifactIds)
    if (
      !lostUse(s, k) &&
      artifactReady(s, k) &&
      (v.spentTool !== k || p.has("toolFixed"))
    ) {
      const on = s.treasures.artifacts.includes(k);
      add(
        "gear" + k,
        (on ? "收回" : "御使") + items[k],
        swapNote(s,k)+" · "+linkNote(s,k),
        () => {
          if (on)
            s.treasures.artifacts = s.treasures.artifacts.filter(
              (x) => x !== k,
            );
          b.last = on
            ? "收回" + items[k]
            : equip(k)
              ? items[k] + "已出战。"
              : "神识不足。";
        },
      );
    }
  if (s.outerSea.method !== "none" && s.conclave.method !== "still")
    add(
      "method",
      "切换澄息篇",
      s.outerSea.method === "clear" ? "恢复本门高阶招与合招，放弃守后卸劲" : "转守中，守后换势卸劲，暂停本门高阶招与合招",
      () => {
        s.outerSea.method =
          s.outerSea.method === "clear" ? "continue" : "clear";
        b.last = "潮息流转，经脉复定。";
      },
      "",
      3,
    );
  if (s.conclave.method !== "none")
    add(
      "mindMethod",
      "切换凝神录",
      s.conclave.method === "inherit"
        ? "转守神，辨后转守卸劲，暂停本门高阶招与合招"
        : s.outerSea.method === "clear"
          ? "承接守中，主修招仍停用"
          : "恢复主修招",
      () => {
        s.conclave.method =
          s.conclave.method === "inherit" ? "still" : "inherit";
        b.last = "心法已换。";
      },
      "",
      6,
    );
  const strategies = {
    style: "随功法",
    aggressive: "进取",
    balanced: "均衡",
    cautious: "谨慎",
  };
  const cycle = {
    style: "aggressive",
    aggressive: "balanced",
    balanced: "cautious",
    cautious: "style",
  } as const;
  add(
    "tactics",
    "自动 · " + strategies[v.auto],
    "改为" + strategies[cycle[v.auto]],
    () => {
      v.auto = cycle[v.auto];
      b.last = "自动斗法改为" + strategies[v.auto] + "。";
    },
  );
  const herbs = herbPreference(v.useHerbs);
  add(
    "medicine",
    herbs.text,
    herbs.hint,
    () => {
      v.useHerbs = !v.useHerbs;
      b.last = herbs.receipt;
    },
  );
  for (const a of p.list.slice(equipmentStart)) a.section = "行装";
  for (const a of p.list.slice(i)) a.side = true;
  if (!retry) contracts(p);
}
export function highView(s: State) {
  const p = stage(s);
  if (receiving(s) || immediate(p)) return p;
  if (
    p.v.scene === "keys" &&
    !p.v.trip &&
    !p.v.raid &&
    !p.v.council?.visit &&
    !p.frame.puzzle &&
    !gateDispute(p)
  )
    secondKey(p);
  if (p.v.duel) {
    // NPC trials have their own bodies and no access to the player's discoveries.
    combat(p, undefined, trialBuild(s, p.v.duel.source));
    // NPCs fight their own battles. Only the player commands this page.
    requireCounter(p.list, p.v.duel.source, p.v.duel.turn);
  }
  else if (p.v.scene === "crossing" || finalScenes.includes(p.v.scene) || p.v.council?.visit) {
    if (["split","protect","mark"].includes(p.v.scene)) {
      if (p.v.tries) prepare(p);
      crossingExit(p);
    }
    return p;
  }
  else if (p.v.raid) {
    if (!p.frame.puzzle) prepare(p);
  } else if (!p.v.trip && (p.v.scene === "shell" || p.v.scene === "stele")) {
    const k = p.v.scene,
      board = waterBoard(p.b, k, s);
    if (board) {
      p.list.length = 0;
      p.frame.puzzle = board;
      p.show(board.title, board.rule, p.frame.background, "", "split-echo");
    }
    sluice(s, k, p.add, !p.has("suOriginal") ? "alone" : p.su ? "share" : "ink");
    if (!board) {
      openPaths(p);
      prepare(p);
    }
  } else if (!p.v.trip) {
    if (!gateDispute(p)) openPaths(p);
    prepare(p);
  } else if (
    !p.frame.puzzle &&
    !p.list.some((a) => a.id === "study") &&
    p.v.trip.place !== "paths" &&
    !(p.v.trip.place === "starRuins" && p.v.trip.step)
  )
    prepare(p);
  if (!p.v.duel && !p.v.trip && !p.v.raid && (p.v.scene === "seals" || p.v.scene === "late")) {
    const soul = p.v.scene === "late";
    const gate = upperGate(s, soul);
    const paths = soul ? ["earth", "mind", "force", "weaveGate", "offerUpper"] : ["seals"];
    const trials = p.list.filter(a => paths.includes(a.id));
    if (gate && trials.length && !gate.forms.includes(p.b.mantra ?? "")) {
      const { gear, need } = gate;
      const forms = canPrepare(s) ? gate.forms : [];
      for (const a of trials) {
        delete a.funding;
        a.blocked = gear ? "法宝未御" : soul ? "尚缺渡界之法" : "尚缺破印之法";
      }
      p.frame.story += " " + (forms.length ? "携所得秘法入阵，或另寻传承。" : need + "。");
      const travel = p.list.find(a => a.id === "paths");
      if (travel) {
        travel.hint = need;
        p.list.splice(p.list.indexOf(travel), 1);
        p.list.unshift(travel);
      }
      offerArt(p, forms);
    }
  }
  breakthroughRoad(p);
  return p;
}
export function runHigh(
  input: State,
  c: VolumeCommand,
  make: (seed: number) => State,
) {
  if (
    !input.high ||
    input.status !== "alive" ||
    input.pending ||
    input.social.scene ||
    c.step !== input.qiJourney.volume!.step
  )
    return input;
  const s = structuredClone(input),
    p = highView(s),
    a = traceChoice(p, c.action);
  if (!a || a.blocked) return input;
  const b = s.qiJourney.volume!,
    v = s.high!;
  history(s);
  openHouses(s, account(s));
  b.step++;
  b.last = "";
  b.cue = "minor-settle";
  b.feedback = "";
  s.seen = [...s.seen, c.id].slice(-512);
  advanceMonths(s, a.months, {
    interrupt: (t) => (t.status === "alive" ? "" : "寿尽"),
    tick: (t) => {
      volumeMonth(t);
      if (t.status === "alive" && t.month % 3 === 0) seasonOfPeers(t);
      if (t.status === "alive") {
        tideMonth(t, make);
        bladeMonth(t, make);
        advanceCouncil(t, true);
      }
      if (t.status === "alive") peerTrials(t, make);
      advanceLives(t, make);
      return t;
    },
  });
  if (s.status !== "alive") return s;
  const plantNote = [growRoot(s, a.months),growPlot(s,a.months)].filter(Boolean).join(" ");
  const news = (s.log[0]?.month ?? 0) > input.month ? s.log[0]?.text : "";
  if (v.scene === "crossing" && ["watchGate", "watchTurn"].includes(c.action))
    companionGate(s, make, c.action === "watchTurn");
  else a.run();
  if (b.cue === "minor-settle" && !input.high.duel && !v.duel) {
    if (input.high.scene === "assay") {
      if (c.action === "sample") b.cue = "water-drop";
      if (c.action === "coldTest") b.cue = "failure";
      if (["divide","warmTest"].includes(c.action)) b.cue = "apothecary-bell";
    }
    if (input.high.scene === "release" && v.scene === "verdict") b.cue = "vault-bronze";
  }
  if (input.high.scene === "tea" && v.scene !== "tea") seekAtlas(page(s));
  if (input.high.scene === "separateTide" && c.action === "ownWay") {
    for (let i = 0; i < 3 && v.scene === "crossing"; i++)
      companionGate(s, make, false);
    if (v.scene === "otherGate") separated(page(s));
  }
  if (!v.duel && (v.marks.includes("legacyRival") || v.marks.includes("legacyXiao")))
    v.marks = v.marks.filter((m) => m !== "legacyRival" && m !== "legacyXiao");
  beginLives(s, input);
  openHouses(s, account(s));
  settleDeals(s, input);
  advanceCouncil(s);
  if (news)
    b.last +=
      b.last.length + news.length < 76 ? " " + news : " 有故人来信，收入旧事。";
  if (v.scene === "assay" && input.high.scene !== "assay") {
    if (
      input.high.scene === "pool" &&
      !v.marks.includes("lotusLost") &&
      !v.marks.includes("pearlPact") &&
      page(s).su
    )
      v.marks.push("suDew");
    startTide(s);
    if (page(s).qin && s.month < 454 * 12 && !v.bladeTrial)
      v.bladeTrial = { due: s.month + 180, attempts: 0, formed: 0, paid: 0 };
  }
  if (
    input.high.scene === "mark" &&
    v.scene === "beyond" &&
    (v.marks.includes("jointSky") || v.marks.includes("qinShared"))
  ) {
    const qin = v.marks.includes("qinShared"),
      p = page(s);
    if (
      (qin
        ? !p.qin || (v.bladeTrial && !v.bladeTrial.formed)
        : !p.su || !p.has("suLearn")) ||
      v.funds[qin ? "qin" : "su"] < 24000
    ) {
      p.mark("loneStep");
      b.last = "另一岸的阵灯没有点亮。门外，只剩你一道影子。";
    } else beginPassage(p, "together");
  }
  if (v.tide && v.tide.attempts !== (input.high.tide?.attempts ?? 0))
    b.last += " " + tideNote(s);
  if (input.high.duel && !v.duel) b.last += newVictoryText(input, s);
  closeAuction(s, input);
  if (s.estate?.due && s.month > s.estate.due && !knows(s, "paid")) {
    record(s, "brokenWord");
    s.estate.due = 0;
    b.last += " 十年炉期已过，听雪没等到那枚上品。";
  }
  const yieldNote = [harvest(s), plantNote, settleVenture(s, input)]
    .filter(Boolean)
    .join(" ");
  if (yieldNote) b.last += " " + yieldNote;
  if (isRetreat(c.action))
    b.last += homecoming(p) + afterRetreat(s,input);
  settlePast(s, input);
  settleChange(s);
  if (input.high.duel && !v.duel) b.last = b.last.trimEnd();
  const elapsed = s.month - input.month;
  const gain = v.power - input.high.power;
  const cultivated = input.realm === s.realm && gain
    ? (s.realm === 2 ? "丹元 " : "婴元 ") + (gain > 0 ? "+" : "") + gain : "";
  const retreat = isRetreat(c.action) && elapsed >= 120
    ? "闭关 " + formatLifeMonths(elapsed) + "　" + Math.floor(input.age / 12) + " 岁至 " + Math.floor(s.age / 12) + " 岁"
    : "";
  b.feedback = (
    [
      ["灵草", s.herbs - input.herbs],
      ["灵髓", s.nascentSoul.marrow - input.nascentSoul.marrow],
      ["凝婴丹", s.nascentSoul.pills - input.nascentSoul.pills],
      ["神识", s.sense - input.sense],
      ["心得", s.study - input.study],
      ["剑意", s.mastery - input.mastery],
      ["贡献", s.journey.contribution - input.journey.contribution],
      ["伤", s.injury - input.injury],
      ["月", retreat ? 0 : elapsed],
    ] as const
  )
    .filter(([, n]) => n)
    .map(([k, n]) => k + (n > 0 ? " +" : " ") + n)
    .join(" · ");
  b.feedback = [retreat, cultivated, stageGain(input, s), purseChange(s, input), b.feedback].filter(Boolean).join(" · ");
  s.log.unshift({
    month: s.month,
    kind: "story",
    text: [a.text, b.last, b.feedback].filter(Boolean).join("　"),
  });
  s.log.length = Math.min(s.log.length, 180);
  return s;
}

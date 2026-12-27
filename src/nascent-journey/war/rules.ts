import { contract } from "./contract";
import { invitationChoices, invitationResult } from "./invitations";
import { formatStones } from "../../economy/stones";
import { warden,gateKeeper,gateEcho,chair } from "../../timeline/council";
import { northernFavor } from "./dialogue";
import { flagBearer } from "./flag";
import type { State } from "../../world";
import { former, married } from "../../ties/record";
import { readiness } from "../../combat/game";
import { startBattle, type CombatArt } from "../../combat";
import { knowsChannel, siteProof, canRecover, traces } from "./discoveries";
import { foe, warRound } from "./bout";
import {
  canTend,
  isGuest,
  suAbsentAtDuel,
  warTurns,
  isWarTurn,
  sides,
  fronts,
  places,
  frontAt,
  occupied,
  spoils,
  pendingHe,
  type War,
  type WarMove,
  type Front,
  type Field,
} from "./record";

export function tower(s: State) {
  const j = s.nascentJourney;
  return (
    s.status === "alive" &&
    s.realm === 3 &&
    s.nascentSoul.ability === "done" &&
    !j.travel &&
    !j.ending.snapshot &&
    j.ending.outcome === "none" &&
    (j.location === "ferry" || !!frontAt(j.location))
  );
}
export function warChoices(s: State): WarMove[] {
  const j = s.nascentJourney,
    w = j.war;
  if (!tower(s)) return [];
  if (!w) return j.location === "ferry" ? ["hearCouncil"] : [];
  if (w.fight) return ["warGuard", "warStrike", "warRead", "warRetreat"];
  if (!w.opened || w.siege) return [];
  if (pendingHe(w))
    return j.location !== "ferry"
      ? []
      : married(s)
        ? ["honorHe", "ambushHe", "banishHe"]
        : ["challengeHe", "banishHe"];
  if (!w.side)
    return j.location === "ferry" ? ["house", "league", "wander", "force"] : [];
  const k = frontAt(j.location);
  if (!k) return [];
  const out: WarMove[] = [];
  if (k === "gate" && j.pilgrimage.monument && spoils(w).length) {
    out.push("fightSiege", "cedeSiege");
    if (w.side === "league" && spoils(w).length >= 2) out.push("shareSiege");
  }
  if (!w.claims[k]) {
    const held = occupied(w, k, s.month);
    if (k === "furnace" && canTend(w, s.month)) out.push("tendScout");
    if (canRecover(j, k)) out.push("recoverSite");
    else if (!held) out.push("takeSite");
    out.push("raidSite");
    if (held && w.side !== "force") out.push("tradeSite");
    if (
      held &&
      w.claims.steles &&
      !places.some((p) => w.claims[p]?.method === "map")
    )
      out.push("secretSite");
    if (
      held &&
      w.side === "house" &&
      !places.some((p) => w.claims[p]?.method === "pledge")
    )
      out.push("aidSite");
  }
  return out;
}
export function payment(s: State, k: WarMove) {
  if (k === "tendScout") return 2;
  if (k === "secretSite") return knowsChannel(s) ? 0 : 1;
  return 0;
}
export function northOffers(s: State): WarMove[] {
  const j = s.nascentJourney;
  if (s.social.gender !== "male" || !tower(s) || j.location !== "ferry" || !pendingHe(j.war) || j.war?.fight) return [];
  return married(s) ? ["reconcileHe"] : ["borrowHe", "reconcileHe"];
}
export function prize(w: War) {
  return (["gate", "furnace", "trialBank", "steles", "valley"] as const).find(
    (k) => w.claims[k],
  )!;
}
export function warError(s: State, k: WarMove) {
  const j = s.nascentJourney;
  if (!warChoices(s).includes(k) && !northOffers(s).includes(k) &&
      !(tower(s) && invitationChoices(s).includes(k))) return "这一局已变，不能再如此落子。";
  if (j.boat.lifted) return "先将船首的残刃放回鞘中。";
  if (k === "takeSite") {
    if (!siteProof(j, frontAt(j.location)!))
      return "先在此处留下实证，或直接迎战。";
  }
  if (
    k === "secretSite" &&
    !knowsChannel(s) &&
    s.spirit.manual !== "learned" &&
    s.sense < 38
  )
    return "须习得分念诀或神识达 38。";
  const missing = contract(s, k).stones - s.stones;
  if (missing > 0) return "尚缺" + formatStones(missing) + "灵石，可回静室镇守界隙筹资。";
  const cost = payment(s, k);
  if (s.herbs < cost) return "灵草还差 " + (cost - s.herbs) + " 株。";
  return "";
}
import {openRival} from "../../combat/rivals";
function clash(s: State, field: Field, fair?: boolean) {
  const w = s.nascentJourney.war!,
    enemy = foe(s, field);
  w.fight = {
    field,
    battle: {...startBattle(readiness(s, 1).hp, enemy.hp),...openRival(s.version,enemy.name)},
    ...(fair === undefined ? {} : { fair }),
  };
  return enemy.name + "已入阵。";
}
export function feudText(s: State) {
  const w = s.nascentJourney.war;
  if (w?.feud === "honor" && suAbsentAtDuel(s)) return "潮退了，贺崇的剑还插在石缝里。守渡人把两只空盘并排摆好，在北台簿上写下他的名字。";
  if (w?.feud === "ambush" && suAbsentAtDuel(s)) return "贺崇倒在阵里。守渡人从石阶下起出一枚烧黑的阵钉，封进了北台的案卷。";
  switch (w?.feud) {
    case "truce":
      return "你把生死帖从中撕开。贺崇取走有你名字的半张，把另一半压在杯底。「照玄那一剑，到这里了。」" +
        (married(s) && !suAbsentAtDuel(s) ? "苏婉宁从袖里取出两只阵盘，轻轻搁在桌上。「这杯，我来斟。」" : "两盏酒尽，北台收去红旗。");
    case "honor":
      return (
        "贺崇倒下时，苏婉宁手里的两只空盘碰了一声。你伸手去扶她。" +
        (former(s)
          ? "「你答应我的，做到了。」她避开你的手，蹲下去解他袖口的结。「这个结……我系得太紧了。」"
          : "「劳驾，替我拾一下他的剑鞘。」你递过去时，她低低说了句「多谢道友」，再没抬头。")
      );
    case "ambush":
      return (
        "潮阵先动，贺崇没能下台。" +
        (former(s)
          ? "苏婉宁把旧信搁在石阶上。你叫了声婉宁。她停了一下。「往后，叫我苏道友。」"
          : "苏婉宁拨开潮水，摸出一截阵钉。「我还替你跟他说，肯的，他一定肯的。」她把阵钉放在你脚边，抱起贺崇下了台。")
      );
    case "slain":
      if (w.borrowed) return "贺崇的剑尖在石上划出半圈。潮阵压下最后半寸，北台命灯灭了。阮芷从台阶下拔出一枚阵钉。";
      return "贺崇最后一招仍是照玄府的起手式。潮退时，北台的命灯灭了。"+warden(s,false).name+"收走他的长老印，没接你递来的名帖。";
    case "defeated":
      return "贺崇击断你的阵旗，取走头筹。最后一道裂纹爬过他的丹田。他交还长老印，终身封关。澄渊宗的先遣船已经开向铸天炉。";
    case "exile":
      if (northernFavor(s)) {
        const goodbye = northernFavor(s) === "rope"
          ? "贺崇用右手解开缆结。船过北台，他忽然举起那截旧绳，隔水朝你一扬。"
          : "贺崇把酒分作两盏。一盏递过来，一盏端上了船。";
        return goodbye + "末班船带走了头筹。此后你们再没见过。澄渊宗已先占铸天炉。";
      }
      return "贺崇带着头筹渡海。守岸人烧了末班船契，北台从此除名。澄渊宗已先占铸天炉。";
    default:
      return "";
  }
}
export function closeFeud(
  w: War,
  month: number,
  result: NonNullable<War["feud"]>,
) {
  w.closed = month;
  w.feud = result;
  if (result === "exile" || result === "defeated") w.losses.furnace = month;
}
function capture(
  s: State,
  site: Front,
  method: NonNullable<War["claims"][Front]>["method"],
) {
  const w = s.nascentJourney.war!;
  w.claims[site] = { at: s.month, method };
  const count = spoils(w).length;
  return (
    (method === "trace"
      ? traces[site].result
      : method === "map" && knowsChannel(s)
        ? "你把沧澜潮图压在太虚古图上。退潮遗迹那道石槽直通界桩背后。"
        : method === "win"
          ? fronts[site].sect + "撤旗。"
          : "") +
    fronts[site].name +
    "入手。" +
    fronts[site].benefit +
    "。" +
    (count === 3
      ? "七家渡口换了旗，旧界闸送来一张开山前的地契。落款沈渡虚。" +
        (s.nascentJourney.boat.inscription
          ? "末笔的回钩，与你从归舟拓下的「归者一人」分毫不差。"
          : "纸边的盐霜里夹着一枚归舟上的旧签。")
      : "")
  );
}
function siege(s: State, k: "ceded" | "broke" | "shared") {
  const w = s.nascentJourney.war!;
  w.siege = k;
  w.finale = s.month;
  if (k === "ceded") {
    w.ceded = prize(w);
    return (
      gateKeeper(s)+"收走" +
      fronts[w.ceded].name +
      "，门石背后的暗道开了。这一件再不能助你。"
    );
  }
  if (k === "shared" && w.scout !== undefined)
    return (
      flagBearer(w, s.month)!.name +
      "将青旗钉进阵眼，替你分去一半灵压。最后一面旗还差半尺，一个孩子咬住布头，单手就把结打牢了。七声铃响，侧门开了。"
    );
  if (k === "shared")
    return "最后一面旗迟迟不落。你回头去找，才看见那孩子踮着脚，够不着绳扣。你托了他一把。七声铃响，侧门开了。"+gateKeeper(s)+"还在正门点人。";
  return (gateEcho(s)?"阵破，印灵散尽":"老祖阵破身陨")+"，山河大印碎成三片。各宗收旗退下门阶。你带走三片残印，裂界、护婴、定标各得 2 分。";
}
export function resolveWar(s: State, k: WarMove, art?: CombatArt) {
  const j = s.nascentJourney;
  if (k === "hearCouncil" || !j.war) {
    j.war = {
      at: s.month,
      origin: "legacy",
      opened: s.month,
      losses: {},
      claims: {},
    };
    if (k === "hearCouncil") return "三宗将旧界闸的地契铺开。";
  }
  const w = j.war!;
  if (isGuest(k)) return clash(s,k);
  if (k === "proveShen" || k === "learnShen") return invitationResult(s,"inviteShen",k === "proveShen" ? "proof" : "legacy");
  if (k === "reconcileHe") {
    closeFeud(w, s.month, "truce");
    return feudText(s);
  }
  if (k === "borrowHe") return clash(s,"he",false);
  if (isWarTurn(k) || k === "warRetreat") {
    const f = w.fight!;
    const r = isWarTurn(k) ? warRound(s, warTurns[k], undefined, art) : null;
    if (r) s.herbs = r.remainingHerbs;
    const note = r
      ? r.reaction + "削去 " + r.damage + "，承受 " + r.incoming + "。" +
        (r.herbs ? "耗草 " + r.herbs + "。" : "") + (r.healing ? "回气 " + r.healing + "。" : "")
      : "你撤出阵外。";
    if (r?.outcome === "ongoing") {
      f.battle = r.battle;
      if (isWarTurn(k)) f.previous = warTurns[k];
      return note;
    }
    delete w.fight;
    const win = r?.outcome === "win";
    if (isGuest(f.field)) return note + invitationResult(s,f.field,win ? "won" : r ? "lost" : "left");
    if (f.field === "he") {
      if (win && f.fair === false && !married(s)) w.borrowed = true;
      closeFeud(
        w,
        s.month,
        !win
          ? "defeated"
          : f.fair === true
            ? "honor"
            : f.fair === false && married(s)
              ? "ambush"
              : "slain",
      );
      return note + feudText(s);
    }
    if (f.field === "siege") return note + siege(s, win ? "broke" : "ceded");
    if (win) return note + capture(s, f.field, "win");
    w.losses[f.field] = s.month;
    s.injury = Math.min(6, s.injury + 1);
    return note + fronts[f.field].sect + "封了山口。经脉受损，可养伤再来。";
  }
  const spent = contract(s, k).stones;
  s.stones -= spent;
  const receipt = spent ? "阵资已付 " + formatStones(spent) + "灵石。" : "";
  s.herbs -= payment(s, k);
  if (k === "challengeHe" || k === "honorHe" || k === "ambushHe")
    return clash(s, "he", k === "challengeHe" ? undefined : k === "honorHe");
  if (k === "banishHe") {
    closeFeud(w, s.month, "exile");
    return feudText(s);
  }
  if (k === "house" || k === "league" || k === "wander" || k === "force") {
    w.side = k;
    w.signed = s.month;
    return (
      sides[k] +
      "。" +
      {
        house:
          "你在印背摸到几道细刻。门下弟子压低了嗓音。「师祖，原先守这五处的师兄，名字都在上头了。」",
        league: chair(s)+"把纸翻过去。七个名字挨个落在纸背，末了还多出个小手印。",
        force: "你把三张帖子折在桌上。渡工悄悄收了茶盏，给你让出一条路。",
        wander: "行商把客牌在袖口擦了擦。「往后您来换契，各宗的阵资由我担一半。」",
      }[k]
    );
  }
  if (k === "tendScout") {
    w.scout = s.month;
    return "你撕下衣襟，裹住他敷了药的手。「攥着。还能动么？」他试着屈了屈手指。" + warden(s,false).name+"拔起阵旗，塞到自己腋下。「阿砚，回船去。谁问起来，就说这班岗是我撤的。」";
  }
  if (k === "fightSiege") return clash(s, "siege");
  if (k === "shareSiege" || k === "cedeSiege")
    return receipt + siege(s, k === "shareSiege" ? "shared" : "ceded");
  const site = frontAt(j.location)!;
  if (k === "recoverSite") return capture(s, site, "trace");
  if (k === "raidSite") return clash(s, site);
  return receipt + capture(
    s,
    site,
    k === "secretSite"
      ? "map"
      : k === "tradeSite"
        ? "barter"
        : k === "aidSite"
          ? "pledge"
          : "claim",
  );
}

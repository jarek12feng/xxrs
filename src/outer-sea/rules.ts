import { learnVictoryArt } from "../equipment/victory-arts";
import {openingFlow} from "../combat";
import { anticipated, readBack } from "../combat";
import { learnedCounter } from "../field-signs/masters";
import { startRealmBattle, activeCombatScale } from "../combat";
import { realmPrice } from "../economy/realm";
import { deathScenes, endLife } from '../mortality';
import {goldenAuctionRoute} from "../wayfaring/geography";
import type { CombatArt, ArtContext } from "../combat";
import { chainWindow, gameArtContext, gameArtError, gameArts } from "../combat/game";
import { methodQuote } from "../techniques";
import { inspectInteraction } from "../story-interactions";
import { formatStones, settleResources, stoneValue } from "../economy";
import { advanceMonths } from "../timeline";
import { dueDeadlines } from "../timeline";
import { seaSchedule } from "./calendar";
import { ferryPeople } from "./dialogue";
import { ruinsPreparationError, type SeaDuel } from "./state";
import {canCrossStep} from "../combat/game";
import { recordRhythm, executeBattleAction } from "../combat";
import {
  passageKey,
  passageError,
  passageMonths,
  passageRoutes,
  advancePassage,
} from "../wayfaring/passage";
import { goldenCap, goldenBlock } from "../conclave/state";
import { conclaveGoal } from "../conclave/rules";
import type { State } from "../world";
import type { Move } from "../expedition/content";
import {moonArt} from "../foundation-journey/moon/combat";
import {openRival} from "../combat/rivals";
import {rivalExchange} from "../combat/rival-exchange";
import { foundationPower } from "../foundation-journey/power";
import { rememberInnerRound } from "./inner-review-record";
import { seaBattleCues } from "./battle-cues";
import { pinnedScale, seaCanRead, stoneGuardAdjustments, takesSeaOpening } from "./stone-guard";
import { sluiceChoice, sluiceWording, type SluiceChoice } from "./sluice";
import { tideForms, fleetPassages, type TidePress } from "./fleet";
export const privateOuterVaultBonus = stoneValue(24, "middle");
export type SeaAction =
  | {
      kind:
        | "auctionNews" | "guild" | "guildReturn" | "readGuildChart"
        | "enterByChart" | "guildToRuins"
        | "sail"
        | "meet"
        | "enter"
        | "withdraw"
        | "return"
        | "home"
        | "homeBySteps"
        | "attune"
        | "report";
    }
  | { kind: "prepare"; press?: TidePress }
  | { kind: "pact"; pact: "share" | "private" }
  | { kind: "fight"; sluice?: SluiceChoice }
  | { kind: "reward"; reward: "seal" | "manual" }
  | { kind: "method"; method: "continue" | "clear" }
  | { kind: "move"; move: Move; art?: CombatArt };

export function seaRound(s: State, move: Move, art?: CombatArt) {
  const duel = s.outerSea.duel;
  return duel && executeBattleAction(duel, s.herbs, { turnLimit: 16, resolution: "simultaneous" }, () => seaExchange(s, move, art), {move,art});
}

export const seaFoe = (depth: number) =>
  depth === 1
    ? {
        name: "镇潮铜蟹",
        realm: 2 as const,
        stage: 0,
        hp: 185,
        attack: 33,
        pattern: ["discern", "guard", "strike"] as const,
      }
    : {
        name: "内府守枢鳞蛟",
        realm: 2 as const,
        stage: 0,
        hp: 285,
        attack: 42,
        pattern: ["guard", "strike", "discern"] as const,
      };
export function seaExpectedMove(d: SeaDuel) {
  const pattern = seaFoe(d.depth).pattern;
  return pattern[d.turn % pattern.length]!;
}
function seaMaxHp(s: State) {
  return foundationPower(s).hp + (s.outerSea.pact === "share" ? 12 : 0) * activeCombatScale(s);
}
export function seaOpeningDuel(s: State, depth: 1 | 2): NonNullable<State["outerSea"]["duel"]> {
  return {
    depth,
    ...(s.version>=152 ? {cadence:"", ...openingFlow(s.version)} : {}),
    ...openRival(s.version,seaFoe(depth).name),
    ...startRealmBattle(s,
      seaMaxHp(s),
      seaFoe(depth).hp, 2,
    ),
    effect: "",
  };
}
const occupied = (s: State) =>
  s.status !== "alive" ||
  s.pending ||
  s.social.scene ||
  s.social.arena.duel ||
  s.foundationJourney.duel ||
  s.expedition.duel ||
  s.sectContest.duel ||
  s.qiJourney.node ||
  s.goldenCore.expedition !== "idle" ||
  (s.treasures.auction?.entered && !s.treasures.auction.closed);
export function seaQuote(s: State, a: SeaAction) {
  const o = s.outerSea;
  let months = 0,
    stones = 0,
    herbs = 0,
    error = "";
  if (occupied(s)) error = "先处理眼前之事或结束其他交锋";
  else if ((s.realm !== 2 && !(s.realm === 3 && s.nascentSoul.ability === "done" && ["home", "homeBySteps", "sail"].includes(a.kind))) || !s.goldenCore.farShore)
    error = s.realm === 3 ? "先完成出关定界；之后可循熟路往返听松与古渡" : "先凝成金丹，越过云壁取得远行视野";
  if ("press" in a && a.kind !== "prepare") error ||= "只能在筹备避潮行装时探查潮脊";
  if ("art" in a && a.art !== undefined && (a.kind !== "move" || typeof a.art !== "string" || !a.art))
    error ||= "只有交锋出手时才能接招";
  if (o.duel)
    return {
      months,
      stones,
      herbs,
      error:
        error ||
        (a.kind === "withdraw" ||
        (a.kind === "move" && ["guard", "strike", "discern"].includes(a.move))
          ? a.kind === "move" ? seaArtError(s, a.move, a.art) : ""
          : "先结束傀儡交锋或撤出遗迹"),
    };
  if (a.kind === "auctionNews") {
    if (o.location !== "ferry") error ||= "先抵达外海古渡，再到商盟泊船问路";
    else if (s.treasures.goldenKnown) error ||= "沧澜航路已记下，可赴会馆查看会期";
  } else if(a.kind === "guild" || a.kind === "guildReturn") {
    months=goldenAuctionRoute.months;
    if(!s.treasures.goldenKnown || o.location !== (a.kind === "guild" ? "ferry" : "guild"))error ||= "须从已知的古渡与会馆泊岸沿航路往返";
  } else if (a.kind === "readGuildChart") {
    if (o.location !== "guild" || !s.treasures.goldenKnown) error ||= "到沧澜会馆的潮图桌勘读";
    else if (o.guildChart) error ||= "退潮近路已记入行囊";
  } else if (a.kind === "sail") {
    months = 6;
    stones = o.met ? 0 : 12;
    if (o.location !== "home") error ||= "已经抵达外海";
    else if (s.foundationJourney.location !== "home" || s.secretPact.site !== "away") error ||= "先回听松行前居，再循云壁海路出发";
  } else if (a.kind === "meet") {
    if (o.location !== "ferry" || o.met) error ||= "先到外海古渡相识";
  } else if (a.kind === "pact") {
    if (!s.goldenStory.tideComplete) error ||= "先在潮堤亲测潮线，并完成一次护堤或校图分工";
    if (
      !o.met ||
      o.location !== "ferry" ||
      o.pact !== "none" ||
      !["share", "private"].includes(a.pact)
    )
      error ||= "先在古渡商议观潮记录的归属";
  } else if (a.kind === "prepare") {
    months = 1;
    stones = o.pact === "share" ? 6 : 10;
    herbs = 2;
    if (o.cleared === 2) error ||= ruinsPreparationError(o);
    else if (o.location !== "ferry" || o.pact === "none" || o.prepared)
      error ||= "先在古渡商定分取之约，或行装已经备妥";
    if (a.press !== undefined) {
      const route = fleetPassages(s).find(r => r.press === a.press);
      if (!route) error ||= "眼下无法循这道阵纹分潮";
      else {
        stones += route.stones;
        herbs += route.herbs;
      }
    }
  } else if (a.kind === "enter" || a.kind === "enterByChart" || a.kind === "guildToRuins") {
    const direct = a.kind === "guildToRuins";
    months = passageRoutes[`sea:${a.kind}`].months;
    if (o.location !== (direct ? "guild" : "ferry")) error ||= direct ? "须从沧澜会馆泊岸登船" : "须从外海古渡出发";
    if (a.kind !== "enter" && !o.guildChart) error ||= "先在沧澜会馆勘明商盟潮图";
    error ||= direct && !o.prepared && o.cleared < 2 ? "先在古渡备好避潮行装" : ruinsPreparationError(o);
  } else if (a.kind === "fight") {
    if (o.location !== "ruins" || !o.prepared || o.cleared === 2)
      error ||= "先进入退潮遗迹";
    if (s.injury > 1) error ||= "先撤回静养至伤势不超过 1";
    if (a.sluice !== undefined && !sluiceChoice(s, a.sluice)) error ||= "眼下无从借这道石槽入阵";
  } else if (a.kind === "withdraw" || a.kind === "return") {
    months = 1;
    if (o.location !== "ruins") error ||= "当前不在遗迹";
  } else if (a.kind === "home" || a.kind === "homeBySteps") {
    months = passageRoutes[`sea:${a.kind}`].months;
    if (o.location !== "ferry") error ||= "先回到古渡";
    if (a.kind === "homeBySteps" && !s.goldenCore.cloudSteps)
      error ||= "须先在云壁或云外石台开云，勘明归山石阶";
  } else if (a.kind === "reward") {
    if (
      o.location !== "ferry" ||
      o.cleared < 1 ||
      o.reward !== "none" ||
      !["seal", "manual"].includes(a.reward)
    )
      error ||= "先通过外府，回古渡按约分取机缘";
  } else if (a.kind === "attune") {
    months = 6;
    stones = 8;
    if (!o.seal || o.attuned || o.location === "ruins")
      error ||= "需已取得镇潮印，且在安全处首次温养";
  } else if (a.kind === "method") {
    const method = methodQuote(s, "sea", o.method, a.method, o.manual, o.location !== "ruins");
    months = method.months;
    error ||= method.error;
  } else if (a.kind === "report") {
    if (o.location !== "ferry" || o.reward === "none")
      error ||= "先取回机缘，在古渡与两位道友交接";
    else if (o.notice !== null) error ||= "约定与五十年会期已记入行囊";
  } else error ||= "未知外海操作";
  const passage = passageKey("sea", a.kind);
  error ||= passageError(s, passage);
  months = passageMonths(s, passage, months);
  stones = realmPrice(stones, 2);
  if (!error && (s.stones < stones || s.herbs < herbs))
    error = `需灵石 ${stones}、灵草 ${herbs}；可回洞府接阵务筹备`;
  if (!error && s.limit - s.age <= months) error = "余寿不足以完成此行";
  return { months, stones, herbs, error };
}
export function seaArtContext(s: State): ArtContext | null {
  const d = s.outerSea.duel;
  if (!d) return null;
  return gameArtContext(s, {
    chain: chainWindow(d, d.maxHp ?? seaMaxHp(s)),
    dueling:d.rival?.pools,
    previous: d.effect, opponent: "array", terrain: "wet", tell: seaExpectedMove(d),
  });
}
export function seaArtError(s: State, move: Move, art?: CombatArt) {
  return sluiceWording(s, gameArtError(seaArtContext(s), move, art));
}
export function seaArts(s: State) {
  const arts = gameArts(seaArtContext(s));
  for (const art of arts) art.error = sluiceWording(s, art.error);
  return arts;
}
function seaCounter(s:State,move:Move) {
  const d=s.outerSea.duel!;
  const turn=learnedCounter(s,"gu",d.effect,move,d.turn,false);
  return turn ? [{phase:"exchange" as const,...turn}] : [];
}
export function seaExchange(s: State, move: Move, art?: CombatArt) {
  const d = s.outerSea.duel;
  if (!d || (art && seaArtError(s, move, art))) return null;
  const expected = seaExpectedMove(d);
  const pin = pinnedScale(d,expected) && move==="strike" && !art;
  const side = takesSeaOpening(d, move, art);
  const press = s.outerSea.press;
  const match = press==="span"? d.turn<2 : press==="wake"? move==="strike" : press==="ink"&&move==="discern";
  const exchange = rivalExchange(s,seaFoe(d.depth).name, {
    move,
    art: art ? { id: art, context: seaArtContext(s)! } : undefined,
    encounter: { ...seaFoe(d.depth), coreOpen: pin || expected === "strike", ...(pin ? {responses:[move]} : {}) },
    counterplay: d.depth === 2 ? undefined : { foe: "array", realm: s.realm },
    battle: d,
    responseField:seaCanRead(d,expected) ? "sea" : undefined,
    protectedTarget: !art && anticipated(d)===move,
    effect: d.effect,
    arrayCore: true,
    power: foundationPower(s),
    adjustments: [
      { phase: "power", hp: s.outerSea.pact === "share" ? 12 : 0 },
      ...(pin ? [{phase:"exchange" as const,damage:24,incoming:14,
        note:"印底压住逆鳞，你穿过水幕抢攻，伤害 +24、承伤 +14。"}] : side ? [] : stoneGuardAdjustments(d, expected, move)),
      ...seaCounter(s,move),
      ...(press && match ? [{phase:"exchange" as const,whenCorrect:press!=="span",damage:press==="span"?0:press==="ink"?12:10,incoming:press==="span"?-8:0,note:tideForms[press]+"。"}] : []),
      ...(s.realm===2?moonArt(s,move,d):[]),
    ],
  });
  if (exchange) exchange.note = sluiceWording(s, exchange.note);
  return exchange && readBack(d,move,art,exchange);
}
export function seaGoal(s: State) {
  const o = s.outerSea;
  if (s.realm === 3 && s.nascentSoul.ability === "done") return o.location === "home" ? "可沿熟悉的海路返回古渡，或在内陆旧游中回访山川。" : "定界已成，可循归山海路探望故人，旧有成果仍在。";
  if (s.conclave.location !== "away") return conclaveGoal(s);
  if (o.duel) return "看清傀儡来势再出手；也可撤回古渡，已通之处仍在。";
  if (o.location === "guild") return o.guildChart
    ? "潮图已记下。可在拍卖厅查会期，或从泊岸接着出海。"
    : "拍卖厅可问会期。潮图桌有退潮遗迹的水尺旧记，平日也能查阅。";
  if (o.location === "ruins")
    return "应对眼前傀儡，取得封存机缘；退路仍然畅通。";
  return !s.goldenCore.farShore
    ? "先以丹元护体越过云壁，再循海路远行。"
    : !o.met
      ? o.location === "ferry"
        ? "沿潮堤可探退潮遗迹的来路，商盟泊船可赴会馆查会期与潮图。"
        : "海路通向外海古渡。那里有人在找退潮遗迹，也有金丹修士才可乘坐的会馆船。"
      : o.pact === "none"
        ? s.goldenStory.tideComplete
          ? "与顾沧遥、叶问苓商议观潮记录的分取。"
          : "到潮堤核实水势，完成一次护堤或校图分工，再商议潮图分取。"
        : !o.cleared
          ? o.prepared ? "避潮行装已备：踏上退潮石道，探入外府。" : "备好行装，入退潮遗迹破开外府。"
          : o.reward === "none"
            ? "查看随身法宝与功法，分取镇潮印或澄息篇，先用上所得。"
            : o.cleared < 2
              ? `${!o.attuned && o.method === "none" ? "先温养法宝或参悟功法，" : ""}${o.cultivation < 60 ? "修至 60 后再探内府。" : "已能承受内府潮压，可整备后重返遗迹。"}${o.notice === null ? "回古渡交接，还可听闻诸宗会期。" : ""}`
              : s.conclave.stage
                ? conclaveGoal(s)
                : goldenBlock(s);
}
export function updateSeaCalendar(s: State) {
  const o = s.outerSea;
  if (s.status !== "alive") {
    o.duel = null;
    return;
  }
  if (dueDeadlines(s.month, seaSchedule(s)).length > 0) {
    o.reminded = true;
    o.last =
      "五十年前约定的诸宗会期已至。顾沧遥来信邀你从古渡赴会；两场胜绩便能争取归潮秘境资格。若暂时无暇，各宗会留下轮值补试，旧胜绩仍认。";
    s.log.unshift({ month: s.month, kind: "major", text: o.last });
    s.log = s.log.slice(0, 180);
  }
}
export function runSea(
  input: State,
  a: SeaAction,
  id: string,
  tick: (s: State) => State,
) {
  const offer = inspectInteraction(input, a, seaQuote);
  if (!offer.available) return input;
  const quote = offer.quote;
  let s = structuredClone(input);
  const passage = passageKey("sea", a.kind);
  if (passage) {
    const result = advancePassage(
      input,
      passage,
      tick,
      (n) => occupied(n) || (n.outerSea.reminded && !input.outerSea.reminded),
    );
    s = result.state;
    if (result.stopped) {
      const left = s.wayfaring.passage!.remaining;
      const onShore = ["enter", "enterByChart", "return"].includes(a.kind);
      const reason = s.outerSea.reminded && !input.outerSea.reminded
        ? onShore ? "顾沧遥的会谷来信到了。你在石台上停步，等看完来信再走。"
          : "顾沧遥的会谷来信送到了船上。船家系舟，等你定夺。"
        : onShore ? "你在石台上停步，先处理眼前的消息。"
          : "船家暂且系舟，等你处理眼前的消息。";
      record(reason + (left ? `再行${left}月便可抵达。` : onShore ? "遗迹已在眼前，确认后即可继续。" : "渡头已在眼前，解缆即可靠岸。") +
        (quote.stones || quote.herbs ? "行装仍在囊中。" : ""));
      return finish();
    }
  } else {
    const elapsed = advanceMonths(s, quote.months, { tick, interrupt: s => (occupied(s) || (s.outerSea.reminded && !input.outerSea.reminded)) ? "interrupted" : "" });
    s = elapsed.state;
    if (elapsed.stopped) {
        record("行程暂止，尚未扣除物资或结算成果。");
        return finish();

    }
  }
  if (settleResources(s, { stones: quote.stones, herbs: quote.herbs }).error) return input;
  const o = s.outerSea;
  if (a.kind === "auctionNews") {
    s.treasures.goldenKnown = true;
    record("商旅认出你的丹元，把商盟泊位指给你。循青灯行船，两月可到沧澜会馆。厅内可查会期，潮图桌上的水尺旧记平日也能查看。");
  }
  if (a.kind === "readGuildChart") {
    o.guildChart = true;
    record(o.cleared === 2
      ? "你抄下外礁的船线，也认出了古渡石槽的记号。两条旧路都落在这张图上。"
      : "你对上木桩上的低水记号与图里的石槽。古渡东侧的窄槽可以少等一月；从会馆走外礁航线，则能直接到遗迹石台。");
  }
  if(a.kind === 'guild') {o.location='guild';record('商盟引航灯越过潮脊，沧澜会馆到了。可查会期、勘读潮图，或沿原航路返回古渡。');}
  if(a.kind === 'guildReturn') {o.location='ferry';record('你沿商盟航路回到外海古渡，已知目录与竞得宝物随身保留。');}
  if (a.kind === "sail") {
    o.location = "ferry";
    const people = ferryPeople(s.month);
    record(!o.met
      ? "你在古渡的石桩边系好船。堤上有人按住一块嗡鸣的阵石，另一人按着旧图，拿笔尖去比石上的水痕。"
      : "你循熟悉的航道重回古渡。" +
        (people.includes("gu") ? "顾沧遥仍在查验潮堤。" : "一排新桩沿着旧堤伸进水里。") +
        (people.includes("ye") ? "叶问苓把旧记录摊在檐下。" : "檐下的潮图又添了几道新痕。"));
  }
  if (a.kind === "meet") {
    o.met = true;
    record(
      "“澄渊宗，顾沧遥。”修堤人拱手见礼。“我守了三夜，堤底的灵脉竟逆流了三次。劳驾，帮我找找源头。”衡璇院的叶问苓把旧图转向你：“内府留有观潮记录。我想先对对堤上的刻度，看看这图还准不准。”",
    );
  }
  if (a.kind === "pact") {
    o.pact = a.pact;
    record(
      a.pact === "share"
        ? `你答应把观潮记录交给两宗修堤。顾沧遥解下船缆：“我给你垫些船钱吧。等潮头一过，我就来接你。”叶问苓留在外阵候潮。行装花费减少，交锋初始气势 +${12 * activeCombatScale(s)}。`
        : `叶问苓把旧图卷好递给你：“回来还我这卷就好。新勘出的支路，你自己收着。”顾沧遥递来一支篙：“独自过潮口，手上可得握紧了。”行装自筹，外府首通另得灵石 ${formatStones(privateOuterVaultBonus)}。`,
    );
  }
  if (a.kind === "prepare") {
    const route = a.press && fleetPassages(input).find(r => r.press === a.press);
    if(route) o.press=route.press;
    o.prepared = true;
    record(route
      ? route.result + (route.press === "span" ? "你将镇潮余力封进避潮符。" : "你从潮头凝出一滴护脉灵液。") + "避潮行装已备。悟得"+tideForms[route.press]+"。"
      : "避潮符与护脉药已备。未破开傀儡前撤回，行装保留；胜后此份行装用尽，下次探索需重新筹备。");
  }
  if (a.kind === "enter" || a.kind === "enterByChart" || a.kind === "guildToRuins") {
    o.location = "ruins";
    const arrival = a.kind === "guildToRuins" ? "你依图穿过外礁，泊在遗迹石台下。"
      : a.kind === "enterByChart" ? "你沿潮图标出的低水石槽抵达遗迹，省去一月候潮。"
        : "潮水退到石阶以下，你循石道抵达遗迹。";
    record(
      arrival + (o.cleared
        ? "走过通开的外府，便是断桥。守枢鳞蛟沿桥柱盘起，尾鳍一摆，白沫高过桥栏。"
        : "镇潮铜蟹一螯护着金轮，一螯探入水底。水从门前几道石槽退去，只有靠墙那道还在往阵眼里流。"),
    );
  }
  if (a.kind === "fight") {
    const depth = (o.cleared + 1) as 1 | 2;
    const opening = a.sluice && sluiceChoice(s, a.sluice);
    o.duel = seaOpeningDuel(s, depth);
    if (opening) o.duel.effect = opening.effect;
    delete o.innerReview;
    record(
      (opening?.result ?? "") +
      `${seaFoe(depth).name} · 金丹前期。最多十六合；${depth === 2 ? "内府气势耗尽会陨落；超时尚有气势则伤退" : "外府败退伤势 +2"}，主动撤回不加伤。`,
    );
  }
  if (a.kind === "move") {
    const d = o.duel!;
    const turn = seaRound(s, a.move, a.art);
    if (!turn) return input;
    const p = turn.exchange;
    const contact = !p.correct && p.incoming > 0 ? seaBattleCues(d.depth)[seaExpectedMove(d)].miss : "";
    if (d.depth === 2 && turn.battle.hp > 0 && turn.outcome !== "win") {
      rememberInnerRound(o, d, {
        move: a.move,
        ...(a.art ? { art: a.art } : {}),
        matched: p.correct,
        incoming: p.incoming,
        remaining: turn.battle.hp,
      });
    }
    Object.assign(d, turn.battle);
    s.herbs = turn.remainingHerbs;
    d.effect = a.move;
    if(canCrossStep(s))recordRhythm(d,a.move,a.art);
    record(
      `${contact}削去气势 ${p.damage}，承受 ${p.incoming}${p.herbs ? `，耗灵草 ${p.herbs}` : ""}${p.healing ? `，回气 ${p.healing}` : ""}。${p.note}`,
    );
    if (d.depth === 2 && turn.battle.hp <= 0) {
      o.duel = null;
      delete o.innerReview;
      endLife(s, 'sea', contact + deathScenes.sea.text);
      o.last = s.result;
      return s;
    }
    if (turn.outcome === "win") {
      learnVictoryArt(s,d,"sea");
      o.cleared = d.depth;
      o.duel = null;
      delete o.innerReview;
      o.prepared = false;
      o.location = "ferry";
      const gain = Math.min(goldenCap(s) - o.cultivation, o.cleared === 1 ? 30 : 45);
      o.cultivation += gain;
      const cultivation = gain ? `修行 +${gain}。` : "丹元已满。";
      if (o.cleared === 1) {
        if (o.pact === "private") s.stones += privateOuterVaultBonus;
        record(
          `外府铜蟹归位，你带着镇潮印与《澄息篇》退回古渡。${cultivation}按约先选一件参悟，另一件须取回内府记录才能解封。` +
            (o.pact === "private" ? `你独自勘出的支路另得灵石 ${formatStones(privateOuterVaultBonus)}。` : ""),
        );
      } else {
        o.seal = true;
        o.manual = true;
        record(
          `你取回内府观潮记录，解开了第二道封印。${cultivation}镇潮印与澄息篇均归你参悟。` +
            (o.pact === "share"
              ? "顾沧遥依公开潮图修好旧堤，叶问苓将你的勘路记入两宗往来册。"
              : "叶问苓收回原卷，顾沧遥按约只使用旧图；你勘出的支路仍由你自己掌握。"),
        );
      }
    } else if (turn.outcome === "loss") {
      o.duel = null;
      o.location = "ferry";
      s.injury = Math.min(6, s.injury + 2);
      const reason = d.hp <= 0 ? "气势耗尽" : "十六合未破阵";
      const kept = d.depth === 2 ? "外府已通，行装仍在" : "分取之约和行装仍在";
      record(`${reason}，退回古渡，伤势 +2。${kept}。静养至伤势不超过 1 再战。`);
    }
  }
  if (a.kind === "withdraw" || a.kind === "return") {
    if (o.cleared === 1 && o.prepared && !o.innerReview)
      o.innerReview = { kind: "opening", rounds: o.duel?.turn ?? 0 };
    o.duel = null;
    o.location = "ferry";
    record("你沿退潮石道撤回古渡，不新增伤势；已探明的去处与行装仍在。");
  }
  if (a.kind === "home" || a.kind === "homeBySteps") {
    o.location = "home";
    record(
      a.kind === "homeBySteps"
        ? "船在背风泊点靠岸。你认出第三阶旁的刻痕，敛住丹元穿过窄峡，沿阶登上云外石台。外海的见闻仍随身带着。"
        : "你沿熟路回山，外海人物与遗迹见闻留在行囊中。旧友仍有自己的去处，这次归来不重置往事。",
    );
  }
  if (a.kind === "reward") {
    o.reward = a.reward;
    o.seal = a.reward === "seal";
    o.manual = a.reward === "manual";
    record(
      a.reward === "seal"
        ? "你先取镇潮印。温养后可于宝物中出战，占用容量 8，伤害 +400、护体 +300；澄息篇暂由叶问苓保管，内府记录能解开余封。"
        : "你先取澄息篇。可用它补全原主修的运功，或改用澄息守势；镇潮印暂由顾沧遥封存，内府记录能解开余封。",
    );
  }
  if (a.kind === "attune") {
    o.attuned = true;
    record(
      "半年温养，镇潮印随丹元收放。可于宝物中选择出战，占用容量 8；出战后伤害 +400、护体 +300。",
    );
  }
  if (a.kind === "method") {
    o.method = a.method;
    record(
      a.method === "continue"
        ? "你用澄息篇补全原主修的金丹运转：伤害 +300，保留原招式；吐纳效率提高。"
        : "你改以澄息法运转丹元：护体 +400，原主修招式暂不触发；旧功法与研修仍保留，可在安全处花三个月改回。吐纳效率提高。",
    );
  }
  if (a.kind === "report") {
    o.notice = s.month;
    const handover = o.cleared === 2
      ? o.pact === "share"
        ? "顾沧遥沿着副图指到新补的堤段，把卷边折在靠岸的那道水线上，腾出案面给会帖。"
        : "叶问苓将封好的原卷匣往案里推了推，腾出地方，一手将会帖转到你面前。"
      : o.pact === "share"
        ? "你将共用副图摊开。叶问苓将潮时写在刻线旁，顾沧遥指着靠岸的那一笔，把水线抄到堤上的用图里。"
        : "顾沧遥翻到旧卷记下的泊处，用拇指一压，将你新勘的支路图推回你手边。叶问苓在旧卷上贴好封签，只将这一卷收回衡璇院。";
    record(
      handover + "顾沧遥把潮尺搁好：“再过五十年，照霜门也来赴诸宗会。”叶问苓在案角压了一张会帖：“拿到两场胜绩，就有资格进归潮秘境。各宗把准许带走的法门和凝婴药材写在会册上，到了看过再定。”会期已记下，报名由你亲自决定。这五十年可先凝炼丹元、温养法宝。",
    );
  }
  return finish();
  function record(text: string) {
    s.outerSea.last = text;
    s.log.unshift({ month: s.month, kind: "major", text });
    s.log = s.log.slice(0, 180);
  }
  function finish() {
    s.seen = [...input.seen, id].slice(-512);
    return s;
  }
}

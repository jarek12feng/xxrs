import { bindExchange } from "../combat/volume-feedback";
import { guardianFor } from "../combat/guardians";
import { counterPattern, pivot, openingText } from "../insights/turning";
import { schoolResponse } from "../progression/school-response";
import { waterForm } from "../puzzles/water-legacy";
import { response as matchup, foundationEcho, weakness, threat } from "../insights/encounter";
import {spiritTrial} from "./spirit-trial";
import { secretBeat, breakWard } from "../combat";
import { expeditionSetup } from "../combat/secret-trial";
import { schoolChain } from "../combat/school-chain";
import type { trialBuild } from "../progression/trial-strength";
import { formPlan, vesselName } from "../insights/combat";
import { openingBeat, recommendedForm } from "../insights/scouting";
import { lessons } from "../insights/lessons";
import { canPrepare } from "../insights/prepare";
import { gateReceipt, studentWard, trialWard } from "./ordeals";
import { canChannelThunder, gateLegacy, keeperLegacy } from "./relic-weave";
import { cultivationStageIndex } from "../progression/cultivation";
import { crossingStyle } from "./crossing-style";
import { lives } from "../timeline/cultivators";
import { resonate, finishResonance } from "../equipment/resonance";
import { attunement } from "../equipment/attunement";
import { collect } from "../economy/legacy";
import { canHelp } from "./lives";
import { rescueWithShell } from "../nascent-soul/thunder-shell";
import { learnVictoryArt } from "../equipment/victory-arts";
import {
  ascendantTrigger, ascendants,
  moves, returningWave, settleWave, rideWave, thunderFork, thunderForm, trialBeat, trialExchange, trialSetup, trialCurrent, channelExchange, type Channel,
  vesselResponse,
  blindResponse,
  preparation,
  vesselEcho,
  vesselTurn,
  companionTurn,
  companionHint,
  readExchange, recordRead,
  defeatNote,
  autoDecision,
  executeBattleAction,
  readSigns,
  combatArtHerbs,
  duelArtCost,
  rivalIntent, visibleCast,
  type Move,
  type CombatAdjustment,
  type CombatArt,
} from "../combat";
import {
  rivalExchange,
  gameArtContext,
  gameArts,
  chainWindow,
} from "../combat/game";
import { readiness } from "../combat/game";
import { realmPressure } from "../realm-pressure";
import { duelTitle } from "../second-volume/peer-realm";
import { lostUse } from "../economy/fortune";
import type { Flourish, Page } from "./page";
import { rememberCourt } from "./court-record";

import { decisiveFight, autoCurrentHint, crossCurrent, meetCurrent } from "../combat/cross-current";
import { thunderPressure } from "../combat/thunder-pressure";
import { missedWard, wardOpening, type WardTarget } from "../combat/ward-opening";
const stance = ["guard", "strike", "discern"] as const;
export function combat(p: Page, review?: Move, build?: ReturnType<typeof trialBuild>) {
  const resistance = build?.resistance;
  const { v, s, b, frame, main, add, has } = p,
    d = v.duel!,
    key = d.source;
  const source = p.list.find((a) => a.id === key);
  p.list.length = 0;
  if (!source?.foe) return;
  const e = source.foe;
  const plan = rivalIntent(d, e.name, d.maxEnemy!);
  const guard = guardianFor(e.name, key);
  const beat = plan ? undefined : trialBeat(key, d.turn);
  const site=plan||beat?undefined:secretBeat(s.realm,key,d.turn);
  const wave = plan ? undefined : returningWave(key,d.turn);
  const current = trialCurrent(beat, d.roll);
  const ward = trialWard(s, key);
  const exposed = ward === null;
  const expected = plan?.skill.response ?? (beat?.impact ? beat.answer : site?.impact ? site.answer : stance[d.roll % 3]!);
  const pressure = realmPressure(s, e);
  const lead = s.realm > e.realm ? 4 : cultivationStageIndex(s) - e.stage;

  const power = readiness(s);
  const forge = s.estate?.forge;
  const context = gameArtContext(s, {
    cadence: d.cadence,
    flow: d.flow,
    previous: d.effect,
    opponent: e.kind,
    tell: expected,
    chain: chainWindow(d),
    terrain: [
      "shell",
      "mirror",
      "bell",
      "current",
      "crab",
      "pearl",
      "wake",
    ].includes(key)
      ? "wet"
      : "plain",
    dueling: d.rival?.pools,
  });
  const resonance = thunderForm(beat, context);
  const bolt = build && thunderPressure(key, beat, d);
  const tools = context.tools;
  const retry = v.trip || decisiveFight(key)
      ? 0
      : Math.min(
          v.scene.startsWith("storm") ? s.nascentSoul.failures : v.tries,
          4,
        ),
    ready = v.focus + retry;
  const keeper = keeperLegacy(s, d.turn);
  const legacy = gateLegacy(s, key, d.turn);
  const knownOpening = (!d.turn && (v.focus || retry || keeper)) ||
    (key === "mark" && d.turn < 2 && has("sky-starSea")) || d.turn < lead;
  const echo = vesselEcho(context);
  const school = schoolChain(context, d, s.realm, s.estate?.art ?? 0);
  const concealed =
    !knownOpening && !site?.impact && !beat?.impact && echo !== "pearl" && !school?.reveal &&
    !(s.abode?.mode === "star" && s.abode.charge && !d.turn) &&
    d.roll <
      (s.realm === 2 ? 25 : 32) -
        ready * 9 -
        (main === "breath" ? 11 : 0) -
        (has("lesson-snow") ? 9 : 0);
  const usingMain =
    s.conclave.method !== "still" && s.outerSea.method !== "clear";
  const extra = pivot(s, key, e.kind, d.turn, d.effect) ??
    (v.trip && wave && v.focus === 4 && d.turn === 2
      ? { move: wave.move, name: "推演四重·顺势破招" }
      : undefined);
  const rhythm=beat ?? site;
  const localLead=rhythm && !rhythm.impact && b.mantra && matchup(s,key,e.kind,b.mantra).local ? rhythm.prepare : undefined;
  const sitePlan = v.trip && !concealed
    ? expeditionSetup(site, s.realm, d.maxHp! / (d.combatScale ?? 1))
    : undefined;
  // A visible returning force can be dispersed without knowing the regular attack.
  const response =
    concealed && v.auto === "style"
      ? extra?.move ?? (v.trip && wave ? wave.move : wave
          ? blindResponse(context, forge, d, wave.move)
          : localLead ?? blindResponse(context, forge, d))
      : undefined;
  const firstBlade =
    usingMain &&
    main === "blade" &&
    d.turn < 2 &&
    expected === "strike" &&
    tools.includes("tideBlade");
  const reversal =
    e.name === "秦照晚" &&
    d.turn === 3 &&
    (has("skillSeen") || s.second!.flags.furnace);
  const encounter = { ...e, ...counterPattern(expected, extra) };
  const planForm = formPlan(s,d,d.effect,beat ?? site,key,e.kind);
  const flank = crossCurrent(rhythm, d.roll, d.effect);
  function option(
    id: string,
    name: string,
    move: Move,
    art?: CombatArt,
    useHerbs = false,
    channel?: Channel,
    borrowed?: CombatAdjustment | WardTarget,
  ) {
    const aim = borrowed && "missed" in borrowed ? borrowed : undefined;
    const adjustments: CombatAdjustment[] = [];
    const continuation = school?.form && school.form.id === art ? school.form : undefined;
    const intercept = continuation?.intercept;
    const correct=move===expected || move===extra?.move || !!intercept;
    function shift(damage: number, incoming: number, note: string) {
      adjustments.push({ phase: "exchange", damage, incoming, note });
    }
    const trial = aim?.missed ? undefined : trialExchange(beat, d.effect, move, echo, v.focus, s.treasures.ascendant?.active);
    if (trial) adjustments.push(trial);
    if (wave && id!=="rideWave") {
      if(extra?.move===move && move!==wave.move)shift(0,-3,extra.name+"·卸去余劲");
      else adjustments.push(settleWave(wave,d.effect,move,v.focus + retry));
    }
    const counter=aim?.missed ? undefined : breakWard(site,s.realm,d.effect,move,!!v.trip);
    if(counter)adjustments.push(counter);
    if (current) {
      const flow = channelExchange(current, channel, usingMain ? main : null, exposed);
      if (flow) adjustments.push(flow);
    }
    const toolsStart = adjustments.length;
    const reaction = vesselTurn(echo, move, correct);
    if (reaction) shift(reaction.damage, reaction.incoming, reaction.note);
    const vessel = vesselResponse(context, move, art, !!plan?.skill.gain);
    if (vessel) shift(vessel.damage, vessel.incoming, vessel.note);
    const charge = forge?.active
      ? companionTurn(forge, move, correct, d, adjustments)
      : 0;
    const flourish: Flourish = {};
    const h = s.estate?.history;
    if (!d.turn && h?.vessel && !h.victories && !lostUse(s, h.vessel) &&
        s.treasures.artifacts.includes(h.vessel) && (v.spentTool !== h.vessel || has("toolFixed")))
      flourish.tool = h.vessel;
    const cadence = resonate(s, move, expected, adjustments, tool => { flourish.tool = tool; });
    let advantage = "", largest = 0;
    for (let i = toolsStart; !concealed && i < adjustments.length; i++) {
      const a = adjustments[i]!;
      if (a.phase !== "exchange" || (a.whenCorrect && !correct)) continue;
      const weight = Math.abs(a.damage) + Math.abs(a.incoming);
      if (weight > largest && a.note) {
        advantage = a.note;
        largest = weight;
      }
    }
    const charged = adjustments
      .filter(a => a !== trial)
      .map((a) => a.note)
      .filter(Boolean)
      .join(" · ");
    attunement(s, move, expected, e.kind, shift);
    if (
      v.heart &&
      d.turn === 0 &&
      (v.scene.startsWith("storm") || key === "protect")
    ) {
      if (v.heart.choice === "carry") shift(0, -9, "旧事护心");
      else shift(16, 6, "斩影反震");
    }
    if (
      (has("riverTaken") || has("riverShared")) &&
      move === "guard" &&
      (v.scene.startsWith("storm") || key === "protect")
    )
      shift(0, has("riverTaken") ? -10 : -6, "归灯护心");
    if (
      (has("scaleTaken") || has("scaleShared")) &&
      d.effect === "discern" &&
      move === "strike"
    )
      shift(has("scaleTaken") ? 13 : 8, 0, "独子归窍");
    if (
      has("echoArt") &&
      ["bell", "breakPact", "pool", "north", "trial", "fourthCut"].includes(
        key,
      ) &&
      move === "discern"
    )
      shift(7, -8, "听澜回响");
    if (has("sharedBook") && move === "guard" && d.effect === "discern")
      shift(4, -7, "截流步");
    if (
      has("heHelp") &&
      e.name === "贺崇" &&
      move === "strike" &&
      d.effect === "strike"
    )
      shift(-6, 5, "截潮截锋");
    if (
      (has("carved") || has("cable")) &&
      ["pool", "dew"].includes(key) &&
      d.turn < 2
    )
      shift(4, -5, "阿满系活结");
    if (has("snowNeedle") && v.scene.startsWith("storm") && move === "guard")
      shift(0, -5, "续脉末针");
    if (
      has("innerJade") &&
      ["mirror", "storm2", "protect", "domain"].includes(key) &&
      move === "discern"
    )
      shift(6, -7, "玉髓澄神");
    if (has("riverTaken") && key === "vein") shift(-5, 5, "照霜夺灯");

    if (has("sharedStone") && key === "protect") shift(0, -12, "双纹护婴");
    if (has("sharedDraft") && key === "marrow" && e.name === "纪闻霜")
      shift(-5, 4, "七针同源");
    if (
      has("forceStorm") &&
      v.scene.startsWith("storm") &&
      s.nascentSoul.failures === 0
    )
      shift(5, -8, "器身代劫");
    if (has("betrayedPage") && v.scene === "storm1" && !s.nascentSoul.failures)
      shift(0, -8, "霜玉护炉");
    if (
      has("borrowPage") &&
      !has("pageReturned") &&
      !has("betrayedPage") &&
      key === "mirror"
    )
      shift(0, -5, "霜法护脉");
    if (has("betrayedPage") && !has("settledPage") && key === "vein")
      shift(-9, 6, "残页旧债");
    const tide = waterForm(s, d.turn, move);
    if (tide) adjustments.push(tide);
    if (key === "crab" && b.shallows?.shell?.result === "won" && d.turn < 2)
      shift(9, -6, "暗流掀甲");
    if (key === "crab" && b.shallows?.shell?.result === "lost" && !d.turn)
      shift(0, 9, "碎瓶飞石");
    const c = v.lives?.student;
    if (has("teacher") && key === "trial" && d.turn === 1 && (!c || canHelp(c)))
      shift(
        c?.art === "blade" ? 10 : 6,
        c?.art === "spring" ? -11 : -7,
        c ? "砚舟守阵" : "弟子应阵",
      );
    if (
      key === "protect" &&
      c && studentWard(s) &&
      d.turn < 2
    )
      shift(
        c.art === "blade" ? 9 : 4,
        c.art === "breath" ? -11 : -7,
        "古渡阵旗",
      );
    if (
      key === "trial" &&
      v.lives?.frost?.made &&
      !v.lives.frost.passed &&
      !d.turn
    )
      shift(-4, 5, "骆清商分念封阵");
    if (has("scaleTaken") && key === "stone" && !d.turn)
      shift(-6, 6, "阙行舟封剑");
    if (has("etched") && d.effect && move !== d.effect && expected === move)
      shift(5, 0, "器纹引雷");
    if (has("cracked") && !has("repaired") && d.effect && d.effect !== move)
      shift(0, 5, "器纹反震");
    if (has("shadowTaken") && d.effect === "discern" && move === "strike")
      shift(9, 0, "出窍分影");
    if (has("shadowShared") && key === "protect") shift(0, -7, "合辨残念");
    if (has("frostTrade") && d.effect === "strike" && move === "discern")
      shift(5, -3, "寒纹截势");
    if (has("lesson-lamp") && d.effect === "guard" && move === "strike")
      shift(0, -4, "回剑托灯");
    if (has("lesson-shed") && d.effect === "discern" && move === "guard")
      shift(0, -5, "蛇蜕留影");
    if (has("suAhead") && key === "mark" && d.turn === 0)
      shift(0, -14, "第三十七里");
    if (
      has("fordRule") &&
      (key === "marrow" || key === "seize-trialBank") &&
      d.turn < 2
    )
      shift(8, -8, "古渡识逆流");
    if (key === "domain" && has("oldAlly") && d.turn === 0)
      shift(
        0,
        has("oldCart") ? -34 : -22,
        has("oldCart") ? "巩砚第三步" : "山门传剑",
      );
    if (key === "domain" && has("oldFeud") && d.turn === 0)
      shift(-8, 12, "旧阵撤剑");
    if (key === "protect" && has("postGuard") && d.turn < 2)
      shift(0, -11, "留阵承压");
    if (
      key === "vein" &&
      v.lives?.frost?.made &&
      !v.lives.frost.passed &&
      move === "strike"
    )
      shift(0, has("pearl") || d.effect === "discern" ? 0 : 9, "回针引劲");
    if (key === "fourth" && has("suOriginal") && has("joined") && p.su)
      shift(5, -8, "碑阴辨潮");
    if (key === "champion" && has("fordRule") && d.turn < 3 && correct)
      shift(13, -12, "尺背掌印");
    if (has("fordShared")) {
      if (
        key === "contest" &&
        e.name === "叶问苓" &&
        s.month < lives.ye.end &&
        d.turn === 0
      )
        shift(0, 8, "叶问苓借第三痕抢先");
      if (key === "ambush" && d.turn < 2) shift(0, -10, "古渡公图，两岸分火");
    }
    if (has("lesson-ruler") && key === "fourth") shift(5, -5, "侧尺校影");
    if (keeper) shift(keeper.damage, keeper.incoming, keeper.name);
    if (legacy) adjustments.push({
      phase: "exchange", damage: legacy.damage, incoming: legacy.incoming,
      recovery: legacy.recovery, note: legacy.name,
    });
    if (has("sky-skyWall") && key === "split") {
      const rebound = usingMain && correct && !aim?.missed && d.turn > 0 && move !== d.effect && (echo || s.treasures.ascendant?.active);
      shift(rebound ? 7 : 0, -6, rebound ? "界骨镇隙·借器反震" : "界骨镇隙");
    }
    if (key === "threshold") {
      const counter =
        main === "blade"
          ? d.effect === "guard" && move === "strike"
          : main === "spring"
            ? d.effect === "discern" && move === "strike"
            : d.effect === "discern" && move === "guard";
      if (counter) shift(17, -12, "踏住门槛");
      else if (d.effect === move) shift(-6, 7, "青衣借势");
    }
    if (has("sky-thunderWell") && key === "protect" && move === "guard")
      shift(0, -6, "雷脊卸势");
    if (has("sky-thunderWell") && key === "marrow") shift(6, -4, "逆走雷脊");
    // Other wards can already absorb the blow. The returned lightning
    // still breaks the enemy's guard through the shared combat engine.
    if (has("graftHome") && key === "protect" && !d.turn)
      shift(8, -12, "故乡梨花挡雷还锋");
    if (has("sky-headwater") && key === "protect")
      shift(0, -7, legacy?.name === "源水续脉" ? "" : "源水续脉");
    if (has("starPlate") && key === "mark") shift(6, -4, "星盘归位");
    if (has("twinPlate") && key === "protect") shift(0, -5, "侧盘承震");
    if (
      has("taughtLamp") &&
      (v.scene === "storm2" || key === "protect") &&
      move === "guard"
    )
      shift(3, -9, "回灯还雷");
    if (has("taughtLamp") && key === "north" && d.turn === 1)
      shift(
        move === "discern" ? 12 : -7,
        move === "discern" ? -8 : 9,
        "贺崇回灯",
      );
    if (has("tradedShell") && key === "vein") shift(-4, 4, "照霜回针");
    if (has("frostDebt") && key === "ambush") shift(-4, 4, "封炉追火");
    if (key === "domain" && has("flame") && move === "strike")
      shift(5, 0, "炉火走雷");
    if (key === "domain" && has("vein") && move === "guard")
      shift(0, -6, "引雷入泉");
    if (key === "domain" && has("well") && move === "discern")
      shift(4, -4, "碑影易位");
    if (key === "pool" && has("pearlPact")) shift(4, -4, "照水尺定根");
    if (has("rushSky") && key === "split") shift(9, 0, "破界先手");
    if (has("rushSky") && key === "protect" && !has("twinPlate") &&
        !canChannelThunder(v.marks)) shift(0, 7, "界壁反震");
    if (has("starTrue") && key === "mark" && !d.turn) shift(9, -8, "真星引路");
    if (has("choseStar") && key === "mark") shift(3, -3, "锁定星位");
    if (has("stoveHome") && key === "protect" && !has("qinLed"))
      shift(0, -5, "同炉火种");
    if (has("skill") && move === "strike" && d.effect === "guard")
      shift(7, 0, "逆水刀意");
    if (
      key === "protect" &&
      !has("stoneTorn") &&
      !has("sharedStone") &&
      !has("qinLed") &&
      has("qinThunder") &&
      p.qin
    )
      shift(0, -9, "听雪回火");
    if (key === "fourth" && !has("stoneTorn") && has("qinThunder") && p.qin)
      shift(6, -6, "听雪断焰");
    if (v.focus) shift(4 * v.focus, -4 * v.focus, "推演来势");
    if (retry && d.turn < retry && correct) shift(4, -4, "识破旧招");
    if (lead > 0 && correct) shift(4 * lead, -3 * lead, "境界压制");
    if (usingMain && main === "blade" && d.turn < 2 && move === "strike") {
      shift(7, 0, "听松先手");
      if (firstBlade) shift(15, 0, "潮纹迎锋");
    }
    if (usingMain && main === "spring" && d.turn > 2 && move === "guard")
      adjustments.push({phase: "exchange", damage: 3, incoming: -7, recovery: correct ? 5 : 0, note: "长春续脉"});
    let technique = "";
    function applyCounter(damage: number, incoming: number, name: string, art?: Flourish["art"]) {
      flourish.art = art;
      technique = name;
      shift(damage, incoming, name);
    }
    if (usingMain && correct) {
      if (main === "breath" && move === "discern")
        applyCounter(6, -6, "归元照影", "breath");
      if (main === "blade" && d.effect === "strike" && move !== "strike")
        applyCounter(6, -14, "听松收锋");
      if (main === "blade" && d.effect === "guard" && move === "strike")
        applyCounter(27, -4, "借势出鞘", "blade");
      if (main === "blade" && d.effect === "discern" && move === "strike")
        applyCounter(23, 3, "一线破罡", "blade");
      if (main === "spring" && d.turn >= 3 && d.effect === "guard" && move !== "guard")
        applyCounter(10, -5, "长春回枝", "spring");
    }
    if (reversal)
      shift(
        move === "discern" ? 10 : -6,
        move === "discern" ? -7 : 7,
        "听雪翻腕",
      );
    if (
      s.conclave.method !== "still" &&
      s.outerSea.method === "clear" &&
      d.effect === "guard" &&
      move !== "guard"
    )
      shift(2, -5, "息沉海底");
    if (
      s.conclave.method === "still" &&
      d.effect === "discern" &&
      move === "guard"
    )
      shift(0, -11, "抱一还真");
    if (p.qin && has("qinHelp") && key === "ambush" && !d.turn)
      shift(12, -13, "听雪截焰");
    if (has("scarLight") && key === "protect" && !d.turn)
      shift(0, -12, "散雷护体");
    if (has("lamp") && key === "chase" && !d.turn) shift(9, -8, "封去灯影");
    if (has("map") && ["mirror", "fourth"].includes(key))
      shift(4, -4, "错开半拍");
    if (has("copper") && ["bell", "trial"].includes(key))
      shift(4, -4, "铜印照出针脚");
    if (
      key === "north" &&
      has("rehearsed") &&
      d.effect === "strike" &&
      move === "guard"
    )
      shift(6, -8, "听雪收锋");
    if (key === "rematch" && has("lifeDuel")) shift(0, -4, "当众立帖");
    if (key === "marrow" && has("ambushHe") && e.name === "阮芷")
      shift(-4, 6, "伏阵旧恨");
    if (key === "marrow" && has("sharedStars")) shift(-3, 4, "星图已传");
    if (key === "fourth" && has("oldLetter") && move === "discern")
      shift(8, -5, "纸上半拍");
    if (key==="fourth" && d.turn && d.effect===move)
      shift(-33,28,"假身循迹追招");
    if (key === "domain") {
      if (has("stars") && d.effect === "strike" && move === "guard")
        shift(6, -7, "天炉收锋");
      if (has("spring") && d.effect === "guard" && move === "discern")
        shift(4, -9, "母根回念");
      if (has("well") && d.effect === "discern" && move === "strike")
        shift(10, -3, "碑阴换身");
    }
    if (has("returnAid") && key === "protect" && d.turn === 0)
      shift(0, -14, "北台回灯");
    if (has("heBook") && d.effect === "guard" && move === "strike")
      shift(8, -3, "截潮");
    if (has("trap") && key === "north") shift(-4, 5, "替劫灯");
    if (has("leaf") && v.scene.startsWith("storm")) shift(0, -7, "净莲护脉");
    if (has("thunder") && move === "strike") shift(6, 0, "雷髓入刃");
    if (
      s.nascentSoul.thunder.practiced &&
      s.nascentSoul.thunder.method === "continuity" &&
      d.effect &&
      d.effect !== move &&
      expected === move
    )
      shift(6, 0, "抱元归一");
    if (
      s.nascentSoul.thunder.practiced &&
      s.nascentSoul.thunder.method === "stillness" &&
      move === "guard"
    )
      shift(0, -6, "太素守神");
    if (has("flame") && move === "strike") shift(6, 0, "天炉星火");
    if (has("crystal") && move === "discern") shift(4, -5, "碑林真影");
    if (has("original") && move === "guard") shift(5, -4, "母印回锋");
    if (v.relic === "ink" && d.turn === 1) shift(10, -10, "照影");
    if (v.relic === "shuttle" && d.turn === 0) shift(18, 0, "穿云");
    if (has("atlas") && key === "mark") shift(4, -6, "古图定星");
    if (has("sharp") && key === "mark") shift(5, -6, "神石为锚");
    if (has("starbook") && key === "split") shift(6, -2, "界外玉简");
    if (has("iron") && key === "split") shift(0, -6, "原晶承震");
    if (has("jointSky") && key === "mark" && p.su) shift(5, -6, "婉宁收念");
    if (has("saved") && key === "protect") shift(0, -7, "旧渡余灯");
    if (
      key === "testSky" ||
      key === "split" ||
      key === "protect" ||
      key === "mark"
    )
      crossingStyle(v.destiny, key, move, expected, d.turn, d.effect, shift);

    if (borrowed) adjustments.push("missed" in borrowed ? borrowed.exchange : borrowed);
    if(extra && move===extra.move && !(wave && move!==wave.move && id!=="rideWave"))shift(0,0,extra.name);
    const chain = schoolResponse(s,d.effect,move,correct);
    if (chain) adjustments.push(chain);
    const foundation=foundationEcho(s,d,d.effect,move,correct);
    if(foundation)adjustments.push(foundation);
    const intent = planForm?.(move,art);
    const form = intent?.resolve(correct);
    if(form)adjustments.push(form);
    if (continuation) {
      name = continuation.name;
      flourish.art = main;
      adjustments.push(continuation.adjustment);
      if (intercept) shift(0, 0, "藏剑截重击");
    }
    const aimed = aim ? !aim.missed : id.startsWith("thunder") ? !!borrowed : undefined;
    const pressureShift = bolt?.resolve(move, aimed);
    if (pressureShift) adjustments.push(pressureShift);
    const surge = meetCurrent(flank, context, move, aimed, s.treasures.ascendant?.active);
    if (surge) adjustments.push(surge);
    if (resistance) adjustments.push(resistance);
    if (aim && !aim.missed && build?.resonance)
      shift(14, -6, build.resonance + "·法器相合");
    const quote = rivalExchange(s, e.name, {
      battle: d,
      encounter: intercept ? { ...encounter, ...counterPattern(expected, { move, name }) } : encounter,
      power,
      move,
      effect: d.effect,
      interrupted: vessel?.interrupt ? vessel.note : undefined,
      adjustments,
      arrayCore: e.kind === "array",
      useHerbs,
      rules: "prepared",
      pressure,
      counterplay: {
        foe: e.kind,
        realm: e.realm,
        exposedArray: e.kind === "array",
      },
      art: art ? { id: art, context } : undefined,
    });
    if (!quote) return;
    const storm = v.scene.startsWith("storm");
    const settled =
      storm && quote.damage < d.enemy
        ? rescueWithShell(
            s,
            {
              ...d,
              kind: "tribulation",
              wave: Number(v.scene.at(-1)),
              ruleset: 3,
              maxHp: d.maxHp!,
            },
            quote,
          )
        : {
            ...quote,
            shell: undefined,
            restart: undefined,
            newMaxHp: undefined,
          };
    const result = executeBattleAction(
      settled.newMaxHp ? { ...d, maxHp: settled.newMaxHp } : d,
      s.herbs,
      { resolution: "journey", turnLimit: 12 },
      () => settled,
      { move, art },
    );
    if (!result) return;
    const { damage, incoming, healing, herbs, outcome } = result;
    return {
      id,
      name,
      move,
      charged,
      trialNote: trial?.note,
      advantage,
      missed: aim?.missed || (!!bolt && aimed === false),
      result,
      chainHint: continuation &&
        (context.dueling ? "耗灵力 " + duelArtCost(continuation.id) + " · " : "") + continuation.hint,
      formHint: intent?.hint,
      finisher: key === "seals" && outcome === "win" && correct && intent?.releaseName
        ? "「" + intent.releaseName + "」" +
          (intent.releaseTool ? "借" + vesselName(intent.releaseTool) : "") + "破阵。"
        : "",
      cadence,
      practicedResponse: response === id,
      guardsWithHerb: id === "herb",
      learns: !!result.exchange.inscription && !concealed,
      setup:
        concealed || result.exchange.restart
          ? undefined
          : localLead === move ? intent?.setup
          : (site?.prepare === move ? sitePlan : undefined) ?? trialSetup(beat, context, move) ?? preparation(
              { ...context, herbs: v.useHerbs ? result.remainingHerbs : 0 },
              result.battle,
              move,
              forge,
              charge,
              cadence?.pulse ?? 0,
              s.estate?.history?.pulse ?? 0,
              continuation?.setup,
            ) ?? intent?.setup,
      charge,
      concealed,
      technique,
      flourish: flourish.art || flourish.tool ? flourish : undefined,
      notes: [
        e.kind === "human" && quote.resultText ? e.name + " · " + quote.resultText : "",
        ...adjustments.filter(x => x !== chain || !chain?.recovery || healing).map(x => x.note),
        s.treasures.ascendant?.active &&
        ascendantTrigger(s.treasures.ascendant.active, d.effect, move)
          ? ascendants[s.treasures.ascendant.active].art
          : "",
      ]
        .filter(Boolean)
        .join(" · "),
      forecast: {
        damage,
        incoming,
        healing,
        herbs,
        outcome,
        counterRisk: !!quote.counter,
      },
    };
  }
  // The memory uses a scratch page. Quote the same exchange without ever
  // running play(), consuming a resource or invoking the outcome callback.
  if (review) return option(review, moves[review], review)?.forecast;
  const choices: NonNullable<ReturnType<typeof option>>[] = [];
  for (const move of stance) {
    const a = option(move, moves[move], move);
    if (a) choices.push(a);
  }
  for (const a of gameArts(context)) {
    if (!a.error) {
      const c = option(a.id, a.name, a.move, a.id, combatArtHerbs(a.id) > 0);
      if (c) choices.push(c);
    }
  }
  if (main === "spring" && s.herbs) {
    const c = option("herb", "化药回春", "guard", undefined, true);
    if (c?.forecast.herbs) choices.push(c);
  }
  const decision = autoDecision(
    choices.filter((x) => v.useHerbs || !x.forecast.herbs),
    d.hp,
    v.auto,
    v.useHerbs ? s.herbs : 0,
    undefined,
    {
      commitToEnd: true,
      activeSchool: usingMain ? main : undefined,
      heavy: !concealed && expected === "guard",
      playerMax: d.maxHp!,
      enemy: d.enemy,
      enemyMax: d.maxEnemy!,
      main,
      previous: d.effect,
      units: d,
      rules: { recover: false, defend: false, pursue: false },
    },
  );
  if (!key.startsWith("storm")) frame.title = duelTitle(s, guard ? { ...e, name: guard.name } : e);
  // These encounters can be entered from several different story locations.
  const place: Record<string, string> = {
    guardLotus: "medicine-valley-spring",
    defendSpring: "springless-valley",
    homeEcho: "terrace",
    huntHorn: "ink-pool",
    openVault: "sunken-palace",
    wakeSoul: "forge-terrace",
    mirrorArt: "star-steles",
    mendRift: "cloud-forge",
  };
  if (place[key]) frame.background = place[key]!;
  frame.actor = e.name;
  frame.motion = plan?.style.motion ?? "";
  frame.publicTell = concealed ? undefined : expected;
  frame.cast = visibleCast(plan, concealed);
  Object.assign(frame, readSigns(e.kind, expected, concealed, plan?.skill.name, beat ?? site, guard, plan?.skill.sign, e.name, frame.cast));
  if (key === "fordPei" && !concealed && plan?.tactic === "finish") {
    frame.motion = "fordSword";
    frame.tell = plan.skill.name + " · 三剑压浪，第四剑自水下挑起";
  }
  if (!d.turn) frame.reading += "。可用"+weakness(threat(key,e.kind)).hint+"。";
  if (keeper && !d.turn) frame.tell += " · " + keeper.name + "识首招";
  const following = returningWave(key,d.turn+1);
  if (wave) {
    frame.tell = wave.clue + " · " + frame.tell;
    frame.reading += "。化劲仍要接下本招。若没化开，连用上招反噬更重。";
  } else if (following && (site || beat)) {
    frame.reading += "。下合" + following.clue + "。";
  } else if ((site || beat) && returningWave(key,d.turn+2)) {
    frame.reading += "。失位时所悟只能使正招，第三合还有余劲。";
  }
  if (site && v.trip) {
    if (!site.impact) frame.reading += "。先蓄势可卸劲，仓促应招会受反震。";
    else if (d.effect !== site.prepare) frame.tell += " · 未蓄势，当心反震";
  }
  if (current) frame.tell = current.tell + (exposed ? " · 逆流伤脉" : "") + " · " + frame.tell;
  if (resistance) frame.tell = resistance.note + " · " + frame.tell;
  if (lead > 0) frame.tell += " · 境界压制";
  else if (pressure.uncovered) frame.tell += " · 受压 " + Math.round(pressure.damageFactor * 100) + "%伤害";
  if (echo)
    frame.tell +=
      " · " +
      { pearl: "定神珠照见", seal: "转势翻印", blade: "追攻露隙，转守卸力" }[
        echo
      ];
  if (!usingMain)
    frame.tell += s.conclave.method === "still" ? " · 守神" : " · 守中";
  if (plan?.skill.gain && tools.includes("tideBlade") && !concealed && expected === "strike")
    frame.tell += " · 潮纹可截蓄势";
  if (firstBlade && !concealed) frame.tell += " · 潮纹剑迎锋更利";
  if (key === "north" && has("taughtLamp") && d.turn === 1) {
    frame.motion = "returnLamp";
    frame.tell = "左手托剑，右灯先亮。辨影可截灯势。" + frame.tell;
  }
  if (reversal) {
    frame.motion = "reverseSaber";
    frame.tell = "听雪翻腕，辨影可截。" + frame.tell;
  }
  if (school?.reveal) frame.tell += " · 归元分念照见";
  const pulse = s.estate?.history?.pulse;
  if (pulse && usingMain)
    frame.tell +=
      " · " +
      (main === "blade" ? "剑痕" : main === "spring" ? "生息种" : "阵势") +
      pulse;
  if (forge?.active) frame.tell += " · " + companionHint(forge, d);
  if(extra)frame.tell=openingText(extra)+(wave&&wave.move!==extra.move?"，兼散余劲":"")+" · "+frame.tell;
  const insight = readExchange(
    choices, concealed, d.turn, Math.max(ready, lead, echo === "pearl" ? 1 : 0, school?.reveal ? d.turn + 1 : 0),
    s.growth.training[main] >= 2 || s.mastery >= 6,
    main === "breath" || s.sense >= 36,
    !!d.reads?.includes(expected),
  );
  frame.outlook = insight.outlook;
  frame.story = source.hint;
  function finish(win: boolean, withdraw = false, finisher = "") {
    v.duel = null;
    const carry = win && ["storm1", "storm2", "split", "protect"].includes(key);
    v.focus = carry ? Math.max(0, v.focus - 1) : 0;
    if (e.name === "秦照晚" && d.turn >= 3) p.mark("skillSeen");
    if (win) {
      v.wins++;
      if (s.outerSea.cleared)
        learnVictoryArt(s, d, s.realm === 3 ? "heaven" : "journey");
      if (
        ["storm1", "storm2"].includes(v.scene) ||
        key === "split" ||
        key === "protect"
      )
        v.residual = d.hp;
    } else if (!withdraw) {
      v.losses++;
      if (!v.trip) v.tries++;
      s.injury = Math.min(6, s.injury + 1);
    }
    b.last = "";
    if (forge) forge.charge = 0;
    const grown = finishResonance(s, win);
    e.finish(win);
    if (win && (key === "split" || key === "protect"))
      b.last += gateReceipt(s, key, d.turn) + "。";
    if (grown) b.last += " " + grown;
    const carving = v.inscriptions?.at(-1);
    if (carving && (d.turn || !withdraw)) carving.spent = true;
    if (s.abode?.charge && (d.turn || !withdraw)) {
      s.abode.charge = 0;
      s.abode.since = s.month;
    }
    if (win) collect(p, e.kind, key);
    b.cue = win ? "minor-break" : withdraw ? "stone-echo" : "failure";
    const rematch = !win && !withdraw && !v.trip && v.scene === key &&
      canPrepare(s) && openingBeat(s, key);
    const form = rematch && recommendedForm(s, key, e.kind);
    const advice = form && form !== b.mantra
      ? "养伤后可试「" + lessons[form]!.name + "」，应战选式不耗灵石。"
      : rematch ? "养伤再战，" + rematch.sequence + "。" : "";
    b.last =
      (win ? "胜。" + finisher : withdraw ? "收势。" : "败。") +
      (!win && resistance ? resistance.note + "。先查行装与应战选式。" : "") +
      (b.last ||
        (win
          ? ""
          : withdraw
            ? "已收势。"
            : v.scene.startsWith("storm")
              ? "回丹室看药力。"
              : ["split", "protect", "mark"].includes(v.scene)
                ? "可沿裂痕推演，不耗阵资。"
                : v.tries
                  ? advice || "先养伤，再看整备。"
                  : "先退开调息。"));
  }
  const exchangeChoice = bindExchange(add, play);
  function play(c: (typeof choices)[number]) {
    const attack = plan?.skill.name ?? (guard && (rhythm?.impact ? rhythm.name : guard.signs[expected][0]));
    const { result: r } = c;
    if (plan) rememberCourt(p, e, {
      name: c.name, move: c.move, enemy: plan.skill.name, response: plan.skill.response,
      damage: r.damage, incoming: r.incoming,
    });
    if (forge) forge.charge = c.charge;
    if (c.cadence) Object.assign(s.estate!.history!, c.cadence);
    if (r.exchange.shell) {
      if (s.fieldPractice?.golden?.choice === "seek")
        s.fieldPractice.golden.spent = true;
      else p.mark("brokenShell");
      if (r.exchange.restart) {
        if (forge) forge.charge = 0;
        r.battle.turn = 0;
        if (d.flow) {
          r.battle.cadence = "";
          r.battle.flow = "open";
          delete d.inscription;
          delete r.battle.inscription;
        }
      }
    }
    Object.assign(d, r.battle);
    recordRead(d, expected, r.exchange.correct, concealed);
    d.roll = p.roll();
    d.effect = r.exchange.restart ? "" : c.move;
    s.herbs = r.remainingHerbs;
    b.cue = c.missed ? "failure" : c.move;
    const log =
      (r.exchange.shell ? r.exchange.note : "") +
      (guard && attack ? attack + " · " : "") +
      c.name +
      (c.missed ? " · 截空反噬" : r.exchange.counter ? " · " + r.exchange.counter : r.exchange.correct ? " · 破招" : "") +
      " · 破敌 " +
      r.damage +
      "　承伤 " +
      r.incoming +
      (r.healing ? "　回气 " + r.healing : "");
    if (r.outcome !== "ongoing") {
      finish(r.outcome === "win", false, c.finisher);
      const note =
        r.outcome === "win"
          ? ""
          : bolt && beat ? (c.missed ? "截中虚处，" + bolt.miss + "。" : beat.impact ? "余雷未散。" : "") + bolt.lesson + "。"
          : c.missed ? missedWard(key)
          : defeatNote(d, r.exchange.correct, expected, attack);
      const missedWave = wave && c.id !== "rideWave" &&
        c.move !== wave.move && c.move !== extra?.move;
      const reminder = note && wave && missedWave
        ? "方才" + wave.name + "，可用" + moves[wave.move] + "散余劲。"
        : "";
      const lastMove = log + (c.notes ? "　" + c.notes : "");
      const warning = exposed && r.outcome !== "win"
        ? " 逆流未解，可亲手收拢散气、导出内涌。" : "";
      // Keep the outcome and the actionable recovery on the first line.
      // The full exchange and later notices remain in the journal on reload.
      b.last = (note ? note + reminder + " " : "") + b.last + warning +
        "\n末招 · " + lastMove + "\n";
    } else
      b.last =
        log +
        (c.notes ? "　" + c.notes : "") +
        (c.learns ? " · 此战获胜可留式" : "");
  }
  const auto =
    choices.find((c) => c.id === decision?.id) ??
    choices.find((c) => !c.forecast.herbs);
  if (auto && (v.useHerbs || !auto.forecast.herbs)) {
    const aimHint = autoCurrentHint(key, flank);
    const entry = exchangeChoice(
      "auto",
      "自动斗法",
      {
        style: "随功法",
        cautious: "谨慎",
        aggressive: "进取",
        balanced: "均衡",
      }[v.auto] + (aimHint ? " · " + aimHint : "") +
        (current ? (exposed ? " · 不导流，逆流伤脉" : " · 不导流") : ""),
      auto,
    );

    entry.pauseForAim = flank?.ready;
    entry.flourish = auto.flourish;
    if (!concealed) entry.advice = auto.name + (decision?.reason ? " · " + decision.reason : "");
  }
  else {
    const basic = choices.find((c) => !c.forecast.herbs);
    if (basic) exchangeChoice("auto", "自动斗法", autoCurrentHint(key, flank) || "战至胜负", basic).flourish = basic.flourish;
  }
  // Taking a current into the meridians is an explicit wager. As with
  // consumables, automatic play cannot consent to this extra risk.
  if (current) {
    const benefit = !usingMain ? "卸劲" : main === "blade" ? "斩流追击" : main === "breath" ? "卸劲回气" : "养脉回气";
    for (const [id, name, clue] of [
      ["gatherFlow", "收息归脉", "收拢散气"],
      ["ventFlow", "分流走脉", "导出内涌"],
    ] as const) {
      const c = option(id, name, current.move, undefined, false, id);
      if (c) exchangeChoice(id, name + " · " + moves[current.move], clue + "可" + benefit + "，误判伤脉", c).flourish = usingMain ? { art: main } : undefined;
    }
  }
  for (const a of wardOpening(rhythm,d.effect,d.roll,usingMain ? main : null)) {
    const c = option(a.id,a.name,a.move,undefined,false,undefined,a);
    if (c) exchangeChoice(a.id,a.text,a.hint,c);
  }
  if(wave){
    const gamble=rideWave(wave,usingMain ? main : null,s.treasures.ascendant?.active,d.effect);
    const c=option("rideWave",gamble.name,gamble.move,undefined,false,undefined,gamble.exchange);
    if(c)exchangeChoice(c.id,c.name, gamble.hint+" · "+moves[gamble.move],c).flourish=c.flourish;
  }
  if (site?.impact && d.effect === site.prepare) {
    const trace = spiritTrial(s, key, d.roll);
    if (trace) {
      frame.tell = trace.tell + " · " + frame.tell;
      frame.reading += "。" + trace.rule;
      for (const branch of trace.branches) {
        const c = option(
          branch.id,
          branch.name,
          branch.hit ? site.answer : site.prepare,
          undefined,
          false,
          undefined,
          branch.adjustment,
        );
        if (c) exchangeChoice(c.id, c.name, trace.rule + " · 误判遭反噬", c);
      }
    }
  }
  if (resonance && beat) {
    const fork = thunderFork(key, d.roll);
    frame.tell = beat.name + " · " + fork.tell + "。";
    frame.reading += "。借雷时，" + fork.rule + (bolt ? "。" : "。也可照常拆招。");
    for (const left of [true, false]) {
      const hit = left === fork.left;
      const part = (left ? "左" : "右") + fork.part;
      const name = resonance.name + " · " + part;
      // Reaching into the false opening keeps the setup stance through
      // impact. The common trial rules resolve its failure and any rescue.
      const c = option(left ? "thunderLeft" : "thunderRight", name,
        hit ? resonance.move : beat.prepare, undefined, false, undefined,
        hit ? resonance.adjustment : undefined);
      if (!c) continue;
      if (!hit) {
        frame.tell += c.result.exchange.shell ? "错引会耗去护身之物。"
          : c.result.outcome === "loss" ? (s.nascentSoul.brews === 1 ? "错引将散婴，须重炼。" : "错引将散婴。")
          : "错引会受反震。";
      }
      const hint = fork.rule + "。" + resonance.hint;
      exchangeChoice(c.id, name, hint, c).flourish = { art: main };
    }
  }
  if (flank) {
    frame.tell += " · " + flank.tell;
    frame.reading += "。" + flank.hint;
  }
  if (bolt) {
    if (!resonance) frame.tell = bolt.tell + " · " + frame.tell;
    frame.reading += "。雷心只在落雷时显露。" + bolt.lesson + "。只拆正招仍会受余雷。雷势跌破三分之一，方能趁隙追击。";
  }
  if (school) frame.reading += (frame.reading.endsWith("。") ? "" : "。") + school.rule;
  for (const c of choices) {
    const preview = insight.describe(c.forecast, c.move, c.charged || c.technique || "", c.id, c.chainHint);
    const highlight = c.advantage && !preview.hint.includes(c.advantage) ? c.advantage : "";
    const prefix = [bolt && beat?.impact && c.move===beat.answer ? "只卸正招，仍受余雷" : "", c.formHint, highlight].filter(Boolean).map(x => x + " · ").join("");
    const entry = exchangeChoice(c.id, c.name, prefix + preview.hint, c);
    entry.prediction = preview.prediction && prefix + preview.prediction;
    if (c.chainHint) entry.schoolForm = main;
    entry.flourish = c.flourish;
    entry.advice = [
      !concealed && c.result.exchange.correct && "破招",
      c.setup?.reason,
      c.trialNote,
    ].filter(Boolean).join(" · ");
  }
  if (!["split", "protect", "mark"].includes(key))
    add(
      "withdraw",
      "撤招",
      key === "pledgeBlades"
        ? "生死帖作罢，失去先入权"
        : key.startsWith("challenge-")
          ? "让出此物，对方按出价收下"
          : v.scene.startsWith("storm")
            ? s.nascentSoul.brews === 1
              ? "退回丹室，须重炼"
              : "退回丹室，再聚劫雷"
            : source.hint === "败退伤身，可再战"
              ? "收势退开，不添伤"
              : "退败同断 · " + source.hint,
      () => finish(false, true),
    );
}

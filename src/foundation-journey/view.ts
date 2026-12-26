import { rankMedicineStock } from "./growth";
import { estateWard } from "../foundation-journey/estate-ward";
import { yuArchive } from "../timeline/cultivators";
import { letterLesson, letterConsequence } from "./letter-practice";
import { gateForms, gatePlan } from "./pass-gate";
import { originFieldcraft } from "./fieldcraft";
import { estateChangedHands, nextEstate } from "./estate-shift";
import { vowRecoilQuote } from "../proof-chronicle/rules";
import { sideClosure } from './side-closure';
import { activeCombatScale } from "../combat";
import { combatText } from "../combat/index";
import { foundationCompanionArt } from "./companion-art";
import { companionPresent, suNewsPastLimit } from "../friend-journey/presence";
import { reunionCompanionPresent } from "./presence";
import { companionSpeech, yinGreeting } from "./companion-speech";
import { foundationCap, resourceRoutes, hasSteady } from "./growth-state";
import { routeInfo, growthQuote, routeOrderStones } from "./growth";
import { packingMaterialSaving } from "../estate-life/benefits";
import { ferryCompanionPresent, maleMainline } from "./heroine";
import type { State } from "../world";
import { companionAtWell, wellApproaches, wellEntryChoices, type WellApproach } from "./well-entry";
import type { JourneyAction, BattleId, Destination, Side } from "./state";
import { victoryCultivation, challenges, rankIds, sideChoices, rankPrizeStep } from "./content";
import { aftermathScene } from "./aftermath";
import { innScene } from "./inn-scene";
import { ferryScene, sideScene, homeScene } from "./narrative";
import { journeyActionError } from "./progression";
import { formatStones } from "../economy";
import { firstTrialCultivation } from "./spring-appointments";
export const rankNames = [
  "未入榜",
  "第三十名",
  "第十五名",
  "第八名",
  "第三名",
  "本届魁首",
];
export function foundationBoard(s: State) {
  const q = s.foundationJourney,
    count = q.board.wins.length,
    next = rankIds[count];
  return {
    title: rankNames[count]!,
    entryCost: challenges[next ?? rankIds[0]!].cost,
    next: next
      ? `下一场：${challenges[next].foe}。${journeyActionError(s, { kind: "battle", battle: next }) || `可以挑战；行前一月，灵石 ${challenges[next].cost}。`}`
      : "已夺得听松本届筑基组魁首。金丹组另设于诸宗会。",
    rows: rankIds.map((id, i) => ({
      id,
      ...challenges[id],
      rank: rankNames[i + 1],
      won: q.board.wins.includes(id),
      current: i === count,
      prize: challenges[id].prize + (i + 1) * rankPrizeStep,
      cultivationReward: Math.max(0, Math.min(victoryCultivation, foundationCap(s) - q.cultivation)),
      extra: i === 2 ? "回春散 2 瓶" : i === 4 ? "清心丹 2 瓶" : "",
      turns: q.board.best[id],
    })),
  };
}
export function boardGiftChoices(s: State) {
  if (s.foundationJourney.board.wins.length < 3 || s.foundationJourney.growth.rankGift) return [];
  return (["medicine", "supplies"] as const).map(reward => {
    const action = {kind: "rankGift", reward} as const;
    const amounts = growthQuote(s, action).settlement.reward;
    const label = reward === "medicine" ? `护脉丹 ${amounts.ward} 瓶、灵蕴草 ${rankMedicineStock}` : `灵石 ${amounts.stones}、灵草 ${amounts.herbs}`;
    return {action, label, error: journeyActionError(s, action)};
  });
}

export function journeyOptions(s: State, mode: "journey" | "relationship") {
  const q = s.foundationJourney,
    actions: { label: string; action: JourneyAction; error: string; cost?: string; reward?: string; detail?: string }[] = [];
  const add = (label: string, action: JourneyAction) =>
    actions.push({ label, action, error: journeyActionError(s, action) });
  const fight = (id: BattleId, wellApproach?: WellApproach) => {
    const challenge = challenges[id];
    const gain = id === "application" || id === "steady" ? 0 : firstTrialCultivation(s, id);
    const action = { kind: "battle", battle: id, ...(wellApproach ? { wellApproach } : {}) } as const;
    const entry = id === "well" ? wellEntryChoices[wellApproach ?? "solo"] : undefined;
    actions.push({
      label: entry?.label ?? challenge.name,
      ...(entry ? { detail: entry.detail } : {}),
      ...(id === "culmination" && q.moon && !q.moon.prize
        ? { detail: "归流一成，沉月台便会封闭。潭中尚有一式未取。" } : {}),
      action,
      error: journeyActionError(s, action),
      cost: `一月 · 灵石 ${id === "frontier" && q.growth.routes.frontier.choice === "careful" ? 0 : challenge.cost}`,
      reward: [challenge.prize > 0 ? `首胜灵石 ${challenge.prize}` : '', gain > 0 ? `修行 ${gain}` : ''].filter(Boolean).join(' · '),
    });
  };
  if (mode === "journey") {
    for (const option of boardGiftChoices(s)) actions.push({...option, label: "榜单前八择一：" + option.label});
    if(maleMainline(s)) {
      const h=q.heroine;
      if(q.location === "home" && h.meeting === "none") {
        add("青嶂同路 · 剑意稳住石梁（一月）",{kind:"meetHeroine",method:"strength"});
        add("青嶂同路 · 辨清石梁承力处（一月）",{kind:"meetHeroine",method:"insight"});
        add("青嶂同路 · 灵草 4 护根开路（一月）",{kind:"meetHeroine",method:"supplies"});
      }
      if(ferryCompanionPresent(s) && h.purpose === "none") {
        add("我想多活些年，去看看百年后的山河。",{kind:"journeyPurpose",purpose:"longevity"});
        add("上回一道旧阵就挡住了我。我还想再试一次。",{kind:"journeyPurpose",purpose:"strength"});
        add("我的事往后再说。你要量哪一段水路？",{kind:"journeyPurpose",purpose:"private"});
      }
      if(q.location === "home" && h.route !== "none" && h.map === "none") {
        add("图上与图外：只公开干道，药工引路 · 一月",{kind:"mapPlan",plan:"public"});
        add("图上与图外：另探替代路 · 灵石 6、一月",{kind:"mapPlan",plan:"detour"});
      }
      if(q.location === "home" && h.map !== "none" && !q.reunion) {
        if(q.contact === "none") {
          add("与苏婉宁约定药队递信",{kind:"contact",contact:"letters"});
          add("与苏婉宁约定旅亭留信",{kind:"contact",contact:"station"});
        } else if(q.whereabouts === "home")add("各自远行 · 三个月后重逢",{kind:"depart"});
        else if(q.whereabouts === "away")add("按约重逢，互看修行所得",{kind:"reunion"});
      }
      if(q.location === "home" && q.reunion && !h.expedition)add("听取苏婉宁与闻岑小队的探路计划 · 一月",{kind:"expeditionPlan"});
    }
    if(q.location === "ferry" && q.inheritance !== "none" && !q.won.includes("application"))fight("application");
    if(q.cultivation>=400 && !hasSteady(q)) {
      if(q.growth.steadyStudy === "none") {
        if(q.location === "estate")add(`岑霁行功疗程 · 灵石 ${growthQuote(s,{kind:"steadyStudy",method:"medicine"}).stones}、灵草 2、一月，之后亲自调息`,{kind:"steadyStudy",method:"medicine"});
        if(q.location === "frontier")add(`独立研习稳脉 · 灵石 ${growthQuote(s,{kind:"steadyStudy",method:"practice"}).stones}、三月，之后亲自调息`,{kind:"steadyStudy",method:"practice"});
      } else fight("steady");
    }
    for(const route of resourceRoutes) {
      if(q.location !== route || q.cultivation<200)continue;
      const p=q.growth.routes[route],info=routeInfo[route];
      if(!p.prepared) {
        const lesson = letterLesson(s);
        if (lesson && lesson.route === route)
          add(`洞府回信 · ${lesson.label} · ${lesson.months} 月，免备物资`, {kind:"routePrepare", route, method:"letter"});
        const craft = originFieldcraft(s);
        if (craft.route === route && craft.count)
          add(`${craft.name} · 历练 ${craft.count} 次，${craft.months} 月，不耗丹草灵石`, {kind:"routePrepare", route, method:"origin"});
        const supply = growthQuote(s, {kind:"routePrepare",route,method:"supplies"});
        add(`${info.name}：自备护脉丹 ${supply.ward}、灵草 ${supply.herbs}、灵石 ${formatStones(supply.stones)} · ${supply.months}月`,{kind:"routePrepare",route,method:"supplies"});
        const service = growthQuote(s, {kind:"routePrepare",route,method:"service"});
        add(`${info.name}：租用阵具并购补给 · 灵石 ${formatStones(service.stones)}、${service.months}月`,{kind:"routePrepare",route,method:"service"});
        if(route === "snow") {
          add(`灵器隔寒 · 已装配二阶灵器，灵石 ${growthQuote(s,{kind:"routePrepare",route,method:"relic"}).stones}、一月；省下药物`,{kind:"routePrepare",route,method:"relic"});
          add(`行功御寒 · 已装配通达主修，灵石 ${growthQuote(s,{kind:"routePrepare",route,method:"training"}).stones}、六月；省下药物`,{kind:"routePrepare",route,method:"training"});
        }
      } else if(!p.choice) {
        for (const choice of ["careful", "swift"] as const) {
          const order = route === "estate" ? ` · 回访订单 ${routeOrderStones(route, choice)} 灵石` : "";
          const follow = letterConsequence(s, route, choice);
          add(combatText(info[choice], activeCombatScale(s)) + order + (follow ? " · " + follow : ""), {kind:"routeChoose", route, choice});
        }
      } else if(!q.won.includes(info.foe)) {
        if (route === "estate" && !q.won.includes("estate")) continue;
        if(route !== "frontier" || q.rescue !== 2)fight(info.foe);
      } else if(!p.processed) {
        const self = growthQuote(s, {kind:"routeProcess",route,method:"self"});
        const saving = route === "snow" ? packingMaterialSaving(s.estateLife) : 0;
        add(`自行处理${info.material} · 灵草 ${self.herbs}、灵石 ${formatStones(self.stones)}、两月${saving ? ` · 分层封药省草${saving}` : ""}`,{kind:"routeProcess",route,method:"self"});
        const service = growthQuote(s, {kind:"routeProcess",route,method:"service"});
        add(`${route === "estate" ? "请岑霁" : "请当地修士"}处理${info.material} · 灵石 ${formatStones(service.stones)}、${service.months}月`,{kind:"routeProcess",route,method:"service"});
        const pharmacy = {kind:"routeProcess", route, method:"sect"} as const;
        const quote = growthQuote(s, pharmacy);
        const rate = s.recognition.innerMonth !== null ? "内门用炉" : "用炉";
        add(`借师门丹房处理${info.material} · ${rate}需贡献 ${quote.contribution}、${quote.months} 月`, pharmacy);
      } else if(!p.revisited)add(`回访${info.name} · ${route === "estate" ? `灵草 2 作阵引镇住灵涡，悟「${estateWard(s).name}」· ${estateWard(s).effect}，灵石 +${growthQuote(s,{kind:"routeRevisit",route}).settlement.reward.stones}` : `交接行路记录，灵石 +${growthQuote(s,{kind:"routeRevisit",route}).settlement.reward.stones}`}、一月`,{kind:"routeRevisit",route});
    }
  }
  if (mode === "relationship") {
    if (q.contact === "none") {
      add("约定药队递信", { kind: "contact", contact: "letters" });
      add(maleMainline(s) ? "约定在旅亭留信" : "约定出关在旅亭碰面", { kind: "contact", contact: "station" });
    }
  }
  if (mode === "relationship" || (s.realm===1 && maleMainline(s) && q.location==="home" && q.reunion && s.social.bonded)) {
    if (q.bond === "none" && s.social.bonded && s.ties?.choice!=="apart")
      add("商议结为道侣 · 可以暂缓", { kind: "propose" });
    if (q.bond === "promised") add("明确答应，结为道侣", { kind: "covenant" });
    if (q.bond === "covenant" && !q.sharedMoment)
      add("一起吃顿晚饭，聊聊各自的远路", { kind: "sharedMoment" });
  }
  if (mode === "relationship") {
    add(`共备护脉药 · 灵草 2，下次筑基挑战每合减伤 ${2 * activeCombatScale(s)}`, { kind: "prepareTogether" });
    if (!q.reunion && q.whereabouts === "home")
      add("各自远行 · 三月后重逢", { kind: "depart" });
    if (q.whereabouts === "away")
      add("按约重逢，交换修行所得", { kind: "reunion" });
    if (q.location !== "home")
      add("回听松行前居 · 展开路图", { kind: "travel", destination: "home" });
    return actions;
  }
  if (q.location === "home" && q.won.includes("culmination") && !q.epilogue)
    add("归山 · 在窗下卸下行囊", { kind: "epilogue" });
  if (q.location === "ferry") {
    if (q.ferry === 1) {
      if (companionAtWell(s)) for (const approach of wellApproaches) fight("well", approach);
      fight("well");
    }
    if (q.ferry === 2 && q.inheritance === "none")
      for (const [technique, label] of [
        ["spring", "长春续脉 · 守势"],
        ["blade", "剑经分流 · 反击"],
        ["breath", "归元定枢 · 辨影"],
      ] as const)
        actions.push({
          label: `领悟${label}传承`,
          action: { kind: "inherit", technique },
          error: journeyActionError(s, { kind: "inherit", technique }),
          ...(s.social.gender === "male" && s.realm === 1
            ? { detail: "主修后可另寻出路 · " + gateForms[technique] } : {}),
        });
    if (q.ferry === 2 && q.inheritance !== "none") {
      if (s.social.gender === "male" && s.realm === 1) {
        const action = { kind: "passGate", form: q.inheritance } as const;
        const { label, detail, cost } = gatePlan(s, q.inheritance);
        actions.push({ label, detail, cost, action, error: journeyActionError(s, action) });
      }
      fight("exit");
    }
    if (q.sister === "none") add(yuArchive(s)?"接过郁家旧讣帖":"接过讣帖，答应留意他姐姐的下落", { kind: "sister" });
    if (q.sister === "promised")
      add(yuArchive(s)?"对读郁家两封旧信":"陪郁青到侧院问一声", { kind: "reuniteSister" });
    if (q.sister === "reunited" && !q.consent)
      add(yuArchive(s)?"查验郁晚舟留下的封签":"问郁晚舟愿意让谁看证言", { kind: "consent" });
    for (const [evidence, label] of [
      ["paper", "核对讣帖与邮递存根"],
      ["registry", "核对离渡申请与药债"],
      ["control", q.ferryOutcome === "break" ? "核对副联与救济凭证" : "保全阵法副簿与救济凭证"],
    ] as const)
      if (!q.evidence.includes(evidence))
        add(label, { kind: "evidence", evidence });
    if (q.ferry >= 3 && q.ferryOutcome !== "open") {
      if (q.ferry === 3) {
        add("先护送离渡 · 保留补查机会", {
          kind: "ferryOutcome",
          outcome: "escort",
        });
        const recoil = vowRecoilQuote(s, 'ferryBreak');
        add("先破禁开放出口 · 原簿部分受损，可补查副联" + (recoil ? ` · ${recoil}` : ""), {
          kind: "ferryOutcome",
          outcome: "break",
        });
      }
      add("隐去病人身份，将证据交给两堂见证人", {
        kind: "ferryOutcome",
        outcome: "open",
      });
    }
  }
  if (["estate", "snow", "inn"].includes(q.location)) {
    const side = q.location as Side,
      step = q.sides[side].step;
    if (step === 3 && !q.aftermath[side])
      add(aftermathScene(s, side)!.label, { kind: "revisit", side });
    if (step === 0 || (side === "inn" && step === 1))
      add(side === "inn" ? "循泥脚印跟随阿团" : side === "snow" ? "展开两道旧令，核对原诊页" : "请两人同看匣中遗嘱", {
        kind: "sideInvestigate",
        side,
      });
    if (step === 1 && side !== "inn") fight(side);
    if (step === 2)
      for (const [outcome, choice] of Object.entries(sideChoices[side]))
        add(choice.label, { kind: "sideResolve", side, outcome });
  }
  if (q.location === "frontier") {
    if (q.rescue === 0)
      add(
        maleMainline(s) && q.heroine.expedition
          ? "核实苏婉宁所在队伍的失联消息"
          : q.bond === "covenant" && q.reunion
          ? "核实探路队失联"
          : "打听探路船的消息",
        { kind: "report" },
      );
    if (q.rescue === 1) add("辨认信号，确认内部避险处", { kind: "signal" });
    if (q.rescue === 2 && !q.won.includes("frontier")) fight("frontier");
    if (q.rescue === 2 && q.won.includes("frontier") && !q.heroine.supplied)
      add("稳绳送入补给 · 灵草 2、一月",{kind:"supply"});
    if (q.rescue === 2 && q.won.includes("frontier") && q.heroine.supplied)
      add(hasSteady(q) ? "与程砚试绳，商量内侧接应" : `向程砚学稳脉 · 后续筑基挑战减伤 ${2 * activeCombatScale(s)}`, { kind: "mentor" });
    if (q.rescue === 3) fight("rescue");
    if (hasSteady(q) && !q.condensation)
      add("贯通周天 · 换招增伤减伤，准备圆满试炼", { kind: "finish" });
    if (q.condensation && !q.won.includes("culmination")) fight("culmination");
  }
  if (q.ferry === 4 && !q.oldFriend)
    add("接续陆迟与旧师长的近况", { kind: "oldFriend" });
  return actions;
}
export const whereaboutsText = {
  home: "在听松，可共同准备",
  away: "已按约独自远行；三个月后可以重逢",
  returned: "已回到听松，带来了远行见闻",
  missing: "古道事故后失联，生死尚未确认",
  shelter: "已确认在内部避险处，能共同接应",
  rescued: "已与你一同撤回，可在听松相聚",
};
function quietFrontier(q: State["foundationJourney"]) {
  return q.won.includes("culmination") && (q.rescue === 0 || q.rescue === 4);
}
function frontierSpeech(s: State) {
  const q = s.foundationJourney;
  if (quietFrontier(q)) return q.rescue >= 2
    ? "旗角不抖了。你在这儿歇口气吧，我还要等末一班船。"
    : "回来了？石阶上都是水。等我把船拢近些，你踏船头下来。";
  if (q.rescue === 4) {
    if (q.target === "party") return "闻岑刚来数过人，一个也没落下。他那只行囊么？让它留在山里吧。";
    if (!maleMainline(s)) return "尹道友方才来借纸，说趁手上还记得，把阵盘最后那一扣画下来。炉上有茶，给你们留着呢。";
    return "苏道友方才还问，最后一条船回来没有。都回来了。你去陪她坐坐，绳子我来收。";
  }
  if (q.rescue === 3) return "上一道回灯我也看见了，人在里头等着。你进去了，外头这截绳还在我手里。";
  if (q.rescue === 2) {
    if (q.heroine.supplied && hasSteady(q)) return "药包送到了，里头连回了两次灯。你握一会儿绳，我看看这阵逆流到你手上是怎么走的。";
    if (q.heroine.supplied) return "绳头轻了，药包到他们手里了。把手摊开，别叫这股逆流一直顶着腕子。";
    if (q.won.includes("frontier")) return "脚步声停了，里头没停灯。药包要是系得太厚，过不了那道石缝。";
    return "刚才那两闪，我也看见了。人还在里头。你听，绳这头有东西在走，那脚步重得不像人。";
  }
  if (q.rescue === 1) return "刚才那声是山壁送回来的。等一等。你听，石头后头回的是几声？";
  if (q.heroine.expedition || !journeyActionError(s, {kind: "report"}))
    return "你也在等闻岑那条船？昨晚还能瞧见他们的灯。今早我在石峡口绕了两趟，没见人回来。";
  if (q.growth.routes.frontier.revisited) return q.growth.routes.frontier.choice === "careful"
    ? "照你留下的工单，来去都有地方搭手。山货也敢往回背了。"
    : "进山那道口我认得。回程我叫他们走旧阶，你画的那根横杠，谁也别抹。";
  return "见着岸边那片叶子了么？别处的叶子顺水走，偏那一片往上翻。头回来的人，多半在那儿湿了鞋。";
}

export function journeyPresentation(s: State, relationship = false) {
  const q = s.foundationJourney;
  let image =
    q.location === "home"
      ? "journey-fork"
      : (
          {
            ferry: "wuming-ferry",
            estate: "herb-estate",
            snow: "snow-gates",
            inn: "roadside-pavilion",
            frontier: "frontier-valley",
          } as const
        )[q.location as Exclude<Destination, "home">];
  let speaker = "",
    portrait = "",
    body = "";
  if (relationship) {
    image =
      q.bond === "covenant"
        ? "vow-terrace"
        : q.reunion
          ? "reunion-courtyard"
          : "journey-fork";
    if (["home", "returned", "rescued"].includes(q.whereabouts) &&
        (!maleMainline(s) || companionPresent(s))) {
      speaker = s.social.gender === "male" ? "苏婉宁" : "尹照川";
      const id = s.social.gender === "male" ? "shentinglan" : "yinzhaochuan";
      portrait = `${id}-${q.bond === "covenant" ? "vow" : q.reunion ? "reunion" : "growth"}`;
    }
    body = suNewsPastLimit(s)
      ? "旧图仍在窗边，驿簿上却找不到苏婉宁的近信。"
      : !speaker && maleMainline(s) && ["home", "returned", "rescued"].includes(q.whereabouts)
        ? "苏婉宁不在这里。桌上还压着当年的勘路图。"
        : whereaboutsText[q.whereabouts];
  } else if (q.location === "home") {
    body = homeScene(s);
  } else if (q.location === "ferry") {
    image =
      q.ferry === 1
        ? (q.duel?.id === "well" ? "sunken-entry" : "wuming-ferry")
        : q.ferry === 2
          ? "inheritance-room"
          : q.ferry === 3
            ? "ferry-return"
            : "wuming-ferry";
    body = ferryScene(s);
    if (q.sister === "reunited") {
      body += yuArchive(s)?"侧院药案上压着两封旧信，折角处露出半个扣字。":
        "侧院还传来捣药声。郁晚舟低头换药，郁青坐在门槛上，替她将干净的药布叠好。";
    }
  } else if (q.location === "inn") {
    image = innScene(s).image;
    if (q.sides.inn.step < 3) { speaker = "亭中老人"; portrait = "inn-elder"; }
  } else if (q.location === "estate") {
    speaker = estateChangedHands(s) ? nextEstate.keeper : "阙明棠";
    portrait = "qu-heir";
  } else if (q.location === "frontier") {
    image = [
      "frontier-valley",
      "frontier-valley",
      "signal-refuge",
      "outer-rescue",
      "recovery-stop",
    ][q.rescue]!;
    speaker = q.rescue >= 2 ? "程砚" : "陶泊";
    portrait = q.rescue >= 2 ? "frontier-mentor" : "frontier-boatman";
    body = quietFrontier(q)
      ? q.rescue >= 2
        ? "谷口的灵流已平息，程砚正在卷起护阵旗。末一班船还没到。"
        : "谷口的灵流已平息。陶泊用船钩把小舟拢到岸边，给你留了半步下石阶的地方。"
      : q.rescue === 4
        ? "探索队已回到棚下。程砚松开外桩上的归绳，听见棚里有人添柴。"
        : q.rescue === 2 || q.rescue === 3
          ? q.won.includes("frontier")
            ? q.rescue === 3
              ? "第一批补给已送入，内侧落点也已标明。程砚替你守着归绳，等你准备妥当，一同接应石室里的人。"
              : !q.heroine.supplied
                ? "外缘石偶已经停下，石室里的人却还等着补给。程砚把归绳递给你，示意你把药包系在绳头。"
                : "第一批补给已沿归绳送入石室，内侧灯号仍在回应。程砚守着外侧阵旗，请你先稳住经脉，再商议接应。"
            : "内侧灯号未断，众人暂在石室避险，补给却快用尽。程砚守着外侧阵旗，等你商议接应。"
          : q.rescue === 1
            ? "陶泊将断裂的行牌搁在船沿。你举起问讯灯，对岸闪了一下，山壁间传回几个相叠的响声。"
            : "";
  }
  if (!relationship && ["estate", "snow", "inn"].includes(q.location)) {
    const side = q.location as Side;
    const followup = aftermathScene(s, side);
    if (followup) body = q.aftermath[side]
      ? (side === "inn" ? sideClosure(s)?.scene ?? followup.scene : followup.result)
      : followup.scene;
    else body = sideScene(s, side);
  }
  if (
    relationship &&
    speaker &&
    q.sharedMoment &&
    ["home", "returned", "rescued"].includes(q.whereabouts)
  )
    body +=
      s.social.gender === "male"
        ? "。窗边还压着你们一起晾干的图，行囊上的蓝线也没有解下。"
        : "。那张一起修好的桌子仍放在窗边，盐罐摆在灶旁顺手的位置。";
  if (!relationship && q.location === "home" && q.epilogue)
    body =
      "自长风归流阵归来，窗边那张旧图上又多了几道墨线。行囊搁在桌下，搭扣已经磨得发亮。";
  if(!relationship && q.location === "home" && maleMainline(s) && !["away","missing","shelter"].includes(q.whereabouts)) {
    speaker=q.heroine.meeting === "none" ? "青嶂勘路人" : "苏婉宁";
    portrait=q.reunion ? "shentinglan-reunion" : "shentinglan-growth";
    if(q.heroine.meeting === "none" && !s.adventure.road.surveyed)body="一位女修正在校对青嶂路图。她指向山门：云栈旅亭还缺一份青嶂归路的实测。没有可靠归路，石梁勘测的队伍便难以往返。";
    else if(q.heroine.meeting === "none")body="女修把尺绳放在路图上，指给你看青嶂石梁左侧的裂隙。她已探过梁底，还缺一个人从上方稳住落脚的石块，才能量出背粮人可走的路。";
    else if(q.growth.refined && q.heroine.map === "none")body="苏婉宁带回试印图，药舍住户却指着图上的井口与果树，问她能否不公开住处。她停下刻刀，和你重新商量：保留干道，由药工引路；或撤下刻样，另探一条替代路。";
    else if(!q.epilogue && q.reunion && !q.heroine.expedition)body=q.cultivation >= 400
      ? "闻岑的邀帖压在古道图上。苏婉宁从行囊里取出两截短绳，在图上比出一条退路。"
      : "苏婉宁把新量的里程写在旧数旁，又腾出半张桌子，等你也把图摊开。";
  }
  if (!relationship && q.location === "home" && maleMainline(s) && q.heroine.map !== "none" && !q.reunion && q.whereabouts === "home")
    body = (q.heroine.map === "public" ? "交好的路图已收进筒中。" : "旧刻样已撤下，案上的新图绕开了药舍。") + (q.contact === "none"
      ? "苏婉宁把尺绳卷好，在副图边角留了块空白，等你商量往后如何递信。"
      : q.contact === "letters"
        ? "苏婉宁将药队收信的落脚处抄在纸上，折好递给你，又把自己的那份收进行囊。"
        : "苏婉宁在两张图背各画了个旅亭留信的记号，又在行前居的位置点了个圈。");
  if (!relationship && reunionCompanionPresent(s)) {
    speaker = "苏婉宁"; portrait = "shentinglan-reunion";
    body = "苏婉宁已带着复测的路图回来，尺绳搁在桌边。见你进门，她挪开图筒，给你的行囊腾出一块地方。";
  }
  if(!relationship && ferryCompanionPresent(s)) {
    speaker="苏婉宁";portrait="shentinglan-growth";
    body = q.heroine.purpose === "none"
      ? "苏婉宁把尺绳一头拴在石栏上。绳尾没入水里，过了片刻，又从下一级石阶旁浮起来。"
      : "苏婉宁收起绳尾，往旁边让了一步。水沿井阶往下淌。";
  }
  const estate = q.growth.routes.estate;
  const awaitingCanal = estate.choice && !q.won.includes("estate") && !q.won.includes("salamander");
  if(!relationship && q.location === "estate" && estate.prepared && !awaitingCanal) {
    speaker="岑霁";portrait="";
    body=q.growth.routes.estate.revisited
      ? (q.growth.routes.estate.choice === "careful" ? "水渠旁的药根已经抽芽。岑霁摊开下一季的订单，几垄药床旁都留着育苗人的押印。" : "药床间还留着采过药心的空处。岑霁把这一季能采的药另记一页，头一行是药工留作救急的份额。")
      : q.growth.routes.estate.processed
      ? "药心的烈性已经化开，你收功时，腕脉间的灵元比先前凝实。岑霁合上药册，伸手探了探你的腕脉，确认没有余下的燥气。"
      : q.won.includes("salamander")
        ? "玄鳞螈已经退入水道，取出的养元药心放在药案上。岑霁将辅草分开：“这份药心性烈，不能直接服下。先把药性调匀，再引入经脉。”"
        : routeInfo.estate.intro+"岑霁将药性逐条记在册上：“取哪一床药心，你随我看看。这季若把成熟的都取尽，就少一批送出去的药。”";
  }
  return {
    image: q.duel?.id === "estate" ? "/art/foundation-journey/estate-nursery-sluice-v1.webp" : q.duel?.id === "salamander" ? "/art/foundation-growth/estate-marsh.webp" : `/art/foundation-journey/${image}.webp`,
    speaker,
    speech: !speaker ? undefined : speaker === '青嶂勘路人'
      ? s.adventure.road.surveyed
        ? '道友，能帮我稳一稳石梁么？我方才下去瞧过，左边那几块石头底下竟是空的。我想再量一遍。'
        : '道友可走过青嶂关？我这张图上缺了回程的路，怕背粮的人一脚踏空。能劳你去旅亭核一核路簿么？'
      : speaker === '苏婉宁'
      ? companionSpeech(s)
      : speaker === '亭中老人' ? innScene(s).speech
      : speaker === '尹照川' ? yinGreeting(s)
      : speaker === '岑霁' ? (q.growth.routes.estate.revisited
        ? (q.growth.routes.estate.choice === "careful" ? "你看，新芽冒出来了。下一季的药，庄里接得下。" : "这季能出的药少些。药工把救急的份额留足了，余下的再往外送。")
        : q.growth.routes.estate.processed ? '气息稳了。先收功，起身慢些，我再替你看一眼腕脉。'
          : q.won.includes('salamander') ? (s.journey.branch === 'none' ? '取回来了？把药心放到案上。你若自己调，辅草在这边；也可以托我来调。' : '我来调，或是你亲自守火，都行。若带回师门，记着慢火收汁。药液拿回来，我再替你看脉。')
            : estate.choice
              ? '药心就在浅滩的石隙下。别追玄鳞螈，等它离开药床，下水取药就好。'
              : '成熟的药心还在水下。先看取哪一床，若采尽这季的药，送出去的药就得少一批。')
      : speaker === nextEstate.keeper ? sideClosure(s)?.speech ?? nextEstate.keeperLines[q.sides.estate.step]
      : speaker === '阙明棠' ? (sideClosure(s)?.speech ?? (q.sides.estate.step === 0
        ? '您也是来取药的？劳烦稍候。祖父交给我这一串钥匙，哪把开哪间库，他还没来得及说……'
        : q.sides.estate.step === 1
          ? '这两页我都留着，谁也别拿走。水闸再这样响下去，苗根也要泡坏了。先看看药圃，账回来再对。'
          : '总算保住药圃了。劳烦把算盘递给我吧，祖父留下的账还没清完呢。'))
      : speaker === '程砚' || speaker === '陶泊' ? frontierSpeech(s) : undefined,
    portrait: speaker === nextEstate.keeper ? nextEstate.keeperArt : speaker === "苏婉宁" ? foundationCompanionArt(s) : speaker === "岑霁" ? "/art/scene-people/cen-ji-standing-v1.webp" : portrait ? `/art/foundation-journey/${portrait}.webp` : undefined,
    body,
  };
}

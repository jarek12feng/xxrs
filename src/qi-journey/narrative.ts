import {recordRhythm} from "../combat";
import { firstAnswer } from "./first-answer";
import { teachingPost } from "../recognition/mentors";
import { homeYears } from "../proof-chronicle/home-years";
import { startRealmBattle } from "../combat";
import type { State } from "../world";
import type { Move } from "../expedition/content";
import type { ResourceAmounts } from "../economy";
import { quoteSettlement, settleResources } from "../economy";
import { executeBattleAction, type CombatArt } from "../combat";
import {roles} from "../combat/ordinary";
import {openRival,rivalIntent} from "../combat/rivals";
import {rivalExchange} from "../combat/rival-exchange";
import { chainWindow, gameArtContext, gameArtError, gameArts, readiness } from "../combat/game";
import { preparationReady } from "./preparation";
import type { CaveMethod } from "./narrative-state";
import { narrativeCombatCue } from "./narrative-combat-cues";
export type QiNarrativeAction =
  | `origin:${"world" | "life" | "kin" | "quiet" | "peak"}`
  | "origin:sect"
  | "origin:letter"
  | "origin:entrust"
  | "cave:depart"
  | "cave:return"
  | `cave:prepare:${CaveMethod}`
  | "cave:together"
  | "cave:alone"
  | "cave:mark"
  | "cave:challenge"
  | `cave:process:${"separate" | "balance"}`
  | "cave:apply"
  | `cave:notes:${"share" | "leave" | "claim"}`
  | "ambush:depart"
  | "ambush:return"
  | "ambush:yield"
  | "ambush:escort"
  | "ambush:feint"
  | "ambush:fight"
  | "ambush:capture"
  | "ambush:release"
  | `narrative:${Move}`;
const actions = new Set<string>([
  "origin:world",
  "origin:peak",
  "origin:life",
  "origin:kin",
  "origin:quiet",
  "origin:sect",
  "origin:letter",
  "origin:entrust",
  "cave:depart",
  "cave:return",
  "cave:prepare:medicine",
  "cave:prepare:body",
  "cave:prepare:array",
  "cave:together",
  "cave:alone",
  "cave:mark",
  "cave:challenge",
  "cave:process:separate",
  "cave:process:balance",
  "cave:apply",
  "cave:notes:share",
  "cave:notes:leave",
  "cave:notes:claim",
  "ambush:depart",
  "ambush:return",
  "ambush:yield",
  "ambush:escort",
  "ambush:feint",
  "ambush:fight",
  "ambush:capture",
  "ambush:release",
  "narrative:guard",
  "narrative:strike",
  "narrative:discern",
]);
export const isQiNarrativeAction = (a: string): a is QiNarrativeAction =>
  actions.has(a);
/** Extra notes only help the next inner-vault challenge; yielding them removes that benefit. */
export function qiNotesPower(s: State) {
  const n=s.qiJourney.narrative;
  if (!n || !qiCaveComplete(s) || s.qiJourney.gates!==1) return 0;
  return n.notes==='shared' ? 1 : n.notes==='claimed' && n.pursuit!=='yielded' ? 2 : 0;
}
export const qiCaveComplete = (s: State) =>
  s.qiJourney.narrative?.phase === "applied";
export const qiNarrativeActive = (s: State) =>
  !!s.qiJourney.narrative && s.qiJourney.narrative.location !== "home";
export const qiNarrativeBattle = (s: State) => !!s.qiJourney.narrative?.duel;
export const qiNarrativeLocation = (s: State) =>
  s.qiJourney.narrative?.location ?? "home";
export const qiNarrativeDestinations = {
  home: {
    id: "qi-medicine-court",
    name: "山门药坪",
    region: "听松山下",
    image: "/art/initiation/tingsong-admission-court.webp",
  },
  cave: {
    id: "qi-stone-ravine",
    name: "石涧旧药窟",
    region: "听松药路支涧",
    image: "/art/world-story/qi/stone-ravine-vault.webp",
  },
  branch: {
    id: "qi-pass-branch",
    name: "青嶂支路",
    region: "青嶂关外药路",
    image: "/scenes/mist-path.jpg",
  },
} as const;
export function qiNarrativeTravel(s: State) {
  const location = qiNarrativeLocation(s);
  const candidates: {
    action: QiNarrativeAction;
    to: typeof location;
    distance: number;
  }[] =
    location === "home"
      ? [
          { action: "cave:depart", to: "cave", distance: 120 },
          { action: "ambush:depart", to: "branch", distance: 90 },
        ]
      : [
          {
            action: location === "cave" ? "cave:return" : "ambush:return",
            to: "home",
            distance: location === "cave" ? 120 : 90,
          },
        ];
  return candidates.map((c) => ({
    ...c,
    from: location,
    ...qiNarrativeQuote(s, c.action),
  }));
}
export const motiveText = {
  world: "想看看百年后的天地",
  life: "不愿受困于衰老",
  kin: "想有能力护住牵挂的人",
  peak: "我想争天下第一",
  quiet: "还没有想好怎样说",
};
export function qiNarrativeGoal(s: State) {
  const n = s.qiJourney.narrative;
  if (n.location === "home") {
    if (n.pursuit === "warned") return "段厉在青嶂支路等你。去路口看一看，或先留在山下。";
    if (s.qiJourney.gates >= 2) return n.homeReply === "none"
      ? "药船就要离岸了。去旧药囊旁写封家书，或托船工捎句话。"
      : (n.homeReply === "letter" ? "家书已交给船工。" : "口信已托付妥当。") + "回山下街口，继续筹备筑基。";
    if (!s.qiJourney.gates) return `药队在棚下歇脚。可找${teachingPost(s, "dan").speaker}说话，淬脉后再去石涧。`;
    if (n.phase === "applied" && n.notes !== "undecided") return "石涧之行已了。回山下街口，继续筹备凝元。";
    return "石涧的药窟里有护脉之法。可沿药路去看看，也可回街口筹备凝元。";
  }
  if (n.location === "branch")
    return n.pursuit === "defeated"
      ? "段厉退到路边，刀掉在石径上。"
      : "段厉横刀挡住石径，目光停在你收札记的地方。";
  if (n.phase === "applied")
    return n.notes === "undecided"
      ? "经脉已稳，阵台旁还留着前人的札记。右侧干地通回山下。"
      : "护脉法已经试过。沿右侧干地回山，便可继续筹备凝元。";
  if (n.phase === "processed")
    return "把亲手调成的药液用于逆流调息，检验能否稳定经脉。";
  if (n.phase === "won")
    return "旧药床安静下来，药液中的杂气仍未化开。";
  if (n.phase === "challenge")
    return "药气沿旧阵翻涌；看清每一合来势，守住气息。";
  return "药床下还有阵在转，药气贴着石沿往外漫。";
}
function requirement(s: State, a: QiNarrativeAction) {
  const n = s.qiJourney.narrative;
  if (!n) return "先更新存档格式";
  if (
    s.status !== "alive" ||
    s.realm !== 0 ||
    s.pending ||
    s.social.scene ||
    s.social.arena.duel ||
    s.expedition.duel ||
    s.foundationJourney.duel ||
    s.qiJourney.node ||
    s.qiJourney.duel ||
    s.wayfaring?.trip ||
    s.wayfaring?.passage ||
    s.ascension
  )
    return "先处理眼前之事或结束行程";
  if (a === "cave:return") return n.location === "cave" ? "" : "当前不在药窟";
  if (a === "ambush:return")
    return n.location === "branch" ? "" : "当前不在青嶂支路";
  if (n.duel) return a.startsWith("narrative:") ? "" : "先结束交锋或撤回";
  if (a.startsWith("narrative:")) return "当前没有交锋";
  if (a.startsWith("origin:")) {
    if (n.location !== "home") return "回到山下再交谈";
    if (a === "origin:sect")
      return s.adventure.step !== "done"
        ? "先完成药篓营救"
        : n.sectBriefed
          ? "已经听过药坪交代"
          : "";
    if (a === "origin:letter" || a === "origin:entrust")
      return s.qiJourney.gates < 2
        ? "凝元后再交托远行家书"
        : n.homeReply !== "none"
          ? "家书已经交托"
          : "";
    if (a === "origin:peak" && s.social.gender !== "male") return "此番心意不可选";
    return n.motive !== "unspoken" ? "此番心意已经记下" : "";
  }
  if (a === "cave:depart")
    return n.location !== "home"
      ? "先回山下"
      : s.qiJourney.gates !== 1
        ? "淬脉之后、凝元之前前往石涧"
        : n.phase === "applied" && n.notes !== "undecided"
          ? "药窟行程已结"
          : "";
  if (a === "ambush:depart")
    return n.location !== "home"
      ? "先回山下"
      : n.pursuit !== "warned"
        ? "当前没有截夺风险"
        : "";
  if (a.startsWith("ambush:")) {
    if (n.location !== "branch") return "先赴青嶂支路";
    if (a === "ambush:capture" || a === "ambush:release")
      return n.pursuit === "defeated" ? "" : "先击退段厉";
    if (n.pursuit !== "warned") return "段厉已经不再拦路了";
    if (a === "ambush:escort" && n.company !== "together")
      return "此前未与卢雁回结伴，可交出额外札记或自行应战";
    if (a === "ambush:feint" && (s.sense < 8 || s.study < 2)) return "看清他换手的空当，须神识 8、研习 2";
    if ((a === "ambush:fight" || a === "ambush:feint") && s.injury >= 3) return "先把伤势降到 2 或更低再战";
    return "";
  }
  if (n.location !== "cave") return "先沿药路抵达石涧";
  if (a === "cave:together" || a === "cave:alone")
    return n.company === "none" ? "" : "同行方式已定";
  if (a === "cave:mark") return n.retreatMarked ? "退路已经标好" : "";
  if (a.startsWith("cave:prepare:")) {
    if (n.method) return "已备妥解法，失败后可沿用";
    if (n.company === "none") return "先与卢雁回说定同行或独行";
    if (a === "cave:prepare:array" && (s.sense < 8 || s.study < 2))
      return "辨阵准备需要神识8、心得2";
    if (!s.journey.main) return "先装配主修功法";
    return "";
  }
  if (a === "cave:challenge")
    return n.phase !== "prepared"
      ? "先备好一种解法"
      : !n.retreatMarked
        ? "先留出退路"
        : s.injury >= 3
          ? "先把伤势降到 2 或更低再试阵"
          : "";
  if (a.startsWith("cave:process:"))
    return n.phase === "won"
      ? ""
      : ["processed", "applied"].includes(n.phase)
        ? "药性已经处理妥当"
        : "先亲自稳住药床旧阵";
  if (a === "cave:apply")
    return n.phase === "processed"
      ? ""
      : n.phase === "applied"
        ? "已经亲自运用过药法"
        : "先处理混杂药性";
  if (a.startsWith("cave:notes:"))
    return !["won", "processed", "applied"].includes(n.phase)
      ? "先稳住药床旧阵"
      : n.notes !== "undecided"
        ? "额外札记已经分定"
        : "";
  return "未知行动";
}
export function qiNarrativeQuote(s: State, a: QiNarrativeAction) {
  const cost: ResourceAmounts = {};
  if (a === "cave:prepare:medicine") cost.herbs = 2;
  if (a === "cave:prepare:body") cost.stones = 4;
  if (a === "ambush:feint") cost.herbs = 1;
  if (a === "cave:apply") cost.herbs = 2;
  const months = ["cave:depart", "ambush:depart", "cave:apply"].includes(a)
    ? 1
    : 0;
  const reward: ResourceAmounts = {};
  return {
    months,
    settlement: { cost, reward },
    error: requirement(s, a) || quoteSettlement(s, cost).error,
  };
}
export function qiNarrativeEnemy(s: State) {
  const n = s.qiJourney.narrative;
  const ambush = n.pursuit === "fighting";
  const d=n.duel;
  const plan=ambush && d?.rival ? rivalIntent(d,"段厉",d.maxEnemy??roles.段厉.hp) : undefined;
  return {
    name: ambush ? "段厉 · 炼气后期" : "药床逆流阵 · 炼气后期",
    hp: ambush ? roles.段厉.hp : 90,
    attack: ambush ? roles.段厉.attack : 16,
    realm: 0 as const,
    stage: 2,
    pattern: plan ? [plan.skill.response] : (ambush
      ? ["guard", "discern", "strike"]
      : n.method === "medicine"
        ? ["guard", "strike", "discern"]
        : n.method === "body"
          ? ["guard", "discern", "strike"]
          : ["discern", "guard", "strike"]) as Move[],
  };
}
export function qiNarrativeArtContext(s: State) {
  const { duel: d, location } = s.qiJourney.narrative;
  if (!d) return null;
  const e = qiNarrativeEnemy(s);
  return gameArtContext(s, {
    dueling:d.rival?.pools,
    previous: d.effect,
    chain: chainWindow(d, d.maxHp ?? readiness(s).hp),
    opponent: location === "cave" ? "array" : "human",
    tell: e.pattern[d.turn % e.pattern.length]!,
  });
}
export const qiNarrativeArts = (s: State) => gameArts(qiNarrativeArtContext(s));
export function qiNarrativePreview(s: State, move: Move, art?: CombatArt) {
  const n = s.qiJourney.narrative;
  if (!n.duel) return null;
  const e = qiNarrativeEnemy(s),
    expected = e.pattern[n.duel.turn % e.pattern.length];
  const methodMove = n.method === "array" ? "discern" : "guard";
  const context=art ? qiNarrativeArtContext(s) : null;
  return rivalExchange(s,e.name, {
    move,
    art: art && context ? {id:art,context} : undefined,
    encounter: e,
    counterplay: { foe: n.location === "cave" ? "array" : "human", realm: s.realm },
    battle: n.duel,
    effect: n.duel.effect,
    arrayCore: n.location === "cave",
    adjustments: [
      {
        phase: "power",
        armor:
          n.location === "cave" && move === methodMove
            ? n.method === "body"
              ? 4
              : n.method === "medicine"
                ? 2
                : 3
            : 0,
        damage:
          n.method === "medicine" &&
          n.location === "cave" &&
          move === "strike" &&
          expected === "strike"
            ? 3
            : 0,
      },
    ],
  });
}
export function qiNarrativeRound(s: State, move: Move, art?: CombatArt) {
  const duel = s.qiJourney.narrative.duel;
  return duel ? executeBattleAction(duel, s.herbs, {
    turnLimit: 16, resolution: "journey",
  }, () => qiNarrativePreview(s, move, art)) : null;
}
export function qiNarrativeTell(s: State) {
  const n = s.qiJourney.narrative;
  if (!n.duel) return "";
  const e = qiNarrativeEnemy(s);
  const move = e.pattern[n.duel.turn % e.pattern.length];
  return narrativeCombatCue(n.location === "cave", move!).tell;
}
export function runQiNarrative(
  input: State,
  a: QiNarrativeAction,
  id: string,
  tick: (s: State) => State,
  art?: CombatArt,
): State {
  if(art && (!a.startsWith("narrative:") || gameArtError(qiNarrativeArtContext(input),a.slice(10) as Move,art))) return input;
  if (input.seen.includes(id)) return input;
  const quote = qiNarrativeQuote(input, a);
  if (quote.error) return input;
  let s = structuredClone(input);
  // Preparation/action time is quoted once; pending events interrupt before any cost or progress.
  for (let i = 0; i < quote.months; i++) {
    s = tick(s);
    if (s.status !== "alive" || s.pending) {
      const n = s.qiJourney.narrative;
      n.location = "home";
      if (s.status !== "alive") {
        n.duel = null;
        if (n.phase === "challenge") n.phase = "prepared";
        if (n.pursuit === "fighting") n.pursuit = "warned";
      }
      n.last =
        s.status === "alive"
          ? (a === "cave:apply" ? "先回山料理眼前的事。已过一月，药液仍在处置台，两株灵草还在囊中。" : "先回山料理眼前的事。已过一月，此行尚未完成，备下的材料还在。")
          : "寿元已尽，此行未成。";
      s.qiJourney.last = n.last;
      s.seen = [...input.seen, id].slice(-512);
      return s;
    }
  }
  if (settleResources(s, quote.settlement.cost).error) return input;
  const n = s.qiJourney.narrative;
  if (a.startsWith("origin:")) {
    if (a === "origin:sect") {
      n.sectBriefed = true;
      const { speaker, successor } = teachingPost(s, "dan");
      const counsel = successor
        ? "这山上的人换了几茬，丹堂的火可没断过。你想问哪一代的事？"
        : s.journey.branch === "jian"
        ? "你若在台上输了一场，别忙着下山。去问问季师兄，方才那一剑，换了他怎么接？"
        : s.journey.branch === "dan"
          ? "看见这几株断了根的么？洗净了还能入药。下回开炉前，先辨清哪一截留得住药性。"
          : "你若还想在山下走走，药队照样有差托你。路上碰见青岳宗的人，有不懂的也只管问。";
      n.last = `${speaker}替药篓盖上布：“这几篓归丹堂。${counsel}”你问起青岳宗的传承。${speaker}掸了掸手上的药屑：“掌门陆怀真已是金丹后期，能传凝丹之法。再往上，宗里还没人能教。”`;
    } else if (a === "origin:letter" || a === "origin:entrust") {
      n.homeReply = a === "origin:letter" ? "letter" : "entrust";
      const home = homeYears(s);
      const recipient = home.sender;
      const inquiry = home.stage === "grey" ? "问起父亲刻过身高的老晒架"
        : home.stage === "heirs" || home.stage === "register" ? "问起旧宅的近况" : "问家中晒架";
      n.last = a === "origin:letter"
        ? `你写完凝元的事，又添了一行${inquiry}。封上写着“药乡，${recipient}收”。${teachingPost(s, "dan").speaker}递过一张干油纸：“包一层。江心起雾，别让字洇了。”`
        : `你把药乡渡头的位置指给押船人，托他向${recipient}捎一句平安。他念了一遍地名，从腰间取出路单，把药乡添在下游。`;
    } else {
      n.motive = a.slice(7) as keyof typeof motiveText;
      n.last = s.social.gender === "male" ? firstAnswer(n.motive, "ferry") : "你把引荐纸收进怀里，抬眼望向山门。";
    }
  } else if (a === "cave:depart") {
    n.location = "cave";
    n.last = n.company === "none"
      ? "沿听松药路走入石涧。卢雁回指了指废药床：“瞧见那股浊气了么？要我替你看着绳头么？”"
      : n.phase === "applied" ? "沿药路重回石涧。压在石台上的札记还没动过。"
      : n.phase === "processed" ? "你重回石涧，取下处置台上的药液。瓶口还封得严严实实。"
      : n.phase === "won" ? "你重回石涧。旧阵已经平息，处置台上的药液还混着两股杂气。"
      : n.company === "together" ? "你重回石涧。卢雁回朝你扬了扬绳头：“还照咱们说好的，我守在这头。”"
      : "你独自沿干地走回药床旁。卢雁回留在洞口，朝你点了点头。";
  } else if (a === "ambush:depart") {
    n.location = "branch";
    n.last =
      "你循药路抵达青嶂支路，见到新折的草茎和截断的撤离绳。段厉横刀拦在路中：“我只要那本札记。旁的东西，你自己收好。”";
  } else if (a === "cave:return" || a === "ambush:return") {
    if (n.phase === "challenge") n.phase = "prepared";
    if (n.pursuit === "fighting" || n.pursuit === "defeated")
      n.pursuit = "escaped";
    n.location = "home";
    n.duel = null;
    n.last =
      a === "cave:return"
        ? "你沿石涧回到山下。" + (n.pursuit === "warned" ? "通往青嶂的岔口，有人横刀坐在石墩上。"
          : n.phase === "applied" && n.notes !== "undecided" ? "走过最后一道水弯，腕上的脉息仍稳稳的。"
          : "凝元前还可回去接着做。用掉的补给得另备。")
        : n.pursuit === "warned"
          ? "你趁段厉没动手，带着札记折回山下。他还守在青嶂支路上。"
          : "你带着札记绕过山坳。段厉没再追来。";
  } else if (a === "cave:together" || a === "cave:alone") {
    n.company = a === "cave:together" ? "together" : "alone";
    n.last =
      n.company === "together"
        ? "卢雁回同你试了试绳长。你们说定轮流下阵，留在外头的人照看退路。"
        : "卢雁回侧身让开干地。你谢过她指路，独自进窟。";
  } else if (a === "cave:mark") {
    n.retreatMarked = true;
    n.last =
      "你在右侧干地系好退绳，试过回路。失利可撤回疗伤，已备解法不用重做。";
  } else if (a.startsWith("cave:prepare:")) {
    n.method = a.slice(13) as CaveMethod;
    n.phase = "prepared";
    n.last = {
      medicine: "你用两株灵草调出诱引药气，准备把冲流引向空药床。",
      body: "你以四枚灵石稳住护体阵脚，准备迎住逆流，逐步越过旧阵。",
      array: "你将灵流的真假回路逐一刻在石片上，准备在变阵时解除节点。",
    }[n.method];
  } else if (a === "cave:challenge" || a === "ambush:fight" || a === "ambush:feint") {
    if (a === "cave:challenge") n.phase = "challenge";
    else n.pursuit = "fighting";
    n.duel = {
      ...startRealmBattle(s, readiness(s).hp, qiNarrativeEnemy(s).hp, 0),
      ...openRival(s.version,qiNarrativeEnemy(s).name),
      effect: "none",
    };
    if (a === "ambush:feint") n.duel.enemy -= 20;
    n.last = a === "ambush:feint"
      ? "你把札记递出半尺。段厉换手来接，一把辛草末正扑在他面门。你抢先进了一招，他抹开眼角，反手一刀。"
      : a === "cave:challenge"
        ? "你踏上药床干地，旧阵的杂气开始冲击经脉。三种来势须亲自应对。"
        : "段厉堵住侧径，持刀来夺札记。你已留好退路，可以击退、擒送或撤离。";
  } else if (a.startsWith("narrative:")) {
    const move = a.slice(10) as Move;
    const turn = qiNarrativeRound(s, move, art);
    if (!turn) return input;
    const p = turn.exchange;
    const opponent = qiNarrativeEnemy(s);
    const incoming = opponent.pattern[n.duel!.turn % opponent.pattern.length]!;
    const miss = p.correct ? "" : narrativeCombatCue(n.location === "cave", incoming).miss;
    n.duel = { ...turn.battle, effect: move };
    if(s.version>=145 && (s.realm>0 || s.qi>=120)) recordRhythm(n.duel,move,art);
    s.herbs = turn.remainingHerbs;
    n.last = `${miss}${opponent.name}气势 −${turn.damage}，自身气势 −${turn.incoming}${turn.healing ? `、回气 +${turn.healing}` : ""}。${p.note}`;
    if (turn.outcome === "win") {
      n.duel = null;
      if (n.location === "cave") {
        n.phase = "won";
        n.last += "你稳住了药床旧阵，接下来须亲自处理混杂药性。";
      } else {
        n.pursuit = "defeated";
        n.last += "段厉弃刀退让。可押交护路执事，或让他留下停止截路的回执。";
      }
    } else if (turn.outcome === "loss") {
      n.duel = null;
      s.injury = Math.min(6, s.injury + 1);
      const ambush = n.location === "branch";
      if (!ambush) n.phase = "prepared";
      else n.pursuit = "escaped";
      n.location = "home";
      n.last += "你负伤撤回山下，伤势 +1。";
      n.last +=
        ambush
          ? "札记还在怀里。段厉追到岔口便收了刀，没再跟来。"
          : "进阵的准备还在，养好伤就能再试。";
    }
  } else if (a.startsWith("cave:process:")) {
    n.phase = "processed";
    n.mixture = a.endsWith("separate") ? "separated" : "balanced";
    n.last =
      n.mixture === "separated"
        ? "你沿阵槽分开燥烈与清润两股药气，留下可以护脉的清液。"
        : "你依刚才受力的先后，逐次调匀药性，把骤涌化成缓流。";
  } else if (a === "cave:apply") {
    n.phase = "applied";
    const healed = s.injury > 0;
    s.injury = Math.max(0, s.injury - 1);
    n.last =
      `你用药液调息一月。逆流再来时，经脉已不似先前那样发颤。入府护甲 +1。${healed ? "伤势减轻一层。" : ""}`;
  } else if (a.startsWith("cave:notes:")) {
    n.notes = a.endsWith("share")
      ? "shared"
      : a.endsWith("leave")
        ? "left"
        : "claimed";
    if (n.notes === "claimed") {
      n.pursuit = "warned";
      n.last =
        "你收起整本札记。卢雁回刚摊开纸，见你合上了行囊，又把纸折了回去。段厉在出口瞧见了，丢下一句「青嶂路上见」。"
        + (n.phase === "applied" ? "" : "练成护脉法后，") + "完整札记使凝元内府伤害 +2。";
    } else
      n.last =
        n.notes === "shared"
          ? "你与卢雁回各抄一份，核过阵槽走向才收本。" + (n.phase === "applied" ? "" : "练成护脉法后，") + "分抄的阵路使凝元内府伤害 +1。"
          : "你把札记递给卢雁回。她拂去纸上的药渣，拿油布仔细包了两层。";
  } else {
    n.pursuit = (
      {
        "ambush:yield": "yielded",
        "ambush:escort": "escorted",
        "ambush:capture": "captured",
        "ambush:release": "escaped",
      } as const
    )[a as "ambush:yield"];
    n.location = "home";
    n.last = (
      {
        "ambush:yield":
          "段厉翻到末页，侧身让开山道：“齐了。你走吧。”他拿刀鞘往远处一指。“哪天想拿回去，上青嶂关找我。”" + (s.qiJourney.gates >= 2
            ? "你已凝元，交出札记也无碍。"
            : n.phase === "applied" ? "札记带来的凝元内府伤害加成已失去，护脉法仍在。" : "回石涧还能接着练护脉法，但再无札记相助。"),
        "ambush:escort":
          "卢雁回按守退路的约定陪你走正路，药队见证段厉截路。直到护路执事接过路引，段厉才退回山影里。卢雁回替你解下引路绳，提也没提札记。",
        "ambush:capture":
          "你押着段厉去见护路执事。执事收了刀，提笔问你：“在哪段路上截的你？什么时辰？可还有旁人？”",
        "ambush:release":
          "段厉签下停止截路的回执，弃刀离去。你将签押收好，看着他的背影消失在山路尽头。",
      } as Record<string, string>
    )[a]!;
  }
  s.qiJourney.last = n.last;
  s.log.unshift({ month: s.month, kind: "major", text: n.last });
  s.log = s.log.slice(0, 180);
  s.seen = [...input.seen, id].slice(-512);
  return s;
}
/** Command-only support for existing full-journey regression harnesses. */
export function qiNarrativeNext(s: State): QiNarrativeAction | null {
  const n = s.qiJourney.narrative;
  if (
    !n ||
    s.qiJourney.gates !== 1 ||
    (!qiNarrativeActive(s) && !preparationReady(s))
  )
    return null;
  if (n.duel) {
    const e = qiNarrativeEnemy(s);
    return `narrative:${e.pattern[n.duel.turn % e.pattern.length]}`;
  }
  if (n.location === "home")
    return n.phase === "applied" || s.injury >= 3 || s.herbs < 2
      ? null
      : "cave:depart";
  if (
    n.location === "cave" &&
    ((n.phase === "processed" && s.herbs < 2) ||
      (n.phase === "prepared" && s.injury >= 3))
  )
    return "cave:return";
  if (n.company === "none") return "cave:together";
  if (!n.method)
    return s.sense >= 8 && s.study >= 2
      ? "cave:prepare:array"
      : "cave:prepare:body";
  if (!n.retreatMarked) return "cave:mark";
  if (n.phase === "prepared") return "cave:challenge";
  if (n.phase === "won") return "cave:process:separate";
  if (n.phase === "processed") return "cave:apply";
  if (n.notes === "undecided") return "cave:notes:share";
  return "cave:return";
}

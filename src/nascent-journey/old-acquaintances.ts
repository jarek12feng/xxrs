import { oldWayHint } from "./old-gate";
import { cartMark, sharedRescue } from "./cart-legacy";
import { tideSource, tideTrace } from "./tide-inheritance";
import { refinedTool } from "../sect-return/reward";
import { swordExchange } from "./sword-exchange";
import type { State } from "../world";
import type { JourneyPlace, NascentJourney } from "./state";
import { type CombatArt, startBattle, type Move } from "../combat";
import { readiness } from "../combat/game";
import { awardNascentInsight } from "./growth";

import {
  luAtPost,
  luPostCopy,
  oldWitness,
  queRemaining,
  queRemedyYears,
  yuKeepsRuler,
  challenger,
  type Witness,
} from "./people-history";
export { oldWitness, queRemaining } from "./people-history";
export const peopleSites = {
  seekMedicineSteps: ["valley"],
  offerTrailMedicine: ["valley"],
  readEmptyCalyx: ["valley"],
  joinQueOnGate: ["gate"],
  blockQueOnGate: ["gate"],
  openQueBequest: ["gate"],
  readQueWitness: ["gate"],
  matchEbbSlip: ["trialBank"],
  matchPlateCopy: ["gate"],
  borrowRawPlate: ["ferry"],
  compareRawPlate: ["gate"],
  reserveEbb: ["ferry"],
  receiveEbbBoat: ["trialBank"],
  readLuPost: ["ferry"],
  answerLuPost: ["ferry"],
  closeLuPost: ["ferry"],
  traceRising: ["pass"],
  traceFalling: ["pass"],
  readYuRuler: ["pass"],
  readJiWatch: ["swordyard"],
  readWenCase: ["orchard", "estate"],
  inviteYoungSword: ["pass"],
  answerYoungGuard: ["pass"],
  answerYoungStrike: ["pass"],
  answerYoungDiscern: ["pass"],
  endYoungBout: ["pass"],
} satisfies Record<string, JourneyPlace[]>;
export type PeopleMove = keyof typeof peopleSites;
export const isPeopleMove = (kind: string): kind is PeopleMove =>
  Object.hasOwn(peopleSites, kind);
const queues: Partial<Record<PeopleMove, Witness>> = {
  readLuPost: "post",
  readYuRuler: "ruler",
  readJiWatch: "watch",
  readWenCase: "case",
};
export const isWitnessRead = (kind: string) =>
  Object.hasOwn(queues, kind) || kind === "traceRising" || kind === "traceFalling";
export const youngSwordMoves: Partial<Record<PeopleMove, Move>> = {
  answerYoungGuard: "guard",
  answerYoungStrike: "strike",
  answerYoungDiscern: "discern",
};
export function peopleError(s: State, k: PeopleMove): string {
  const j = s.nascentJourney,
    p = j.people ?? {};
  if (
    !(peopleSites[k] as JourneyPlace[]).includes(j.location) ||
    !j.boat.landed ||
    j.ending.snapshot
  )
    return "此事须到相应的故地。";
  if (k === "traceRising" || k === "traceFalling")
    return !p.tide && p.luReply && p.memories?.includes("ruler") && tideSource(s)
      ? "" : "须将古渡陆家的旧样与掌尺棚的旧签合看。";
  if (k === "answerLuPost" || k === "closeLuPost")
    return !p.memories?.includes("post") || p.luReply
      ? "驿簿尚未阅过，或已有自己的落款。"
      : "";
  const w = queues[k];
  if (w) return "";
  if (
    k === "seekMedicineSteps" ||
    k === "offerTrailMedicine" ||
    k === "readEmptyCalyx"
  ) {
    if (!j.valley.lured || j.valley.outcome !== "none")
      return "这季药果已另有归处，或守兽仍在泉边。";
    if (k === "seekMedicineSteps")
      return p.trail || queRemaining(s) <= 0 ? "药径上没有新鲜脚印。" : "";
    return p.trail !== "tracks" ||
      (k === "offerTrailMedicine" && queRemaining(s) <= 0)
      ? "此刻只能在根床亲自寻方。"
      : "";
  }
  if (
    k === "joinQueOnGate" ||
    k === "blockQueOnGate" ||
    k === "openQueBequest"
  ) {
    if (
      p.que ||
      j.growth.cultivation < 1200 ||
      (!j.furnace.recalled && j.valley.outcome === "none")
    )
      return "门侧没有尚待交接的旧约。";
    if (
      k === "joinQueOnGate" &&
      j.valley.outcome !== "shared" &&
      p.skiff !== "returned"
    )
      return "他不肯凭口头保证放开凡舟。你若曾分药，他愿认你的绳；澄渊空船实测的两签也能证明另有退路。";
    return queRemaining(s) <= 0 !== (k === "openQueBequest")
      ? "来者与旧案并非同时在场。"
      : "";
  }
  if (k === "readQueWitness")
    return j.gate.response === "boat" &&
      !j.gate.backup &&
      p.que &&
      p.que.result !== "opposed"
      ? ""
      : "须有闸边留下的瓶与断掉的近岸测针。";
  if (k === "matchEbbSlip")
    return p.skiff === "returned" &&
      j.gate.response === "bank" &&
      !j.gate.backup
      ? ""
      : "两枚副舟时签尚无失标可核。";
  if (k === "matchPlateCopy")
    return p.plate === "copied" && j.gate.response === "brake" && !j.gate.backup
      ? ""
      : "闸房的全尺尚无旧档缺行待核。";
  if (k === "borrowRawPlate")
    return p.plate || (!j.boat.inscription && !j.boat.blade)
      ? "衡璇院借盘须留下签押原拓或残刃炉声的原始记录。"
      : "";
  if (k === "compareRawPlate")
    return p.plate !== "loan" || !j.gate.archive
      ? "要带借盘与闸内旧录同照。"
      : "";
  if (k === "reserveEbb")
    return p.skiff || !j.voyage.nearRead
      ? "船工须按实测退潮刻给岸民留出一班。"
      : "";
  if (k === "receiveEbbBoat")
    return p.skiff !== "reserved" || !j.voyage.returned
      ? "先在古渡留定退潮班，再到接舟岸等试船。"
      : "";
  if (k === "inviteYoungSword")
    return j.ending.outcome !== "stay" ||
      !j.pilgrimage.pass ||
      p.duel ||
      p.challenge === "won"
      ? "开过雪廊并正式留界后，后辈才在关前求剑。"
      : "";
  return p.duel ? "" : "此刻无人交手。";
}
export function peopleLock(j: NascentJourney, k: string) {
  if (j.people?.duel && !Object.hasOwn(youngSwordMoves, k) && k !== "endYoungBout")
    return "后辈这一式还没走完，先接招或示意他停手。";
  if (
    j.people?.trail === "tracks" &&
    [
      "pickRipe",
      "shareRemedy",
      "tendSeed",
      "graftSpring",
      "cutFruit",
      "divideSpring",
    ].includes(k)
  )
    return "熟药已离泉，循足印交换或察看剩下的根须。";
  return "";
}
const titles: Record<PeopleMove, string> = {
  seekMedicineSteps: "循足迹上坡寻人",
  offerTrailMedicine: "替他分药，换取药引",
  readEmptyCalyx: "回泉底从空萼悟方",
  readQueWitness: "用空药瓶的回水线补折针",
  matchEbbSlip: "以副舟时签核对失标时辰",
  matchPlateCopy: "对全尺抄本补档尾",
  joinQueOnGate: "与阙行舟并肩压住旁闸",
  blockQueOnGate: "封住他抢开的潮口",
  openQueBequest: "依旧案放还返流绳",
  borrowRawPlate: "公开原记，借衡璇阵盘",
  compareRawPlate: "将借盘与原档并照归还",
  reserveEbb: "给岸民留退潮班，调空舟",
  receiveEbbBoat: "验空舟两道水签，交还船班",
  readLuPost: "查陆迟末封驿簿",
  answerLuPost: "托信报平安",
  closeLuPost: "只留来访一笔",
  traceRising: "循尺头，未满先截浪",
  traceFalling: "循尺尾，潮退再收势",
  readYuRuler: "请掌尺人指认郁家旧签",
  readJiWatch: "翻看剑院的换灯簿",
  readWenCase: "翻看教席的旧药案",
  inviteYoungSword: "接下后辈的木剑约战",
  answerYoungGuard: "沉身稳住脚步",
  answerYoungStrike: "趁其换手点腕",
  answerYoungDiscern: "分念辨两道剑影",
  endYoungBout: "收手让他重新练过",
};
const tells = [
  "剑光在雪上分成两道；他脚边却只有一道踩实的印。",
  "他肩头压低，持剑的那只手却又往前送了半寸，要逼你退步。",
  "他正把木剑由右掌递往左掌，腕间空出一线。",
];
export function sparringTell(j: NascentJourney, includeVitals = true) {
  const d = j.people?.duel;
  return d ? tells[d.turn % 3]! + (includeVitals ? ` 你尚有 ${d.hp} 劲，对方 ${d.enemy}。` : "") : "";
}
export function peopleCopy(s: State, k: PeopleMove): [string, string] {
  const j = s.nascentJourney,
    p = j.people,
    w = queues[k];
  if (w === "post") return luPostCopy(s).action;
  if (w === "ruler") return [
    yuKeepsRuler(s) ? "和郁青核对药队旧签" : titles[k],
    "",
  ];
  if (w) return [titles[k], ""];
  if (
    k === "joinQueOnGate" &&
    p?.skiff === "returned" &&
    j.valley.outcome !== "shared"
  )
    return [
      titles[k],
      "澄渊实测留下的双签指向空载退潮班。给他看那条不占凡舟的返程。",
    ];
  if (p?.duel) return [titles[k], ""];
  if (k === "joinQueOnGate" || k === "blockQueOnGate")
    return [
      titles[k],
      k === "joinQueOnGate"
        ? "用自己的归绳替下民舟上的旧绳，与阙行舟分守两边的闸轴。"
        : "截住他伸向旁闸的手，先保岸下那班凡舟。",
    ];
  const detail: Partial<Record<PeopleMove, string>> = {
    answerLuPost: !j.gate.opened && (s.story.choice === "gift" || s.story.choice === "self")
      ? (s.story.choice === "gift" ? "赠丹那页" : s.story.luchi === "distant" ? "独自取丹那页" : "陆迟归家那页") + "夹着旧闸的船签。回信要装进刻有三道印的木匣。"
      : "",
    closeLuPost: !j.gate.opened && (s.story.choice === "gift" || s.story.choice === "self")
      ? "只在簿上留名，回信匣仍封着。" : "",
    openQueBequest: "门石下面压着半张旧炉图，绳上只系了一个空药瓶。",
    borrowRawPlate: j.boat.inscription
      ? "启航签押的原拓收入公本，读不准的刻线也照录。"
      : "将从残刃听得的炉声和方位照实写下，留作公本。",
    compareRawPlate: "盘背留着旧闸停轴的原刻；若档尾被石叶压住，可以借盘复读。",
    reserveEbb: "此班先让给岸民。等人过完，澄渊宗才会从侧汊放出无人测舟。",
    receiveEbbBoat: "验过舷上两道水印，再把空船交还岸班。浮标若被卷走，还可凭水签对出时辰。",
    inviteYoungSword: "他换木剑守灯，你敛去威压，只试招式。随身法器和功法可用，不用丹药。",
    seekMedicineSteps: "山梁上有双沾泥的靴子。此刻离开泉边，来人也能趁隙摘下熟药。",
    offerTrailMedicine: `以稳婴之法为他分药。他带走的半剂可延寿${queRemedyYears}年，你得药引。`,
    readEmptyCalyx: "把神念顺着新断的果梗送入根须，自己试出同一种药性。",
  };
  return [titles[k], detail[k] ?? ""];
}
export function peopleActions(s: State) {
  return (Object.keys(peopleSites) as PeopleMove[]).filter(
    (k) => !peopleError(s, k) && !peopleLock(s.nascentJourney, k),
  );
}
export function resolvePeople(s: State, k: PeopleMove, art?: CombatArt): string {
  const j = s.nascentJourney,
    p = (j.people ??= {});
  const w = queues[k];
  if (w) {
    const note = oldWitness(s, w);
    const memories = (p.memories ??= []);
    if (!memories.includes(w)) memories.push(w);
    const mark = w === "ruler" && cartMark(s);
    if (mark && !sharedRescue(j.gate.ridgeSkiff)) return note + "尺角刻着「" + mark.sign + "」。你在掌中推了一遍，劫云深处可借此起手，再回身反击。" +
      (!j.gate.opened ? "刻痕底下还有两行小字：「旧闸掌尺班，见势接绳。」" : "");
    return note + oldWayHint(s, w);
  }
  switch (k) {
    case "traceRising":
    case "traceFalling": {
      const source = tideSource(s);
      if (source !== (k === "traceRising" ? "knife" : "stone"))
        return source === "knife"
          ? "尺尾浸在水里，怎么也对不上。掌尺人指着刀痕：「您看，这最后一道，还没涨到顶呢。」"
          : "水一涨，靴印就没了。掌尺人把尺翻过来：「当年他收剑时，石墩已经露出水面了吧？」";
      p.tide = source;
      return (source === "knife"
        ? "刀痕与尺头严丝合缝。掌尺人屈指一弹，水珠从浪尖齐齐落回江心。「灯徒十二式，末一式藏在这儿！」"
        : "水退到尺尾，掌尺人收步站定，摇晃的长尺忽然稳了。「我师父带船时也这么站。原来是陆家的脚步。」") +
        (j.oldSites?.lessons?.last || j.growth.cultivation >= 2400
          ? "你把拓样交给掌尺人。换班的船工在一旁学起了手势。"
          : "你拓下半招。待两岸能自行运转，归一收念前，到古渡的天门倒影中续完。");
    }
    case "answerLuPost":
    case "closeLuPost": {
      p.luReply = k === "answerLuPost" ? "answered" : "closed";
      const trace = tideTrace(s);
      const clue = oldWayHint(s, "post");
      if (trace) return (p.luReply === "answered"
        ? "你把报平安的信交给掌簿人，只请他转给能收到的人。他从陆家的封套里取出旧样，替你拓了一份。"
        : "你只在来访栏留名。掌簿人把旧样拓在纸上，轻轻推了过来。") + clue + trace;
      return (p.luReply === "answered"
        ? luAtPost(s)
          ? "陆迟读过你写的归程，将两页叠在一起收好：「这回我亲自带回家，和旧信搁一处。」"
          : "你记下这一趟有惊无险的归程，将纸页交回驿手，只请他转给能收到的人。"
        : luAtPost(s)
          ? "你把纸页原样夹回去。陆迟合上半边驿簿，在来访栏写下今日。「这一笔就够了。」"
          : "你把纸页原样夹回去。驿手在来访栏落了一笔，收起了代寄用的空封套。") + clue;
    }
    case "seekMedicineSteps":
      p.trail = "tracks";
      return "你沿足迹翻上山梁，泉边传来一声脆响。回过头，阙行舟的瓷瓶还没封口，熟药已在瓶里。「晚了一步。」他拿瓶口指了指你身后，「瞧，药一离枝，泉水就往根里走了。」";
    case "offerTrailMedicine":
    case "readEmptyCalyx": {
      const exchanged = k === "offerTrailMedicine";
      p.trail = exchanged ? "exchanged" : "root";
      j.valley.outcome = exchanged ? "shared" : "seed";
      awardNascentInsight(j.growth, 180);
      return (
        (exchanged
          ? `阙行舟倒出药引递给你，把留给自己的半剂封入瓷瓶。这剂药可为他延寿${queRemedyYears}年。`
          : "阙行舟带着熟药下山。你从空萼下的根须尝出倒流的药性，把旧根和种荚留给山民。") +
        "无春药谷亲证收入行卷。"
      );
    }
    case "joinQueOnGate":
    case "blockQueOnGate":
    case "openQueBequest": {
      const result =
        k === "joinQueOnGate"
          ? "together"
          : k === "blockQueOnGate"
            ? "opposed"
            : "bequest";
      p.que = { month: s.month, result };
      return result === "bequest"
        ? "你按半张炉图把空药瓶系在返流绳尾。瓶底藏着他亲手写的最后一笔水数；接班人照它将失了主人的绳收回人界。"
        : result === "opposed"
          ? "他抢扣旁闸，要借凡舟那道水头先走一步。你横臂封住闸牙，他的旧刀崩了口。岸下舟影安稳，两人各自收回半张图。"
          : "你用自己的炉绳替下牵在民舟上的绳头。「绳头给你，副轴归我。」他走下岔口压住副轴，两人并肩守到渡灯转亮。他摘下空瓶留给守闸人作当日水签。";
    }
    case "readQueWitness":
    case "matchEbbSlip":
    case "matchPlateCopy":
      j.gate.backup = true;
      p.receipt =
        k === "readQueWitness"
          ? "que"
          : k === "matchEbbSlip"
            ? "skiff"
            : "plate";
      return k === "readQueWitness"
        ? "守闸人把空药瓶递到你手里。瓶颈的旧蜡在上，今潮的新泥在下，折针那一刻的水序补齐了。"
        : k === "matchEbbSlip"
          ? "你把副舟留存的两道水签放到断标旁，同一刻的上下游留痕相合。"
          : "闸房抄本的压痕恰好接上石叶下那半行，停轴的时序复得。";
    case "borrowRawPlate":
      p.plate = "loan";
      return (j.boat.inscription
        ? "衡璇执事把签押原拓夹进公本，淡痕一笔未改。"
        : "衡璇执事把你从残刃记下的炉声和方位编进公本。") + "她从架上取下阵盘，把借单推到你面前。「在这儿落个款。还盘时，咱们还照这本簿子点。」";
    case "compareRawPlate": {
      p.plate = "copied";
      const restores = j.gate.response === "brake" && !j.gate.backup;
      if (restores) {
        j.gate.backup = true;
        p.receipt = "plate";
      }
      return (
        "你把原盘贴上旧档，两道刻度重合。衡璇执事接过阵盘，全尺留抄在闸房。" +
        (restores ? "石叶遮住的末行复得。" : "")
      );
    }
    case "reserveEbb":
      p.skiff = "reserved";
      return "你让出这班退潮，在渡口等了一月。岸民的末舟回了灯。澄渊船工探身看过汊口，扬声喊道：「末船靠稳了！挂双签，放空舟！」空舟顺着侧汊滑了出去。";
    case "receiveEbbBoat": {
      p.skiff = "returned";
      const restores = j.gate.response === "bank" && !j.gate.backup;
      if (restores) {
        j.gate.backup = true;
        p.receipt = "skiff";
      }
      return (
        "你验过空舟舷边上下两印。澄渊船工牵走了船，把两道水签留在系缆石旁。" +
        (restores ? "失标那岸的时辰从第二签补回。" : "两枚时签留在接舟岸。")
      );
    }
    case "inviteYoungSword":
      p.duel = startBattle(readiness(s, 1).hp, challenger.hp);
      delete p.challenge;
      return "后辈解下佩剑，换了木剑。「请前辈指点。」你敛去威压，待他在灯架前站定。" + tells[0];
    case "endYoungBout":
      delete p.duel;
      p.challenge = "yielded";
      return "你抬手示停，山道让给下关的药车。他重新把灯挂紧，下次愿意还可再约。";
  }
  const turn = youngSwordRound(s, youngSwordMoves[k]!, art)!;
  s.herbs = turn.remainingHerbs;
  const tool = refinedTool(turn.imprint);
  const contact = tool === "tideSeal" ? "印影一沉，他双手托住木剑，靴底陷进雪里"
    : tool === "spiritPearl" ? "珠光贴着剑锋一转，木剑弹回半尺"
    : art || turn.imprint ? "他横剑接下这一招"
    : s.journey.equipped === "vial" ? "瓶口一缕灵流搭上木剑"
    : s.journey.equipped === "sword" ? "你以剑背轻搭木剑" : "你以指劲轻触木剑";
  const receipt = turn.technique + `${contact}，你削去他 ${turn.damage} 劲，自己承了 ${turn.incoming} 劲。`;
  if (turn.outcome === "ongoing") {
    p.duel = turn.battle;
    return receipt + tells[turn.battle.turn % 3];
  }
  p.challenge = turn.outcome === "win" ? "won" : "yielded";
  delete p.duel;
  return (
    receipt +
    (p.challenge === "won"
      ? "他的木剑先落雪里，背后的灯却好好悬着。你替他掸去剑柄的雪，让他把这最后一式留下教人。"
      : "你收住真元，他也放下木剑。他把刚才护灯时露出的脚位画在雪地，愿下次再请教。")
  );
}

export function youngSwordRound(s: State, move: Move, art?: CombatArt) {
  const duel = s.nascentJourney.people?.duel;
  if (!duel) return null;
  return swordExchange(s, duel, challenger, move, art, []);
}

import {chartNight} from "./ties/record";
import { techniqueHint } from "./techniques/catalog";
import { enrichEquipmentMilestone } from "./growth-continuity/milestones";
import { originNotes } from "./companion-origins";
import { foundationPassageScene, foundationReunion } from "./foundation-scenes";
import { trialBoard } from "./world-ambition";
import { actionProcess } from "./action-process";
import { canRelayCord, methodName } from "./opening-combat/preparation";
import {
  adventureScenes,
  rescueChoices,
  roadScenes,
  passSolutions,
  passEcho,
  roadClues,
  mistScenes,
  companion,
  relationship,
  relationshipGoal,
  rivals,
  techniques,
  nextGoal,
  places,
  relics,
  type State,
  type Intent,
} from "./core";
import type { ActionReceipt } from "./action-feedback";
import { luchiView } from "./characters";

// On the market stall the actor already speaks in a bubble. The journal
// retains the full exchange. The inspector only needs the immediate outcome.
const stallResults = {
  talk: "郁青将纸角贴到旧图旁，一道墨线恰好接上。",
  accept: "图角搁在药秤旁，等着这一批伤药。",
  deliver: "脚夫挑着伤药出了街口。郁青把图角贴上撕口。",
  preserveMedicine: "长春诀续住了湿药的根脉。你剔去烂叶，补上两株灵草，赶在脚夫动身前扎好了药包。",
  verify: "你从灵草里挑出了毒叶。郁青指了指图角上那枚药队的印记。",
  invite: "郁青卷起旧图，把茶钱压在碗底。",
};
function stallResult(action: keyof typeof stallResults, adventure: State["adventure"]) {
  if (action === "preserveMedicine" && adventure.rescueChoice === "roots")
    return "你补上两株灵草，照山祠学来的护根手法拢住细根。郁青低头看了看，点点头，照你的绳结也扎了一包。";
  return stallResults[action];
}
export function sceneLocation(
  s: State,
  chapter?: "adventure" | "road" | "mist",
) {
  if (chapter !== "road" && s.adventure.mist.stage !== "dormant")
    return s.adventure.mist.stage === "shrine" && s.adventure.mist.revisited
      ? "旧山祠 · 归灯长明"
      : mistScenes[s.adventure.mist.stage].title;
  return s.adventure.step === "done"
    ? roadScenes[s.adventure.road.stage].name
    : adventureScenes[s.adventure.step].name;
}
// Presentation-only replies: consequences and relationships still come from the rule state.
const replies: Record<string, Record<string, string>> = {
  meet: {
    help: "这几株正用得上。你认药这么准，下回进山还找你。",
    share: "原来岔路在老槐树后面，我记错了。借你的册子抄两笔。",
    listen: "说着说着茶都凉了。掌柜，再添些热水！",
  },
  walk: {
    care: "那边的标记补好了。伤者能走了吗？我来扶这一位。",
    mark: "这里也标上了？好，下雨时就怕人看不清这个岔口。",
    stay: "最后那位腿脚慢，我陪着。你帮忙把前头的灯挑高些。",
  },
  night: {
    promise: "好。我会闭好这次关。等你来时，那段旧路应该也修好了。",
    honest: "那便不定日子。路上若有信使，托他带一句平安给我。",
  },
  watch: {
    thanks: "说定了。下回你站前排，我一抬头就能看见。",
    learn: "你最后那步有点急。来，借这两只茶碗比一比站位。",
  },
  pledge: {
    yes: "嗯。收好，别跟灵石混放，磨坏了我可不替你重做。",
    later: "好，我留着。茶还热，要不要再坐一会儿？",
    friends: "好。这张票你拿着。",
  },
};

export function enrichReceipt(
  before: State,
  after: State,
  intent: Intent,
  r: ActionReceipt,
): ActionReceipt {
  r.process = actionProcess(intent);
  if(intent.type==="foundationJourney" && before.foundationJourney.bond!==after.foundationJourney.bond){
    if(intent.action.kind==="propose")r.title="窗下问心 · 待你答复";
    if(intent.action.kind==="covenant")r.title="同书道契 · 结为道侣";
  }
  if (intent.type === "foundationJourney" && intent.action.kind === "routeProcess" &&
      intent.action.route === "estate" &&
      !before.foundationJourney.growth.routes.estate.processed && after.foundationJourney.growth.routes.estate.processed) {
    const source = intent.action.method === "sect" ? "丹房收炉" : "药庄收功";
    r.title = source + (before.foundationJourney.growth.refined ? " · 药心已调和" : " · 灵元初凝");
  }
  if (
    intent.type === "adventure" &&
    intent.action === "challenge" &&
    before.adventure.ready
  ) {
    r.process =
      before.adventure.method === "medicine"
        ? {
            kind: "medicine",
            title: "药气缓阵",
            beats: [
              "你松开药包，让一缕药气先触到阵纹。",
              "妖修的肩头不再颤动，铃声慢了下来。",
              "你伸手扶住药工，沿渐暗的阵纹退回。",
            ],
          }
        : before.adventure.method === "guide"
          ? {
              kind: "investigate",
              title: "系绳共渡",
              beats: [
                "你扯了两下红绳，陆迟点头回应。",
                "他牵住阵门的灵流，你俯身扶起伤者。",
                "绳索重新绷紧，你们一起退出阵光。",
              ],
            }
          : {
              kind: "array",
              title: "护体入阵",
              beats: [
                "你循铃声稳住呼吸，将灵气护在肩背。",
                "断门的压力沉下来，你背起伤者。",
                "妖修撑住身后的阵光，你一步步走出山祠。",
              ],
            };
  }
  if (intent.type === "explore" || intent.type === "challenge")
    r.returnTo = "exploration";
  if (intent.type === "challenge" && intent.mode === "parley" &&
      after.journey.encounters[intent.place]?.outcome === "peace" &&
      before.journey.maps[intent.place] === 1 && after.journey.maps[intent.place] === 2) {
    r.title = "石角撤去瘴阵";
    r.tone = "success";
    r.scene = {
      from: places[intent.place].name, to: places[intent.place].name, chapter: "world", place: intent.place,
      body: before.adventure.mist.garden ? "石角从草根旁移开石头，让出一条窄路。“你救过这片药圃。收好药囊，走吧。”"
        : "石角接过灵草，拨开瘴雾。你沿着他让出的路走了过去。",
      unlocks: [],
    };
  }
  if (intent.type === "forge") r.returnTo = "gear";
  if (
    intent.type === "explore" &&
    intent.place === "sea" &&
    before.journey.maps.sea === 2 &&
    after.journey.maps.sea === 3
  ) {
    r.spotlight = true;
    r.title = "一封终于到家的信";
  }
  r.unlocks = after.journey.known
    .filter((k) => !before.journey.known.includes(k))
    .map((k) => `习得功法 · ${techniques[k].name}`);
  if (intent.type === "promote") {
    r.tone = "success";
    const learned = after.journey.known.some(
      (k) => !before.journey.known.includes(k),
    );
    const trained = after.journey.known.some(
      (k) => after.growth.training[k] > before.growth.training[k],
    );
    r.next =
      (learned
        ? "新功法已记入功法，现在即可装配。"
        : trained
          ? "已有主修提升至熟练；装配后生效。"
          : "已有主修熟练，师门改赠灵石 12，可用于研修或补给。") +
      nextGoal(after);
    r.unlocks.push(
      ...after.journey.known
        .filter((k) => !before.journey.known.includes(k))
        .map((k) => techniqueHint(after, k)),
    );
  }
  if (intent.type === "equip")
    r.notes = [
      ...r.notes,
      `已装配「${techniques[intent.technique].name}」。${techniques[intent.technique].slot === "main" ? "主修" : "辅修"}槽位已更新，原槽位功法仍保留在已学列表。`,
    ];
  if (intent.type === "equipRelic")
    r.notes = [
      ...r.notes,
      `已装配${relics[intent.relic].name}，当前品阶 ${after.journey.relics[intent.relic]}。下次交锋即可使用。`,
    ];
  if (
    intent.type === "explore" &&
    before.journey.maps[intent.place] !== after.journey.maps[intent.place]
  ) {
    const step = after.journey.maps[intent.place];
    r.title =
      intent.place === "sea" && step === 3
        ? "一封终于到家的信"
        : step === 3
          ? "此地探索完成"
          : "山河见闻 · 新的进展";
    r.scene = {
      from: places[intent.place].name,
      to: places[intent.place].name,
      body: r.notes.join(" "),
      chapter: "world",
      place: intent.place,
      unlocks: [`探索进度 ${step} / 3`, ...r.unlocks],
    };
    if (step === 3)
      r.scene.unlocks.push(
        intent.place === "valley"
          ? "雾岭线索已记录"
          : intent.place === "peak"
            ? "雾海航图已取得"
            : "孤灯来信已读完",
      );
  }
  if (
    intent.type === "adventure" ||
    intent.type === "road" ||
    intent.type === "mist"
  ) {
    const a = before.adventure,
      b = after.adventure,
      unlocks: string[] = [];
    const unlocked = (old: boolean, now: boolean, label: string) => {
      if (!old && now) unlocks.push(label);
    };
    if (
      a.rescueChoice !== b.rescueChoice &&
      (b.rescueChoice === "roots" || b.rescueChoice === "supplies")
    ) {
      unlocks.push(rescueChoices[b.rescueChoice].title + " · 归途选择已记下");
      r.person = {
        name: "陆迟",
        portrait: "/characters/luchi-base.png",
        response:
          b.rescueChoice === "roots"
            ? "护根的绳结收好。下回进山，说不定还用得上。山下缺的药，我再去问问。"
            : "伤者今晚用得上了。等春天，我陪药工回来补种。",
        relation: "陆迟记得归途上的药篓",
      };
    }
    unlocked(a.clue, b.clue, "发现青瘴粉与归路红绳");
    unlocked(a.ready, b.ready, "应对方法已备妥");
    if (a.ready && !b.ready) unlocks.push(canRelayCord(b)
      ? "归绳失了暗号 · 可在外阶与陆迟重试"
      : b.step === "apothecary" && b.method !== "none"
        ? "需重新准备 · " + methodName[b.method]
        : "准备已失效 · 回药庐重新准备");
    unlocked(
      a.step === "done",
      b.step === "done",
      "入山营救完成 · 青嶂行路已开启",
    );
    unlocked(a.road.map, b.road.map, "航图补全 · 青嶂关已开放");
    unlocked(a.road.ally, b.road.ally, "郁青已答应同行");
    unlocked(a.road.passed, b.road.passed, "青嶂关归路已通");
    if (
      a.road.solution !== b.road.solution &&
      b.road.solution !== "none" &&
      b.road.solution !== "legacy"
    ) {
      unlocks.push(passSolutions[b.road.solution].name + " · 本世选择已留下");
      const echo = passEcho(after)!;
      r.person = {
        name: echo.name,
        portrait: echo.image!,
        response: echo.quote,
        relation: "青嶂记住了你留下的归路",
      };
    }
    unlocked(
      a.road.surveyed,
      b.road.surveyed,
      "安全归路已记下 · 雾海来信可接取",
    );
    for (const clue of b.road.discoveries.filter(
      (k) => !a.road.discoveries.includes(k),
    ))
      unlocks.push(`记入手记 · ${roadClues[clue].name}`);
    unlocked(a.mist.garden, b.mist.garden, "获得引灯叶 · 药圃证言已记录");
    unlocked(a.mist.station, b.mist.station, "掌握归阵节拍 · 废驿证据已记录");
    unlocked(a.mist.lamp, b.mist.lamp, "获得探灵灯 · 可照见旧山祠隐藏灵痕");
    unlocked(a.mist.settled, b.mist.settled, "归来的故事已与故人分享");
    unlocked(a.mist.revisited, b.mist.revisited, "归灯已点亮 · 雾海来信完成");
    if (a.mist.partner !== b.mist.partner)
      unlocks.push(
        b.mist.partner === "solo"
          ? "独行约定已记下"
          : `同行约定 · ${b.mist.partner === "luchi" ? "陆迟" : companion(after)?.name}`,
      );
    const from = sceneLocation(before, intent.type),
      to = sceneLocation(after, intent.type);
    const body =
      intent.type === "adventure"
        ? b.result
        : intent.type === "road"
          ? b.road.stage === "market" && Object.hasOwn(stallResults, intent.action)
            ? stallResult(intent.action as keyof typeof stallResults, b)
            : b.road.result
          : b.mist.result;
    r.scene = { from, to, body, unlocks, chapter: intent.type };
    if (intent.type === "road" && intent.action === "holdWindTrace") r.scene.effect = "windTrace";
    if (!r.ritual)
      r.title = unlocks.length
        ? a.ready && !b.ready
          ? "准备失效 · 先别硬闯"
          : "线索与进展"
        : from !== to
          ? `抵达 · ${to}`
          : "此刻的回应";
    if (
      a.road.solution !== b.road.solution &&
      b.road.solution !== "none" &&
      b.road.solution !== "legacy"
    )
      r.title = passSolutions[b.road.solution].name + " · 归路已成";
    if (a.ready && !b.ready) r.tone = "warning";
    if (intent.type === "mist" && ["steady", "pursue"].includes(intent.action))
      r.scene.unlocks.push("已选择入阵方案 · 真正入阵时才扣补给");
  }
  if (
    intent.type === "choose" &&
    before.pending &&
    after.status !== "dead" &&
    before.story.choice !== "missed"
  ) {
    const kind = before.pending.kind;
    const response =
      kind === "meeting"
        ? intent.option === "aid"
          ? "这药钱我记下了。下回别买了，我这伤口都快长好了。"
          : "信写好了，我亲自送来。开府那天，咱们还在这儿碰头。"
        : kind === "letter"
          ? intent.option === "leave"
            ? "好，不提了。渡口的风大，坐里边些。"
            : "娘每年都留着父亲那副碗筷。我总得去找一找。"
          : kind === "visit"
            ? intent.option === "lesson"
              ? "当心，炭星子！……烧掉一个字。你念上半句，我试试下半句。"
              : intent.option === "heal"
                ? "把手伸过来。先别急着运气，等这股热劲散开。"
                : "鲜草拿湿布裹着。散剂我留着，青石那边起瘴，用得上。"
            : kind === "departure"
              ? intent.option === "stay"
                ? "那就各自保重。这一趟，我自己走。"
                : "走吧。遇到危险，我们先商量，不把谁留在后面。"
              : kind === "crossing"
                ? intent.option === "withdraw"
                  ? "我先走一程。你准备好后再来，别勉强闯阵。"
                  : "门开了。你先稳住气息，我去看看里面。"
                : intent.option === "gift"
                  ? before.realm >= 1
                    ? "等我也过了关，咱们一道去雾岭。船还是我来找。"
                    : "丹我收了。你叩关那天，洞口那一宿归我守。"
                  : "我先回家看看娘。往后你若经过雾岭，替我打听打听我爹。";
    r.person = {
      name: "陆迟",
      portrait: luchiView(after).portrait,
      response,
      relation: after.story.choice === "missed"
        ? "陆迟独自赴约，此行不再同行"
        : before.story.trust === after.story.trust
          ? `道友信任 ${after.story.trust}`
          : `道友信任 ${before.story.trust} → ${after.story.trust}`,
    };
    r.title = "陆迟记住了你的选择";
    if (kind === "relic") {
      // The journal already has both exchanges, newest first. At the crossing
      // show one reply and the outcome of the handoff in chronological order.
      const gift = intent.option === "gift";
      r.title = gift ? "赠丹 · 渡口旧约" : "留丹 · 雾岭之托";
      r.notes = [gift
        ? "陆迟把丹瓶贴身收好。你拓下匣底的丹方。" +
          (before.pills ? `行囊中原有的 ${before.pills} 枚筑基丹还在。` : "")
        : "你收起筑基丹，拓下丹方。" + (before.realm ? "" : "护脉丹纹可保一次突破失败不减寿，留住九成修为。")];
      r.next = gift && !before.realm && !before.pills
        ? "筑基丹已赠出。可循内府药图寻玉髓芝，依方补炼。"
        : "三个月后，渡船靠岸。你们回到了听松山。";
    }
    if (
      before.story.luchi !== "foundation" &&
      after.story.luchi === "foundation"
    )
      r.unlocks.push(before.realm >= 1 ? "陆迟已筑基" : "陆迟已筑基 · 突破护法已生效");
  }
  if (
    intent.type === "choose" &&
    before.pending?.kind === "crossing" &&
    after.pending?.kind === "relic"
  ) {
    r.process = foundationPassageScene(after);
    r.title = r.process?.title || "走过石阵";
    r.spotlight = true;
    r.next = !after.qiJourney.cultivation.relic
      ? "石门已开，丹匣还封着。查看石台上的封纹，解开后才能取丹。"
      : after.story.choice === "missed"
        ? "石门已开。取出筑基丹，别忘了拓下匣底的丹方。"
        : "丹匣已开。匣中只有一枚筑基丹，和陆迟商量怎么分。";
  }
  if (
    intent.type === "choose" &&
    before.story.choice === "missed" &&
    before.pending
  ) {
    r.person = undefined;
    if (before.pending.kind === "relic") r.title = "独自取丹，丹方随身";
    if (intent.option === "withdraw") r.title = "退出石阵，留待再来";
  }
  if (before.realm === 0 && after.realm === 1) {
    const reunion = foundationReunion(after);
    if (reunion) {
      r.person = {
        name: "陆迟",
        portrait: luchiView(after).portrait,
        response: reunion,
        relation: "当年赠丹，今日护关",
      };
    }
  }
  if (intent.type === "choose" && before.social.scene) {
    r.returnTo = "relationship";
    const who = companion(after)!;
    const chart = chartNight(before);
    const night = chart ? "灯下核图" : "灯下谈心";
    r.person = {
      name: who.name,
      portrait: who.portrait,
      response:
        before.social.scene.kind === "meet" && intent.option === "recognize"
          ? after.social.gender === "male"
            ? "原来你读过那张图。溪边那段还要复测，背药篓的人走过，才知道我有没有漏看。"
            : "那盏灯现在还亮着就好。你看过修单，下次若发现哪段偏暗，告诉收件处就行，不必等我。"
          : before.social.scene.kind === "background"
            ? after.social.gender === "male"
              ? "等攒够路费，我想去旧图没画到的地方。你也有自己的去处，回头交换见闻。"
              : "我得先教会接手的人，再去看远方的古阵。你也别耽误自己的修行。"
            : chart && before.social.scene.kind === "night"
              ? intent.option === "promise" ? "山脚那间茶棚就能找到他。记得把图交到他手上。" : "好。你誊右半边，我誊左半边，天亮前来得及。"
            : replies[before.social.scene.kind]?.[intent.option] ||
              "这段同行的经历，我会记得。",
      relation:
        relationship(before) === relationship(after)
          ? relationship(after)
          : `${relationship(before)} → ${relationship(after)}`,
    };
    r.title =
      after.social.bonded && !before.social.bonded
        ? "两心相许 · 心意有了回应"
        : `${who.name} · ${{ meet: "初次相识", walk: "共勘旧路", night, watch: "赛后相叙", pledge: "心意相谈", background: "身世相叙" }[before.social.scene.kind]}`;
    r.next = relationshipGoal(after);
    r.unlocks.push(
      ...after.social.memories
        .filter((k) => !before.social.memories.includes(k))
        .map(
          (k) =>
            `共同记忆 · ${{ walk: "共勘旧路", night, watch: "赛后相叙" }[k]}`,
        ),
    );
    if (after.social.bonded && !before.social.bonded)
      r.unlocks.push(`珍藏信物 · ${who.keepsake}（已定情，尚未举办婚礼）`);
  }
  if (
    (intent.type === "arenaTurn" || intent.type === "arenaWithdraw") &&
    before.social.arena.duel &&
    !after.social.arena.duel
  ) {
    const win = after.social.arena.wins > before.social.arena.wins;
    r.ritual = "duel";
    r.tone = win ? "success" : "warning";
    r.title = win
      ? `${trialBoard(after).title} · 胜过${rivals[before.social.arena.duel.opponent].name}`
      : intent.type === "arenaWithdraw"
        ? "主动认负 · 留待再战"
        : "本场落败 · 整备再战";
    if (after.social.arena.invited && !before.social.arena.invited) {
      r.next = `${companion(after)?.name}在台下等你。前往人物缘分，赴赛后邀约。`;
    } else if (win) {
      const reward = after.journey.known.length > before.journey.known.length
        ? "新功法已入册，可去换上试试。"
        : "这册功法你已学过，折算的灵石也一并收下了。";
      r.next = reward + (after.social.arena.wins >= rivals.length
        ? "炼气组三场全胜，榜上已写下你的名字。"
        : `下一位是${rivals[after.social.arena.wins]!.name}，可先去观摩。`);
    } else {
      r.next = intent.type === "arenaWithdraw"
        ? "这回没受伤。再战仍需一月、灵石 4。"
        : "养好伤就能再战，不用重新观摩。";
    }
  }
  if (intent.type === "readOrigin") {
    r.title = originNotes[intent.origin].title;
    r.next = "你记住了落款，收好纸页，继续赶路。";
  }
  if (intent.type === "choose" && before.social.scene?.kind === "background") {
    r.title = "听过来处，各有远方";
    r.spotlight = false;
  }
  return enrichEquipmentMilestone(before, after, r);
}

import { warden,gateKeeper } from "../../timeline/council";
import type { State } from "../../world";
import { former, married } from "../../ties/record";
import { heChongArt } from "../../secret-pact/practice";
import { hasMirror } from "../../conclave/old-debt/mirror";
import { guestCast } from "./invitations";
import {
  FEUD_MONTHS,
  isGuest,
  suAbsentAtDuel,
  canTend,
  occupied,
  pendingHe,
  frontAt,
  spoils,
  type Front,
  type WarMove,
} from "./record";

// A favour does not erase a broken pact or replace the scene with Su.
export function northernFavor(s: State) {
  if (s.social.gender !== "male" || married(s) || s.secretPact.aggressor !== "none") return;
  if (s.foundationJourney.cliff?.turns?.includes("he")) return "rope";
  if (s.secretPact.outcome === "yield") return "jade";
}

export function northernVoices(s: State) {
  const pact = s.secretPact;
  const sword = pact.aggressor === "player" ? "照玄府里，我信了你，连剑都没拔。今日你再先出手试试。"
    : pact.aggressor === "rival" ? "照玄府那一剑，你记了多少年？再来一回，我照样会抢。"
    : pact.outcome === "yield" ? "那枚玉简，多谢。今日这一剑，可不许再让。" : "";
  if (married(s) && suAbsentAtDuel(s))
    return { voice: sword || "我把阵盘搁在石阶上了。你的呢？交给守渡人，还是带上台来？", su: "" };
  if (married(s))
    return {
      voice: sword || "婉宁，替我扎紧些。……不，扎右边。我今天想用右手。",
      su: former(s)
        ? "我原不该再来求你。可你们俩……你把阵撤了，好不好？我去拆他的。"
        : "我已经收了我夫君的阵盘。道友，能不能把你的也交给我？",
    };
  if (sword) return {voice:sword,su:""};
  if (s.foundationJourney.cliff?.turns?.includes("he"))
    return {
      voice: "还记得断潮崖么？那回多亏你拉我一把。今日我要是再掉下去，你可别伸手了。",
      su: "",
    };
  if (hasMirror(s))
    return { voice: "别盯着我这只手了。沉月台的镜心，早长进肉里了。", su: "" };
  return {voice:"我在台下试了三次，总算能握稳了。你呢，旧招还使得出来么？",su:""};
}

// A reply is a preview. Putting the decision aside restores the greeting.
export function northernGesture(s: State, choice?: WarMove) {
  const { war, location } = s.nascentJourney;
  if (location !== "ferry" || !pendingHe(war) || war?.fight) return;
  if (choice === "reconcileHe") return { pose:"wrist", voice:"把帖给我。你若撕一半，我就撕另一半。" };
  if (choice === "borrowHe") return { pose:"ready", voice:"阵还在？好。升旗！" };
  if (choice === "banishHe")
    return {
      pose: "turn",
      voice: northernFavor(s) === "rope"
        ? "还是这根缆。那年你拉我上崖，今日又要替我解船……松手吧，我自己来。"
        : s.secretPact.outcome === "yield"
        ? "你都让过我一卷玉简了，怎么连船也让？……罢了，我替你把那杯酒也喝了吧。"
        : "好，我收回战帖。出了这片水，再碰上也不必打招呼了。",
    };
  if (choice === "honorHe")
    return { pose: "ready", voice: suAbsentAtDuel(s) ? "两只盘交给守渡人。请了。" : "婉宁，两只盘都收好。等我叫你再过来。" };
  if (choice === "ambushHe")
    return { pose: "ready", voice: suAbsentAtDuel(s) ? "潮阵还在？好，叫岸边的人都退后！" : "婉宁，退后！对面还压着阵。" };
  if (choice === "challengeHe") {
    const art = heChongArt(s);
    return {
      pose: "ready",
      voice: art === "wind"
        ? "我在断碑驿练回风扣，右手托着一碗水。你瞧，这只手还抖么？"
        : art === "cord"
          ? "从前练这一手，一夜磨断三根绳。你瞧这根，连毛边都没有。"
          : s.secretPact.aggressor === "rival" ? "我看着你呢。那一剑欠了这么久，该还了。"
          : "不必等。你听，鞘口还响么？",
    };
  }
  return { pose: "wrist", voice: northernVoices(s).voice };
}

export function guardVoice(s: State, k: Front) {
  const w = s.nascentJourney.war!,
    method = w.claims[k]?.method;
  const ice = k === "valley" || k === "trialBank";
  if (method) {
    if (method === "map")
      return ice
        ? "水面连道波纹都没有。你从哪儿过的网？"
        : "守夜的簿子拿来。我倒要瞧瞧，谁给他开的路。";
    if (method === "trace")
      return {
        furnace: "一窑冰，一道封条，哪样也没动。把守夜的人叫来，我有话问。",
        valley: "我追了三里地。那人影一到冷泉，散了。你是跟谁学的？",
        steles: "你进过碑背？怪了，我那串铃连一声也没响。",
        trialBank: "收网。底下那道口子，拿我的网补。",
        gate: "有意思。灯还亮着，石匣却空了。",
      }[k];
    if (method === "barter")
      return ice
        ? "把阵石收好，照新契立阵。旧契交给道友。"
        : "阵资齐了。给道友让条路，别再收第二遍钱。";
    if (method === "pledge")
      return "你门下那几个后生，连换岗的时辰都摸清了。领头的叫什么？";
    if (method === "claim")
      return ice
        ? "来迟了半步。师妹，把药篓收起来，咱们回去。"
        : "你先踏进界内，这一笔我签。把印泥拿来。";
    return ice
      ? "剑先寄在师妹那儿。等我这只手能抬起来，再来讨教。"
      : "印我交了。容我点一遍人，别落下谁家的孩子。";
  }
  if (
    w.losses[k] !== undefined &&
    !(k === "furnace" && w.losses[k] === w.closed)
  )
    return ice
      ? "又来？上回那一下伤在经脉，运气时还疼么？"
      : "又是你。把后排撤远些，上回这儿塌过一回了。";
  if (k === "furnace") {
    if (w.scout !== undefined && s.month - w.scout >= 240)
      return "你当年替阿砚裹伤的那个结，澄渊宗执旗的人人都会打。";
    if (w.scout !== undefined)
      return w.feud === "slain"
        ? "贺崇的印我还没交回去。你又救了阿砚……这叫我回山怎么跟师父说。"
        : "阿砚的手保住了。我欠你这一回。炉口还得守，得罪了。";
    if (w.feud === "ambush" && suAbsentAtDuel(s)) return "守桥的，往后退！北台那枚阵钉还在我袖子里。";
    if (w.feud === "honor" && suAbsentAtDuel(s)) return "守渡人验过两只空盘。可他那身衣裳，是我替他换的。";
    if (w.feud === "ambush")
      return "守桥的，往后退。苏道友说过，那座潮阵就埋在脚底下。";
    if (w.feud === "honor")
      return "苏道友亲自验过两只空盘。这事我知道。可他那身衣裳，是我替他换的。";
    if (w.feud === "slain") return "贺崇的印还在我袖里。你这就来取第二方了？";
    if (w.feud === "exile")
      return w.closed === w.opened! + FEUD_MONTHS
        ? "他在北台等了你三年。船开出老远，还在往回看。"
        : "听说头筹是你亲手让给他的？怎么，才过了海就反悔了？";
    if (w.feud === "defeated")
      return "贺长老封关前，把头筹压在了这座炉上。你还要再争一回？";
    if (canTend(w, s.month))
      return "阿砚！叫你松手听见没有？一杆旗，犯得着赔上五根指头？";
  }
  const shut = occupied(w, k, s.month);
  switch (k) {
    case "furnace":
      return "撤了冰窑，炉火就顺河道往下走。下头是我澄渊宗的堤，你替我守么？";
    case "valley":
      return s.nascentJourney.valley.outcome === "seed"
        ? "你留的那几株母草，我挪到背阴处了。往后这口泉，你打算怎么分？"
        : shut
          ? "你摸摸这根井绳。连这里都冻上了，北麓还有三圃药等我救。"
          : "泉水分两股，南边浇一畦，北边能救三圃。你说我该往哪头引？";
    case "steles":
      return s.nascentJourney.steles.recalled
        ? "你腕上勒了道绳印。进过碑背了？把看到的星位画给我瞧瞧。"
        : shut
          ? "石粉还没扫净，别往眼里揉。碑文？你来得迟了些。"
          : "别碰那张拓。墨还没干，揭下来就毁了。";
    case "trialBank":
      return s.nascentJourney.voyage.returned
        ? "刚才那条船是你接回去的？好手段。再往前半尺，可就撞上我的网了。"
        : "我师妹守了一夜，头发都燎了半截。你这条船，先把帆收了。";
    case "gate":
      return shut
        ? "箱子搁下。道友，你要看里头的东西，先让我这班人喘口气。"
        : "老祖有话，门先开半扇。余下半扇，等他的车驾到了再说。";
  }
}

// Before confirmation, the line belongs to the person whose answer the player is considering.
export function reply(s: State, choice?: WarMove): string {
  const j = s.nascentJourney,
    w = j.war,
    k = frontAt(j.location);
  if (!w || w.siege) return "";
  if (choice) {
    const lines: Partial<Record<WarMove, string>> = {
      reconcileHe:"我带了酒来。贺兄，今日咱们只分酒。",
      borrowHe:"北台的阵，我留着。你若肯上台，我便接帖。",
      challengeHe:
        s.secretPact.aggressor === "rival"
          ? "这回你看着我。照玄府那天，你连头都没敢回。"
          : s.secretPact.aggressor === "player"
            ? "贺崇，上回我先毁了约。这一回我站在这儿，等你拔剑。"
            : s.secretPact.outcome === "yield"
              ? "那卷玉简我让过你，今日可不会再让了。贺兄，请吧。"
              : "贺崇，先把手上的伤裹好吧。我等你。",
      honorHe: suAbsentAtDuel(s) ? "阵盘在这里。劳守渡人验过，替我们收好。" : former(s)
        ? "好，婉宁。我把阵盘交给你。你也答应我，待会儿别往台上跑。"
        : "苏道友，我信你。就请你替我们两个保管阵盘吧。",
      ambushHe: suAbsentAtDuel(s) ? "阵是我布的。我不撤，贺崇，你看清了再上台。" : former(s)
        ? "婉宁，你别过来！我不撤阵，你再往前走就要伤着了！"
        : "苏道友，退到石阶外去！别再劝我交出阵盘了。",
      banishHe: northernFavor(s) === "rope"
        ? "贺兄，缆绳给我。今日我送你这一程。"
        : northernFavor(s) === "jade"
        ? "贺兄，玉简你收了，今日这杯送行酒，你总得陪我喝。"
        : married(s) && !suAbsentAtDuel(s)
        ? "贺崇，你拿了头筹就跟她回去吧。往后咱们不必再见了。"
        : "贺崇，今日我让你先渡。出了这片水，咱们就此别过。",
      house: "请把印泥递给我吧。门下若有人受伤，先报到我这里。",
      league: "谁说七家只能落一个款？纸不够，翻过来写。",
      wander: "印就免了。给我块能过渡的客牌。",
      force: "你们慢慢议。我先走一步。",
      tendScout: "阿砚，松松手，让我替你拿着。疼就喊出来，别咬着那块布。",
      aidSite: "换咱们的人上去。见了伤员，留条路。",
      takeSite: k
        ? {
            furnace: "你听，炉子里没声了。趁这会儿取晶。",
            valley: "井下还有活根。取了水，别动那层土。",
            steles: "绳子留在碑上吧。下一个进去的人也得回来。",
            trialBank: "接舟的缆别松。我去捞那道紫光。",
            gate: "闸齿退一寸就够。下面有人，别砸。",
          }[k]
        : "",
      tradeSite: "你先点清阵资。把压在契底下的那一页也翻出来。",
      secretSite: "这股水能绕到岗哨后头去。把灯吹了。",
      recoverSite: k
        ? {
            valley: "看清了。她的冰针只追着暖处走。",
            furnace: "这道缝……把侧盘立起来试试。",
            steles: "倒影峰也是这样。背着光落下去。",
            trialBank: "新刻高了。照古渡旧尺，再放半尺绳。",
            gate: "半掌。小弟子当年就是差这半掌。",
          }[k]
        : "",
      raidSite: k
        ? {
            valley: "纪道友，山下的人也指着这口泉活命。得罪了。",
            steles: "收了你的铃。我走正门。",
            trialBank: "叫你师妹上岸。网破了，我可顾不上她。",
            furnace:
              w.scout !== undefined
                ? "顾道友，我救阿砚是看不得他受苦。你不欠我什么，尽管出手吧。"
                : "把炉前那班人撤了。我只找你。",
            gate: "他要坐车过门？那他得再等一等。",
          }[k]
        : "",
      shareSiege: "把七面旗都竖起来。渡口叫谁抹的，就叫谁看着咱们过。",
      cedeSiege: "先把门打开。我看着人过去，再交东西。",
      fightSiege: j.boat.inscription
        ? "归舟上写的「归者一人」，原来是你。其余十个人呢？"
        : "先开门放他们过去。你要多少渡钱，尽管来找我。",
    };
    if (lines[choice]) return lines[choice]!;
  }
  if (pendingHe(w))
    return k
      ? "潮声都追到这儿来了。北台那封帖，我还揣着。"
      : married(s) && suAbsentAtDuel(s) ? "你把盘交出来了？好，容我看一眼。"
      : married(s)
        ? former(s) ? "婉宁……你怎么也来了？" : "苏道友也来了。贺崇，你当真要她看着咱们动手？"
        : s.foundationJourney.cliff?.turns?.includes("he")
          ? "你还记得那条缆。"
          : hasMirror(s)
            ? "这些年，刮风落雨的时候还疼么？"
            : s.secretPact.outcome === "yield"
              ? "你还当我会让？"
              : "你倒是挑了个好地方。连退路都淹了。";
  if (!w.side)
    return k ? "这封急帖，怎么还没人拆？" : "少了七处渡口。谁动过这张图？";
  if (!k) return w.side === "league" ? "七家的船都到了么？" : "图借我一用。";
  if (k === "gate" && j.pilgrimage.monument && spoils(w).length)
    return "掌簿先生，抬起头来。";
  if (w.claims[k]) return "";
  if (k === "furnace" && w.scout !== undefined)
    return s.month === w.scout
      ? "回去告诉他，换药时先拿水把布浸透。"
      : "那面青旗，我还认得。";
  if (k === "furnace" && canTend(w, s.month)) return "先别催他。你看他手上。";
  return "";
}

// Speak only on a change of stakes. The tactical cue is always shown as well.
export function battleLine(s: State) {
  const w = s.nascentJourney.war!,
    f = w.fight!,
    t = f.battle.turn;
  if (t === 0) {
    if (isGuest(f.field)) {
      const guest = guestCast(s,f.field);
      return { speaker: guest.name, text: guest.voice };
    }
    switch (f.field) {
      case "he":
        return f.fair === true
          ? { speaker: "贺崇", text: suAbsentAtDuel(s) ? "盘已经交了。接招！" : "婉宁，别看。" }
          : f.fair === false
            ? null
            : { speaker: "贺崇", text: "看着。还是那只手。" };
      case "furnace":
        return w.scout !== undefined
          ? { speaker: warden(s,false).name, text: "空着！那班岗是我撤的。" }
          : { speaker: warden(s,false).name, text: "桥上留条缝，让挑冰的先过。" };
      case "valley":
        return { speaker: warden(s,true).name, text: "脚下有药苗，往我这儿打！" };
      case "steles":
        return { speaker: warden(s,false).name, text: "退到碑后去，捂住耳朵！" };
      case "trialBank":
        return { speaker: warden(s,true).name, text: "网松三尺，别把船也兜进去。" };
      case "gate":
        return { speaker: warden(s,false).name, text: "关闸！我来抵这一阵。" };
      case "siege":
        return w.scout !== undefined
          ? null
          : s.nascentJourney.boat.inscription
            ? { speaker: gateKeeper(s), text: "十个人扶着门，让我过来的。" }
            : { speaker: gateKeeper(s), text: "收渡钱了。" };
    }
  }
  if (t === 2 && f.field === "he") {
    const art = heChongArt(s);
    if (f.fair !== false && art)
      return {
        speaker: "贺崇",
        text:
          art === "wind"
            ? "驿站那两盏纸灯，换了多少回，你猜？"
            : "那时候，一条绳只吊得起半袋沙。",
      };
    return f.fair === false
      ? { speaker: "贺崇", text: !married(s) || suAbsentAtDuel(s) ? "好一座潮阵！" : "你敢当着她的面……好，好！" }
      : s.secretPact.outcome === "yield"
        ? { speaker: "贺崇", text: "当年我要是接得住这一招……" }
        : { speaker: "贺崇", text: "手还没废。再来！" };
  }
  if (t === 3 && f.field === "siege")
    return s.nascentJourney.boat.inscription
      ? { speaker: gateKeeper(s), text: "我回去时，那十个人，连件衣裳也没留下。" }
      : { speaker: gateKeeper(s), text: "谁把侧门的钥匙给了渡工？" };
  return null;
}

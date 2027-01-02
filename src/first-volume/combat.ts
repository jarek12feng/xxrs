import { missedWard } from "../combat/ward-opening";
import { autoCurrentHint, requireCounter } from "../combat/cross-current";
import { bindExchange } from "../combat/volume-feedback";
import { transfer } from "../economy/holdings";
import { pay, yanHere } from "./ledger";
import type { Page } from "./actions";
import type { Foe, Volume } from "./state";
import { moves as moveNames, startBattle } from "../combat";
import { readiness } from "../combat/game";
import { rivals, opponent, heardYan, tell } from "./encounters";
import { firstLesson } from "./lessons";
import { exchangeOptions } from "./exchange";
import { herbCost } from "../combat/herb-hints";
import { chasingYan } from "./yan-rematch";
export function begin(p: Page, foe: Foe, msg = rivals[foe][0] + "已占了先手。", keep = false) {
  const { go, v, s, roll } = p;
  v.foe = foe;
  const battle = startBattle(keep ? v.hp : readiness(s, 1).hp, opponent(v, p.q.gates).hp);
  Object.assign(v, battle);
  v.prev = "";
  v.edge = 0;
  v.roll = foe === "duan" ? (roll() < 50 ? 0 : 60) : roll();
  const heard = foe === "race" && !chasingYan(s) && p.main === "breath" && heardYan(v);
  go(
    "duel",
    heard
      ? "你敛息听见袖口一紧。还是泉边那一剑，起手你认得。"
      : foe === "smith" && p.f.taught && !p.f.betray
        ? "裴铸抛起红穗。裴逐风脚下一顿，正是灯下练过的那半步。"
        : msg,
    "guard",
  );
}
function resolved(p: Page, win: boolean, msg: string, withdraw = false, missed = false) {
  const { v, j, q, mark, go, s, learn, f, clear } = p;
  const foe = v.foe;
  const finish = (scene: Volume["scene"], note: string) => {
    if (missed) note = missedWard(foe) + note;
    const separateMove = ["duan", "idol", "lord", "hunter"].includes(foe);
    const report = separateMove && !withdraw
      ? note + "\n末招 · " + msg + "\n"
      : msg + " " + note;
    go(scene, report, win ? "minor-break" : "failure");
  };
  if (!win) {
    v.loss++;
    if (!withdraw) {
      if (foe === "badger") mark("quietFoot");
      if (foe === "spider") mark("fieldWard");
      if (foe === "thief") mark("weave");
    }
    if (!withdraw && !["pei", "gong", "rank", "banner", "smith"].includes(foe))
      s.injury = Math.min(6, s.injury + 1);
    switch (foe) {
      case "hunter":
        return finish("home", withdraw
          ? "你循原路退回山门。猎帖还在药行，未领赏钱。"
          : "岩獾扑来时，石上的影子先动了一步。养好伤，可再去药行接猎帖。");
      case "caravan":
        return finish(
          "home",
          "药箱沉进河里。巩砚拉住了车夫，回身摇了摇头。“这趟没工钱了。”",
        );
      case "rank":
        return finish("home", withdraw ? "你让出头旗。巩砚那一场仍算你赢。" : "裴逐风收剑。“先守住我第一剑，再看哪边的袖口收紧。”" + (f.ready ? "也可改去守芝炼丹。" : "坊市有木桩可练起手，真剑还得自己认。"));
      case "rescue":
        return finish("home", "同门退回石洞，等你养好伤再来。");
      case "smith":
        mark("iron");
        return finish(
          "home",
          "裴逐风先取了剑穗。钱仍在手，坊市还在招人打捞沉铁。",
        );
      case "pei":
        mark("lamp");
        if (f.vow) {
          learn("lantern");
          mark("taught");
          return finish(
            "cart",
            "裴逐风果然守约。你跟着他一步步走完，记住了《照夜篇》。",
          );
        }
        return finish(
          "cart",
          "裴逐风收了剑。你让开石刻前的位置，看他独自挑亮了灯芯。",
        );
      case "gong":
        return finish("cross", "巩砚收掌，接过头车押帖。你分到了尾车。");
      case "badger":
        return finish(
          "home",
          withdraw
            ? "山路还在。歇好再去。"
            : "退到坡下才看清，岩獾扑前要蹬两次石。再上坡能看清它的起手。",
        );
      case "yan":
      case "snake":
        mark("retry");
        return finish(
          "home",
          (foe === "yan" && f.sold
            ? "严策收索带走母根。"
            : foe === "yan"
              ? "严策抢先摘了主株。"
              : "主株卷进了深潭。") + "沿冷水找旁草，须再退青蟒。",
        );
      case "duan":
        if (v.book === "me" || v.book === "lu") v.book = "duan";
        mark("seized", "cutoff");
        return finish("door", "段厉挟着原札奔下山去。刀鞘上刻着青嶂关的路引印，趁他还没转手，追去夺回原札。");
      case "race":
        if (chasingYan(s))
          return finish("home", "船已离岸，丹瓶还在严策手里。照方另寻玉髓芝。");
        mark("lost");
        return finish("split", "严策先取走了丹。匣底还刻着一张方子。" +
          (!withdraw && !f.late ? "他订了十二月后的丹室。先回山凝元，或能赶上他的船。" : ""));
      case "chi":
        v.economy.north = "chi";
        v.deadline = s.month + 9;
        mark("paid", "lostRace", "healed");
        clear("fail");
        return finish("home", "陆迟接住药匣。“这回得先顾我自己了。”");
      case "heron":
        mark("paid");
        return finish("home", "师兄接下丹瓶。这一炉没剩下第二枚。");
      case "thief":
      case "spider": {
        const crop = f.mature;
        if (!crop) mark("lostRace");
        else if (!withdraw) mark("stump");
        clear("mature", "herb");
        return finish(
          "home",
          crop
            ? withdraw
              ? "药圃这株芝丢了。可以补种。"
              : "许照岚从泥里捧出半截幼根。“渠还在。补十二石，能省一半工夫。白尾一晃，先辨影再抢攻。”"
            : foe === "spider" ? "采药队带走了芝。下回先辨影再抢攻。可回药庐育芝，或改去听松争旗。" : "采药队带走了芝。去药庐问开炉的日子。",
        );
      }
      case "guard":
      case "marten":
      case "copper": {
        if (withdraw)
          return finish("home", "你把行装交还。没走完这一趟，领不到工钱。");
        mark(
          foe === "guard"
            ? "sawGuard"
            : foe === "marten"
              ? "sawMarten"
              : "sawCopper",
        );
        return finish(
          "home",
          foe === "guard"
            ? "师兄收起木棍。“这趟没工钱。来，盯着我的手腕，头两招我再走一遍。”"
            : foe === "marten"
              ? "药篓翻了，没挣到工钱。对着铃声和爪印，你认清了灵貂扑来的头两步。"
              : "阵图没能补全，图钱没着落。郁青拿炭笔圈出了两处红枢。“枢不转，拳就是虚的。”",
        );
      }
      case "lord":
      case "idol": {
        if (withdraw) return finish("home", "闸还开着，养好伤可沿原路再来。");
        if (f.stoneEcho)
          return finish(
            "home",
            "又是第三响之后乱了脚步。后半阵得看清招式，药草也能应急。",
          );
        if (f.oldRoad) {
          mark("stoneEcho");
          return finish(
            "home",
            "你把耳朵贴在石阶上。第一声是落脚，第二声才是转轴。再来，头两招都认得了。",
          );
        }
        mark("oldRoad");
        return finish(
          "home",
          (foe === "idol" ? "石臂锁门，先守再反击。" : "双掌合山，先反击再辨影。") + "你记住了石轴的震颤，再来能辨起手、卸去余劲。",
        );
      }
      default:
        return finish("home", "先回山休整。看清虚招再进身。");
    }
  }
  switch (foe) {
    case "caravan":
      pay(s, "cart", "me", 36);
      pay(s, "cart", "gong", 16);
      return finish(
        "home",
        "巩砚翻过押帖。“你守住两车，三十六。我领头车的十六。”",
      );
    case "rescue":
      mark("seatGuard");
      return finish(
        "dose",
        "你把担架抬过山门。执事接过染血的布带。“这一席，我荐你去争。”",
      );
    case "smith":
      mark("order");
      return finish("gear", "红穗落地。裴逐风收剑让出炉位。“你先挑。”");
    case "pei":
      learn("lantern");
      return finish("promise", "灯影没入衣袖。你学会了《照夜篇》。");
    case "gong":
      mark("press");
      return finish("cross", "巩砚收了掌，亲手把头车押帖递给你。");
    case "copper":
    case "marten":
    case "guard": {
      const k = q.gates;
      q.preparations[k]![v.route] = 3;
      const lesson = firstLesson(s);
      const memory = lesson?.foe === foe ? lesson.receipt + "。" : "";
      mark("trial", v.route === "wander" ? "trace" : v.route === "medicine" ? "clue" : "guard");
      const pay =
        (v.route === "medicine" ? 12 : 10) +
        (k ? 4 : 0) +
        (k && v.route === "wander" ? 2 : 0);
      transfer(s, pay);
      if (v.route === "sect") {
        j.contribution += 2;
        j.duties++;
      }
      return finish(
        "home",
        (memory || "交还借来的行装。") +
          (foe === "copper" ? "铜臂垂下。郁青对着红枢补完了阵图。" : v.route === "sect" ? "师兄收起木棍，师门记下两点功劳。" : "铃声远了。许照岚掀开篓盖，药叶一片不少。") +
          "工钱 " +
          pay +
          " 石。",
      );
    }
    case "badger":
      mark("badger");
      return finish("spring", yanHere(s)
        ? "倒木架上对岸。水响里夹着一声剑鸣。"
        : "倒木架上对岸。旧网上落满枯叶，网底拖过一截青鳞。");
    case "yan": {
      const breath = Math.min(v.edge >= 2 ? 9 : 4, Math.max(0, readiness(s, 1).hp - v.hp));
      v.hp += breath;
      return begin(
        p,
        "snake",
        "严策撤剑，你退上浅滩。" + (breath ? "回气 " + breath + "。" : "") +
          "青鳞蟒破水而出，长尾紧紧缠住了凝露草。\n末招 · " + msg + "\n",
        true,
      );
    }
    case "snake":
      if (f.retry) {
        q.essence = true;
        clear("ready");
        return finish("home", "青蟒缩回深潭。你从冷泉下掐了一片旁草，封住银露，带回洞府淬脉。");
      }
      return finish("roots", yanHere(s)
        ? "蟒身滑落。你按住母根，身边却传来一声呛咳。"
        : "青蟒潜回深水。你按住母根，一张雪白的蟒蜕挂在旧网上。");
    case "duan":
      mark("cutoff");
      return finish("blade", "刀尖磕上石阶。段厉退了半步，捂住胸口。");
    case "idol": {
      mark("guardian");
      const learned = v.edge >= 2;
      if (learned) mark("latch");
      return begin(
        p,
        "lord",
        "巡廊石傀轰然倒地。" + (learned
          ? "守台石傀抬掌，肘间又响了两声。和巡廊那尊一样的机括！"
          : "石台上，第二尊石傀正将碎石吸入阵眼。") + "\n末招 · " + msg + "\n",
        true,
      );
    }
    case "lord":
      if (v.economy.swallow && s.month >= v.economy.swallow) {
        mark("core", "gem", "lost");
        q.essence = true;
        return finish(
          "split",
          "石匣里只剩药方。渡头的闭关帖上，是严策的名字。",
        );
      }
      if (s.month > 204 && !f.yanDead) mark("late");
      mark("core", "gem");
      q.essence = true;
      if (f.yanDead || !v.economy.vault || s.month < v.economy.vault) {
        mark("key");
        return finish("coffer", "晶髓已入囊。石台上灰尘未动，你赶在了头一个。");
      }
      return finish("coffer", "晶髓已入囊。石台后，有人碰响了铜环。");
    case "race":
      v.economy.swallow = 0;
      mark("key");
      if (chasingYan(s)) {
        s.pills++;
        if (f.offer) mark("chiDebt");
        return finish("home", "你一手架住剑锋，一手夺回丹瓶。严策捂着手腕。“上回你可没这道劲。”" +
          (f.offer ? "陆迟还等着这枚丹。" : "筑基丹入囊。"));
      }
      return finish(
        "coffer",
        f.late ? "严策松开匣锁。" : "严策退了半步。石梁开始倾斜。",
      );
    case "spider":
      return finish(
        "hill",
        "白尾一闪，兽爪松开，露出一株鲜亮的芝。" + (f.mature ? "田垄下" : "石缝里") + "却还有一线金须。",
      );
    case "thief":
      clear("mature");
      mark("herb");
      return finish("home", "主须完好。带回药庐，终于可以开炉。");
    case "banner":
      transfer(s, 8);
      mark("win1");
      return finish("home", "巩砚抹掉车辙，递来头旗。“还得过裴逐风那一剑。留心他的袖口。”首胜 8 石。");
    case "rank":
      transfer(s, 12);
      mark("win2");
      return finish("home", "你一手拦剑，一手卷住旗角。裴逐风收剑一笑。“这一手分劲，倒要请你教我了。”首胜 12 石。");
    case "hunter":
      transfer(s, 16);
      mark("hunter");
      return finish("home", "猎户取去兽牙，付你 16 石。你记住了岩獾扑出前那道短影，悟得「岩间猎影」，可携灵器破石傀。");
    case "chi":
      mark("herb");
      return finish(
        "home",
        "陆迟收剑，替你把匣子系牢。“说好比剑定归属，算数。”",
      );
    case "heron":
      s.pills++;
      mark("paid");
      return finish("home", "执事当众启封。炉中只这一瓶，归你。");
  }
}

export function fights(p: Page) {
  const { v, add, f, roll, cord, s } = p;
  const foe = v.foe;
  const { choices, openings, automatic, opening, lesson, flank } = exchangeOptions(p);
  const tutorial = foe === "pei" || foe === "gong";
  const exchangeChoice = bindExchange(add, play);
  function play(row: (typeof choices)[number]) {
    const cue = tell(v, false);
    const firstStrike = row.relic();
    const { result, move } = row;
    const { battle, exchange, outcome, damage, incoming, healing } = result;
    const hit = exchange.correct;
    const answer = tutorial && !hit
      ? choices.find(c => c.id === c.move && c.result.exchange.correct && c.result.outcome !== "loss")
      : undefined;
    v.hp = battle.hp;
    v.enemy = battle.enemy;
    v.turn = battle.turn;
    v.prev = move;
    s.herbs = result.remainingHerbs;
    if (row.blocked) p.clear("shield");
    if (hit && !row.missed) v.edge++;
    if (foe === "yan") p.mark("heardYan");
    const text =
      (row.echo ? row.echo+" · " : "") +
      (lesson ? lesson.receipt + " · " : "") +
      (row.blocked ? "护腕碎裂。" : "") +
      cue + "。你用「" + row.name + "」" +
      (row.missed ? "截空，受夹劲反噬。" : hit ? "破招。" : exchange.counter ? "，遭反制。" : "，未破招。") +
      rivals[foe][0] +
      " −" +
      damage +
      "，你" +
      (incoming ? " −" + incoming : "未伤") +
      (healing ? "，回气 " + healing : "") +
      (firstStrike ? "（" + firstStrike + "）" : "") +
      "。" + (answer ? "方才可用" + answer.name + "。" : "");
    if (outcome === "loss")
      return resolved(p, false, text + (v.hp ? " 久战未决。" : " 力竭。"), false, row.missed);
    if (foe === "yan" && f.sold && v.turn === 2 && v.edge < 2) {
      return resolved(
        p,
        false,
        text +
          (hit
            ? " 首合没截住索头，护住了人，药却离了水。"
            : " 没拦住第二次收索，药已离水。"),
        true,
      );
    }
    if (
      foe === "duan" &&
      v.turn === 2 &&
      !hit &&
      !cord &&
      (!f.signal || f.lied || f.cut)
    )
      return resolved(p, false, text + " 篓带被挑断。", true);

    if (tutorial && (v.turn >= 3 || outcome === "win"))
      return resolved(p, v.edge >= 2, text + (v.edge < 2 ? " 未破足两招。" : ""));
    if (outcome === "win") return resolved(p, true, text);
    v.roll =
      (foe === "pei" || foe === "duan") && v.turn === 1
        ? roll() < 50
          ? 1
          : 61
        : foe === "pei"
          ? 2
          : roll();
    v.last =
      text +
      (foe === "yan" && f.sold && v.turn === 1
        ? " 索套已绕住根，两合内须连破两招。"
        : "");

    v.cue = hit && !row.missed ? move : "failure";
  }
  if (automatic)
    exchangeChoice(
      "auto",
      "自动斗法",
      (opening === 2 ? "前两合识招 · " : opening ? "识破起手 · " : "") +
        (automatic.practicedResponse ? "照演练蓄势 · " : tutorial && !automatic.concealed ? "先用" + automatic.name + " · " : "") + (autoCurrentHint(foe, flank) || "战至胜负"),
      automatic,
    ).pauseForAim = flank?.ready;
  for (const a of openings) exchangeChoice(a.id, a.text, a.hint, a.row);
  for (const row of choices) {
    const { damage, incoming, healing, herbs } = row.forecast;
    const exhausted = !row.concealed && row.result.outcome === "loss" && !row.result.battle.hp;
    const hint =
      (herbs ? herbCost(row.id, herbs) + " · " : "") +
      (row.concealed
        ? row.name === moveNames[row.move]
          ? "变招难测"
          : moveNames[row.move] + " · 变招难测"
        : (tutorial && row.result.exchange.correct ? "破招 · " : "") +
          "伤敌 " +
          damage +
          " · 受击 " +
          incoming +
          (healing ? " · 回 " + healing : "") +
          (exhausted ? " · 力竭" : ""));
    const choice = exchangeChoice(row.id, row.name, (row.formHint ? row.formHint + " · " : "")+hint, row);
    if (exhausted) choice.risk = true;
    if (!tutorial && !row.concealed && row.result.exchange.correct) choice.advice = "破招";
  }
  requireCounter(p.list, foe, v.turn);
  add("run", "撤出交锋", foe === "duan" ? "舍札脱身" : "让出眼前机会", () =>
    resolved(p, false, "你收招后退。", true),
  );
}

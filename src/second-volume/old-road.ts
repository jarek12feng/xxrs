import { peiHere, yanHere } from "./peers";
import { actions } from "../first-volume/actions";
import { debts } from "../first-volume/debts";
import { firstRosterEnds } from "../timeline/first-roster";
import { advancePlot } from "../foundation-journey/plot";
import { lifeAt, lives } from "../timeline/cultivators";
import type { Page } from "./page";

// Reuse the original owners, prices and receipt flags. Keep the player at the
// actual handover instead of sending them back to the first-volume flight.
function handover(p: Page, ids: string[]) {
  const road = actions(p.s);
  debts({ ...road, go: (_, text, cue) => p.go(p.v.scene, text, cue) }, true);
  for (const a of road.list) if (ids.includes(a.id)) p.list.push(a);
}
export function oldRoad(p: Page) {
  const { s, v, f, b, q, show, add, go, pay, cost, fight, won } = p,
    o = b.flags,
    e = b.economy;
  const here = s.month < firstRosterEnds;
  const safe =
    b.book === "lu" &&
    !o.weed &&
    !o.cut &&
    !o.lied &&
    !o.accused &&
    (o.reconciled || o.shortcut || o.rescued || o.copied || o.signal);
  switch (v.scene) {
    case "peak":
      if (
        !f.cartSeen &&
        (o.broken || o.saved || o.returned || o.report || o.cart)
      )
        add(
          "wheel",
          "循铃声落回旧弯",
          o.broken ? "车行还缺一根索" : "路边那截青绳",
          () => go("cartRoad", "车辙绕开了当年那道深沟。", "sword-passing"),
        );
      if (
        !f.ravineSeen &&
        (b.book !== "none" || o.cut || o.caught || o.forgiven)
      )
        add(
          "climb",
          "沿石涧寻旧痕",
          b.book === "vendor"
            ? "西街书铺亮着灯"
            : o.cut
              ? "崖上还垂着半截绳"
              : "药床边的旧路",
          () => go("ravine", "水退下去，露出一排旧凿痕。", "water-drop"),
        );
      break;
    case "cartRoad":
      show(
        "青嶂 · 头车",
        !here
          ? "头旗换过几回。旧车轴上还缠着截磨白的腰带。"
          : o.broken
            ? "巩砚嘴里咬着腰带，正把两截短绳接在一起。“先搭把手！等车过去，再说你那张押帖。”"
            : o.beltKnot
              ? "“这回把活扣留在外头。来，试试。”"
              : o.returned
                ? "“旧索还了，何必再送？瞧，裂扣都磨亮了。”"
                : "巩砚把头旗插在你脚边。“如今飞得这样快，还认得这道弯？”",
        "qingzhang-pass-v1",
        here ? "巩砚" : "",
      );
      if (here && o.broken) handover(p, ["cart"]);
      add(
        "lift",
        !here
          ? "循车辙走过旧弯"
          : o.broken
            ? "托起车辕，看他接绳"
            : "以剑气送头车过弯",
        o.broken ? "押帖仍欠十六石" : "旧物各归其主",
        () => {
          if (here && o.broken) o.beltKnot = true;
          f.cartSeen = true;
          go(
            "peak",
            o.beltKnot
              ? "剑尖挑过活扣，一拉就开。你把这结记在了手上。"
              : "头车已过弯，山风里传来三声短铃。",
            "sword-passing",
          );
        },
      );
      break;
    case "ravine": {
      const duan = here && b.book === "duan" && !o.duanDead && !o.caught;
      const buyer = b.book === "vendor";
      const words = !here
        ? "旧药床已经长成一片林。石下的绳槽还在。"
        : duan
          ? "段厉的手摸到刀柄。你没拔剑，刀穗已落在石上。“慢着！书还在我怀里。”"
          : buyer
            ? e.seller === "me"
              ? "收据上是你的落款。卢雁回把它按在柜上。“你来赎，还是我来？”"
              : "书商展开收据。“段厉拿走二十石。你要原本，连保管钱二十四。”"
            : o.cut
              ? o.luPaid
                ? "“药钱收过了。绳就不必了，我自己下去。”"
                : "她扯紧腕上的护带。“当初你割绳时，想过底下还有个人么？”"
              : o.accused || o.lied || o.weed
                ? "“书归书。同行的话，就免了。”"
                : b.book === "me"
                  ? "“你学去的，我要不回来。那页上还有我娘的字，能还我么？”"
                  : safe
                    ? "卢雁回指尖落在图边。“你看，水下这条细线。等水一退，就是去晴川的捷径。”"
                    : b.book === "lu"
                      ? "卢雁回收起原札。“我得下山了。道友慢走。”"
                      : "灰烬从石隙里飘出来，水冲淡了纸上的墨。";
      show(
        buyer ? "西街 · 青布幌" : "石涧 · 绳槽",
        words,
        buyer ? "market-hall" : "qingzhang-pass-v1",
        !here || (buyer && e.seller !== "me")
          ? ""
          : duan
            ? "段厉"
            : b.book === "burn"
              ? ""
              : "卢雁回",
      );
      if (here)
        handover(p, [
          "lu",
          "return",
          "redeem",
          "lie",
          "witness",
          ...(duan ? ["trace"] : []),
        ]);
      if (here && safe && !f.dryBed)
        add("readBed", "用神识循干涧看水脉", "晴川可省探路阵资", () => {
          f.dryBed = true;
          go(
            "ravine",
            "水脉从石底拐向西。你沿她补的那笔画到了药谷。",
            "discern",
          );
        });
      if (here && !f.duanClosed && (o.duanDead || o.witness || o.forgiven)) {
        add(
          "sheathe",
          o.duanDead ? "看刀下的证词" : o.witness ? "听关口判词" : "合上旧刀鞘",
          o.escort && !o.due ? "放下这一次断后的约定" : "旧事止于石涧",
          () => {
            f.duanClosed = true;
            if (o.escort) o.due = true;
            go(
              "ravine",
              o.duanDead
                ? "刀留在关口。药工指认的那一行字还在。"
                : o.witness
                  ? "执事收刀入库。段厉隔着木栏低下头，没再朝失主伸手。"
                  : o.hiredDuan
                    ? "“八块灵石雇的那一刀，到此为止。”段厉收回刀鞘。"
                    : "“那天你肯收手。往后在这道涧里，我的刀不再向你。”",
              "cloth-lift",
            );
          },
        );
      }
      add("depart", "离开石涧", here ? "回试剑坡" : "山中已换了一辈人", () => {
        f.ravineSeen = true;
        go("peak", f.dryBed ? "干涧的水声渐渐远了。" : "你沿原路回到试剑坡。");
      });
      break;
    }
    case "estate":
      if (
        !f.rootLore &&
        !f.lost &&
        (o.root || b.date > 0 || o.yanDead || yanHere(s))
      )
        add(
          "roots",
          "探一探土下的药根",
          o.yanDead ? "药契上留有血指印" : "一根两色，像有人动过",
          () => go("herbBed", "一缕土气追着你的神识往上走。", "discern"),
        );
      break;
    case "herbBed": {
      const ink = s.herbs < 2 ? 20 : 0,
        xu = o.root || b.date > 0,
        yan = yanHere(s);
      show(
        "晴川 · 两色根",
        o.yanDead
          ? o.buried
            ? "严策的旧药签压在碑下。药工的证词没有撤。"
            : "一柄断刀压住旧契。药工按住证词，没肯把刀递给你。"
          : yan
            ? o.help
              ? "“当年那条命是你拉回来的。我凑上手头的阵资，只要明年的分枝。”"
              : o.shed
                ? "严策露出腕上旧疤。“若是根和人只能留一个，你这回选谁？”"
                : "严策的红契缠在参须上。“动了母根，我这三年的功夫就白费了。”"
            : here
              ? "许照岚折过一片叶。“还记得怎么保幼根么？把那股青气往回送，慢一点。”"
              : "根边缠着旧药庄的铜丝，结口朝下，留着一线活气。",
        "estate-root-channel-v1",
        yan ? "严策" : xu && here && !o.yanDead ? "许照岚" : "",
      );
      if (xu)
        add(
          "graft",
          "照许照岚的手法分根",
          (ink ? "二十石买药泥" : "耗二草养须") + " · 破禁后少付六十石护根",
          () => {
            if (ink) pay(ink);
            else s.herbs -= 2;
            f.rootLore = true;
            go(
              "estate",
              "根须一分为二，生气仍通。还得先过玄鳞螈。",
              "apothecary-bell",
            );
          },
          cost(ink, ink ? 0 : 2),
        );
      if (yan && v.cash.yan > 0)
        add(
          "tend",
          "同严策订下分根之约",
          "护根百石，他出" +
            Math.min(v.cash.yan, o.help ? 100 : 50) +
            "石 · 下季归他",
          () => {
            f.rootLore = f.sharedRoot = true;
            go("estate", "严策在红契上划去整株二字。“你先取药心。别伤了根。”");
          },
        );
      add("decline", "不碰旧根", "按原法争参", () => go("estate"));
      break;
    }
    case "snow":
      if (peiHere(s) && !f.metPei && !f.lost)
        add(
          "swordFriend",
          "循第三道剑痕找裴逐风",
          o.betray ? "灯下欠他半步" : "有人在石后磨剑",
          () => go("fourth", "剑刃擦过石面，留下半圈霜。裴逐风展开剑谱，末行只落了半笔。", "sword-passing"),
        );
      if (f.record && q.sides.snow.step < 3)
        add("inspectGate", "重入西门", "试残阵，对照两张门令", () =>
          go("westGate"),
        );
      break;
    case "fourth":
      show(
        "剑冢 · 三痕之外",
        o.betray
          ? "“当年灯灭了，我等你到天亮。今日还要我先出剑？”"
          : o.taught
            ? "“你那半步，我能截住了。敢不敢背过身，让我试试第四剑？”"
            : e.iron === "pei"
              ? "“当年那块铁还在剑里。前三剑你见过，这一剑，得有个人替我听听。”"
              : "“我顺着雪下的剑鸣悟了三式。第四声总在背后，你听见了么？”",
        "snow-gates",
        "裴逐风",
      );
      add(
        "showStep",
        o.betray ? "补上欠他的半步" : "以分念听背后的剑",
        "共演第四剑 · 各知一处破绽",
        () => {
          if (o.betray) {
            delete o.betray;
            o.taught = o.peiPaid = true;
          }
          f.metPei = f.fourth = true;
          go(
            "snow",
            "你向左一退。第四道寒光竟从足下挑起！裴逐风笑出声来。“好。上台时可别再这么退。”",
            "sword-passing",
          );
        },
      );
      add("sever", "划开足下的剑圈", "此后各练各的", () => {
        f.metPei = f.sever = true;
        go("snow", "他用鞘抹去你那行足印。“也好。”", "cloth-lift");
      });
      break;
    case "westGate": {
      const ji = lifeAt(lives.ji, s.month);
      const consult = !f.diagnosis && !v.duel && !lifeAt(lives.wen,s.month).gone && (s.month<720 || s.month>=768);
      if(consult) add("seeWen","请温蘅对照两道封令","翻看原诊页，查失踪的人",()=>{
        f.diagnosis=true;
        go("westGate","她拿针尖挑起粘在一起的两页。主门落闸时，西门还在往回送人。","cloth-lift");
      });
      if(f.diagnosis && !f.pullRope && q.won.includes("snow")){
        add("lineTest","随温蘅试一次备用引绳","到避风石后，听回声",()=>{
          f.pullRope=true;
          go("westGate","你把绳头绕过石角。一收一放，崖下传回三声轻叩。","stone-echo");
        });
      }
      const healer=f.diagnosis && !v.duel && !lifeAt(lives.wen,s.month).gone && (s.month<720 || s.month>=768);
      show(
        "雪线 · 西门",
        healer ? f.pullRope ? "温蘅将归绳往回收了三寸。“照这个长度留绳，后面的人摸黑也能上来。”"
          : "温蘅压住诊页。“主门令在前，西门令在后。这几个人是我亲手救回来的。你看，归队册里少了他们。”"
        : !q.won.includes("snow")
          ? here && !ji.gone
            ? "季衡展开封令，臂上还绕着归绳。“我验过主门，没去西门。你看，韩肃的封令底下，还压着卖阵石的凭单。”"
            : "季衡的主门令下压着韩肃的西门封令和售石凭单。西门阵线竟是完好的。"
          : (here && !ji.gone ? "季衡收绳，向你长揖。" : "") +
            "温蘅的原诊页比归队册多了几行。旁边补了一笔小字，「伤者是我亲手验的。少报的人，也由我来补。」",
        "snow-gates",
        healer?"温蘅":here && !ji.gone ? "季衡" : "",
      );
      if (!q.won.includes("snow"))
        fight(
          "testGate",
          "斩开蚀阵木魈的双镰",
          "树根扣着绳槽，试一试西门归引",
          "west",
          (win) => {
            if (win) {
              won("snow");
              go(
                "westGate",
                "木镰折断，树根从绳槽里缩了回去。你压下剑锋，西门果然送出一道归引。",
              );
            } else go("snow", "木镰封住了绳槽。可整备再来，取晶不必等。");
          },
        );
      else
        for (const [outcome, text, hint, stones, herbs, months] of [
          ["public", "携原令立见证碑", "署名作证 · 两月", 0, 0, 2],
          ["protect", "隐去住处，封存原页", "三草制封泥 · 只公示人数", 0, 3, 0],
          ["repair", "以阵石重立西门归引", "八十石 · 旧令仍存", 80, 0, 0],
        ] as const)
          add(
            outcome,
            text,
            hint + " · 悟照夜篇",
            () => {
              pay(stones);
              s.herbs -= herbs;
              advancePlot(s, { kind: "sideResolve", side: "snow", outcome });
              go(
                "snow",
                outcome === "public"
                  ? "主门与西门的封令并列石上。最后一行是你的名字。"
                  : outcome === "protect"
                    ? "你把住处留在内匣。副页上，只多出几道不记名的脉象。"
                    : "你牵动绳槽。风雪里，西门亮起一点青光。",
                "discern",
              );
            },
            cost(stones, herbs),
            months,
          );
      add("back", "收起拓本", "可继续取晶", () => go("snow"));
      break;
    }
  }
}

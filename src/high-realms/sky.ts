import { gateLesson } from "../relationships/visits/inheritance";
import { canChannelThunder } from "./relic-weave";
import { gateForce, wardHint } from "./ordeals";
import { schoolEcho } from "../relationships/visits/affairs";
import { fourthAnswer } from "../relationships/replies";
import { doorMemory } from "../abode/inscriptions";
import { heartEcho } from "./heart-mirror";
import { ascensionAge, pathClue } from "./crossing-style";
import { echoOfPeers } from "../economy/peers/report";
import { short, transfer } from "../economy/holdings";
import { legacyNote } from "../economy/ventures";
import { handOver } from "../abode/plans";
import { beginPassage, cleared, crossings, separated } from "./passage";
import { homecoming } from "./years";
import { sitesKnown } from "./contested";
import { pupilEnding } from "./letters";
import { tidalClock } from "../puzzles/tides";
import { lives } from "../timeline/cultivators";
import type { Page } from "./page";
import type { Path } from "./state";
export function sky(p: Page) {
  const { s, v, add, next, show, fight, go, buy, has, train, su, qin } = p;
  const married = v.bond === "qin" && qin,
    canReach = married && (!v.bladeTrial || !!v.bladeTrial.formed),
    wife = v.bond === "su" && su;
  const widowed = has("suHe") && has("heDead");
  const shared = !has("loneStep") && wife && has("jointSky") && has("suLearn");
  const shen = s.month < lives.shen.end;
  const rival =
    v.duel?.source === "marrow" && v.duel.name === "阮芷" && has("legacyRival")
      ? "阮芷"
      : canReach
        ? "秦照晚"
        : (has("heDead") || (s.version < 175 && has("scar"))) && !has("cutLamp")
          ? "阮芷"
          : "纪闻霜";
  const known =
    (su && (has("suOriginal") || has("suSold") || has("suRubbing"))) ||
    has("atlas") ||
    has("map") ||
    has("lesson-ruler") ||
    has("sky-starSea");
  function fourth(text: string, ...marks: string[]) {
    v.due = s.month + 18;
    go("fourth", text, ...marks);
  }
  function gate(text: string, ...marks: string[]) {
    go("late", text, ...marks);
  }
  function end(id: "ascend" | "stay" | "teach") {
    const title = { ascend: "踏过天门", stay: "留界立传", teach: "归山授道" }[
      id
    ];
    const text =
      id === "ascend"
        ? has("loneStep")
          ? has("qinShared")
            ? married
              ? "你把炉钥贴在耳边。许久，北岭传来一声极轻的敲铁声。"
              : "钥匙上只剩一道磨得发亮的旧痕。"
            : wife
              ? "你数到三。水面上，另一只手的倒影慢慢散了。"
              : "你数到三。月影没有动。"
          : has("qinLed")
            ? "有人从门外递回来半把炉钥。照晚在远处喊了一声。“还差你那一半！”"
            : has("qinShared")
              ? "你在星海里踏出第一步。听雪先你半寸，刀尖挑起一点火。“三座山，可算走完了。”"
              : has("firstSu")
                ? "门外的石阶上，是她画好的第三十七里。婉宁拿笔杆把你往前一推。“再走一步，该你画了。”"
                : married
                  ? "星河深处，掌纹里还留着炉钥的余温。身后三座山的尽头，一点刀火亮了起来。"
                  : shared
                    ? "你伸手试了试水温。半拍之后，一只熟悉的手也伸进来。“这回，你走慢了。”"
                    : wife
                      ? "你多叩了半拍。门外没有水，掌心却落下一滴温热的潮。"
                      : "药舟驶入晨雾。你跨过门槛，回首看见石阶上的两道泥印。"
        : id === "teach"
          ? has("missedGate")
            ? "天门合在眼前。许多年后，你把那一合失手的地方圈给弟子看。弟子将纸翻过来，补了另一招。"
            : "你在最后一页折起纸角。少年学着你的样子，也折起一角。"
          : "门在身后合拢。山下第一盏验脉灯亮了。";
    v.end = id;
    s.status = "complete";
    s.result =
      title +
      "。" +
      text +
      (has("stoveHome") && !has("qinLed") && !has("qinShared") && married
        ? "洞府里还留着两个人的炉火。"
        : has("teachMap")
          ? "无名渡井口，多了婉宁亲笔刻下的第三十七里。"
          : has("inkLetter")
            ? "渡口的石匣里，压着那封旧信。"
            : "");
    if (has("suAhead")) s.result += " 门外第三十七里，苏婉宁的名字刻得比你早。";
    if (has("suTurned"))
      s.result += " 井底重新亮起月影。苏婉宁正一笔笔改那道断线。";
    let river = "";
    if (has("taughtChild"))
      river +=
        has("namedFerry") && has("carved")
          ? " 渡口新立的小碑上，槐娘的名字排在第一行。"
          : has("namedFerry")
            ? " 渡口的孩子把红缆系在了新帖上。"
            : has("handBack")
              ? " 少年翻到纸背，一笔笔描下旧人的名字。"
              : " 少年把那张纸翻过来，给后来的人念了一遍。";
    if (v.bond === "qin" && !qin && has("stoveHome") && !has("qinLed"))
      s.result += has("qinHurt")
        ? " 北岭的风箱还在左边。临行那晚，你拉了两下，坐到天明。"
        : " 北岭炉前，桌上还扣着第二只茶杯。";
    if (has("quietChild"))
      river += " 山门下，少年在留白处写下了自己的名字。";
    if (v.lives?.student) river += pupilEnding(v.lives.student);
    else if (has("teacher")) river += " 渡口那一式，如今也有人教给了别人。";
    else if (has("discipleLaw"))
      river += " 古渡的水面上，又亮起一道熟悉的剑光。";
    const door = doorMemory(s);
    const home = (door ? "府门前，" + door : "") + (v.heart ? heartEcho(v.heart) : "");
    let legacy = [handOver(p), legacyNote(s), echoOfPeers(s), schoolEcho(s)].filter(Boolean).join(" ");
    if (s.social.bonded && v.bond === "none" && has("suAhead"))
      legacy += " 名字旁边，一盏旧灯还亮着。灯下是你留在水图背面的那一句。";
    if (has("separateSu")) legacy += " 那封退回的约书里，还夹着一瓣白莲。";
    s.result = [s.result, river, home, legacy].map(line => line.trim()).join("\n").trimEnd();
    go(
      "finish",
      has("proofDone")
        ? "案上那份抄帖范本，桑月的名字还在。"
        : has("lostWen")
          ? "针匣里那截烧焦的青线，你一直带在身上。"
          : has("wen")
            ? "你摊开手，指尖还记得温蘅收针时的那一转。"
            : "渡口月落，江潮又起。",
    );
  }
  switch (v.scene) {
    case "twoPlaces": {
      const left = has("stars") ? "天炉" : "碑阴",
        right = has("spring") ? "无春谷" : "碑林";
      show(
        "定域 · 两处同时落雷",
        left +
          "的分念伸出手，" +
          right +
          "的那一念已经被雷光钉在原地。手若合拢，另一岸便要被这股雷撕开。",
        "thunder-cleft",
        "劫雷",
        "sky-weight",
      );
      fight(
        "domain",
        "两念互换，合镇一域",
        "双岸雷潮",
        675,
        75,
        (w) => {
          if (w) {
            v.power = 1200;
            v.thunderBy = s.month + 480;
            v.gateBy = v.thunderBy + 1440;
            go(
              "petition",
              "雷声落在你掌间。两处山河同时安静下来。",
              "twoDomains",
            );
          }
        },
        [
          has("stars") && (has("flame") ? "天炉星火助攻，攻后守" : "天炉攻后守"),
          has("spring") && "母根守后辨",
          has("well") && "碑阴辨后攻",
        ]
          .filter(Boolean)
          .join(" · "),
        "array",
      );
      if (has("twinPlate"))
        add("anchorPair", "双盘互换两岸", "以回星墟所得双盘定域", () => {
          v.power = 1200;
          v.thunderBy = s.month + 480;
          v.gateBy = v.thunderBy + 1440;
          go("petition", "双盘咬合。两处雷光同时投进掌中。", "twoDomains");
        });
      break;
    }
    case "keys":
      if (v.power < 1200) {
        show(
          "洞府 · 两念之间",
          married
            ? "照晚把一枚炉钥挂在窗前。“另一把留在北岭了。等你能听见两声一齐响，咱们就去争那一道雷。”"
            : "你试着同时睁开两处神念。一处看见落雷，另一处的雷声却迟迟没有传来。",
          "lamp-room",
          married ? "秦照晚" : "",
          "hollow-stone",
        );
        if (sitesKnown(p) >= 2) train(1199, "twoPlaces");
        if (sitesKnown(p) < 3)
          next(
            "seekSecond",
            sitesKnown(p) < 2 ? "再证一念，方能定域" : "再探云外遗迹",
            "lands",
            "旧地还有未曾走过的路。",
          );
        break;
      }
      if (has("scarLight") || has("thunder")) {
        show(
          "无昼雷眼 · 网底",
          has("thunder")
            ? "雷网在头顶合拢。紫雷贴着当年那道水痕，钻进了你掌心。"
            : "散雷在尺尾跳动。雷髓还在对岸，网底的旧刻尚未熄灭。",
          "thunder-cleft",
          "",
          "split-echo",
        );
        add(
          "leaveNet",
          has("thunder") ? "携雷髓赴第四渡" : "收下散雷，先赴第四渡",
          "雷网在身后收拢",
          () => fourth("渡口的两轮月同时照见了你。"),
        );
        break;
      }
      const late = v.thunderBy !== undefined && s.month > v.thunderBy;
      // The merchant records the winning bid, not possession of a fungible crystal.
      if (s.estate?.peers?.deals.gem?.way === "buy" && !has("qinThunder"))
        add(
          "callThunder",
          "出示归墟雷契",
          "免战取九霄雷髓 · 攻时引雷入刃，直赴第四渡",
          () => fourth(
            (late ? "雷网已封。契上朱印一亮，网底露出一眼暗泉。" : "雷契迎风展开，网口沿着朱印分开。") +
              "紫雷循着你的名字钻入器中。渡口两轮月影同时一颤。",
            "thunder",
          ),
        );
      if (late) {
        show(
          "无昼雷眼 · 迟来一步",
          "照霜门收了十九张网。水下还有一道紫光，贴着旧刻游走。",
          "thunder-cleft",
          "",
          "hollow-stone",
        );
        add("lateThunder", "引散雷入脉", "古渡的侧尺也许还能派上用场", () =>
          fourth("你收下一缕散雷。", "scarLight"),
        );
        break;
      }
      show(
        "无昼雷眼" +
          (v.thunderBy ? " · 余 " + (v.thunderBy - s.month) + " 月" : ""),
        married && !canReach
          ? "听雪隔着雷幕指向外圈。“我在这儿收散雷，你进内圈。若能分我一丝，试料我出。”"
          : canReach
            ? "照晚拿炉钥拨了拨石槽里的紫光。“你当年问我，雷髓归谁。”你说：“谁抢到，归谁。”她笑出声来，手里的刀已经不见了。"
            : rival === "阮芷"
              ? "阮芷拿北台的旧剑抵住雷心。“你夺走的东西，拿什么还？”"
              : "纪闻霜已将霜线压进雷眼。“道友，雷髓只有一份。照霜门也有人要护婴。”",
        "thunder-cleft",
        rival,
        "sky-weight",
      );
      {
        fight(
          "marrow",
          canReach ? "和照晚试刀" : "争九霄雷髓",
          rival,
          has("share") || has("stoveNorth") ? (canReach ? [504,736] : 736) : (canReach ? [443,675] : 675),
          rival === "阮芷" ? 77 : canReach ? 76 : 72,
          (w) =>
            fourth(
              w
                ? "雷髓入器。" +
                    (canReach ? "她把炉钥抛给你。“今晚你守火。”" : "")
                : rival + "先一步收了雷髓，你只接到一缕散雷。",
              w ? "thunder" : canReach ? "qinThunder" : "scarLight",
            ),
          "胜得雷髓，败只取散雷",
        );
        if (canReach)
          next(
            "share",
            "先替听雪翻转火纹",
            "lightning",
            "她将刀背贴在你掌心。“你试试，还烫不烫？”",
            "qinThunder",
          );
        if (!canReach)
          add("yield", "引散雷护体", "让出整份雷髓", () =>
            fourth("雷髓归了" + rival + "。", "scarLight"),
          );
      }
      if ((has("lesson-ruler") || has("fordRule")) && !canReach) {
        p.frame.story += has("fordRule")
          ? " 雷网下，一道水正倒着流。和古渡那日一模一样。"
          : " 古渡侧尺忽然倒转，雷网下还藏着一重潮。";
        add(
          "underNet",
          "循古渡尺痕潜入网底",
          "让出正面 · 循旧刻解阵，失手可再试",
          () => {
            p.mark("scarLight");
            v.raid = "trialBank";
            p.b.last = rival + "先一步封住雷髓。你沿旧刻沉入网底。";
          },
        );
      }
      break;
    case "lightning":
      show(
        "一座炉 · 两柄器",
        "听雪先出炉，余温只够你温一件法宝。照晚抬了抬下巴。“还等我替你挑？”",
        "forge-terrace",
        "秦照晚",
        "shared-tea",
      );
      add("forge", "余火淬器", "保留一缕星火", () =>
        fourth("两道器鸣合在一处。", "flame"),
      );
      buy(
        "temperTogether",
        "合炼两道护婴纹",
        48000,
        4,
        "各付阵材，她另付两万四。无星火或玄铁会裂纹",
        () => {
          v.funds.qin -= 24000;
          const metal = has("qinIron") && !has("ironUsed");
          if (has("flame") || metal) {
            if (metal && !has("flame")) p.mark("ironUsed");
            fourth("两道器纹一前一后亮起。“护得住两个人了。”", "sharedStone");
          } else {
            s.injury = Math.min(6, s.injury + 1);
            fourth(
              "两团火撞在一处。她按住裂开的刀背，另一只手伸过来。“让我看看你的手。”",
              "stoneTorn",
              "qinScald",
            );
          }
        },
      ).blocked = v.funds.qin < 24000 ? "照晚还缺阵材" : p.cost(48000);
      break;
    case "fourth":
      show(
        "第四渡 · 门里的人",
        su
          ? wife
            ? "婉宁停了笔。岸上那个你抬手敲盘，节奏一丝不差。她却始终没抬头。"
            : widowed
              ? "她将贺崇的断剑压在图上。“我接的是第四渡。北台那一剑，别指望我替你忘了。”"
              : has("suHe")
                ? "苏婉宁把星位交给同门，独自握笔站到岸边。两个一模一样的你都朝她伸手。"
                : "苏婉宁守在反画的潮图旁。“谁也别动。岸上那个人，连你出剑的次序都记得。”"
          : "旧图留着一寸空白。岸上那个你已经替你画了最后一笔。",
        "anchor-water",
        su ? "苏婉宁" : "",
        "split-echo",
      );
      if (su && has("suOriginal"))
        p.frame.story += " 她将太虚古图翻过来，水下的假身慢了半拍。";
      else if (su && has("suSold"))
        p.frame.story += " 她从袖里取出一枚墨拓。“图卖了，路我还记得。”";
      if (
        su &&
        !widowed &&
        !has("ambushHe") &&
        !has("brokenVow") &&
        has("suAid") &&
        !has("oldLetter")
      )
        add(
          "readOld",
          "循纸缝读未寄的那一行",
          "当年归潮的旧约，能认出你",
          () => {
            p.mark("oldLetter");
            p.b.last = wife
              ? "“夫君，那年水下，我其实怕得很。今天换你抓紧我。”"
              : s.social.bonded
                ? "“那日说好画完图就回来。我没忘，别先松手。”"
                : "“道友，那回你放掉了什么，我看见了。往水下再敲半声。”";
          },
        );
      if (
        !widowed &&
        !has("ambushHe") &&
        !has("brokenVow") &&
        (known || has("crystal") || has("oldLetter"))
      )
        next(
          "tap",
          "在图外多叩半拍",
          "echoSky",
          su
            ? "“找到了。”她挽起袖子，往那寸空白里走了一步。"
            : "旧尺轻轻一震。星影错开了半寸。",
          "map",
          "joined",
        );
      next(
        "push",
        "先取界外玉简",
        "echoSky",
        "岸上的人跟着你伸手。两道影子一齐离体。",
        "starbook",
      );
      break;
    case "echoSky":
      show(
        "第四渡 · 收念",
        married && has("qinThunder") && !has("qinScald")
          ? "两道影子间蹿起刀火。“这回可别认错了。”听雪只斩火线。"
          : su && has("joined")
            ? "岸上的婉宁忽然翻转照水盘。假人头顶，七道水线齐齐一紧。"
            : "水面下的人替你先出了第一招。",
        "anchor-water",
        "界外身",
        "heavens-close",
      );
      fight(
        "fourth",
        "斩开假身",
        "界外身",
        has("joined") ? 646 : 739,
        74,
        (w) => {
          if (w)
            go(
              "truthSky",
              su && has("joined")
                ? "她抓住你的手腕，自己的半边袖子已经湿透了。"
                : "两道神念都回到了你身上。",
              "stage3",
            );
        },
        "错开出手的次序",
        "array",
      );
      break;
    case "truthSky":
      show(
        "界上潮图",
        su
          ? has("heTide") && has("joined")
            ? "婉宁用指尖抹去澄渊宗的印。“图留在古渡。谁先找到下一段，谁落款。”"
            : wife
              ? "“那年石盏里的灵髓，你还记得么？”她抹去你掌心的水。“这回换我先拉你。”"
              : "“图得留下。”苏婉宁指了指空白处。“你走了，下个人也要知道路。”"
          : "石岸上，留给后来人的刻痕只差最后一笔。",
        "ridge-ford",
        su ? "苏婉宁" : "",
        "sky-reply",
      );
      if (
        su &&
        has("heTide") &&
        !widowed &&
        !has("ambushHe") &&
        !has("brokenVow")
      )
        next(
          "archive",
          "取回她署名的宗库副图",
          "note",
          "水脉在两份潮图间接上。旧月的位置，正是界闸第五桩。",
          "atlas",
          "seaArchive",
        );
      next("publish", "留下星位", "note", "后来的探舟有了归标。", "saved");
      if (wife && has("suLearn") && !has("ambushHe") && !has("brokenVow"))
        buy(
          "jointSky",
          "与婉宁各留一道真星",
          64000,
          3,
          "两人各守一岸，同试天门",
          () => {
            v.funds.su -= 32000;
            go(
              "note",
              "婉宁铺开自己的阵石。“夫君，你开门，我来收后面这道念。”",
              "jointSky",
              "saved",
            );
          },
        ).blocked = v.funds.su < 32000 ? "她还缺阵材" : p.cost(64000);
      if (wife)
        next(
          "teachMap",
          "与婉宁在渡口别过，请她留下传图",
          "note",
          "你走上旧界闸，回头还能看见岸上那盏灯。临别时婉宁按住笔尖。“等他们能走过第四渡，我再来。”",
          "teachMap",
          "saved",
        );
      next("private", "独留星位", "note", "你把真星位置收入袖中。", "atlas");
      if (su && has("separateShores")) p.frame.story = "婉宁点了点第三十七里。“到时候去这儿认我的记号。眼下，先把星位安顿好。”";
      fourthAnswer(p);
      break;
    case "note":
      show(
        "旧界闸 · 半扇石叶" +
          (v.thunderBy !== undefined
            ? " · 余 " + Math.max(0, (v.gateBy ?? v.thunderBy + 420) - s.month) + " 月"
            : ""),
        shen
          ? "沈渡虚松开一根界桩。千里外，无春谷整条泉脉忽地逆行。“你这一剑落下去，谁替你接着？”"
          : "守闸人的印灵托起一根界桩。远方的泉水逆流而上。",
        "half-gate",
        shen ? "沈渡虚" : "",
        "sky-weight",
      );
      if (has("shame") || has("pilot") || has("scar"))
        p.frame.story = has("scar")
          ? "三峰被废去修为的弟子在此刻了一列名字。第五桩下，原本接引反震的阵旗被人拔走了。"
          : has("shame")
            ? "被你斩断的印在第五桩重新合拢。守桩人按住寒脉。“当年你走得痛快。如今谁来接这道反震？”"
            : "阮芷的灯还在第一桩。第四桩和第五桩下，却已密密钉满照霜门的寒针。";
      if (v.power < 1799) train(1799, "note");
      else {
        p.frame.story += "两岸灯火映在掌心。你试着屈指，石叶深处竟有一道神念应声而动。";
        next(
          "open",
          "循神念，以掌印推开界闸",
          "summit",
          (has("shame") ? "近岸三灯尽灭" : "远岸三灯转青") +
            "。石闸半开，一块定界神石悬在闸缝里。你伸手一触，五道投影分落界桩。",
          "open",
        );
      }
      break;
    case "summit": {
      const shut =
        s.month > (v.thunderBy !== undefined ? (v.gateBy ?? v.thunderBy + 420) : v.due + 510);
      show(
        "界闸 · 五道投影",
        shut
          ? "神石已经封入界闸。五道投影有一道尚未对准天心。"
          : has("scaleTaken")
            ? "第一道影子被阙行舟的封剑钉住。剑上刻的，正是你独吞的半张剑图。"
            : "五根界桩各有一道投影。动一处，另一岸的泉眼便发出裂响。",
        "half-gate",
        shen ? "沈渡虚" : "",
        "iron-pass",
      );
      if ((has("shame") || has("pilot") || has("scar")) && !has("lostWatch")) {
        p.frame.story = has("scar")
          ? "阵脚空了。你认得断旗上的针孔，正是当年三峰受针的七个人。"
          : "寒针扣着最后一根界桩。照霜的守阵弟子伸出手。“开闸可以，半季阵石。”";
        buy(
          "settlePost",
          has("scar") ? "重铸断旗，独承余震" : "换回半季阵位",
          32000,
          3,
          "解除压阵，仍须争神石",
          () => {
            p.mark("lostWatch");
            p.b.last = "第五桩松开了。";
          },
        );
      }
      if (has("scaleTaken") && !has("rebuttal"))
        add("restoreSword", "交还半张剑图", "归窍减弱，阙行舟撤去封剑", () => {
          v.marks = v.marks.filter((x) => x !== "scaleTaken");
          p.mark("scaleShared", "rebuttal");
          p.b.last = "界桩上的封剑轻轻一松，剑锋朝外。";
        });
      if (!shut)
        fight(
          "stone",
          "挑战守闸者，取神石",
          shen ? "沈渡虚" : "守闸印灵",
          (has("shame") || has("pilot") || has("scar")) && !has("lostWatch")
            ? (shen ? [630,832] : 832)
            : (shen ? [543,745] : 745),
          shen ? 80 : 77,
          (w) =>
            gate(
              w
                ? "神石认主，旧闸失去一锚。"
                : "神石留在闸上。你记下了五处落点。",
              w ? "sharp" : "saved",
            ),
          (has("shame") || has("pilot") || has("scar")) && !has("lostWatch")
            ? "阵脚未解，守阵更强 · 败则失石"
            : "败则失石，仍可定标",
          shen ? "human" : "array",
        );
      add("anchor", "留石，护住远岸", "借界闸定标", () =>
        gate("你将神石按回闸中。五道投影同时落定，远岸泉声渐稳。", "saved", "gaveStone"),
      );
      break;
    }
    case "late": {
      show(
        "一身修为 · 如何过门",
        "门缝只容一道神念穿过。要带着整个人过去，须先拿一重小界试自己的法。",
        "half-gate",
        "",
        "grand-ruins",
      );
      const paths: [Exclude<Path, "none">, string, boolean, string][] = [
        [
          "force",
          "以力破界",
          has("iron") || has("flame"),
          "淬本命真火，强裂界壁",
        ],
        [
          "earth",
          "借天地势",
          has("atlas") || has("sharp"),
          "以星位入阵，借脉定标",
        ],
        [
          "mind",
          "神魂渡虚",
          has("crystal") || has("joined"),
          "留一道归念，护住元婴",
        ],
      ];
      // Only the first opening can use the five impressions just taken at the
      // gate. Changing paths after a failed trial still costs fresh materials.
      const nativePath = ({ blade: "force", spring: "mind", breath: "earth" } as const)[p.main];
      for (const [id, text, owned, hint] of paths) {
        const enter = (trace = "") => {
          v.destiny = id;
          v.relic = "none";
          v.power = 1800;
          go("half", trace + "小界裂开一线。里面竟是故乡的梨树。");
        };
        buy(id, text, owned ? 48000 : 144000, 12, hint + " · " + pathClue[id], enter);
        if (owned && id === nativePath) {
          if (v.destiny === "none" && v.power >= 1799 && has("open")) {
            const [relic, act, result] = {
              force: [has("iron") ? "界源晶" : "炉火", "分剑刻界", "五道剑痕首尾相接，剑尖破开最后一寸虚空。"],
              earth: [has("sharp") ? "定界神石" : "真星方位", "引脉定界", "你引五脉归一，山根深处传来一声沉响。"],
              mind: [has("crystal") ? "碑中身影" : "第四渡合念之法", "分念生界", "一念守身，一念落地生根，五道投影里长出了同一株树。"],
            }[id];
            add(
              "weaveGate",
              act + " · " + text,
              "借" + relic + "自立小界 · 不耗灵石 · 改道须另备阵材",
              () => {
                enter(result);
                p.b.cue = "discern";
              },
              "",
              24,
            );
          }
          const learned = (s.estate?.art ?? 0) >= 3;
          const price = learned ? 2 : 3;
          add(
            "offerUpper",
            "以上品" + text,
            (learned ? "第三式引阵 · " : "本门旧物引阵 · ") + price + "上品 · " + pathClue[id],
            () => {
              transfer(s, 0, -price);
              enter();
            },
            short(s, 0, price),
            6,
          );
        }
      }
      break;
    }
    case "half":
      show(
        "小界试破",
        v.destiny === "force"
          ? "剑锋过了界，反震沿着手臂往回走。剑尖却粘着一瓣故乡的梨花。"
          : v.destiny === "earth"
            ? "你脚下阵纹亮起，千里外那道泉眼跟着一暗。水面上浮出故乡的梨树。"
            : "母亲在梨树下唤你。你知道那一声早已过去很多年。",
        "pear-orchard",
        "",
        "one-brush",
      );
      fight(
        "testSky",
        v.destiny === "force"
          ? "收回剑锋"
          : v.destiny === "earth"
            ? "移阵出界"
            : "辨清回声",
        "小界心魔",
        v.duel && !v.duel.flow ? 740 : v.destiny === "earth" ? 790 : v.destiny === "mind" ? 690 : 740,
        v.duel && !v.duel.flow ? 75 : v.destiny === "earth" ? 72 : v.destiny === "mind" ? 81 : 75,
        (w) => {
          if (w)
            go(
              "one",
              "小界散去，故乡的梨树也淡了。你合拢手指，掌心还压着一封旧信。",
              "openTrial",
            );
        },
        pathClue[v.destiny] + " · 破开小界，收回最后一念",
        "array",
      );
      next("change", "另择叩门之法", "late", "你收回神念。再开小界，须另备阵材。");
      break;
    case "oldHome":
    case "oldFerry":
    case "oldCourt":
    case "oldHall":
    case "oldRoad":
      homecoming(p);
      break;
    case "one":
      show(
        v.power < 2399 ? "故乡来信 · 梨花一朵" : "故乡 · 最后一张帖",
        v.power < 2399
          ? "旧信上画着故乡的梨树。纸一展开，一朵新摘的梨花落在了你幼时量身高的那道刻痕旁。"
          : has("proofDone")
            ? "少年把纸角攥破了。案上抄帖的范本，落款是桑月。"
            : "刚到山门的少年捏着一张引荐帖，折角里藏着一行被人改过的字。",
        "pear-orchard",
        "",
        "one-brush",
      );
      if (v.power < 2399) train(2399, "windLetter");
      else if (!has("walkedHome")) {
        p.frame.story =
          "当年那朵梨花已经干透。旧信上的山路埋在树根下，新铺的青石阶一直通往故乡。" + gateLesson(s);
        next(
          "visitHome",
          "循梨花走一趟旧路",
          "oldHome",
          "故乡的梨树已经高过了屋脊。",
        );
        next(
          "shortHome",
          "留在山门下",
          "one",
          "来人递过一张攥皱的帖子。",
          "walkedHome",
        );
      } else {
        if (!has("taughtChild") && !has("quietChild")) {
          const account = has("tracedDoor") ? "梨树旁的府门拓印" : has("namedFerry")
            ? "槐娘与第四舟"
            : has("handBack")
              ? "山门下那一式"
              : has("proofDone")
                ? "桑月的旧帖"
                : has("lostWen")
                  ? "药庐里没能收回的针"
                  : has("wen")
                    ? "温蘅回针的手势"
                    : has("savedChisel")
                      ? "梨树下的刻痕"
                      : "渡口第一声钟";
          add(
            "writeBack",
            "把" + account + "写在纸背",
            "留给下一个入门的人",
            () => {
              p.mark("taughtChild");
              p.b.last =
                "他看了半晌，把纸角一点点捋平。“前辈，这一行，我能抄一份么？”";
            },
          );
          add("leaveSpace", "将笔交给他", "留一面空白", () => {
            p.mark("quietChild");
            p.b.last = "少年提起笔，墨在纸上晕成一个小小的圆。";
          });
        } else
          p.frame.story = has("quietChild")
            ? "少年吹了吹纸上的墨。“等我从山上回来，再把后头写完。”"
            : "他把抄好的那一份叠了两折，郑重地放进怀里。";
        p.frame.story += "帖子下，最后一缕分念牵着江上药舟的倒影。";
        add("sign", "替他折好纸角，落印", "收念归一", () => {
          v.power = 2400;
          go(
            v.bond !== "su" && su ? "separateTide" : "gate",
            "印落，万念归一。药舟穿过云影，江上天门重现。当年从船头仰望的石阶，已在你脚下。",
            "returnFire",
          );
        });
      }
      break;
    case "gate":
      if (s.age < ascensionAge) {
        show("六百载归一","门上只有半道影子。再收一回分念，让它走回你脚下。","half-gate");
        add("settleSoul","闭关收念","六百载后神魂方稳 · 归一至六百零一岁",()=>{p.b.last="门上只剩一道清晰的人影。";},"",ascensionAge-s.age);
        add("stay","留界立传","先看归山后的去处",()=>go("stayConfirm"));
        break;
      }
      show(
        "天门重现",
        "你抬起脚，第一阶才亮起来。三关共用一口气，推演的阵势每过一关散去一重。" + wardHint(s, "split") + "。",
        "sky-breach",
        "",
        "sky-reply",
      );
      if (married && !has("qinLed") && !has("qinShared") && !has("qinStayed")) {
        show(
          "天门下 · 两柄器",
          has("qinThunder") || has("bladePlan")
            ? "听雪在门外响了一声。照晚按着刀鞘。“我能先走了。你若赶得上，门外也能同炉。”"
            : "照晚把钥匙放到桌上。“这把炉我还要守些年。门开这一回，你怎么打算？”",
          "forge-terrace",
          "秦照晚",
          "one-brush",
        );
        next(
          "keepForge",
          "留给她一炉，先去试门",
          "gate",
          "她捏了捏你的指尖。“好。往后别再说路过了。”",
          "qinStayed",
        );
        if (canReach && (has("qinThunder") || has("bladePlan")))
          add(
            "lead",
            "护她先行",
            "她自备阵材，失手可能留界",
            () => beginPassage(p, "first"),
            v.funds.qin < 24000 ? "她的阵石还不够" : "",
          );
        if (v.bladeTrial && !v.bladeTrial.formed && v.bladeTrial.attempts < 12)
          add(
            "waitBlade",
            "在炉前等她再试",
            "等到下一炉，封炉期间仍耗寿元",
            () => {
              p.b.last = "风箱起落，炉边的雪又积了一层。";
            },
            "",
            Math.max(1, v.bladeTrial.due - s.month),
          );
        if (
          (!v.bladeTrial || v.bladeTrial.formed) &&
          (has("qinThunder") ||
            has("bladePlan") ||
            has("splitFire") ||
            has("stoveHome"))
        )
          buy(
            "pairGate",
            "以两柄本命器同开一炉",
            96000,
            6,
            "各渡自己的天关",
            () =>
              go(
                "gate",
                "你把火引到她刀背上，她把另一把炉钥还给你。",
                "qinShared",
              ),
          );
        break;
      }
      if (wife && has("teachMap") && has("sharp") && !has("sentChart"))
        add("sendChart", "将定界神石留给婉宁", "自己少一重定标", () => {
          v.marks = v.marks.filter((k) => k !== "sharp");
          p.mark("sentChart");
          p.b.last = "她把石头攥在手里。“下一回，换我去找你。”";
        });
      if (
        wife &&
        has("suLearn") &&
        !has("jointSky") &&
        !has("teachMap") &&
        !has("firstSu") &&
        !has("suStayed") &&
        has("sharp")
      )
        add(
          "suFirst",
          "以定界神石为婉宁定标",
          "送她先行，神石不再为你所用",
          () => {
            v.marks = v.marks.filter((k) => k !== "sharp");
            p.mark("starGift");
            beginPassage(p, "first");
          },
          v.funds.su < 24000 ? "婉宁还缺阵石" : "",
        );
      next(
        "knock",
        "循裂隙叩门",
        "split",
        "三重天关，先裂界壁。",
        "knock",
        "slowSky",
      );
      {
        const earth = canChannelThunder(v.marks);
        const guide = earth
          ? "界骨承震，雷脊引电。三关各蓄雷两合，第三合雷落破敌，护婴时还可回气。"
          : has("twinPlate")
            ? "双盘相错，反震落在了两盘之间。"
            : "";
        add(
          "rush",
          earth ? "以界骨接雷脊，强攻界壁" : "强攻界壁",
          guide ? "裂界占先 · " + guide : "裂界占先，反震带入护婴",
          () =>
            go(
              "split",
              "剑光先入界。" + (guide || "反震还悬在头顶。"),
              "rushSky",
              "knock",
            ),
        );
      }
      add("stay", "留界立传", "先看归山后的去处", () => go("stayConfirm"));
      break;
    case "stayConfirm":
      show("归山之前","天门仍开着。若在行卷落款，此生便留在人间，再不叩门。","pear-orchard","","one-brush");
      add("confirmStay","在行卷落款，长留人间","此生止于人界，收卷后不能反悔",()=>end("stay"));
      add("backGate","搁笔，再看天门","保留原有准备",()=>go("gate","纸上的最后一行还空着。"));
      break;
    case "navigate": {
      const { periods, target, choices, hand } = tidalClock(s.seed);
      const guide =
        has("sky-starSea") || has("lesson-chime") || has("jointSky");
      show(
        "定标 · 三潮合一",
        "三盏灯同时从零起，每息进一格，满三、四、五格各归零。真星过境时，三灯依次停在 " +
          target.join("、") +
          " 格。错认会伤脉。",
        "hanging-sea",
        "",
        "split-echo",
      );
      if (has("starPlate") || has("sharp") || has("sky-lastStep"))
        next(
          "lockStar",
          has("sharp")
            ? "以定界神石定锚"
            : has("starPlate")
              ? "以回星盘定锚"
              : "循青木香认星",
          "mark",
          "真星越过三灯，门外有一缕青木香。",
          "starTrue",
          "choseStar",
        );
      choices.forEach((n, i) => {
        const readings = hand(n),
          wrong = target.findIndex((v, j) => v !== readings[j]);
        const a = add(
          "align" + n,
          "试灯 · 第 " + n + " 息",
          guide ? "已有星图 · 灯位 " + readings.join("、") : "只看灯位，另按定标",
          () => {
            p.b.cue = wrong === -1 ? "vault-bronze" : "failure";
            if (wrong === -1)
              go(
                "mark",
                "三盏灯同时落到刻痕上。水面翻转，真星升起。",
                "starTrue",
              );
            else {
              s.injury = Math.min(6, s.injury + 1);
              go(
                "mark",
                "第 " +
                  (wrong + 1) +
                  " 盏灯每 " +
                  periods[wrong] +
                  " 息一周，此刻在 " +
                  readings[wrong] +
                  " 格。假影划破手背，血滴照出了归路。",
                "starMiss",
              );
            }
          },
        );
        a.point = [18 + 16 * i, i % 2 ? 45 : 61];
      });
      break;
    }
    case "split":
    case "protect":
    case "mark": {
      const k = v.scene;
      const [title, text, id, to] = (
        {
          split: [
            "裂界",
            has("iron")
              ? "界壁从身后猛地合拢。器心的界源晶一震，替你接下了倒卷的锋芒。"
              : "锋芒越过门槛，界壁从身后重新合拢。",
            "斩出第二道缝",
            "protect",
          ],
          protect: [
            "护婴",
            has("qinThunder") && !has("qinLed") && !has("qinScald") && married
              ? "听雪的火纹从界外翻转，反震在婴身前裂开。"
              : "元婴已经离体。身后传来无数声呼唤。",
            "收回失念",
            "navigate",
          ],
          mark: [
            "定标",
            "真星与水中倒影同时升起。门后的风第一次吹到脸上。",
            "认准真星",
            "beyond",
          ],
        } as const
      )[k];
      show(
        "天关 · " + title,
        text +
          (k === "split" && has("sky-skyWall")
            ? " 阵脚里那一寸界骨，替你接住了罡风。"
            : k === "protect" && has("graftHome")
              ? " 眉心忽然一凉。故乡的第一朵梨花，正迎着劫雷开。"
              : k === "protect" && has("sky-headwater")
                ? " 当年送还人界的那滴水，顺着心脉流了回来。"
                : k === "mark" && has("sky-starSea")
                  ? " 悬海深处那一点星光钉住了倒影。前两合可照见来路。"
                : k === "mark" && has("starPlate")
                  ? " 回星墟带出的主盘指向了真星。"
                  : ""),

        k === "split"
          ? "sky-fault"
          : k === "protect"
            ? "hanging-sea"
            : "last-threshold",
        title + "关",
        "heavens-close",
      );
      fight(
        k,
        id,
        title + "关",
        gateForce(k).hp,
        gateForce(k).attack,
        (w) => {
          if (w)
            go(
              to,
              k === "mark"
                ? "门槛外，星河近得伸手可触。"
                : title + "已过。石阶又亮了一层。",
              k === "split"
                ? "splitDone"
                : k === "protect"
                  ? "protectDone"
                  : "markDone",
            );
        },
        (v.residual ? "承前关余势 " + v.residual + " · " : "") + pathClue[v.destiny] + " · 失手可重整或传法",
        "array",
      );
      if (v.tries)
        add("retireGate", "失门归山，传下此法", "放弃飞升，就此收卷", () => {
          p.mark("missedGate");
          end("teach");
        });
      break;
    }
    case "otherGate": {
      const r = v.passage;
      if (r) {
        const blade = r.wife === "qin",
          title = crossings[r.step]![1];
        show(
          title + " · 回望",
          blade
            ? "听雪的刀锋在颤。“松手！这一下要是接不住，你也得受伤。”"
            : r.mode === "independent"
              ? "苏婉宁抵住碎裂的潮线。“别跟过来！你还有自己的关要过。”"
              : "潮图被撕成两半。婉宁用指尖抵住裂口。“夫君，我听得见。别再往前了。”",
          "last-threshold",
          blade ? "秦照晚" : "苏婉宁",
          "heavens-close",
        );
        fight(
          "extend",
          blade ? "回身托住听雪" : "接回她那半张图",
          title,
          792,
          81,
          (w) => {
            if (w) {
              r.helped = true;
              cleared(p);
            } else separated(p);
          },
          "只能接应一次，余关仍由她自己闯",
          "array",
        );
        add(
          "waitYears",
          "留一缕归念",
          r.mode !== "together" ? "她暂留人间，你仍可叩门" : "各走各的路",
          () => separated(p),
        );
        break;
      }
      const blade = has("qinShared");
      show(
        "门外 · 另一道天关",
        blade
          ? "听雪卡在两界之间。“手松开！这条缝合上，你也得跟我回去。”"
          : "潮图湿了一半。婉宁抬手擦去你这一岸的水线。“夫君，先站稳，别回头。”",
        "last-threshold",
        blade ? "秦照晚" : "苏婉宁",
        "heavens-close",
      );
      fight(
        "extend",
        blade ? "回身托住听雪" : "接回她那半张图",
        "裂界关",
        792,
        81,
        (w) =>
          go(
            "beyond",
            w
              ? "她握住你的手，跨过了最后一道缝。"
              : "界壁合上，门的另一侧轻轻响了一下。",
            w ? (blade ? "qinCross" : "suCross") : "loneStep",
          ),
        "只此一次，退败则分隔两界",
        "array",
      );
      next(
        "waitYears",
        "留一缕归念，各走各的路",
        "beyond",
        "那一缕神念落在她手心。",
        "loneStep",
      );
      break;
    }
    case "beyond":
      show(
        "最后一步",
        has("loneStep")
          ? (has("qinShared") ? married : wife)
            ? "身旁的石阶空了。那一声告别，隔了许久才传到你耳边。"
            : "石阶上只落了一道影子。"
          : has("qinLed") || has("firstSu")
            ? "门外的第一阶亮了一下。有人在另一边等你。"
            : has("qinShared")
              ? "听雪留在另一道阶前。照晚朝你抬了抬下巴。“走吧，看谁先到。”"
              : married
                ? "照晚伸手。“炉钥给我。这三座山，我还没走够。”"
                : shared
                  ? "门槛两边同时漾起水纹。婉宁挽起袖子。“从这里往前，该我带路了。”"
                  : wife
                    ? "婉宁没有拉住你。她在门这边，轻轻敲了一下。"
                    : has("taughtChild")
                      ? "身后，少年正把你写在纸背的那一行念给同伴听。"
                      : "身后，少年正把一张引荐帖翻过来。纸背还空着。",
        "last-threshold",
        has("loneStep") || has("qinLed") || has("firstSu")
          ? ""
          : married
            ? "秦照晚"
            : wife
              ? "苏婉宁"
              : "",
        "sky-reply",
      );
      // Already through the gate in a legacy save. Keep completed trials and
      // resolve the missing cultivation time through the ordinary world clock.
      if (s.age < ascensionAge)
        add("settleSoul","收回散念，稳住真身","六百载后神魂方稳 · 归一至六百零一岁",()=>{p.b.last="来路与去路终于重合。";},"",ascensionAge-s.age);
      else {
        p.frame.story += "靴底还沾着江泥。下游灯火渐起，传来一声拨桨。";
        add("ascend","踏过天门","飞升，就此收卷",()=>end("ascend"));
      }
      add("teach", "回身授道", "留下手稿，就此收卷", () => end("teach"));
      break;
    case "finish":
      show(
        "青玄行记 · " +
          (v.end === "ascend" ? "飞升" : v.end === "stay" ? "留界" : "传道"),
        s.result,
        v.end === "ascend" ? "evergreen" : "pear-orchard",
        "",
        "sky-reply",
      );
      break;
  }
}

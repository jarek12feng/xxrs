import type { Page } from "../high-realms/page";
import { lives } from "../timeline/cultivators";
import { headName } from "./head";
import { done, hasAct } from "./record";
import { wenEnd } from "./lifetime";

// A visit occupies its own beat within the existing stop. Completing it returns
// to the original choices without rerunning the homecoming film or the fight.
export function visitTutor(p: Page) {
  const { s, b, add, show } = p;
  if (s.journey.branch === "none" || hasAct(s, "farewellTutor")) return;
  const sword = s.journey.branch === "jian",
    alive = sword
      ? s.month < lives.ji.end
      : p.has("wen") && s.month < wenEnd(s);
  const hurt = sword && s.month >= lives.ji.steps.at(-1)![0] * 12;
  const item = sword ? "剑鞘" : "针囊";
  if (!hasAct(s, "visitTutor")) {
    add(
      "visitTutor",
      alive ? (sword ? "去雪阶见师父" : "替师父收针") : "去取师父的" + item,
      "旧课 · 不误古渡之约",
      () => {
        done(s, "visitTutor");
        b.cue = "reunion";
        b.last = alive
          ? sword
            ? hurt
              ? "季衡伸手去取木剑。剑还没拿稳，你已蹲下身，替他系好靴带。"
              : "你将金丹气息收得干干净净，双手递上木剑。"
            : "“弟子回来了。”你屈膝，温蘅拿针囊垫在你膝下。“地上凉。”"
          : "你在空席前叩了三个头。" + item + "的夹层里，压着一张折旧的纸。";
      },
    );
    return;
  }
  p.list.length = 0;
  if (hasAct(s, "returnForm") || hasAct(s, "keepForm")) {
    show(
      sword ? "雪门 · 临别" : "药庐 · 临别",
      !alive
        ? "纸上墨色早已褪了，末尾两个字还认得清。“珍重。”"
        : sword
          ? hurt
            ? "你扶师父在门槛上坐下。他拍拍你的手。“去吧。别叫我瞧见你回头，不然我还想多留你一会儿。”"
            : "雪落在季衡肩上。“这回你先走。我在后头替你守着。”"
          : "温蘅把针囊里的线头剪下，替你缝住袖上一处破口。“金丹真人也不知道爱惜衣裳。下次回来，叫我少缝两针。”",
      sword ? "snow-gates" : "/scenes/apothecary.jpg",
      alive ? (sword ? "季衡" : "温蘅") : "",
      "shared-tea",
    );
    add(
      "farewellTutor",
      alive ? "再拜辞师" : "收起旧信，拜别师父",
      "回到灯下查旧帖",
      () => {
        done(s, "farewellTutor");
        b.last = sword
          ? "下到最后一级石阶，你才回头看了一眼。"
          : "旧帖贴在袖里，隔着一层布，正好挨着脉门。";
      },
    );
    return;
  }
  const reminder = hasAct(s, "vowGuard")
    ? sword
      ? "“说好替我守后头的。”"
      : "“说好先听那道弱脉的。”"
    : hasAct(s, "vowSeek")
      ? "“你说要走在我前头。”"
      : "";
  show(
    sword ? "雪阶 · 师徒" : "药庐 · 掌心",
    !alive
      ? (sword
          ? "“徒儿，别照着我最后那步走。那年冲关，我急了半步。”纸背留着一串极浅的脚印。"
          : "“这一针，我到老也没敢下。若是你来，先听听自己的脉。”半幅针谱下，留了一行小字。") +
          reminder
      : sword
        ? reminder +
          (hurt
            ? "季衡丹田已裂，扶着你走过雪阶。“我朝前走。你看，身后这一步，该落在哪儿？”"
            : "季衡剑尖忽挑，越过你肩头，直挑身后一盏灯。“我的剑和那盏灯，你接哪个？”")
        : reminder +
          "温蘅把右腕搁到你掌中。针形的旧疤下，两股脉息一强一弱。“今日换你给师父开方。”",
    sword ? "snow-gates" : "/scenes/apothecary.jpg",
    alive ? (sword ? "季衡" : "温蘅") : "",
    "shared-tea",
  );
  add(
    "returnForm",
    sword
      ? alive && !hurt
        ? "回剑护灯，替师父守后"
        : "踏进旧印，补上回身一步"
      : "两指分脉，缓缓托住弱处",
    "留一式给后辈 · 记功二点",
    () => {
      done(s, "returnForm");
      s.journey.contribution += 2;
      b.cue = "reunion";
      b.last = !alive
        ? "你把自己的那一式添在纸背，交给守阁弟子。门里传来一声生涩的“师父”。"
        : sword
          ? hurt
            ? "两串脚印并到一处。季衡把剑鞘系到你腰间。“往后这条路，替我送他们一程。”"
            : "灯焰一歪，又直了。季衡笑得直咳。“我就知道，背后有你。”"
          : hasAct(s, "vowGuard")
            ? "温蘅把掌心翻过来，手不抖了。“那年说等我老了，你来替我看。倒真叫我等着了。”"
            : "脉息渐平。温蘅捏了捏你的手指。“这一针，我得跟你学。慢些，再来一回。”";
    },
  );
  add(
    "keepForm",
    sword ? "把半步收进自己的剑里" : "以自身试演末针",
    "自演破境一式 · 下场推演加一",
    () => {
      done(s, "keepForm");
      p.v.focus++;
      b.cue = "discern";
      b.last = alive
        ? sword
          ? "剑锋停在半寸外。季衡解下断绳。“我没走过的地方，替我去看看。”"
          : "温蘅按在你腕上的手一点点松开。“原来如此。回头，把这一路也写给我。”"
        : "纸角还留着旧日的指印。你把自己的指尖按上去，恰好合住。";
    },
    p.v.focus >= 4 ? "推演已足" : "",
  );
}

export function homeAudience(p: Page) {
  const { s, b, v, show, add } = p,
    local = s.journey.branch !== "none";
  if (hasAct(s, "farewellHall")) return;
  if (!hasAct(s, "returnHall")) {
    add(
      "returnHall",
      local ? "分念回青岳，受山门礼" : "应青岳之邀，分念登山",
      "神念赴会 · 不耗年月，不改任职",
      () => {
        done(s, "returnHall");
        b.cue = "reunion";
        b.last = local
          ? "山门大开。两列弟子收剑俯身。“恭迎老祖归山！”你认出当年领剑符的那级石阶。"
          : "山门外，青岳弟子收剑为礼。“恭迎前辈！”你在当年试剑的石阶上落下身来。";
      },
    );
    return;
  }
  p.list.length = 0;
  const passed = local && (hasAct(s, "returnForm") || hasAct(s, "taught"));
  const sword = s.journey.branch === "jian";
  const seal = local && p.has("masterSeal");
  if (hasAct(s, "openPeak") || hasAct(s, "keepPath")) {
    show(
      "青岳宗 · 散席",
      hasAct(s, "openPeak")
        ? "山门外还剩一个布衣少年，正照着地上的影子比画。掌门把门上的禁制又撤去一层。"
        : "孩子把手拢在一起，护住你留下的那缕神念。掌门弯下腰，等他先过了门槛才迈步。",
      "hall",
      headName(s),
      "honoured-guests",
    );
    add("farewellHall", "收回神念", "返回茶席，仍可赴北台", () => {
      done(s, "farewellHall");
      b.last = "千里外山门的钟声，落进了杯中。";
    });
    return;
  }
  show(
    "青岳宗 · 云上设席",
    (passed
      ? sword
        ? "阶下的孩子使出你留下的回身剑，护住了身后的师弟。"
        : "小药童按着师弟的腕子，照你留下的法子数第二道脉。"
      : hasAct(s, "advice")
        ? "丹经又翻到“凝婴”那页。一个孩子踮脚去看。"
        : "山门外挤满了听道的人，最小的孩子踮着脚，还是看不见。") +
      headName(s) +
      (seal
        ? "奉上阵图。“老祖，只消您一印，外山也能听见。”"
        : local
          ? "让出主位。“老祖，今日可要开山门，许山外人同听？”"
          : "下阶相迎。“前辈，门外还有许多散修。能否请您移席？”"),
    "hall",
    headName(s),
    "honoured-guests",
  );
  add(
    "openPeak",
    seal ? "落印开山，传音三峰" : "把讲席搬到外山",
    "弟子与散修同听 · 带走四株灵草",
    () => {
      done(s, "openPeak");
      s.herbs += 4;
      b.cue = "reunion";
      b.last =
        (seal ? "一印落下，三峰同响。" : "你把蒲团搁在山门外。") +
        (passed
          ? sword
            ? "孩子拿树枝作剑，把回身那一步教给了山外人。"
            : "小药童拉过一个散修的手。“你摸，这儿还跳着一下。”"
          : "那孩子第一个挤到跟前。") +
        "散席后，蒲团上留着四株沾露的灵草。";
    },
  );
  add(
    "keepPath",
    "走下主位，亲演一次碎丹",
    "给孩子留一缕演法神念 · 推演加一",
    () => {
      done(s, "keepPath");
      v.focus++;
      b.cue = "discern";
      b.last =
        "金光裂开，孩子一把抓住你的袖口。小小的元婴在他手背上睁开了眼。“瞧，最怕的就是这一息。”";
    },
    v.focus >= 4 ? "推演已足" : "",
  );
}

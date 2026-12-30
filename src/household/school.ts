import type { State } from "../world";
import { wenEnd } from "./lifetime";
import { lives } from "../timeline/cultivators";
import { teachingPost } from "../recognition/mentors";
import { techniques } from "../techniques/catalog";
import { grantTechnique } from "../techniques";
import { done, hasAct, type Act } from "./record";

type Add = (
  id: string,
  text: string,
  hint: string,
  run: () => void,
  blocked?: string,
  months?: number,
) => { section?: string; side?: boolean };
export function schoolTitle(s: State) {
  const j = s.journey,
    m = s.high?.marks ?? [],
    d = s.estate?.history?.duty;
  const member = j.branch !== "none";
  const sect = member
    ? (j.branch === "jian" ? "剑院" : "丹堂") +
      (s.realm === 0
        ? j.rank
          ? "外门弟子"
          : "记名弟子"
        : s.realm === 1
          ? "内门弟子"
          : s.realm === 2
            ? "金丹真人"
            : "元婴老祖")
    : m.includes("sectSeat")
      ? "澄渊宗外海别院"
      : d === "elder"
        ? "澄渊宗"
        : "散修";
  return [
    sect,
    m.includes("masterSeal") ? (member ? "本脉掌印" : "别院掌印") : "",
    d === "elder"
      ? "澄渊长老"
      : d === "guest"
        ? "衡璇客卿"
        : d === "home"
          ? "自辟道场"
          : d === "free"
            ? "独行山海"
            : "",
    member && j.rank
      ? "已受" + (j.branch === "dan" ? "双流养息诀" : "太白剑经")
      : "",
    member ? "历练" + j.duties + "回 · 可用贡献" + j.contribution : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function teacher(s: State) {
  const k = s.journey.branch;
  if (k === "none" || teachingPost(s, k).successor) return "";
  return k === "dan" ? "温蘅" : "季衡";
}
export function schoolWords(s: State) {
  const j = s.journey,
    sword = j.branch === "jian",
    t = teacher(s);
  if (j.branch === "none") return schoolTitle(s);
  if (hasAct(s, "err") && !hasAct(s, "repaired"))
    return sword
      ? "地上第二排脚印被剑风削去了一半。剑鞘横过来，挡在空处。"
      : "第一缕药气刚过掌心，病人的指尖却更冷了。铜针还在发颤。";
  if (!hasAct(s, "test"))
    return (
      (t ? t + "　" : "旧课图上，") +
      (sword
        ? "“你看，雪上有两行脚印。你若只管向前，后面那人拿什么挡剑？”"
        : "“寒毒在往外走，腕上却有两道脉。你听，后头这道弱得很。”")
    );
  if (!s.high && !hasAct(s, "vowGuard") && !hasAct(s, "vowSeek"))
    return (
      (t ? t + "　" : "师父在卷上写道，") +
      "“假如有一日，你的修为越过我了，你想拿它做什么？”"
    );
  if (!t) {
    const gone = sword
      ? s.month >= lives.ji.end
      : s.high?.marks.includes("lostWen") || s.month >= wenEnd(s);
    if (gone)
      return sword
        ? "季衡的剑鞘悬在梁上。新弟子站在雪里，一遍遍踩着他留下的回身步。"
        : "针囊里还剩一段褪色的青线。末页上那句“别下重手”，字迹一年比一年浅。";
    return sword
      ? "季衡从雪脊送回半截断绳。纸上只有一式，剑尖向后。"
      : "守炉弟子展开旧方。温蘅在最后一行旁添了一行小字。“当年你替我护下的那道脉，还跳着。”";
  }
  if (j.rank)
    return sword
      ? "季衡　“再来。这一回，我站你身后。”"
      : "温蘅　“这炉药你来开方。我坐这儿，给你看火。”";
  return sword
    ? "季衡把木剑换到左手。“好。接下来，试着替旁人守一剑。”"
    : "温蘅翻过你的手腕，点了点第二道脉。“记住它。往后开方，多想一想吃药的人。”";
}
export function school(s: State, offer: Add) {
  const j = s.journey,
    b = s.qiJourney.volume!;
  if (j.branch === "none") return;
  const sword = j.branch === "jian",
    hall = sword ? "剑院" : "丹堂",
    art = sword ? "太白剑经" : "双流养息诀",
    senior = s.realm >= 2;
  const add: Add = (...args) => {
    const a = offer(...args);
    a.side = true;
    a.section = "师门";
    return a;
  };
  const has = (k: Act) => hasAct(s, k);
  function merit() {
    j.duties++;
    j.contribution += 2;
    if (s.study < 4) s.study++;
  }
  function say(text: string) {
    b.last = text;
    b.cue = "discern";
  }
  if (has("test") && !has("vowGuard") && !has("vowSeek") && !s.high) {
    const t = teacher(s);
    add(
      "school-guardVow",
      sword ? "答师问 · 愿护身后人" : "答师问 · 愿救最弱一脉",
      "留下答卷，师门存一份",
      () => {
        done(s, "vowGuard");
        say(
          t
            ? sword
              ? "季衡把剑鞘横到你手上。“好。将来有一天，我也要躲到你身后去。”"
              : "温蘅指尖一顿。“等师父老了，手抖了，你也来给我瞧一瞧。”"
            : "答卷折进旧课的夹层，留了一角在外头。",
        );
      },
    );
    add(
      "school-seekVow",
      "答师问 · 想走到师父前头",
      "留下答卷，师门存一份",
      () => {
        done(s, "vowSeek");
        say(
          t
            ? sword
              ? "季衡笑出了声。“好大的口气。走到前头了，记得回身看我一眼。”"
              : "温蘅从针囊里摸出一根空管。“给你留着。等你找到我没见过的那一针。”"
            : "掌卷人将你的答卷夹在师父当年的旧课里。",
        );
      },
    );
  }
  if (!has("gift") && j.branch === "dan" && !s.high)
    add(
      "school-root",
      teacher(s) ? "接下温蘅的参须" : "取出温蘅留下的参须",
      "二贡献 · 结丹后可入园培育紫纹灵参",
      () => {
        done(s, "gift");
        j.contribution -= 2;
        say(
          teacher(s)
            ? "温蘅用湿苔裹住一截枯须。“还剩一道活脉。将来有了药园，替我试试。”"
            : "旧药匣底压着温蘅的字。“只要这一线没断，就还有救。”",
        );
      },
      j.contribution < 2 ? "还需二贡献" : "",
    );
  if (!has("test")) {
    const missed = has("err");
    add(
      "school-guard",
      sword ? "回剑遮住第二行脚印" : "托住弱脉，再引寒气",
      "循迹解旧课 · 贡献二 · 三月",
      () => {
        merit();
        done(s, "test");
        if (missed) done(s, "repaired");
        say(
          sword
            ? "两声剑响合成一声。身后那双鞋，稳稳落在雪上。"
            : "你分出一缕真气。针尾微微一震，指尖暖了。",
        );
      },
      "",
      3,
    );
    if (!missed)
      add(
        "school-rush",
        sword ? "抢先刺穿前方剑影" : "一气拔尽寒毒",
        "试演一月 · 看清余势",
        () => {
          done(s, "err");
          say(
            sword
              ? "前影碎裂。第二剑却穿过了你的衣袖，直指身后。"
              : "寒气散去，弱脉也跟着沉了下去。你收回针，重新搭腕。",
          );
        },
        "",
        1,
      );
  }
  if (!j.rank) {
    if (j.duties < 3 || j.contribution < 6 || s.study < 2) {
      const tasks = sword
        ? ["校演护山剑阵", "替同门拆解雪线残剑", "带后辈试回身剑"]
        : ["辨炉底残药", "续合两张护脉方", "为后辈演示双流火"];
      const n = j.duties % 3;
      add(
        "school-practice",
        tasks[n]!,
        [
          j.duties < 3 && "尚缺历练" + (3 - j.duties) + "回",
          j.contribution < 6 && "尚缺贡献" + (6 - j.contribution),
          s.study < 2 && "尚缺心得" + (2 - s.study),
          "记功二点" + (s.study < 4 ? "，心得加一" : ""),
        ]
          .filter(Boolean)
          .join(" · "),
        () => {
          merit();
          say(
            (sword
              ? [
                  "旧阵露出半步空隙。你移了一根剑桩。",
                  "你用剑鞘比过断口，三道剑光终于接上了。",
                  "小弟子赶上来，把第二柄木剑塞给了你。",
                ]
              : [
                  "你从灰底拣出一截未焦的药根。",
                  "两页残方沿着针孔合拢了。",
                  "两股炉烟交错而过。守火的弟子这才松开手。",
                ])[n]! +
              " " +
              hall +
              "记功二点。",
          );
        },
        "",
        6,
      );
    } else if (!j.mentor)
      add(
        "school-vocation",
        senior ? "重开当年的内门旧卷" : "持内门玉牌叩传功阁",
        "请开本脉真传 · 不耗贡献",
        () => {
          j.mentor = true;
          say(
            senior
              ? "掌卷人捧出一只旧匣。“前辈，您的名字还在当年的内门册上。”"
              : "阁门应声而开。案上的玉简正映着你的名字。",
          );
        },
      );
    else
      add(
        "school-teach",
        "参悟" + hall + "真传 · " + art,
        "六贡献 · " + (sword ? "听松守后合剑" : "长春辨后运转双流"),
        () => {
          j.rank = 1;
          j.contribution -= 6;
          const id = sword ? "blade" : "spring";
          grantTechnique(s, id);
          s.growth.training[id] = Math.max(1, s.growth.training[id]);
          say(
            art +
              "已入卷。" +
              (j.main === id
                ? "可在下场试招。"
                : "须主修" + techniques[id].name + "方能出招。"),
          );
        },
        "",
        3,
      );
  }
  if (has("test") && !has("lesson"))
    add(
      "school-lesson",
      sword ? "循旧剑痕再走一遍" : "将自己的手腕搁上脉枕",
      "请益 · 二贡献 · 主修研修一层",
      () => {
        done(s, "lesson");
        j.contribution -= 2;
        s.growth.training[j.main!]++;
        say(
          sword
            ? "凿痕在石阶尽头折了回来。你收剑，衣袖正好拂过第一道剑痕。"
            : "两股真气相随，一股收，一股放。你头一回摸清了自己的第二道脉。",
        );
      },
      j.contribution < 2
        ? "还需二贡献"
        : s.growth.training[j.main!] >= 2
          ? "此课已通"
          : "",
      2,
    );
  if (j.rank && !has("taught"))
    add(
      "school-retell",
      sword ? "替同门留一式守剑" : "为药庐留一张温方",
      "授业三月 · 记功二点",
      () => {
        done(s, "taught");
        merit();
        say(
          sword
            ? "演武台多出一排小脚印，步子虽短，回身却稳。"
            : "药童把这味药抄了两遍。一份送到渡口，一份压在脉枕下。",
        );
      },
      "",
      3,
    );
  if (!has("writ"))
    add(
      "school-writ",
      "请领一枚探府玉符",
      "二贡献 · 入秘境可循符勘明一处异象",
      () => {
        done(s, "writ");
        j.contribution -= 2;
        say("玉符中封着一线青光。照见异象时，捏碎它便能辨路。");
      },
      j.contribution < 2 ? "还需二贡献" : "",
    );
  if (!has("array"))
    add(
      "school-array",
      "借静室行气",
      "二贡献 · 两月养伤、取二草",
      () => {
        done(s, "array");
        j.contribution -= 2;
        s.injury = 0;
        s.herbs += 2;
        say("石门重开。案上多出两包药，肩头的痛也散了。");
      },
      j.contribution < 2 ? "还需二贡献" : "",
      2,
    );
}

import { canPromise } from "../relationships/replies";
import { warning } from "../proof-chronicle/volume-vows";
import {
  beats,
  breaches,
  cliffDebt,
  dispute,
  flow,
  kept,
  parting,
  rescued,
} from "../foundation-journey/tide-cliff/record";
import {
  gateSkill,
  gateSkills,
} from "../foundation-journey/tide-cliff/preparation";
import { bankFor, late } from "../foundation-journey/moon/record";
import type { Page } from "./page";
import { holdsMirror } from "./mirror";

export function tide(p: Page) {
  const { v, s, q, add, go, f, show, cost, pay, fight, won } = p;
  const c = q.cliff!,
    m = q.moon!;
  switch (v.scene) {
    case "invite":
      show(
        "断潮崖 · 久别",
        "旧图接长了三层。苏婉宁" +
          (f.snatch
            ? "递来一张标了价的副图。“这回咱们先讲好。”"
            : "指了指图角两轮月。“我也要结丹了。月华，我不会让你。”"),
        "reunion-courtyard",
        "苏婉宁",
      );
      for (const word of ["wait", "race"] as const)
        add(
          word,
          word === "wait" ? "系上腕绳，先接她" : "各凭本事争先",
          word === "wait" ? "许下先接绳的约" : "不许接绳之诺",
          () => {
            q.location = "frontier";
            q.reunion = true;
            q.whereabouts = "returned";
            q.heroine.expedition = true;
            q.cliff = { word, rival: dispute(s), ledger: true, rubbing: true };
            go("threshold", "头上悬湖，水中只有一轮月亮。", "water-drop");
          },
          "",
          2,
        );
      add("skip", "让她先探", "放弃折潮诀与沉月台 · 若缺导脉法，日后可再探雪岭", () => {
        q.reunion = true;
        q.whereabouts = "returned";
        go("meet", "她独自掠过石阶。几日后，诸宗的名帖追上了你。");
      });
      break;
    case "threshold": {
      const mirror = holdsMirror(s);
      show(
        "双月悬湖 · 第一签",
        f.mirror
          ? "石珠没入无影的石阶，连水声也没有。苏婉宁垂下量脉尺，尺尖一晃。" +
              (flow(s) === "ebb"
                ? "潮退时，下闸才有倒影。"
                : "潮涨时，上闸才有倒影。")
          : mirror
            ? "照隙镜映出闸底暗槽。苏婉宁把私印贴上镜背。“借这道回流，咱们都能省下阵资。”"
            : "石阶一明一暗。苏婉宁拿出自己的私印。“两印合署，阵资各出一半。你肯跟我走哪边？”",
        "cliff",
        "苏婉宁",
      );
      if (!f.mirror)
        add("probe", "投石珠验影", "看准潮向，可合署定闸", () => {
          f.mirror = true;
          go("threshold", "你收回飞剑，让石珠先走。", "water-drop");
        });
      for (const [k, label, n] of [
        [
          "amendSeal",
          mirror ? "御照隙镜合印" : "合署分阵资",
          mirror ? 0 : Math.max(f.snatch ? 180 : 100, 200 - v.cash.su),
        ],
        ["pass", f.saved ? "借叶照的边路" : "独付阵资", f.saved ? 0 : 160],
        ["tamper", "剪去她的印，冒领头签", 0],
      ] as const) {
        add(
          k,
          label,
          k === "tamper"
            ? "省去灵石，她会看见缺口"+warning(s,"seal")
            : (mirror && k === "amendSeal" ? "两人皆免阵资" : n + " 石") +
              (k === "amendSeal" ? " · 可多撑一息" : ""),
          () => {
            pay(n);
            if (k === "amendSeal") {
              const paid = mirror ? 0 : Math.min(v.cash.su, 200 - n);
              v.cash.su -= paid;
              v.cash.hall += paid;
              c.spring = true;
            }
            if (k === "tamper") f.cut = true;
            c.entry = k;
            go(
              "cliff",
              k === "tamper"
                ? "她看见你手里的半枚印，默默收回了盘。"
                : mirror && k === "amendSeal"
                  ? "镜背水线亮起，两枚私印悬在闸上。执锚鼍将转动闸轴，镜中潮向未改。"
                  : "贺崇也到了。执锚鼍将忽然转动了闸轴。",
              "stone-echo",
            );
          },
          k === "amendSeal" && !f.mirror ? "先验倒影" : cost(n),
        );
      }
      break;
    }
    case "cliff": {
      let skill = gateSkill(s);
      if (!skill && f.pan && !f.cut) skill = "disc";
      if (!skill && f.saved) skill = "ally";
      const use = c.entry === "amendSeal" && skill;
      show(
        "断潮闸 · 锚声",
        use
          ? gateSkills[use] + "记住石珠入水时的潮向。"
          : "鼍将拖起铁锚，石柱上的旧裂纹里渗出了水。" +
              (c.entry === "amendSeal"
                ? "分念定闸需神识十八，也可借通达主修与二阶灵器。"
                : "闸门一落，只余两息。"),
        "cliff",
      );
      for (const k of use ? (["ebb", "rise"] as const) : (["plain"] as const))
        fight(
          k,
          k === "plain"
            ? "迎击鼍将"
            : k === "ebb"
              ? "退潮时定闸"
              : "涨潮时定闸",
          use
            ? "潮向正确可多撑一息" + (skill === "vial" ? " · 耗草二株" : "")
            : "石台将断，先破锚",
          "gateflow",
          (win) => {
            if (!win) return;
            won("frontier", "sluice");
            q.target = "companion";
            q.rescue = 3;
            q.whereabouts = "shelter";
            q.heroine.supplied = true;
            if (k !== "plain" && skill) {
              c.gate = k;
              c.skill = skill;
              if (k === flow(s)) c.held = true;
            }
            go(
              "split",
              "铁锚砸偏，闸轴一响。镜面起裂，腕绳绷紧，石台从脚下断开！",
              "stone-echo",
            );
          },
          skill === "vial" && use ? cost(0, 2) : "",
          () => {
            if (skill === "vial" && use) s.herbs -= 2;
          },
        );
      break;
    }
    case "split": {
      const turns = c.turns ?? [];
      show(
        "石台断裂 · 余 " + (beats(c) - turns.length) + " 息",
        (c.held ? "闸轴暂且停住。" : "潮水倒卷。") +
          (turns.includes("rope") ? "苏婉宁收尺掐诀，压住浪头。" : "苏婉宁将系着腕绳的尺递向你。") +
          (p.b.flags.beltKnot ? "巩砚的腰带结！咬住外扣就能松绳。" : "") +
          (c.word === "wait" && !turns.length ? "你许过她，先接绳。" : "") +
          "一手只能顾一处。",
        "cliff",
        "苏婉宁",
      );
      for (const [k, name, detail] of [
        ["rope", "攥住苏婉宁的腕绳", "保全她的量脉尺"],
        [
          "he",
          "托住贺崇右臂",
          f.cured ? "他能自行卸力" : "伤腕一折，往后只能出左剑",
        ],
        ["scroll", "取折潮诀", "迟一步便沉没"],
      ] as const)
        if (!turns.includes(k))
          add(k, name, detail+(k!=="rope"&&!turns.includes("rope")&&turns.length+1===beats(c)?warning(s,"rope"):""), () => {
            c.turns = [...turns, k];
            if (k === "scroll") f.study = true;
            if (c.turns.length < beats(c)) {
              go("split", name + "。潮水又高一尺。", k === "he" ? "guard" : k === "scroll" ? "discern" : "water-drop");
              return;
            }
            q.rescue = 4;
            q.whereabouts = "rescued";
            won("rescue");
            if (!c.turns.includes("he") && !f.cured) f.scar = true;
            go(
              "letter",
              (!rescued(c)
                ? "苏婉宁折尺自脱，深处那一页图没了。"
                : !kept(c)
                  ? "她接住了你的手，却没再系紧那道结。"
                  : "她从浪里抬头，仍攥着那把尺。") +
                (f.scar
                  ? "贺崇的腕骨响了一声。"
                  : c.turns.includes("he")
                    ? f.closedDebt
                      ? "贺崇反手拉住你。“这只手欠你。战帖我不收。”"
                      : "贺崇攥住你的手，借力上岸。"
                    : "贺崇右手一翻，自行卸了潮力。") +
                (c.turns.includes("scroll") ? "折潮诀还在怀里。" : "古卷沉了。"),
              "water-drop",
            );
          });
      break;
    }
    case "letter":
      show(
        "古道回营 · 还图",
        cliffDebt(s)
          ? "“" +
              breaches(c).join("。") +
              "。”她把缺了角的图搁在石上。“说好的一起署名，还算么？”"
          : "她把湿鞋并在一起烘，指腹上还压着一道绳印。“幸好你接住了。下回，我要从回程那头量起。”",
        "lamp-room",
        "苏婉宁",
      );
      if (cliffDebt(s)) {
        add(
          "reprint",
          "赔药，陪她重印",
          "耗 4 草 · 失信的事仍在",
          () => {
            s.herbs -= 4;
            c.end = "reprint";
            go("heart", "她把新印的图翻过去晾干。");
          },
          cost(0, 4),
        );
        add("silence", "不作解释", "此后只作同道", () => {
          c.end = "silence";
          go("heart", "她剪去了图角并排的两个名字。", "cloth-lift");
        });
      } else
        add("return", "交还旧图", "坐下等她烘干衣袖", () => {
          c.end = "returnMap";
          go(
            "heart",
            "她往身旁让了让。“我把凝露双床那条支脉也添上了。带给柳知微，省一道探根阵。”",
            "reunion",
          );
        });
      break;
    case "heart": {
      const close = canPromise(s);
      show(
        "灯下 · 水图的背面",
        close
          ? "“从前，我打算独自去找第二轮月。”她看着你。“往后闭关再久，你也肯等我出关么？”"
          : "“你要的近路，我画好了。”她收起原图。“右下角，我只写了自己的名字。”",
        "lamp-room",
        "苏婉宁",
      );
      if (close)
        add("yes", "我也有句话，等了好些年", "与她相许，各自求丹", () => {
          s.social.answers.pledge = "yes";
          s.social.bonded = true;
          q.bond = "promised";
          go(
            "moon",
            "她重新系紧了活结。这一次，绳子两头都系在了一起。",
            "reunion",
          );
        });
      add(
        "friends",
        parting(s) ? "收图，告辞" : "来日仍是同道",
        "各自修行",
        () => {
          if (!parting(s)) s.social.answers.pledge = "friends";
          go(
            "moon",
            parting(s)
              ? "你掩上门。身后灯影晃了一下，灭了。"
              : "她举起茶杯。“祝你我都能长生。”",
          );
        },
      );
      if (close)
        add("later", "等我出关再答", "凝丹前，回到灯下答她", () => {
          s.social.answers.pledge = "later";
          go("moon", "她留下一盏小灯。");
        });
      break;
    }
    case "moon":
      show(
        "沉月台 · 水门未启",
        "第二轮月亮浮上潭面。传讯符上写着一行小字。“水门一开，至多六个月，镜心便要易主。”",
        "terrace",
      );
      add("open", "回讯，开启水门", "从此刻起算六个月，出战占一月", () => {
        q.moon = { sent: s.month };
        go("pool", "第一声铃响。", "water-drop");
      });
      add("skip", "封存水图", "放弃月下传法", () => {
        f.late = true;
        go("meet", "潭水合拢。另一道剑光接走镜心，你循钟声赴诸宗会。");
      });
      break;
    case "pool": {
      const n = s.month - m.sent;
      const lost = n >= 6;
      show(
        "沉月台 · " + (lost ? "镜心已失" : n + " / 6 月"),
        (lost
          ? f.scar
            ? "一道陌生剑光取走了镜心。"
            : "贺崇带着镜心御剑而去。"
          : n >= 3
            ? "远处剑光已越过第一层水幕。"
            : "钟声未歇，灵虺还盘在月下。") +
          (lost ? "莲根和拓痕还在。" : "须在届满前得胜，最迟第四月动手。"),
        "terrace",
        !parting(s) && !f.cut && !lost ? "苏婉宁" : "",
      );
      if (!m.lamp)
        add(
          "measure",
          "借灯辨潭影",
          "一月 · 看清灵虺起势",
          () => {
            f.measured = true;
            m.lamp = m.mirror = true;
            go("pool", "灯花倒向无风的一岸。", "water-drop");
          },
          "",
          1,
        );
      fight(
        "dive",
        "潜入月潭",
        n >= 5 ? "来不及夺镜，可寻其他传承" : "击退灵虺，先取一物",
        "moon",
        (win) => {
          if (win) {
            won("moon");
            m.wonAt = s.month;
            m.lotus = true;
            if (late(m, s.month)) f.late = true;
            go("gift", "灵虺退入潭底。只有一息可留痕。", "minor-break");
          }
        },
        "",
        () => {
          m.mirror = m.lamp = true;
          m.bank = bankFor(s);
        },
        1,
      );
      add("skip", "收灯离潭", "让出镜心，赴诸宗会", () => {
        f.late = true;
        go("meet", "身后响起收镜的铃音。");
      });
      break;
    }
    case "gift":
      show(
        "潭底 · 一念留痕",
        late(m, s.month)
          ? "镜心已去，旧光犹在。莲叶上一滴水正往下落。"
          : "你比别的剑光早到一步。镜心与白莲，一触即散。",
        "terrace",
      );
      for (const k of [late(m, s.month) ? "echo" : "edge", "bloom"] as const)
        add(
          k,
          {
            edge: "取镜心 · 照月锋",
            echo: "拓影 · 对影式",
            bloom: "取莲 · 白莲息",
          }[k],
          {
            edge: "第二合守后反击",
            bloom: "第二合辨后转守",
            echo: "第二合守后辨影",
          }[k],
          () => {
            m.prize = k;
            if (k !== "edge") f.late = true;
            go(
              "meet",
              k === "bloom" && !late(m, s.month)
                ? "莲息落入识海。" +
                    (f.scar ? "一道剑光" : "贺崇") +
                    "取走了镜心。"
                : "月华落入识海。诸宗论道的钟声穿过云层。",
              "minor-break",
            );
          },
        );
      break;
  }
}

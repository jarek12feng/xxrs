import {evening} from "../household/evening";
import { requests } from "../household/kin";
import { deepen, plantings } from "../household/grove";
import { names } from "../economy/legacy";
import { active, credit, note } from "../economy/peers/house";
import { inscribe } from "./inscriptions";
import { garden } from "./garden";
import type { Page } from "../high-realms/page";
import { book } from "../economy/market";
import { cash, knows, record, short, transfer } from "../economy/holdings";
import {
  abode,
  build,
  built,
  facilities,
  uses,
  type Facility,
  type Use,
} from "./state";
import { attune, cycle, usableVein, loanLeft, switchingCost } from "./cycles";
import { demand } from "../economy/livelihood";
import { renewalYears } from "../economy/production";

const projects: [Facility, number, number, string][] = [
  ["array", 4000, 0, "引泉行功快一成"],
  ["garden", 6000, 0, "培药入炉、疗伤，长春诀元婴可炼露"],
  ["forge", 0, 1, "重炼少用一枚上品"],
  ["pool", 0, 2, "养锋三年，下一战借剑势，听松元婴可炼煞"],
  ["stars", 0, 3, "省阵石，观星辨第一式，归元元婴可引星"],
  ["ward", 0, 3, "挡住夺脉者的前两击"],
  ["study", 0, 6, "参悟本门第三式，免去一份阵资"],
  ["cavern", 0, 0, "耗一极品镇阵，行功快逾三成"],
];
export function manage(p: Page) {
  const { s, b, v, main } = p,
    a = s.abode,
    add = book(p, "洞府"),
    own = usableVein(s);
  if (
    a?.built.length &&
    !a.surveyed &&
    v.bond === "su" &&
    p.su &&
    active(s, "su")
  ) {
    add(
      "surveyTogether",
      "同婉宁校新图",
      "沿杯底的水线推演 · 下场攻防添一重，只此一回",
      () => {
        a.surveyed = true;
        v.focus++;
        b.cue = "reunion";
        b.last =
          "“夫君，你把手放在渡口。”图上两线潮水碰到指尖，同时折返。“看清了么？下回有人借潮藏剑，就找这道弯。”";
      },
      v.focus >= 4 ? "推演已满，斗法后再来" : "",
    );
  }
  const hst = s.estate?.history;
  if (
    a &&
    built(s, "forge") &&
    p.has("stoveHome") &&
    v.bond === "qin" &&
    !a.firstFire &&
    p.qin &&
    active(s, "qin") &&
    hst?.vessel &&
    hst.furnace <= s.month &&
    hst.vessel !== hst.station &&
    (v.spentTool !== hst.vessel || p.has("toolFixed"))
  ) {
    const tool = names[hst.vessel];
    for (const first of ["saber", "mine"] as const) {
      const saber = first === "saber",
        gain = saber ? 1 : 2;
      add(
        "quench-" + first,
        saber ? "把头火留给听雪" : "先淬" + tool,
        (saber
          ? "交照晚一上品养刀，下场推演添一重"
          : "耗一上品，借头火推演两重") + " · 只能合淬一回",
        () => {
          transfer(s, 0, -1);
          a.firstFire = first;
          v.focus += gain;
          if (saber) credit(s, "qin", 10000);
          note(
            s,
            "qin",
            saber ? "听雪先入火，炉资已收。" : "让出头火，听雪接了第二炉。",
          );
          b.cue = "apothecary-bell";
          b.last = saber
            ? "照晚把听雪横过来。“夫君，看刀背。”刀背上正映着" +
              tool +
              "的破绽。"
            : "“手别松。”她的手覆在你手背上。" +
              tool +
              "出炉时，听雪正好接住最后一线火。";
        },
        v.focus + gain > 4 ? "推演将满，斗法后再来" : short(s, 0, 1),
      );
    }
  }
  inscribe(p);
  const h = (k: Facility) => built(s, k);
  for (const [key, coin, upper, hint] of projects) {
    if (h(key) || (key === "cavern" && (s.realm < 3 || !h("array")))) continue;
    const grade = +(key === "cavern");
    const price = coin ? cash(coin) : upper ? upper + "上品" : "一极品";
    add(
      "build-" + key,
      "建" + facilities[key],
      price +
        " · " +
        hint +
        (key === "array" && s.realm === 2
          ? " · 丹元六百后引泉行功，灵阵" +
            renewalYears(s) +
            "年一续" +
            (a && a.mode !== "rest" ? " · 建成后须改引泉" : "")
          : "") +
        (key === "array" && main === "blade" ? " · 高阶八胜后可御剑引泉" : ""),
      () => {
        transfer(s, -coin, -upper, -grade);
        build(s, key);
        b.last =
          facilities[key] +
          "已成。" +
          (key === "forge" && v.bond === "qin" && active(s, "qin")
            ? "照晚添了一道小炉口，恰容刀身。"
            : key === "stars" && v.bond === "su" && active(s, "su")
              ? "婉宁把新勘的水图压在了砚下。"
              : "山门亮起了一盏灯。");
        if (s.abode!.mode === "rest" && !loanLeft(s)) {
          const use: Use | undefined = (
            {
              array: "train",
              garden: "crop",
              pool: "sword",
              stars: "star",
            } as Partial<Record<Facility, Use>>
          )[key];
          if (use) {
            attune(s, use);
            b.last += " 已引泉" + uses[use] + "。";
          }
        }
      },
      short(s, coin, upper, grade),
      key === "cavern" ? 24 : 6,
    ).price = coin;
  }
  const options: [Use, boolean, string][] = [
    ["crop", h("garden"), "每期一株，满三株停收"],
    [
      "train",
      h("array"),
      h("cavern") ? "行功快三成二" : own ? "行功快两成四" : "行功快一成",
    ],
    ["sword", h("pool"), "下一战首攻破罡"],
    ["star", h("stars"), "下一战识破首式"],
    [
      "sell",
      own &&
        (s.estate?.history?.lots ?? 0) < 3 &&
        !!v.council &&
        v.council.cash[1]! >= 30000,
      "五年得三上品 · 留一念，斗法分心",
    ],
    ["crystal", own && !a?.harvested, "三十年得一极品，须先守住泉眼"],
    ["rest", !!a && a.mode !== "rest", "收回分念，未满期无收益"],
  ];
  for (const [m, ok, hint] of options) {
    if (!ok || m === a?.mode) continue;
    const months = cycle(s, m);
    add(
      "spring-" + m,
      m === "rest" ? "收回灵气" : "引泉" + uses[m],
      (months ? months + "月 · " : "") +
        hint +
        (m === "train" && s.realm === 2
          ? " · 丹元六百后灵阵" + renewalYears(s) + "年一续"
          : "") +
        (m ===
        ({ blade: "sword", breath: "star", spring: "crop" } as const)[main]
          ? " · 蓄成可抵商行委托"
          : "") +
        switchingCost(s),
      () => {
        abode(s);
        attune(s, m);
        b.last =
          m === "rest"
            ? "最后一缕神念回到身边。"
            : "水门一转，泉息全用于" + uses[m] + "。";
      },
      m !== "rest" && loanLeft(s)
        ? "寒泉已借出，余" + loanLeft(s) + "月"
        : m === "crystal" && !knows(s, "guarded")
          ? "先平定泉眼"
          : "",
    );
  }
  if (a?.fruit) {
    const herb = main === "spring" ? 6 : 4;
    add("cropUse", "采药入囊", "取一株换" + herb + "草，伤减一重", () => {
      a.fruit--;
      s.herbs += herb;
      s.injury = Math.max(0, s.injury - 1);
      b.last = "药汁沁入掌心，瘀血渐消。";
    });
    const price = s.realm === 2 ? 1200 : 3600;
    const pair = main === "spring" && s.realm === 2 && demand(s).orders;
    add(
      "cropSell",
      "采一株卖给药行",
      "散卖得" + cash(price) + (pair ? " · 留两株可到集市交货" : ""),
      () => {
        a.fruit--;
        transfer(s, price);
        b.last = "药行连根带泥取走一株，付了" + cash(price) + "。";
      },
    );
  }
  garden(p);
  plantings(p);
  deepen(p);
  requests(p);
  evening(p);
  if (a && h("cavern"))
    add(
      "unseatCavern",
      "撤去洞天阵心",
      "取回一枚极品 · 失去洞天加速",
      () => {
        a.built = a.built.filter((k) => k !== "cavern");
        transfer(s, 0, 0, 1);
        b.last = "云海散去，阵心的一枚极品落回掌中。";
      },
      "",
      12,
    );
  if (v.power >= 1800 && a?.built.length && a.entrusted === "none") {
    for (const who of ["school", "partner", "student"] as const) {
      if (
        who === "partner" &&
        (v.bond === "none" ||
          !active(s, v.bond) ||
          !(v.bond === "su" ? p.su : p.qin))
      )
        continue;
      if (who === "student" && (!v.lives?.student || v.lives.student.passed))
        continue;
      const name =
        who === "school"
          ? "山门"
          : who === "student"
            ? "弟子"
            : v.bond === "su"
              ? "苏婉宁"
              : "秦照晚";
      add(
        "will-" + who,
        "留府给" + name,
        "另留一枚上品养阵 · 临行生效",
        () => {
          transfer(s, 0, -1);
          a.entrusted = who;
          b.last = "你把一枚上品嵌在府印里，封套写下了" + name + "的名字。";
        },
        short(s, 0, 1),
      );
    }
  }
}
// These are regular encounters. They use the same command, enemy and save
// validation paths as the adjacent story fights, including withdrawal.
export function defend(p: Page) {
  const { s, v, b, fight } = p;
  if (
    ![
      "lands",
      "middle",
      "keys",
      "note",
      "one",
      "late",
      "emerge",
      "assembly",
      "seals",
      "test",
      "imprint",
      "heart",
    ].includes(v.scene)
  )
    return;
  if (usableVein(s) && !knows(s, "guarded")) {
    const a = fight(
      "defendSpring",
      "镇住无春泉眼",
      "泉底寒蛟",
      690,
      84,
      (win) => {
        if (win) {
          record(s, "guarded");
          b.last =
            "寒蛟褪下一片鳞。泉底凝晶尚需三十年。此后用洞府出产交货，可多分一枚上品。";
        } else b.last = "泉眼仍在翻涌。先养伤，再来收伏寒蛟。";
      },
      "胜后可引脉三十年凝一枚极品",
      "beast",
    );
    a.section = "洞府";
    a.side = true;
  }
  if (
    s.abode?.built.length &&
    !v.marks.some((k) =>
      ["shadowTaken", "shadowShared", "shadowLost"].includes(k),
    ) &&
    !knows(s, "mirrorWon") &&
    !knows(s, "mirrorLost") &&
    v.power >= 599
  ) {
    if (!s.abode.heard && v.duel?.source !== "homeEcho") {
      book(p, "洞府")(
        "listenDoor",
        "俯身看门下的影子",
        "门外有人用你的声音叫门 · 先别开门",
        () => {
          s.abode!.heard = true;
          b.cue = "stone-echo";
          b.last =
            "你没有动。门下的影子却捡起阵石，朝门槛磕了三下。远处，另有半行经文应声亮起。";
        },
      );
      return;
    }
    const a = fight(
      "homeEcho",
      "推开洞府石门",
      "门外残念",
      s.realm === 3 ? 690 : 430,
      s.realm === 3 ? 80 : 59,
      (win) => {
        record(s, win ? "mirrorWon" : "mirrorLost");
        if (win) {
          transfer(s, 0, s.realm === 3 ? 3 : 1);
          b.last = "影子脱身而去，阵石留在门下。半行残经沿脚印向山外延伸。";
        } else b.last = "残念裹走阵石。门槛上还留着一行朝外的墨脚印。";
      },
      "夺回影下的阵石 · 只此一次，败退失石，残经仍可追索",
      "array",
    );
    a.section = "洞府";
    a.side = true;
  }
}

export function handOver(p: Page) {
  const { s, v } = p;
  const who = s.abode?.entrusted;
  if (!who || who === "none") return "";
  const child = v.lives?.student;
  if (who === "student" && child && !child.passed) {
    child.cash += 10000;
    return " 沈砚舟接过府印。那枚上品，恰好够他再开一炉。";
  }
  if (
    who === "partner" &&
    v.bond !== "none" &&
    active(s, v.bond) &&
    (v.bond === "qin" ? p.qin : v.bond === "su" && p.su)
  ) {
    v.funds[v.bond as "qin" | "su"] += 10000;
    return v.bond === "qin"
      ? " 府印里多了一声刀鸣。照晚把那枚上品留给了听雪。"
      : " 府印背面，婉宁用那枚上品续亮了最后一道水纹。";
  }
  return (
    (who === "school" ? " " : " 府印无人来取，重归山门。") +
    "山门小院里，那枚上品点亮了新弟子的第一座阵。"
  );
}

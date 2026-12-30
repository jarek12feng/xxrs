import { bought, lostUse, past } from "./fortune";
import { history, remember } from "./holdings";
import type { Page } from "../high-realms/page";
import { artifactIds, artifactReady } from "../equipment/control";
import {
  account,
  knows,
  short,
  transfer,
  record,
  refinements,
  type Deed,
  type School,
} from "./holdings";
import { built } from "../abode/state";
import { book } from "./market";
import type { State } from "../world";
import { techniques } from "../equipment/lineage-arts";
import { companions, type Companion } from "../combat";
const insight = [
  [
    "抢攻或破招留痕，积二痕再攻齐发",
    "守后抢攻破招，先添一痕再放剑",
    "两痕分光卸劲，留一痕再战",
    "起手两痕，首剑破招或换势辨对添一痕，三痕尽发卸震",
  ],
  [
    "半势以下转守回气",
    "辨对留种，守时尽数回气卸力",
    "守时以种反震，半势以下破招回气一次",
    "起手留种回气，抢攻破招可催种，逆转生机可保命",
  ],
  [
    "攻后守蓄劲，辨影还劲",
    "换势辨影，借未出战的温养法宝",
    "换势破招叠阵反震卸力，辨影未叠阵时还劲",
    "首合破招起阵，换势辨对叠两层，三层齐发卸力回气",
  ],
];
export const names = {
  tideBlade: "潮纹剑",
  tideSeal: "镇潮印",
  spiritPearl: "定神珠",
};
const lore = {
  tideBlade: ["攻破罡，受创也重", "辨后出剑引雷", "守后出剑化反震"],
  tideSeal: ["守时减创", "对妖与阵压制", "首两合分印护身"],
  spiritPearl: ["辨对虚招追击", "辨后反震", "残血护住识海"],
};
export function heirlooms(s: State) {
  const a = s.estate;
  if (!a) return "";
  return [
    (s.conclave.method === "still" || s.outerSea.method === "clear") &&
      "主修招暂歇 · 行装可换回",
    a.forge?.active && companions[a.forge.active].name,
    a.art && techniques[s.journey.main as School].slice(0, a.art).join("、"),
    ...artifactIds.map(
      (k) =>
        a.runes[k] &&
        names[k] +
          "·" +
          refinements[k][a.runes[k]! - 1] +
          (a.soul === k
            ? past(s, "leaveTool")
              ? "（留府）"
              : "（通灵）"
            : ""),
    ),
    a.history?.vessel &&
      !a.soul &&
      names[a.history.vessel] +
        (past(s, "trueName")
          ? "已醒"
          : " · 养器" +
            Math.floor((s.month - a.history.started) / 12) +
            "年 · " +
            a.history.victories +
            "胜"),
    a.history?.station &&
      names[a.history.station] + "镇脉至" + a.history.until + "月",
    past(s, "reforged") && "本命重炼",
    past(s, "sideBlade") && "兼修剑意留痕",
    past(s, "sideSpring") && "兼修枯木逢春",
    past(s, "sideBreath") && "兼修两仪换位",
    knows(s, "keptRune") && "逆符在匣",
    knows(s, "credit") &&
      !knows(s, "paid") &&
      (knows(s, "brokenWord") ? "失了炉信" : "欠听雪一枚上品"),
  ]
    .filter(Boolean)
    .join("　");
}
export function collect(p: Page, kind: string, source: string) {
  const { s, b, v } = p;
  const reward = (key: Deed, label: string) => {
    if (knows(s, key)) return;
    record(s, key);
    b.last += " 得" + label + "，可留作炼纹或出售。";
  };
  if (s.realm === 2 && kind === "beast") reward("gotIron", "妖骨");
  if (s.realm === 2 && kind === "array" && v.power >= 299)
    reward("gotGrain", "阵髓");
  if (
    s.realm === 3 &&
    ["domain", "marrow", "seize-trialBank", "fourth", "defendSpring"].includes(
      source,
    )
  )
    reward("gotScale", "雷鳞");
}
export function inheritance(p: Page) {
  const { s, b, main, v, has } = p,
    t = book(p, "传承"),
    add = book(p, "旧约"),
    a = s.estate;
  const level = a?.art ?? 0;
  const tips = insight[main === "blade" ? 0 : main === "spring" ? 1 : 2]!;
  const school = techniques[main];
  const proof =
    main === "blade"
      ? has("oldKnife") || has("windTheory")
      : main === "spring"
        ? has("spring") || has("root")
        : has("fordRule") || has("well");
  const gates = [
    knows(s, "seeded") || v.wins >= 2,
    v.power >= 599 || s.realm === 3,
    s.realm === 3 && (proof || bought(s, "scroll") || built(s, "study")),
    s.realm === 3 && v.power >= 1800 && a?.proofs?.includes(main),
  ];
  if (level < 4) {
    const upper = [0, 1, built(s, "study") ? 2 : 4, 0][level]!,
      coin = level ? 0 : knows(s, "seeded") ? 1200 : 3000;
    const fee =
      level === 3 ? "一枚极品" : upper ? upper + "上品" : coin / 100 + "中品";
    const need = gates[level]
      ? short(s, coin, upper, +(level === 3))
      : [
          "需两场胜绩或筑基手艺",
          "须登诸宗会",
          "须元婴亲证本门机缘或建悟道室",
          "先试破小界，胜过碑中身",
        ][level]!;
    t(
      "studyArt",
      "参悟" + school[level],
      (s.conclave.method === "still" || s.outerSea.method === "clear"
        ? "主修招暂歇 · "
        : "") +
        fee +
        " · " +
        tips[level],
      () => {
        transfer(s, -coin, -upper, -(level === 3 ? 1 : 0));
        account(s).art++;
        b.last =
          school[level] +
          "已成。" +
          (s.conclave.method === "still" || s.outerSea.method === "clear"
            ? "先在行装恢复主修招。"
            : "") +
          tips[level] +
          "。" +
          (level ? "石壁上多了一道新痕。" : "第一式，正合当年所学。");
      },
      need,
      [6, 12, 24, 36][level],
    );
  }
  if (v.wins >= 2)
    for (const id of Object.keys(companions) as Companion[]) {
      if (a?.forge?.owned.includes(id)) continue;
      const item = companions[id],
        occupied = !!(a?.forge?.active || s.treasures.rare?.bonded);
      t(
        "forge-" + id,
        "铸" + item.name,
        item.price / 100 +
          "中品" +
          (occupied ? " · 入行装，可换契" : " · 随器结契") +
          "。" +
          item.hint,
        () => {
          transfer(s, -item.price);
          const f = (account(s).forge ??= {
            owned: [],
            active: null,
            charge: 0,
          });
          f.owned.push(id);
          if (!occupied) f.active = id;
          b.last =
            item.name +
            "出炉。" +
            (occupied ? "可在行装换契。" : "已结契。") +
            item.hint;
        },
        short(s, item.price),
        6,
      );
    }
  const parts = [
    ["gotIron", "usedIron", "妖骨", 3600],
    ["gotGrain", "usedGrain", "阵髓", 4800],
    ["gotScale", "usedScale", "雷鳞", 0],
  ] as const;
  for (const [got, used, word, price] of parts) {
    if (knows(s, got) && !knows(s, used))
      t(
        "sell-" + got,
        "卖出" + word,
        (price ? price / 100 + "中品" : "三上品") + " · 不再留作炼纹",
        () => {
          transfer(s, price, price ? 0 : 3);
          record(s, used);
          b.last = word + "被封入别家的炉匣。";
        },
      );
  }
  for (const k of artifactIds) {
    if (
      lostUse(s, k) ||
      !artifactReady(s, k) ||
      (v.spentTool === k && !has("toolFixed"))
    )
      continue;
    const r = a?.runes[k];
    if (!r) {
      for (const [i, name] of refinements[k].entries()) {
        const part =
          parts[i === 1 && k === "tideBlade" ? 2 : k === "tideBlade" ? 0 : 1]!;
        const material = knows(s, part[0]) && !knows(s, part[1]);
        const hearth =
          built(s, "forge") ||
          has("stoveHome") ||
          (has("stars") && !knows(s, "furnaceRent"));
        const ore = bought(s, "ore") && !past(s, "fired") && !material;
        const price = Math.max(
          1,
          (hearth ? 1 : 2) +
            (material || ore ? 0 : 1) -
            Number(k === "tideBlade" && past(s, "forgeHorn")),
        );
        const limit =
          k === "tideBlade" && i === 1 && !material
            ? "需雷鳞"
            : short(s, 0, price);
        t(
          "refine-" + k + i,
          names[k] + " · " + name,
          price +
            "上品" +
            (material ? "与" + part[2] : ore ? "与沉星铁" : "") +
            " · " +
            lore[k][i],
          () => {
            transfer(s, 0, -price);
            if (ore) remember(s, "fired");
            if (material) record(s, part[1]);
            account(s).runes[k] = i + 1;
            b.last =
              "炉中只留下「" +
              name +
              "」一道纹。" +
              (s.treasures.artifacts.includes(k)
                ? "下一战可试。"
                : "御使后方可试招。");
          },
          limit,
          6,
        );
      }
    } else if (!a?.soul && !a?.history?.vessel) {
      const cost = past(s, "yieldFurnace") ? 0 : built(s, "forge") ? 1 : 2;
      t(
        "temper-" + k,
        "以" + names[k] + "为本命",
        (cost ? cost + "上品" : "照晚守炉") + " · 改御此器，养五年并御使两胜",
        () => {
          transfer(s, 0, -cost);
          const h = history(s);
          h.vessel = k;
          h.started = s.month;
          p.equip(k);
          b.last = names[k] + "上多了一点心血。五年、两胜，再听炉中响动。";
        },
        (a?.history?.furnace ?? 0) > s.month
          ? "听雪尚在炉中"
          : short(s, 0, cost),
        6,
      );
    } else if (s.realm === 3 && !a?.soul && a?.history?.vessel === k)
      t(
        "spirit-" + k,
        "为" + names[k] + "点灵",
        "一极品 · " +
          {
            tideBlade: "守或辨后追剑",
            tideSeal: "两合护身，转守分印",
            spiritPearl: "危急时续命一次",
          }[k],
        () => {
          transfer(s, 0, 0, -1);
          account(s).soul = k;
          b.last = "你松开手，" + names[k] + "却向你掌中轻轻一碰。";
        },
        past(s, "trueName") ? short(s, 0, 0, 1) : "养器五年、御使两胜后应炉鸣",
        24,
      );
  }
  if (s.realm !== 3) return;
  if (
    p.qin &&
    has("qinHelp") &&
    !knows(s, "credit") &&
    v.power < 1800 &&
    v.funds.qin >= 34000
  )
    add("borrowQin", "向秦照晚借一枚上品", "十年内还 · 未还会耽搁听雪", () => {
      v.funds.qin -= 10000;
      transfer(s, 0, 1);
      record(s, "credit");
      account(s).due = s.month + 120;
      b.last = "秦照晚把炉钥压在那枚灵石上。“十年。到时候，听雪也得出炉。”";
    });
  if (
    p.qin &&
    knows(s, "credit") &&
    !knows(s, "paid") &&
    !knows(s, "brokenWord")
  )
    add(
      "repayQin",
      "还秦照晚一枚上品",
      "余" + (a!.due - s.month) + "月 · 还清可借刀护婴",
      () => {
        transfer(s, 0, -1);
        record(s, "paid");
        account(s).due = 0;
        v.funds.qin += 10000;
        b.last = "听雪在鞘里一颤。“嗯。赶上了。”";
      },
      short(s, 0, 1),
    );
  if (p.su && !knows(s, "gaveStar") && v.power < 1800)
    add(
      "supportSu",
      v.bond === "su" ? "替婉宁留一份阵资" : "给苏道友备阵石",
      "三上品 · 她自行定标与渡劫",
      () => {
        transfer(s, 0, -3);
        v.funds.su += 30000;
        record(s, "gaveStar");
        b.last =
          v.bond === "su"
            ? "她把两道阵线分开。“你的那份，可也别动。”"
            : "苏婉宁摊开水图。“这一寸星位，留给道友。”";
      },
      short(s, 0, 3),
    );
  const pupil = v.lives?.student;
  if (pupil && !pupil.passed && pupil.stage !== "dead" && !knows(s, "gift"))
    add(
      "givePupil",
      "给弟子留一份丹资",
      "一上品 · 由他择时冲关",
      () => {
        transfer(s, 0, -1);
        pupil.cash += 10000;
        record(s, "gift");
        b.last = "他只取走药囊，躬身拜了三拜。";
      },
      short(s, 0, 1),
    );
  if (v.power >= 1800 && !knows(s, "beacon"))
    t(
      "beacon",
      "另立一道护婴阵",
      "一极品 · 护婴关头抵御反震",
      () => {
        transfer(s, 0, 0, -1);
        record(s, "beacon");
        b.last = "最后一座阵眼点亮。星光贴着元婴落下。";
      },
      short(s, 0, 0, 1),
      12,
    );
}

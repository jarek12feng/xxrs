import {oldSchool} from "../household/record";
import { volumeLoadout } from "../equipment/volume-loadout";
import { herbPreference } from "../combat/herb-hints";
import { attune } from "../abode/cycles";
import { foundationCraft, wage as terms } from "../economy/livelihood";
import { cash, knows } from "../economy/holdings";
import type { Page } from "./page";
import { cultivationProjection } from "../progression/cultivation";
import { harvestMaterials, materialStock } from "../economy/realm";
import type { Scene } from "./state";

export function cultivate(p: Page, target: number, next: Scene, text: string) {
  const { s, v, f, q, go, add, main, pay, cost } = p;
  if (q.cultivation >= target) {
    add("forward", text, "修为已至 " + target, () =>
      go(next, "灵元周行无碍。", "sword-passing"),
    );
    return;
  }
  const bonus =
    65 +
    (f.fast ? 40 : 0) +
    (v.home === main ? 16 : 0) +
    (f.wind ? 10 : 0) +
    (f.array ? 8 : 0) +
    (main === "spring" ? 12 : 0);
  const fee = Math.max(
    50,
    (main === "blade" ? 160 : main === "breath" ? 110 : 90) -
      (knows(s, "seeded") ? 30 : 0),
  );
  let ordinary = 0;
  for (const extra of [0, 28]) {
    const power = bonus + extra;
    const start = s.month;
    const rotation = v.claim?.deal === "shared"
      ? (elapsed:number) => (start+elapsed)%2 ? power-((v.home===main?16:0)+(f.wind?10:0)) : power
      : undefined;
    const { monthsToTarget } = cultivationProjection(s, target, 12, power, rotation);
    const n = monthsToTarget ?? 0;
    if (!extra) ordinary = n;
    const choice = add(
      extra ? "quick" : "practice",
      extra ? "借阵冲关" : "闭关至 " + target,
      (extra ? fee + " 石" + (n && ordinary > n ? " · 省" + (ordinary - n) + "月" : "") + " · " : "") +
        n +
        (rotation ? " 月 · 双月用泉，单月归静室 · " : " 月 · ") +
        (main === "blade"
          ? "磨剑入定"
          : main === "spring"
            ? "生息绵长"
            : "分息归元"),
      () => {
        if (extra) pay(fee);
        delete f.fast;
        if (f.root && !f.herb) {
          f.herb = true;
          harvestMaterials(s, 3);
        }
        go(next, "修为 " + q.cultivation + "。" + text + "。", "minor-break");
      },
      !n ? "寿元不足" : s.injury ? "先调息疗伤" : extra ? cost(fee) : "",
      n,
    );
    choice.practice = power;
    choice.rotation = rotation;
  }
}
// The chamber offers the same yield per two months as a single outing.
// Stop at the first full harvest that covers the recipe. Never light the fire.
export function gather(p: Page, recipe?: number) {
  const { s, b, main, add } = p;
  const yieldPerTrip = main === "spring" ? 4 : 2;
  const missing = recipe === undefined ? yieldPerTrip : recipe - materialStock(s, 1);
  if (missing <= 0) return;
  const trips = Math.ceil(missing / yieldPerTrip);
  const total = trips * yieldPerTrip;
  const months = trips * 2;
  add(
    recipe ? "gatherBrew" : "gather",
    recipe ? "采齐这一炉的灵蕴草" : "采灵蕴草",
    recipe ? "还差 " + missing + " 株 · 可采 " + total + " 株 · 回来再开炉" : "凝丹辅药 " + total + " 株",
    () => {
      harvestMaterials(s, total);
      b.last = recipe ? "药篓搁在炉边。灵蕴草已够一炉，芝心还封在匣中。" : "灵蕴草已封存。";
    },
    recipe && s.limit - s.age <= months ? "余寿不足，来不及采齐" : "",
    months,
  );
}

export function commissionWork(p: Page, plan?: { fee: number; purpose: string }) {
  const { s, v, main, add, earn, go } = p;
  const wage = terms(s).amount + (knows(s, "seeded") ? 18 : 0);
  const job = main === "blade" ? "斩除矿脉剑煞" : main === "breath" ? "疏引阵脉" : "催熟药田";
  const missing = plan ? plan.fee - s.stones : 0;
  if (plan && missing <= 0) return;
  for (const n of plan ? [Math.ceil(missing / wage)] : [1, 3]) {
    const amount = n * wage;
    add(
      plan ? "fundCore" : "work" + n,
      plan ? job + "，筹" + plan.purpose : job,
      (plan ? "缺 " + missing + " 石 · 得 " + amount + " 石" : cash(amount)) +
        (main === "spring" ? " · 另分灵蕴草 " + n : ""),
      () => {
        v.work += n;
        earn(amount);
        if (main === "spring") harvestMaterials(s, n);
        go(v.scene, plan ? plan.purpose + "已筹足。灵石还在手中。" : "晴川行交清这期酬金。", "vault-bronze");
      },
      v.cash.hall < amount ? "药行尚未回款" :
        plan && s.limit - s.age <= n ? "余寿不足，来不及筹齐" : "",
      n,
    );
  }
}

export function preparation(p: Page) {
  const { v, b, s, main, add, earn, pay, cost, go, f } = p;
  if (
    [
      "peak",
      "oath",
      "market",
      "ascend",
      "crown",
      "river",
      "end",
      "cartRoad",
      "ravine",
      "herbBed",
      "fourth",
      "westGate",
      "stake",
      "tea",
      "father",
      "needle",
      "verdict",
      "oldForge",
      "shoreMap",
      "split",
      "gift",
      "award",
      "heart",
      "letter",
      "division",
      "inherit",
      "fire",
      "pact",
      "ceremony",
      "ring",
    ].includes(v.scene)
  )
    return;
  const start = p.list.length;
  if(!v.duel) {
    volumeLoadout(s,add);
    const herbs = herbPreference(v.useHerbs);
    const med = add("autoHerbs", herbs.text, herbs.hint, () => {
      v.useHerbs = !v.useHerbs;
      b.last = herbs.receipt;
    });
    med.section="行装";
  }
  if (s.injury) {
    const n = s.injury;
    add(
      "rest",
      "静养至痊愈",
      "养伤 " + n + " 重",
      () => {
        s.injury = 0;
        go(v.scene, "灵脉中的滞涩终于散了。", "routine-cultivate");
      },
      "",
      3 * n,
    );
    add(
      "heal",
      "以药催息",
      "每重耗 2 株草、20 石",
      () => {
        pay(20 * n);
        s.herbs -= 2 * n;
        s.injury = 0;
        go(v.scene, "药气入脉，伤势尽去。", "apothecary-bell");
      },
      cost(20 * n, 2 * n),
      1,
    );
  }
  foundationCraft(s, add);
  commissionWork(p);
  if (
    ((v.scene === "commission" && f.closed) ||
      v.scene === "inn" ||
      v.scene === "stable") &&
    !f.cave
  ) {
    const event = v.home === "plain" ? main : v.home;
    if (event === "blade") {
      p.fight(
        "echo",
        "洞府 · 剑壁长鸣",
        "剑魄从壁上旧匣中现身，胜可收剑入定，败则剑痕消失",
        "cliff",
        (win) => {
          f.cave = true;
          if (win) f.fast = true;
          go(
            v.scene,
            win
              ? "空盔中青焰一熄，你把最后一声剑鸣封入剑鞘。下次闭关可借势入定。"
              : "剑鸣消散，石壁上只余一线白痕。",
          );
        },
      );
    } else if (event === "spring") {
      add(
        "seed",
        "洞府 · 枯根复苏",
        "付 80 石温养母根，下一次闭关收药",
        () => {
          pay(80);
          f.cave = f.root = true;
          delete f.herb;
          go(v.scene, "你掐去第一茬花，让药力回到根上。");
        },
        cost(80),
        3,
      );
      add("sellRoot", "卖掉复苏的药根", "药行付 160 石，不再分收", () => {
        earn(160);
        f.cave = true;
        delete f.root;
        go(v.scene, "药行带走母根，空出一方药畦。");
      });
    } else {
      add(
        "reflux",
        "洞府 · 导引返潮",
        "付 100 石留阵，下一次闭关借势省时",
        () => {
          pay(100);
          f.cave = f.fast = true;
          go(v.scene, "潮眼收束，灵脉等着你运功。");
        },
        cost(100),
        1,
      );
      add(
        "charts",
        "售出独本脉图",
        "叶照出 200 石，下次闭关不能再借潮眼",
        () => {
          earn(200, "ye");
          f.cave = f.map = true;
          go(v.scene, "叶照把原图封入第七枚阵钉。");
        },
        v.cash.ye < 200 ? "叶照手头不够" : "",
      );
    }
  }
  if (s.abode && s.abode.mode === "rest" && knows(s, "seeded")) {
    const origin=oldSchool(s);
    const m = origin === "spring" ? "crop" : origin === "blade" ? "sword" : "star";
    add(
      "startSpring",
      "引灵泉入室",
      origin === "spring"
        ? (main==="spring"?"八年":"十年")+"一株，结丹可采卖"
        : origin === "blade"
          ? "养剑三年，结丹可封存剑意交货"
          : "观星三年，结丹可拓图交货",
      () => {
        attune(s, m);
        go(v.scene, "灵泉没过石阶。");
      },
    );
  }
  if (s.growth.training[main] < 2)
    add(
      "train",
      "研修本脉",
      "120石 · 研修一阶，增进行功与斗法",
      () => {
        pay(120);
        s.growth.training[main]++;
        go(v.scene, "旧招里又多了一分余力。", "routine-cultivate");
      },
      cost(120),
      4,
    );
  if (!f.reserve)
    add(
      "ward",
      "备一张护身符",
      "80 石 · 下场每合减伤，用后消散",
      () => {
        pay(80);
        f.reserve = true;
        go(v.scene, "护符贴在衣襟内。");
      },
      cost(80),
    );
  if (s.sense < 18)
    add(
      "mind",
      "分念观照",
      "神识增二，十八可定闸",
      () => {
        s.sense += 2;
        go(v.scene, "水下又映出一道自己的影子。", "routine-cultivate");
      },
      "",
      4,
    );
  if (s.study < 2)
    add(
      "read",
      "研丹经",
      "心得加一，二可自行炼丹",
      () => {
        s.study++;
        go(v.scene, "丹经旁多了几行小注。");
      },
      "",
      3,
    );
  add(
    "herbs",
    "买六株灵草",
    "12 石 · 疗伤、稳脉",
    () => {
      pay(12);
      s.herbs += 6;
      b.last = "灵草已入药囊。";
    },
    cost(12),
  );
  gather(p);
  if (main === "spring" && f.flame)
    add(
      "refine",
      "地火提纯",
      "耗 4 草炼成 3 株灵蕴草",
      () => {
        s.herbs -= 4;
        harvestMaterials(s, 3);
        b.last = "灵火滤净草汁。";
      },
      cost(0, 4),
      1,
    );
  for (const a of p.list.slice(start)) a.side = true;
}

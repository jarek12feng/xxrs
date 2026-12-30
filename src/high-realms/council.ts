import { canLend } from "../abode/cycles";
import { past } from "../economy/fortune";
import { cash, transfer } from "../economy/holdings";
import {
  fronts,
  places,
  isFront,
  type Front,
} from "../nascent-journey/war/record";
import type { State } from "../world";
import type { Page } from "./page";
import { deadlines } from "./contested";

export const schools = ["澄渊宗", "照霜门", "衡璇院"] as const;
export const territories = {
  furnace: ["stars", "iron", "forge-terrace", 0],
  valley: ["spring", "vein", "springless-valley", 1],
  steles: ["well", "atlas", "star-steles", 2],
  trialBank: ["scarLight", "thunder", "thunder-cleft", 1],
  gate: ["open", "sharp", "half-gate", 0],
} as const;
type Seat = {
  owner: number;
  at: number;
  price: number;
  sales: number;
  previous: number;
  reply?: "guard" | "lease" | "refuse" | "returned";
};
export interface Council {
  cash: number[];
  seats: Partial<Record<Front, Seat>>;
  visit?: Front;
  sent?: Front;
  expelled?: boolean;
  dispute?: {
    site: Front;
    claimant: number;
    due: number;
    moved?: number;
    ignored?: true;
    answer?: "won" | "delay" | "accord";
  };
}
const amount = (x: number, max = 1e9) =>
  Number.isSafeInteger(x) && x >= 0 && x <= max;
export function validCouncil(s: State, version: number) {
  const v = s.high!,
    c = v.council;
  if (!Object.hasOwn(v, "council")) return true;
  if (
    !c ||
    version < 176 ||
    s.realm !== 3 ||
    !Array.isArray(c.cash) ||
    c.cash.length !== 3 ||
    !c.cash.every((x) => amount(x)) ||
    !c.seats ||
    typeof c.seats !== "object" ||
    Array.isArray(c.seats)
  )
    return false;
  if (
    c.visit !== undefined &&
    (!isFront(c.visit) ||
      !c.seats[c.visit] ||
      v.duel ||
      v.trip ||
      v.raid ||
      !stops.includes(v.scene))
  )
    return false;
  if (
    c.sent !== undefined &&
    (!isFront(c.sent) ||
      c.seats[c.sent]?.reply !== "guard" ||
      !v.marks.includes("masterSeal"))
  )
    return false;
  if (
    c.expelled !== undefined &&
    (c.expelled !== true || !v.marks.includes("publicSeat"))
  )
    return false;
  if (Object.hasOwn(c, "dispute")) {
    const r = c.dispute;
    if (
      !r ||
      !isFront(r.site) ||
      (r.ignored !== undefined && (version < 177 || r.ignored !== true)) ||
      !amount(r.claimant, 2) ||
      !amount(r.due) ||
      r.due < v.formed + 12 ||
      r.due > s.month + 12 ||
      (r.moved !== undefined &&
        (!amount(r.moved, s.month) || r.moved < r.due)) ||
      (r.answer !== undefined &&
        (!r.moved || !["won", "delay", "accord"].includes(r.answer)))
    )
      return false;
  }
  return Object.entries(c.seats).every(
    ([k, t]) =>
      isFront(k) &&
      t &&
      amount(t.owner, 3) &&
      amount(t.previous, 2) &&
      amount(t.at, s.month) &&
      t.at >= v.formed &&
      amount(t.price) &&
      amount(t.sales, 2) &&
      (t.reply === undefined ||
        (["guard", "lease", "refuse", "returned"].includes(t.reply) &&
          t.owner === 3)) &&
      (t.reply !== "guard" || c.sent === k) &&
      (t.owner === 3 ||
        !v.marks.includes(territories[k][1]) ||
        (k === "steles" &&
          v.marks.some((m) =>
            ["sharedStars", "seaArchive", "suSold"].includes(m),
          ))) &&
      (t.owner !== 3 ||
        v.marks.includes(territories[k][1]) ||
        (k === "gate" && past(s, "gateGem")) ||
        (k === "gate" &&
          v.marks.some((m) =>
            ["firstSu", "sentChart", "starGift", "bladePlan"].includes(m),
          )) ||
        (k === "valley" && v.marks.includes("leasedSpring"))),
  );
}
const stops = ["lands", "keys", "middle", "note", "late", "one", "gate"];
const notice = (s: State, text: string) =>
  s.log.unshift({ month: s.month, kind: "story", text });
function closed(s: State, k: Front) {
  const v = s.high!,
    i = places.indexOf(k);
  return i < 3
    ? deadlines({ v, has: (m) => v.marks.includes(m) })[i]!
    : i===4 ? v.gateBy ?? (v.thunderBy ?? Infinity) + 420 : v.thunderBy ?? Infinity;
}
function reserved(s: State, k: Front) {
  const v = s.high!,
    h = (m: string) => v.marks.includes(m);
  return (
    (k === "gate" &&
      (h("gaveStone") ||
        h("sentChart") ||
        h("firstSu") ||
        h("starGift") ||
        h("bladePlan"))) ||
    (k === "steles" && h("suOriginal")) ||
    (k === "trialBank" && h("qinThunder")) ||
    (k === "valley" &&
      (h("share") ||
        h("leasedSpring") ||
        h("medicineFruit") ||
        h("settledPage")))
  );
}
// A sale transfers the seat and its bid. It never takes a treasure out of a player's weapon.
export function advanceCouncil(s: State, tick = false) {
  const v = s.high!;
  if (s.realm !== 3 || s.status !== "alive") return;
  const c: Council = (v.council ??= {
    cash: [124000, 108000, 96000],
    seats: {},
  });
  if (tick) c.cash.forEach((n, i) => (c.cash[i] = n + [510, 580, 650][i]!));
  const h = (m: string) => v.marks.includes(m);
  const dispute = c.dispute;
  if (
    tick &&
    dispute &&
    !dispute.moved &&
    s.month >= dispute.due &&
    c.cash[dispute.claimant]! >= 32000
  ) {
    c.cash[dispute.claimant]! -= 32000;
    dispute.moved = s.month;
    notice(
      s,
      schools[dispute.claimant] +
        "费三百二十中品把旧印移到了界闸，要与你争先。",
    );
  }
  if (
    tick &&
    h("suOriginal") &&
    !h("well") &&
    s.month > closed(s, "steles") &&
    c.cash[2]! >= 48000
  ) {
    c.cash[2]! -= 48000;
    v.funds.su += 48000;
    v.marks = v.marks.filter((m) => m !== "suOriginal");
    v.marks.push("suSold");
    c.seats.steles = {
      at: s.month,
      owner: 2,
      previous: 2,
      price: 48000,
      sales: 0,
    };
    notice(s, "衡璇院用四百八十中品换下苏婉宁的原图，沿她的水路封了碑林。");
  }
  if (h("publicSeat") && !c.expelled) {
    c.expelled = true;
    if (c.seats.valley?.owner === 1) {
      delete c.seats.valley;
      notice(s, "照霜门撤回私传针经的一席。无春换印，旧药仍归原主。");
    }
  }
  for (const k of places) {
    const [proof, item, , first] = territories[k],
      name = fronts[k].name;
    let t = c.seats[k];
    // A tracing or a public reading of the atlas grants the method only.
    const copyOnly =
      k === "steles" &&
      (h("sharedStars") || h("seaArchive") || h("suOriginal") || h("suSold")) &&
      !h("oldAtlas") &&
      t?.owner !== 3;
    if (h(item) && !copyOnly) {
      if (t?.owner !== 3)
        c.seats[k] = {
          at: s.month,
          owner: 3,
          previous: t?.owner ?? first,
          price: t?.price || 32000,
          sales: t?.sales || 0,
        };
      else if (tick && t.reply === undefined && s.month === t.at + 12)
        notice(
          s,
          schools[t.previous] +
            "递来借印帖，想借" +
            name +
            "的余势一季。可在三宗会帖答复。",
        );
      continue;
    }
    if (reserved(s, k)) {
      if (c.sent === k) delete c.sent;
      delete c.seats[k];
      continue;
    }
    if (!t) {
      if (
        !(h(proof) && (k !== "gate" || v.scene !== "summit")) &&
        s.month <= closed(s, k)
      )
        continue;
      const lead = k === "valley" && c.expelled ? 2 : first;
      const price = 16000 + places.indexOf(k) * 4000;
      const owner = [lead, (lead + 1) % 3, (lead + 2) % 3].find(
        (i) =>
          c.cash[i]! >= price && !(k === "valley" && c.expelled && i === 1),
      );
      if (owner === undefined) continue;
      c.cash[owner]! -= price;
      c.seats[k] = { owner, previous: owner, price, at: s.month, sales: 0 };
      notice(
        s,
        schools[owner] +
          "耗去" +
          cash(price) +
          "镇住" +
          name +
          "。三年后可另立新契。",
      );
    } else if (
      t.owner < 3 &&
      t.sales < 2 &&
      s.month - t.at >= 36 &&
      tick &&
      (s.month - t.at) % 12 === 0
    ) {
      const old = t.owner,
        price = t.price + 8000 + ((s.birthSeed ?? s.seed) % 5) * 1000;
      const buyer = [0, 1, 2]
        .filter(
          (i) =>
            i !== old &&
            i !== t!.previous &&
            c.cash[i]! >= price + 12000 &&
            !(k === "valley" && i === 1 && c.expelled),
        )
        .sort((a, b) => c.cash[b]! - c.cash[a]!)[0];
      if (buyer === undefined) continue;
      c.cash[buyer]! -= price;
      c.cash[old]! += price;
      Object.assign(t, {
        owner: buyer,
        previous: old,
        price,
        at: s.month,
        sales: t.sales + 1,
      });
      notice(
        s,
        schools[buyer] +
          "以" +
          cash(price) +
          "接下" +
          schools[old] +
          "的" +
          name +
          "守契。",
      );
    }
  }
}
export function invitation(p: Page) {
  const { v, s, add, b } = p,
    c = v.council;
  if (!c || !stops.includes(v.scene)) return;
  const available = places.filter((k) => !!c.seats[k]);
  if (!available.length) return;
  const request = available.find((k) => {
    const t = c.seats[k]!;
    return t.owner === 3 && !t.reply && s.month >= t.at + 12;
  });
  add(
    "council",
    request ? "拆开借印帖" : "展开三宗会帖",
    request ? fronts[request].name + " · 有人求借" : "查守契、转售价与借脉",
    () => {
      c.visit = request ?? available[0]!;
      b.last = "三枚宗印隔空落下。";
    },
  );
}
export function visitCouncil(p: Page) {
  const { s, v, b, show, add, has, buy, mark } = p,
    c = v.council!,
    k = c.visit!,
    t = c.seats[k],
    name = fronts[k].name;
  const [, item, art] = territories[k];
  const mine = t?.owner === 3;
  const school = schools[mine ? t.previous : (t?.owner ?? 0)]!;
  const elapsed = t ? s.month - t.at : 0;
  const ask = t
    ? t.price + 24000 + (has("scar") ? 16000 : has("publicSeat") ? -8000 : 0)
    : 0;
  const ready = mine && elapsed >= 12 && !t.reply;
  show(
    name + " · " + (mine ? "你的守契" : school),
    !t
      ? "守契已经撤下。"
      : mine
        ? ready
          ? school +
            "送来一道空印。“只借一季余势。道友若肯，押印的灵石就留在山门。”"
          : t.reply
            ? {
                guard: "本门阵旗仍在。远处的借印人收帆离去。",
                lease: "阵影已经拓走。你那一侧的本命灵光还在。",
                refuse: "借印帖原封退回。对岸的护山阵又加了一重。",
                returned: "三宗撤下封条，原契已清。",
              }[t.reply]
            : "一行小字浮上守契。再过" + (12 - elapsed) + "月，别家便能来请借。"
        : (t.sales ? schools[t.previous] + "撤下旧印。" : "") +
          school +
          "以" +
          cash(t.price) +
          "立契，已守" +
          elapsed +
          "月。" +
          (t.sales < 2
            ? "三年期满，别家可来竞印。"
            : "第三道印已落，守契不再转手。"),
    art,
    "",
    "trade-moves",
  );
  const exit = () => {
    delete c.visit;
  };
  add("fold", "收起会帖", "回到原处", exit);
  for (const id of places)
    if (id !== k && c.seats[id])
      add(
        "view-" + id,
        fronts[id].name,
        c.seats[id]!.owner === 3 ? "自守" : schools[c.seats[id]!.owner]!,
        () => {
          c.visit = id;
        },
      );
  if (!t) return;
  if (ready) {
    replyToSeal(p, k, t);
  } else if (
    !mine &&
    !has(item) &&
    has(territories[k][0]) &&
    !reserved(s, k) &&
    !(k === "valley" && has("scar")) &&
    !(k === "furnace" && (has("splitFire") || has("flame")))
  ) {
    buy(
      "buySeat",
      "从" + school + "换契",
      ask,
      0,
      "连同" + name + "一并收回",
      () => {
        c.cash[t.owner]! += ask;
        t.previous = t.owner;
        t.owner = 3;
        t.price = ask;
        t.at = s.month;
        t.reply = "returned";
        mark(item);
        if (k === "trialBank")
          v.marks = v.marks.filter((m) => m !== "scarLight");
        b.last = school + "收下灵石。" + name + "归入你的掌心。";
        exit();
      },
    );
  }
}

function replyToSeal(p: Page, k: Front, t: Seat) {
  const { s, v, b, add, has } = p,
    c = v.council!,
    school = schools[t.previous];
  const rent = 16000;
  if (c.cash[t.previous]! >= rent && (k !== "valley" || canLend(s)))
    add("allow", "借出一道阵影", "收一百六十中品 · 对方也学会护阵", () => {
      c.cash[t.previous]! -= rent;
      transfer(s, rent);
      t.reply = "lease";
      if (c.dispute?.ignored && c.dispute.site === k && !c.dispute.moved)
        delete c.dispute;
      b.last = school + "留下押印钱。远山亮起与你相同的一道光。";
    });
  add("deny", "退还空印", "保住独门阵法，日后须防追索", () => {
    t.reply = "refuse";
    c.dispute ??= { site: k, claimant: t.previous, due: s.month + 12 };
    b.last =
      "你的封印纹丝未动。" +
      school +
      "收回了请帖。" +
      (c.dispute.site === k ? "帖后还有一行小字。「一年后，界闸见。」" : "");
  });
  if (has("masterSeal") && !c.sent)
    add("station", "遣门人守阵", "仅能守一地，日后可接应夺宝", () => {
      t.reply = "guard";
      c.sent = k;
      b.last = "门人举起阵旗，把你一路送到对岸。";
    });
}
export function gateDispute(p: Page) {
  const { v } = p,
    r = v.council?.dispute;
  return (
    v.scene === "gate" &&
    r?.moved !== undefined &&
    !r.answer &&
    !v.council?.visit &&
    !v.trip &&
    !v.raid &&
    !v.passage &&
    (!v.duel || v.duel.source === "pressGate")
  );
}
export function contestGate(p: Page) {
  if (!gateDispute(p)) return false;
  const { s, v, b, show, add, has, fight } = p,
    c = v.council!,
    r = c.dispute!;
  const school = schools[r.claimant]!,
    elapsed = Math.floor((s.month - r.moved!) / 12);
  const pact =
    Object.values(c.seats).some((t) => t.reply === "lease") ||
    has("publicSeat");
  show(
    "界闸 · 两道旧印",
    (elapsed ? "守了" + elapsed + "年，" : "") +
      school +
      (r.ignored
        ? "的阵旗下悬着一方空印。“那年在你门外没等来答复，借不来"
        : "的阵旗还在。旗角悬着你退回的那方空印。“那回借不来") +
      fronts[r.site].name +
      "的余势，今日，先让我们的人过。”",
    "half-gate",
    "",
    "iron-pass",
  );
  fight(
    "pressGate",
    "抢回先行的位置",
    "六印阵",
    765 - (c.sent ? 48 : 0),
    79,
    (w) => {
      if (w) {
        r.answer = "won";
        b.last = "阵旗倒卷。对面撤了半步，露出第一块石阶。";
      } else b.last = "旧印还在。可让对方先行，或养好伤再来。";
    },
    c.sent ? "门人守住侧阵 · 失手可重试" : "失手可重试，不交出本命宝物",
    "array",
  );
  if (pact)
    add("accord", "请同席者执印，共开一门", "借旧约让两道阵势错峰", () => {
      r.answer = "accord";
      b.last = "第三枚印从云里落下。两重星光一左一右亮了起来。";
    });
  add(
    "letPass",
    "退半步，等他们过闸",
    "六个月后重开，留住宝物",
    () => {
      r.answer = "delay";
      b.last = "半年后，门槛上的旧印褪尽。那一行人的脚印已经落满星尘。";
    },
    "",
    6,
  );
  return true;
}

// The first unanswered request reaches the protagonist during the two-domain storm.
export function doorstep(p: Page) {
  const { v, s, has, show, next } = p,
    c = v.council;
  const k = places.find((id) => {
    const t = c?.seats[id];
    return t?.owner === 3 && !t.reply && s.month >= t.at + 12;
  });
  const person = v.lives?.student;
  const old = has("scar")
    ? "三峰被废的弟子将断旗钉在岸上。"
    : has("shame")
      ? "你斩断的那道印还在。照霜的寒脉已扎进界桩。"
      : has("pilot")
        ? "阮芷守住了一峰。另外两处，寒针还钉在阵里。"
        : has("publicSeat")
          ? "照霜交回针经，衡璇院当众撤下一面阵旗。"
          : "两道雷光相接，三宗的印一齐浮出水面。";
  if (!k || !c) {
    const held = places.find((id) => c?.seats[id] && c.seats[id]!.owner !== 3);
    show(
      "雷前 · 谁守泉眼",
      old +
        (held
          ? schools[c!.seats[held]!.owner] +
            "立着" +
            fronts[held].name +
            "的守契。"
          : "无昼雷眼里已有人落网。"),
      "half-gate",
      "",
      "iron-pass",
    );
    next(
      "goThunder",
      "收回分念，直入雷眼",
      "keys",
      "雷光下的一根网绳，突然绷直了。",
    );
    return;
  }
  const t = c.seats[k]!;
  const school = schools[t.previous];
  show(
    "雷前 · " + school + "叩关",
    old +
      school +
      "送来一方空印。“" +
      fronts[k].name +
      "归你。借一季余势，成不成？”",
    "half-gate",
    "",
    "trade-moves",
  );
  replyToSeal(p, k, t);
  if (!c.dispute)
    p.add("silence", "闭门不答", "对方将另占界闸，守契仍可再谈", () => {
      c.dispute = {
        site: k,
        claimant: t.previous,
        due: s.month + 12,
        ignored: true,
      };
      p.b.last = "门外的人收走了空印。“那就去界闸，占他们前头。”";
    });
  for (const choice of p.list) {
    const run = choice.run;
    choice.run = () => {
      run();
      p.go("keys", p.b.last);
    };
  }
  if (person?.mission === "returned") p.frame.story += " 砚舟的阵旗还在渡口。";
}

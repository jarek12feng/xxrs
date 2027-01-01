import { meetingNow, type Meeting } from "./visits/meetings";
import { keepsake, replies } from "./visits/affairs";
import { names, type Visitor } from "./visits/record";
import type { State } from "../world";
import { knows } from "../economy/holdings";
import { letters } from "../high-realms/letters";
import { chiRoad } from "../second-volume/return-visits";
import { journeys } from "../economy/peers/report";
import { active, cast, get, type Peer } from "../economy/peers/house";
import { favorBlock } from "../economy/peers/contests";
import { identity, declineAid } from "./identity";

export interface Option {
  id: string;
  text: string;
  hint: string;
  months: number;
  blocked: string;
}
const invites = [
  "lampYes",
  "riverVow",
  "returnKey",
  "pairPractice",
  "heReply",
  "postTide",
  "lesson",
  "requestFord",
];
export function reminder(s: State, options: Option[]) {
  const b = s.qiJourney.volume!;
  if (!s.second && b.flags.invited && !b.flags.met && s.month >= 111)
    return "渡约";
  if (s.high?.diveBy) return s.month > s.high.diveBy ? "迟约" : "潮约";
  if (s.estate?.due) return "炉期";
  return options.some((a) => invites.includes(a.id) && !a.blocked)
    ? "来信"
    : "";
}
const byPeer: Partial<Record<Peer, string>> = {
  su: "postTide supportSu surveyTogether riverVow riverWait riverPart jointSky teachMap shareLotus yieldLotus",
  qin: "returnKey borrowQin repayQin quench-saber quench-mine",
  student: "lesson sponsor givePupil requestFord will-student",
  he: "heReply hePass hearHe",
};
export function profiles(
  s: State,
  options: Option[],
  visit: Meeting | undefined = meetingNow(s),
) {
  const b = s.qiJourney.volume!,
    o = b.flags,
    z = s.second,
    f = z?.flags,
    v = s.high,
    has = (m: string) => !!v?.marks.includes(m),
    available = (id: string) => options.some((a) => a.id === id);
  const result: {
    id: string;
    title: string;
    past: string;
    news: string;
    due: string;
    reply: Option[];
    voice: string;
  }[] = [];
  function add(
    id: string,
    title: string,
    past: string,
    news: string,
    due: string,
    commands: string,
    voice = "",
  ) {
    const keys = commands.split(" ");
    const reply = options.filter((a) => keys.includes(a.id));
    result.push({ id, title, past, news, due, reply, voice });
  }
  const until = (due: number) =>
    due < s.month
      ? "已过期"
      : due === s.month
        ? "就在本月"
        : "还剩 " + (due - s.month) + " 月";
  if (s.story.stage !== "unmet" || b.scene === "letter") {
    const road = z ? chiRoad(s) : null;
    const due =
      !z && o.invited && !o.met
        ? "青石渡 · 第 117 至 120 月，" + until(120)
        : o.sworn
          ? "丹瓶开封 · " + until(b.deadline)
          : !road?.lost && (o.chiDebt || (o.fail && !o.repaid))
            ? "尚欠一枚丹。" + (z ? "凝丹静室可托人送药。" : "回山门看旧约。")
            : "";
    add(
      "lu",
      "陆迟 · " +
        (road?.lost
          ? "故人已逝"
          : o.repaid
            ? "旧债已还"
            : s.story.luchi === "distant"
              ? "渐远"
              : o.map
                ? "患难之交"
                : "渡口故人"),
      road?.tale ??
        (o.repaid
          ? "迟来的丹，他终于收下了。"
          : o.gift
            ? "青石遗府那枚丹，你留给了他。"
            : o.offer
              ? "你按下指印，若只得一丹，先给陆迟。"
              : o.map
                ? "你们一道勘过青石渡的水图。"
                : o.alone
                  ? "青石渡的船没能同行。"
                  : o.mail
                    ? "你教过他一式回锋。"
                    : o.healed
                      ? "他的伤口上还缠着你敷的草药。"
                      : "山祠那一把，你拉住了他。"),
      road?.message ??
        (o.delivered
          ? "他已去了雾岭。"
          : o.invited && !o.met
            ? "“十年之约，青石渡见。”"
            : ""),
      due,
      z
        ? v
          ? ""
          : "kettle replacePill lu " +
            (z.scene === "tea"
              ? "sendChart drink"
              : z.scene === "father"
                ? "repay trail salute"
                : "")
        : "meet alone keepWord waitSeal giveSeal keepSeal ally " +
            (["appointment", "letter", "tea", "visit"].includes(b.scene)
              ? "yes no show pledge herb "
              : "") +
            (o.sworn || o.chiDebt || o.fail ? "debts" : ""),
    );
  }
  if (o.taught || o.betray || o.peiPaid || o.vow || (!z && available("mend")))
    add(
      "pei",
      "裴逐风 · " + (o.betray ? "失信" : "同门"),
      o.betray
        ? "他还记着你欠的半步。"
        : o.taught
          ? o.vow ? "你们曾约好胜者回演。" : "你们一同拆过回锋。"
          : "山门前的旧剑约。",
      o.peiPaid ? "他随剑队出海访师去了。" : "",
      o.betray && !z ? "回山门补演旧约。" : "",
      z ? "" : "mend friend",
    );
  if (o.duanPaid || o.duanDead || o.tracked || b.book === "duan")
    add(
      "duan",
      "段厉 · " + (o.duanDead ? "故去" : "旧识"),
      o.duanPaid ? "你曾付钱请他守关。" : "他经手过那本原札。",
      o.boughtBack ? "原札已经赎回。" : "",
      !z && b.book === "duan" && b.economy.bookSale > s.month
        ? "原札转卖 · " + until(b.economy.bookSale)
        : "",
      z ? "" : "chase redeem trace guard debts",
    );
  if (o.sold || o.yanDead || o.blood || o.shed || o.rescued || o.race)
    add(
      "yan",
      "严策 · " + (o.yanDead ? "故去" : "旧识"),
      o.buried
        ? "遗物已送回渡口。"
        : o.sold
          ? "他买走了你的缚风索。"
          : "你们曾争过一条山路。",
      "",
      "",
      z ? "" : "yan bury witness debts",
    );
  function conversations() {
    const roles: Partial<Record<Visitor, string>> = {
      pei: !z && o.lamp && !o.taught && !b.visits?.some(item => item.who === "pei") ? "剑院弟子" : "旧剑友",
      gong: "听松药队",
      xu: "药圃旧识",
      shao: "剑院拓谱弟子",
      lin: "丹堂试种弟子",
      school: "山门传承",
    };
    const people = new Set<Visitor>(b.visits?.map((item) => item.who));
    if (visit) people.add(visit.who);
    for (const key of people) {
      let row = result.find((c) => c.id === key);
      if (!row) {
        add(
          key,
          [names[key], roles[key]].filter(Boolean).join(" · "),
          "",
          "",
          "",
          "",
        );
        row = result[result.length - 1]!;
      }
      const past =
        b.visits?.filter((item) => item.who === key).map(keepsake) ?? [];
      row.past = [...past, row.past].filter(Boolean).join(" ");
      if (visit?.who === key) row.reply.unshift(...replies(s, visit));
    }
    return result.sort((a, b) => score(b) - score(a));
  }
  const score = (r: (typeof result)[number]) =>
    Number(r.id === visit?.who) * 8 +
    Number(!!r.due) * 4 +
    Number(!!r.voice) * 2 +
    Number(r.reply.some((a) => !a.blocked));
  if (!z) return conversations();
  const mail = v ? letters(s) : [],
    rows = v ? journeys(s) : [];
  const contacts = new Set<Peer>(rows.map((row) => row.k));
  if (s.social.met) contacts.add("su");
  if (f?.furnace || f?.hand || available("forge") || z.scene === "oldForge")
    contacts.add("qin");
  if (
    f?.closedDebt ||
    f?.scar ||
    f?.cured ||
    s.foundationJourney.cliff?.turns?.includes("he")
  )
    contacts.add("he");
  if (available("mountain") || f?.visitWen || z.scene === "needle")
    contacts.add("wen");
  if (v?.lives?.student) contacts.add("student");
  for (const k of contacts) {
    const name = cast[k][0],
      row = rows.find((r) => r.k === k),
      house = v && get(s, k),
      here = v && active(s, k);
    const lines = mail.filter((line) => line.startsWith(name + " ")),
      memories: string[] = [];
    let due = "",
      voice = "",
      commands = v ? (byPeer[k] ?? "") : "";
    if (k === "su") {
      if (!v)
        commands =
          "shore lampYes lampFriend vow " +
          (z.scene === "heart"
            ? "yes friends later"
            : z.scene === "shoreMap"
              ? "map own"
              : "");
      if (v?.scene === "promise") commands += " pledge apart releasePledge";
      if (v?.scene === "vow") commands += " vow";
      if (v?.diveBy)
        due =
          "归潮石盏 · 第 " +
          v.diveBy +
          " 月，" +
          until(v.diveBy) +
          (has("sentTide") ? "，已改过一次。" : "。");
      else if (available("lampYes")) due = "灯还亮着，凝丹前答她。";
      else if (available("riverVow")) due = "第四渡已过，离岸前答她。";
      else if (!v && s.social.answers.pledge === "later" && s.realm === 1)
        due = "等到凝丹静室，再看水图背面。";
      else if (
        here &&
        s.social.bonded &&
        v.bond === "none" &&
        s.realm === 2 &&
        v.scene !== "promise" &&
        v.scene !== "vow" &&
        s.nascentSoul.ceremony !== "solitary"
      )
        due = "碎丹前夜，回灯下再议婚契。";
      else if (here && s.social.bonded && v.bond === "none" && !has("stage3"))
        due = "若能同归，第四渡后还可共落一印。";
      if (has("separateShores"))
        memories.push("约在天门外再见，第三十七里留了一点星光。");
      if (has("separateSu"))
        memories.push("你把约书还给了她。两个人的名字还在水图上。");
      if (s.social.answers.pledge === "later" && s.realm >= 2)
        memories.push("当年凝丹前，水图背面那一行一直空着。");
      if (has("suMissed")) memories.push("你迟了一潮，她独自烧了图角。");
      else if (has("suAid")) memories.push("石盏下，她拉过你的手。");
      else if (f?.snatch) memories.push("那回你先夺了她的机缘。");
      else if (s.social.met) memories.push("旧水图上还留着量脉尺的刻痕。");
      if (available("postTide"))
        voice = "“石盏的火怕水。你若赶不上这一潮，先托船来一张定水符。”";
      if (available("lampYes"))
        voice = "“我明日去探潮。水图背面，你可有话留给我？”";
      if (available("riverVow"))
        voice = "“如今你我都回来了。这最后一笔，你怎么落？”";
    }
    if (k === "qin") {
      if (!v)
        commands = "forge " + (z.scene === "oldForge" ? "askQin compare" : "");
      if (v?.scene === "contract") commands += " marry no knifeFriend";
      if (s.estate?.due) due = "听雪炉期 · " + until(s.estate.due);
      if (available("returnKey")) {
        due += " 雷网一开，便不再议婚。";
        voice = "“炉钥还在你手里。想好了就敲两声。”";
      }
      if (knows(s, "paid")) memories.push("那枚上品还得及时，听雪赶上了炉期。");
      if (knows(s, "brokenWord"))
        memories.push("十年炉期已过，你借走的上品没有按期归还。");
      if (has("keyWait") && has("qinFriend"))
        memories.push("你第二次回炉前，约她往后只作刀友。");
      if (has("qinGift")) memories.push("北岭的炉火，你守过七夜。");
      if (has("stoveNorth")) memories.push("她把两枚炉钥穿在了同一条红绳上。");
    }
    if (k === "he") {
      if (!v)
        commands =
          "post " + (z.scene === "verdict" ? "payDebt forgive keepDebt" : "");
      if (f?.closedDebt)
        memories.push(
          (s.secretPact.aggressor === "player"
            ? "照玄那一战，你先毁约。"
            : "照玄那一战，他先拔剑。") +
            (s.secretPact.settled ? "旧帖已结。" : "旧帖还在。"),
        );
      if (f?.scar && !f.cured) memories.push("断潮的伤还留在他身上。");
      if (has("heNote")) memories.push("上回隔纸试剑，他一笔便截了你的后招。");
      if (available("heReply"))
        voice = "“那半招我拆开了。敢不敢把后半招递过来？”";
    }
    if (k === "wen" && !v)
      commands = "mountain " + (z.scene === "needle" ? "thread ji" : "");
    if (k === "student") {
      const c = v?.lives?.student;
      if (c?.instruction) memories.push("他一直收着你手批的经卷。");
      if (c?.patron) memories.push("第一炉药钱是你替他留下的。");
      if (available("lesson") && c)
        voice = {
          blade: "“师父，松针没落地，我的剑怎么就慢了？”",
          spring: "“师父，根是活的。一握紧，反倒不出芽了。”",
          breath: "“师父，潮退了，那口气也该散了么？”",
        }[c.art];
      else if (available("requestFord"))
        voice = "“师父，渡口的阵旗还在我手里。”";
    }
    if (v?.bond === k) {
      commands += " pairPractice soloPractice will-partner";
      if (available("pairPractice"))
        voice =
          k === "su"
            ? "“夫君，今夜潮声有两重。陪我坐一会儿？”"
            : "“今夜这一炉，缺个敢接我刀火的人。来不来？”";
      if (has("returnTea"))
        memories.push(
          k === "su"
            ? "出关那日，两张纸合成了一道回流。"
            : "两缕刀火，出关时终于相接。",
        );
      else if (has("sharedLamp") || has("sharedFire"))
        due += " 下一回闭关后，再对当晚的功课。";
    }
    if (house) {
      commands += " favor-" + k + " settle-" + k;
      if (here && (house.assist || house.relation !== 0 || v?.bond === k)) {
        const reason = favorBlock(s, k);
        const refusal = house.assist ? "" : declineAid(s, k);
        lines.push(
          house.assist
            ? "旧帖已清。"
            : refusal ||
                (reason
                  ? "暂难请援 · " + reason + "。"
                  : available("favor-" + k)
                    ? "可请援 · 对方出一上品，下场推演加两重。"
                    : "待到能整备时再请援。"),
        );
      }
      for (const a of options)
        if (/^(yield|share|challenge)-/.test(a.id) && a.text.includes(name))
          commands += " " + a.id;
    }
    if (row?.story) memories.push(row.story);
    if (v && !here && (has(k + "Dead") || (k === "wen" && has("lostWen"))))
      lines.unshift("故人已逝。");
    if (k === "he" && has("heClosed")) lines.unshift("北台空了一席。");
    if (k === "su" && has("suAhead")) lines.unshift("她已先行过门。");
    if (row?.news)
      lines.push((house?.at ? "第 " + house.at + " 月 · " : "") + row.news);
    add(
      k,
      row?.title ?? [name, identity(s, k)].filter(Boolean).join(" · "),
      memories.join(""),
      lines.join(" "),
      due,
      commands,
      voice,
    );
  }
  return conversations();
}

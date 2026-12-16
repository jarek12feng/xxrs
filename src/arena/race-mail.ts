import type { State } from "../world";
import type { MessageDraft } from "../correspondence/sources";
import { raceWindows, peiChronology, raceOwner, contests } from "./pei-path";

const invitations = {
  spring: [
    "巩砚",
    "石涧春眼",
    "涧里浮起一窝灵草。带着土才移得活。来听松擂台找我，咱俩各试一回，谁先托起来就归谁。",
    "土团托上来了。四株都活着，车上正缺这味药。",
  ],
  bridge: [
    "裴逐风",
    "断桥剑痕",
    "断桥上藏了半招，渡工出十六块灵石求一张全拓。我在听松擂台等你。你要是来迟了，我可先下水了。",
    "我先下水了。渡工收了全拓，临走准我摹半幅。你猜猜，那一剑收在哪里？走时听见桥下有篙声，擂台边的渡工正找人搭手。",
  ],
  ford: [
    "裴逐风",
    "古渡行舟图",
    "药船搁在浅滩上，船主拿清心丹换一条活路。来听松擂台，我带你去看水。",
    "药船跟着我的墨线靠岸了。船主问我要什么，我把那条探路的小船要来了。",
  ],
} as const;

export function raceMail(s: State, before?: State): MessageDraft[] {
  if (
    !before ||
    !s.social.arena.wins ||
    before.life !== s.life ||
    s.status !== "alive" ||
    s.month <= before.month
  )
    return [];
  const out: MessageDraft[] = [];
  function post(
    id: string,
    sender: string,
    title: string,
    body: string,
    received: number,
    expires: number | null = null,
  ) {
    out.push({
      id: "race:" + id,
      sender,
      title,
      body,
      received,
      expires,
      kind: expires ? "opportunity" : "news",
      destination: "arena",
      reliability: "personal",
    });
  }
  if (before.realm <= 1)
    for (const { id, start, end } of raceWindows(s)) {
      const [who, title, offer, closed] = invitations[id];
      const record = s.social.arena.races?.[id];
      if (record?.move === "late" && end > before.month && end <= s.month)
        post(id + ":closed", who, title + " · 已收场", closed, end);
      else if (
        !record &&
        s.month >= start &&
        s.month < end &&
        s.realm <= 1 &&
        (before.month < start || (id === "ford" && before.month === start))
      )
        post(
          id + ":open",
          who,
          title + " · 比一回",
          offer,
          Math.max(start, before.month + 1),
          end,
        );
    }
  const p = peiChronology(s);
  if (!p) return out;
  if (before.month < p.foundationAt && p.foundationAt <= s.month)
    post(
      "pei:foundation",
      "裴逐风",
      "断桥石下，剑气成罡",
      p.bridge === "peer"
        ? "那半幅摹本磨破了，五年过去，今天总算筑了基。头一个来贺我的人是巩砚。他叫我还船钱。"
        : "当年你取了全拓，我往下游找断石。八年了，今日筑基，剑气头一回绕过石头，又回到我手上。",
      p.foundationAt,
    );
  if (before.month < p.goldenAt && p.goldenAt <= s.month)
    post(
      "pei:golden",
      "裴逐风",
      "归潮渡口的剑光",
      (raceOwner(s, "ford") === "peer"
        ? "当年换来的小船，船底已经补了七回。"
        : "那年断桥下没找全的剑路，我顺着水找到了海上。") +
        "结丹那晚，剑光在潮头分成了两道。听说归潮外殿还藏着一段渡药的旧水路，我去找找。",
      p.goldenAt,
    );
  return out;
}

export function raceStatus(s: State, letter: string) {
  const id = contests.find(
    (id) =>
      letter === "race:" + id + ":open" || letter === "race:" + id + ":closed",
  );
  if (!id) return;
  const owner = raceOwner(s, id);
  if (owner)
    return (
      (owner === "player" ? "你" : invitations[id][0]) + "已得手 · 争缘旧事"
    );
}

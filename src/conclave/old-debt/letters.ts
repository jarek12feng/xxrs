import type { State } from "../../world";
import type { MessageDraft } from "../../correspondence/sources";
import { conclaveEdition } from "../calendar";
import { wickLetters } from "./wick-story";
import { bellLetter } from "./bell-story";
import { rivalFate, fateLetterId } from "./fate";
import { hasMirror, rivalCoreDelay } from "./mirror";
import { oldGrudge } from "./record";

export function rivalLetters(s: State, before?: State) {
  const out: MessageDraft[] = [...bellLetter(s), ...wickLetters(s, before)];
  if (before?.realm === 2 && s.realm === 3 && s.life === before.life) {
    const fate = rivalFate(s);
    if (fate)
      out.push({
        id: fateLetterId,
        received: s.month,
        kind: "news",
        sender: "阮芷",
        title: fate.title,
        body: fate.body,
        destination: "story",
        expires: null,
        reliability: "personal",
      });
  }
  if (
    s.realm !== 2 ||
    (!oldGrudge(s) && !s.foundationJourney.moon) ||
    s.outerSea.notice === null
  )
    return out;
  const first = conclaveEdition(s, 1)!;
  function send(
    id: string,
    received: number,
    sender: string,
    title: string,
    body: string,
  ) {
    if (!before || before.month >= received || s.month < received) return;
    out.push({
      id: "old-debt:" + id,
      received,
      kind: "news",
      sender,
      title,
      body,
      destination: "story",
      expires: null,
      reliability: "personal",
    });
  }
  if (!s.conclave.rival && !s.conclave.depth) {
    send(
      "core",
      s.outerSea.notice + rivalCoreDelay(s),
      "断碑驿掌柜",
      hasMirror(s) ? "十五年 · 镜里丹光" : "左手的谢帖",
      hasMirror(s)
        ? "贺崇把沉月台的镜心嵌进照水盘，闭关十五年，今日丹成。他在渡口试法，头一道光刚落，水底又起一道，截断了三根粗缆。试完他给艄公赔了条新船。"
        : "贺崇结丹出关了。三年前他来赊药，右手连笔也提不稳。今日还账，左手写了满满一页，还向我讨了你当年在照玄签的同探帖。",
    );
    if (!oldGrudge(s)) return out;
    send(
      "gate",
      first.openAt,
      "渡灯社领舟人",
      "有人先问了水路",
      "贺崇替我们找回了失散的三条船，社里传他分潮术，许他领舟入归潮外殿。社里给他备了三条缆。他自己又买了一条，说等结了婴，四条船要一道回来。他点名问起你。两年之后，第二盏阵灯就能点起来。",
    );
    send(
      "pair",
      first.closeAt,
      "渡灯社领舟人",
      "第二盏灯",
      "贺崇在暗礁边练了两年，今夜两灯并起。别再照上回的水纹认缆，有铜屑落的地方才吃得住力。",
    );
  }
  if (
    s.conclave.rival &&
    s.conclave.depth === 2 &&
    before?.conclave.depth === 1 &&
    before.life === s.life
  ) {
    const lesson = s.conclave.bell?.choice;
    out.push({
      id: "old-debt:fourth",
      received: s.month,
      kind: "news",
      sender: "阮芷",
      title: "多出来的蒲团",
      body:
        (lesson === "carve" || lesson === "send"
          ? "师父从渡口回来，袖里还装着阿满给的绳结。"
          : lesson === "join"
            ? "师父在台上试了七遍你抢走的那半步。"
            : "师父让我摆了四盏灯，试他新练的分潮法。") +
        "我才坐下，第四盏就炸了。护潮房的人说，等师父结婴，那一席就归我。师父把我的蒲团扔进海里。我捞回来，晒干了。他又扔了一次。",
      destination: "story",
      expires: null,
      reliability: "personal",
    });
  }
  if (
    s.nascentSoul.thunder.discovered &&
    !before?.nascentSoul.thunder.discovered &&
    s.conclave.rival
  )
    out.push({
      id: "old-debt:shore",
      received: s.month,
      kind: "invitation",
      sender: "贺崇",
      title: "外桩留名",
      body: "我在古渡静室外候你。趁劫云还没压下来，把照玄的分取簿带上。你若不来，我不会动你的阵。另有一事。北台灯下压着一张护潮房的手令。你可有法子，叫最后那一道雷落回天上？",
      destination: "story",
      expires: null,
      reliability: "personal",
    });
  return out;
}

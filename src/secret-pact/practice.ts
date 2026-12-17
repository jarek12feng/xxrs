import type { State } from "../world";
import type { MessageDraft } from "../correspondence/sources";
import { exhausted } from "../foundation-journey/tide-cliff/record";

type Art = "wind" | "cord";
const letters = {
  wind: "he-chong:practice:wind",
  cord: "he-chong:practice:cord",
} as const;
const months = { wind: 12, cord: 18 } as const;

export function injuredWrist(s: State) {
  const cliff = s.foundationJourney.cliff;
  return !!cliff && exhausted(cliff) && !cliff.turns?.includes("he");
}

// Count from the actual return, never the much earlier promise to enter the ruin.
function practiceStart(s: State) {
  const p = s.secretPact;
  if (p.trial !== "complete" || p.promisedMonth === null) return;
  const exit = s.correspondence.letters.find((l) => l.id === "pact:completed");
  if (exit && exit.received >= p.promisedMonth) return exit.received;
}

// The dated account fixes the style he learned even if his wrist is hurt again later.
export function heChongArt(s: State): Art | undefined {
  const start = practiceStart(s);
  if (start !== undefined) return recordedArt(s, start);
}

function recordedArt(s: State, start: number): Art | undefined {
  const record = s.correspondence.letters.find(
    (l) => l.id === letters.wind || l.id === letters.cord,
  );
  if (!record) return;
  const art = record.id === letters.wind ? "wind" : "cord";
  if (record.received >= start + months[art] && record.received <= s.month)
    return art;
}

function practicing(s: State): Art {
  return s.foundationJourney.cliff?.turns?.includes("he") ||
    (!injuredWrist(s) && s.secretPact.outcome === "yield")
    ? "wind"
    : "cord";
}

export function practiceNews(s: State, before?: State): MessageDraft[] {
  if (
    !before ||
    s.month <= before.month ||
    s.status !== "alive" ||
    (s.realm !== 1 && s.realm !== 2) ||
    s.conclave.rival ||
    s.conclave.depth ||
    s.nascentSoul.thunder.discovered ||
    s.secretPact.hazard ||
    s.secretPact.site === "zhaoxuan" ||
    (!before.goldenCore.farShore && s.goldenCore.farShore)
  )
    return [];
  const start = practiceStart(s);
  if (
    start === undefined ||
    s.month < start + months.wind ||
    recordedArt(s, start)
  )
    return [];
  const art = practicing(s);
  if (s.month < start + months[art]) return [];
  const hand = s.foundationJourney.cliff?.turns?.includes("he")
    ? "贺崇在断潮崖保下的右手，今儿托着一碗水。"
    : "贺崇把一碗水搁在右手背上。";
  const cuff = injuredWrist(s)
    ? "断潮崖裂开的伤口还缠着布。"
    : "他右袖还扎在腰带上。";
  return [
    {
      id: letters[art],
      // Date notices inside long retreats. Never invent a delivery before an imported save.
      received: Math.max(before.month + 1, start + months[art]),
      sender: "断碑驿驿主",
      kind: "news",
      destination: "world",
      reliability: "personal",
      expires: null,
      title: art === "wind" ? "贺崇的回风扣" : "贺崇的悬鞘式",
      body:
        art === "wind"
          ? "好，我总算不用天天给院里那两盏风灯换纸了。" +
            hand +
            "剑尖一翻，两股风擦着灯笼往外走。中间那股直劲，倒把我的院门推开了。水还满着。贺崇说，这一式叫回风扣。"
          : "药车过桥，绞盘的销子断了。贺崇上前接住吊索。" +
            cuff +
            "他左手把空鞘往索里一穿，鞘口一沉，整车药就提了起来。我认得那一手，前些日子他在院里吊沙袋，换了我三根绳子才练成这招悬鞘式。",
    },
  ];
}

// Only He Chong can show his own technique. A courier may fight in his place.
function yardArt(s: State) {
  const p = s.secretPact;
  if (s.realm !== 1 || p.site !== "brokenStele" || p.manual || p.settled)
    return;
  return heChongArt(s);
}

export function yardMark(s: State) {
  const art = yardArt(s);
  if (art === "wind") return "院门正中留着一道深痕，两旁的纸灯却完好无缺。";
  if (art === "cord") return "三截磨断的麻绳散在贺崇脚边，鞘口还嵌着几丝麻絮。";
  if (s.secretPact.manual || s.secretPact.settled) return "";
  const start = practiceStart(s);
  if (start === undefined || s.month < start + 6) return "";
  return practicing(s) === "wind"
    ? "两盏纸灯之间，贺崇翻剑引风。一盏灯又破了。"
    : "贺崇用空鞘绞起一袋沙，吊索一松，沙袋又砸回地上。";
}

export function practicedMove(s: State) {
  if (s.secretPact.hazard?.progress !== 1) return;
  const art = yardArt(s);
  if (art === "wind")
    return {
      art,
      expected: "guardFlow",
      text: "回风扣。剑背一翻，两道风声分向左右，你胸前的衣襟却被一股直劲压得贴紧。",
      success: "你架住迎面的直劲，两道旁风掠过身后。贺崇笑了一声。",
      miss: "旁风只卷起几片落叶。中间那股劲直撞胸口，你退到了院门边。",
    } as const;
  if (art === "cord")
    return {
      art,
      expected: "breakFlow",
      text: "悬鞘式。贺崇左手翻起空鞘，长索缠上了你的腰。鞘口还没压下，他胸前露出一线空当。",
      success: "你抢进他怀里，掌心已抵住衣襟。贺崇只得撤鞘解索。",
      miss: "鞘口一沉，你的双脚忽然离地。贺崇松开长索，等你站稳。",
    } as const;
}

import type { State } from "../world";
import { heartMemory } from "./heart-mirror";
import { artifactIds } from "../equipment/control";
import { itemArt } from "../presentation/art";

export function epilogueArt(id: string) {
  return artifactIds.some(tool => tool === id) ? itemArt(id) : `/art/items/${id}.webp`;
}

function keepsake(s: State) {
  const answer = s.high?.heart;
  if (!answer) return "spirit-lantern";
  if (answer.choice === "cut") return "sword";
  // The ore and blade encounters leave a sword knot and a wick in heartEcho.
  if (answer.memory === "ore") return "sword";
  if (answer.memory === "blade") return "spirit-lantern";
  return heartMemory(s).art;
}

// Only read the settled text. In particular, opening a page must never call
// handOver again. Older saves have a single paragraph and keep every word.
export function epilogue(s: State) {
  const h = s.high;
  if (h?.scene !== "finish" || !s.result) return [];
  const together = h.end === "ascend" && !h.marks.includes("loneStep");
  const qin =
    together &&
    h.bond === "qin" &&
    (h.marks.includes("qinCross") || h.marks.includes("qinLed"));
  const su =
    together &&
    h.bond === "su" &&
    (h.marks.includes("suCross") || h.marks.includes("firstSu"));
  const [opening, river, home, ...rest] = s.result.split("\n");
  const legacy = rest.join("\n");
  const first = {
    title: h.end === "ascend" ? "天门之外" : "山门之内",
    text: opening!,
    place: "",
    item: "",
    actor: qin ? "秦照晚" : su ? "苏婉宁" : "",
    action: "",
  };
  if (!river && !home && !legacy)
    return [{ ...first, actor: "", text: s.result }];
  const pages = [first];
  if (qin || su)
    pages.push({
      ...first,
      title: qin ? "两把炉钥" : "潮图上又一里",
      action: qin ? "把炉钥递给照晚" : "接过婉宁的笔",
      text: qin
        ? "你摊开手。照晚把两把炉钥碰得叮当一响，又分了一把给你。“收好。明日开炉，你来掌火。”"
        : "你在潮图上续了一小截水线。婉宁攥着你的袖口笑了。“夫君，画偏了。往我这边来一点。”",
    });
  if (river)
    pages.push({
      title: "渡口的后来人",
      text: river,
      place: "/art/outer-sea/ferry.webp",
      item: h.homeward?.relic || "route-map",
      actor: "",
      action: "",
    });
  if (home)
    pages.push({
      title: "旧日山中",
      text: home,
      place: "/art/shadow-trail/courtyard.webp",
      item: keepsake(s),
      actor: "",
      action: "",
    });
  if (legacy)
    pages.push({
      title: "人间留痕",
      text: legacy,
      place: "/art/sect-return/hall.webp",
      item: "manual-breath",
      actor: "",
      action: "",
    });
  return pages;
}

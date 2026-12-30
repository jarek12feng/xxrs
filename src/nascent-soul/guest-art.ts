import type { State } from "../world";
import { peerArt } from "../second-volume/attire";
import { guestName } from "./guest-name";
import { suAttire } from "../presentation/su-attire";

// Use the persisted attendance list, never infer attendance from cultivation rank.
export function ceremonyGuests(names: readonly string[], game?: State) {
  return names.map((name) => ({
    name: guestName(name),
    facing: name === "苏婉宁" || name === "澄渊宗轮值使者" ? 1 : -1,
    replyColumn:
      name === "衡璇院轮值使者" ? 1 : name === "澄渊宗轮值使者" ? 2 : undefined,
    art:
      name === "苏婉宁"
        ? (game?.social.gender === "male" && peerArt(game, name, "tea")) || suAttire.jade
        : name === "尹照川"
          ? "/art/companionship/yinzhaochuan-travel.webp"
          : name === "衡璇院轮值使者"
            ? "/art/review-fixes/hengxuan-envoy-v1.webp"
            : name === "澄渊宗轮值使者"
              ? "/art/review-fixes/chengyuan-envoy-v1.webp"
              : "/art/review-fixes/duty-envoy.webp",
  }));
}

import type { State } from "../world";
import { teachingPost } from "../recognition/mentors";

export function teacherAt(game: State, hall: "dan" | "jian") {
  const post = teachingPost(game, hall);
  const actor = hall === "dan"
    ? post.successor ? "/art/foundation-journey/healer-sister.webp" : "/art/characters/wenheng.webp"
    : post.successor ? "/art/foundation-journey/ferry-guard.webp" : "/art/initiation/jiheng-standing.webp";
  return { ...post, actor };
}

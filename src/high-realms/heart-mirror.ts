import type { State } from "../world";
import { kept } from "../foundation-journey/tide-cliff/record";

const memories = {
  rope: [
    "manual-guard",
    "潮水又漫上了石台。苏婉宁腕上的绳结打得很紧。“你说先来接我。那一息，你的手伸向了哪里？”",
    "腕上的绳结",
  ],
  frost: [
    "manual-breath",
    "纪闻霜在雪里摊开手。你把那半页霜法递给了旁人。雪停了，她的手还伸着。",
    "半页霜法",
  ],
  drug: [
    "vial-refined",
    "炉火将熄。韩砺舟的剑鞘还托着空瓶。“只差半盏。道友，你那一炉成了么？”",
    "一只空瓶",
  ],
  wen: [
    "medicine-tag",
    "你追出去七步。又是那扇照透了火光的窗。窗里有人喊你回头。第七步还没落下。",
    "那扇窗",
  ],
  ore: [
    "spirit-stone",
    "苏婉宁解下剑穗上的活结，搁在裂开的照水盘上。“说好先修我的盘。那块器髓呢？”",
    "剑穗上的活结",
  ],
  blade: [
    "sword",
    "截潮独传在你掌中。阮芷腕上的灯却亮了。“若非得我替他受这一劫，你还出剑么？”",
    "半截灯芯",
  ],
  pill: [
    "foundation-pill",
    "陆迟把筑基丹推回来。你看见当年那个自己，喉头动了一下。“再来一次，舍得么？”",
    "那瓶筑基丹",
  ],
  hand: [
    "manual-guard",
    "石台又裂了。这回落水的是你，手边垂下一条熟悉的腕绳。岸上人问：“可敢松开剑？”",
    "那条腕绳",
  ],
  ferry: [
    "spirit-lantern",
    "药舟靠了岸。少年摊开手，掌心托着你的金丹。“碎了它，你还有什么？”",
    "渡口的一盏灯",
  ],
} as const;
export type HeartAnswer = {
  memory: keyof typeof memories;
  choice: "carry" | "cut";
};

export function heartMemory(s: State) {
  const c = s.foundationJourney.cliff,
    marks = s.high!.marks;
  const id =
    c?.turns?.length && !kept(c)
      ? "rope"
      : marks.includes("betrayedPage")
        ? "frost"
        : marks.includes("drugStolen")
          ? "drug"
          : marks.includes("lostWen")
            ? "wen"
            : s.second?.flags.snatch
              ? "ore"
              : marks.includes("heBook")
                ? "blade"
                : s.qiJourney.volume?.flags.gift
                  ? "pill"
                  : c?.turns?.includes("rope")
                    ? "hand"
                    : "ferry";
  const [art, story, name] = memories[id];
  return { id, art, story, name } as const;
}

export function answerHeart(s: State, choice: HeartAnswer["choice"]) {
  const v = s.high!,
    memory = heartMemory(s);
  if (v.heart || v.marks.includes("storm")) return "";
  v.heart = { memory: memory.id, choice };
  s.qiJourney.volume!.cue = choice === "cut" ? "sword-passing" : "guard";
  return choice === "carry"
    ? "“是我。都记着。”幻影没入丹纹。"
    : "“这一次，我自己出剑。”幻影应声而裂。";
}

export function heartEcho(h: HeartAnswer) {
  return h.choice === "carry"
    ? " 雷声散时，你仍记得" + memories[h.memory][2] + "。"
    : " 碎丹那夜，你一剑斩断的幻影，再也没有回来。";
}

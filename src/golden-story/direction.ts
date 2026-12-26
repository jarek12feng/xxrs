import type { GoldenStory } from "./state";

export const directionPapers = {
  sect: {
    title: "青岳宗缺页目录",
    entry: "凝丹一卷齐全。凝婴一卷，存目，缺正文。",
    signature: "青岳宗旧藏",
    receipt: "你照着原册抄下缺页的卷次。陆怀真的批注停在凝婴篇首，往后只留了几格空白。管书人替你夹好书签：“过了云壁，把这几行给外海论法席的人看。他们认得卷名。”",
  },
  independent: {
    title: "药路引荐短札",
    entry: "持札者来问凝婴旧卷，烦指外海论法席所在。",
    signature: "药路引荐",
    receipt: "你把要找的卷名报给药路引荐人。他只写了你的姓名和来意，折起短札：“外海古渡有个论法的地方。带着这个，省得站在码头上挨船打听。”",
  },
} satisfies Record<Exclude<GoldenStory["direction"], "none">, {title:string;entry:string;signature:string;receipt:string}>;

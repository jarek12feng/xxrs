import { canLend } from "../abode/cycles";
import type { Page } from "./page";
import { deadlines } from "./contested";
import { beginPassage } from "./passage";

// The right to the rubbing and custody of the original are distinct.
export function seekAtlas(p: Page) {
  const { v, has, s, mark, su } = p;
  if (
    !su ||
    !v.council ||
    v.council.seats.steles ||
    has("well") ||
    has("atlas") ||
    has("suRubbing") ||
    has("suOriginal") ||
    has("suSold") ||
    !has("stage1") ||
    s.month > deadlines(p)[2]
  )
    return;
  const inside = has("suLearn"),
    price = inside ? 32000 : 8000;
  if (v.funds.su < price) return;
  v.funds.su -= price;
  v.council.cash[2]! += price;
  mark(inside ? "suOriginal" : "suRubbing");
  s.log.unshift({
    month: s.month,
    kind: "story",
    text: inside
      ? "苏婉宁抵上三道水路，另付三万二千石。碑阴第一席已易主。"
      : "苏婉宁付八千石换得外碑拓片，原图留在阵中。",
  });
}

export function meetAtlas(p: Page) {
  const { v, has, s, go, next, buy, fight, show } = p;
  if (!has("suOriginal")) return false;
  const together = v.bond === "su";
  const cleared = p.b.shallows?.stele?.result === "won";
  const close = s.social.bonded && !together;
  if (!p.su) {
    show(
      "碑阴 · 旧墨",
      "星纸已脆，苏婉宁押在碑下的那道潮痕还在。",
      "star-steles",
      "",
      "one-brush",
    );
  } else
    show(
      "碑阴 · 有人先到",
      cleared
        ? together
          ? "婉宁松开袖口，露出半幅图。“夫君，这八道阵纹都叫你点亮了。可还认得我那条水路？”"
          : "苏婉宁拈起笔，给你让出半幅图。“这八道阵纹算你的。余下的，一起拓？”"
        : together
          ? "婉宁拿袖子挡住碑角。“夫君，这回是我先到。要图，拿什么来换？”"
          : close
            ? "她把地图卷起一半。“想跟我一起看，还是想把它赢回去？”"
            : has("suHe") && !p.he
              ? "苏婉宁按住图角那方旧剑印。“这半幅上还有他的名字。你要取，得先胜过我。”"
              : has("suHe")
                ? "贺崇的剑印压在图角。苏婉宁伸出手。“我出水路，他出剑。这一季的泉脉，道友肯出么？”"
                : "苏婉宁在碑阴按下最后一笔。“三条水路，三万二千石。道友，我可舍不得白送。”",
      "star-steles",
      "苏婉宁",
      together ? "two-brushes" : "trade-moves",
    );
  function take(text: string, ...marks: string[]) {
    v.marks = v.marks.filter((m) => m !== "suOriginal");
    go("lands", text, "suConcede", "well", "atlas", "crystal", ...marks);
  }
  if (p.su) {
    fight(
      "raceMap",
      together ? "与婉宁赌一回原图" : "同证星位，胜者留图",
      "苏婉宁",
      has("suHe") && p.he ? [452, 670] : [416, 634],
      76,
      (w) => {
        if (w) take("她将卷轴抛过来。“别把我的名字也擦了。”", "suRace");
        else
          go(
            "lands",
            "她收起原图。你从那一招里认出了自己的星影。",
            "well",
            "crystal",
            "suRace",
          );
      },
      "败则只得亲证，原图归她",
    );
    if (canLend(s) && !has("leasedSpring") && !has("share"))
      p.add(
        "lendVein",
        "让出一季泉脉，同看原图",
        "失去行功加速，拓图可定标",
        () => {
          v.marks = v.marks.filter((m) => m !== "vein");
          go(
            "lands",
            "她把两份拓本压在一起。泉水漫过图边，露出第四渡。",
            "well",
            "crystal",
            "atlas",
            "sharedStars",
            "leasedSpring",
          );
        },
      );
    const price =
      (together ? 12000 : close ? 18000 : has("suAid") ? 20000 : 32000) -
      (cleared ? 8000 : 0);
    buy(
      "readWithSu",
      cleared ? "借阵影省八千石，同拓星图" : "替她分担阵石，拓一份",
      price,
      0,
      "她留原图，你得定标之法",
      () => {
        v.funds.su += price;
        go(
          "lands",
          "她把笔塞进你手里。“最后这寸，自己画。”",
          "well",
          "crystal",
          "atlas",
          "sharedStars",
        );
      },
    );
  } else
    fight(
      "traceMap",
      "循旧墨破碑阵",
      "碑中身",
      608,
      71,
      (w) => {
        if (w) take("潮线从纸上浮起，落回你的手心。");
      },
      "胜取原图",
      "array",
    );
  next(
    "trace",
    "循星影收念",
    "lands",
    "你记下碑阴的脚印，收回分念。",
    "well",
    "crystal",
  );
  return true;
}

export function independentTide(p: Page) {
  const { v, has, show, next, add } = p;
  const ready = p.su && has("suLearn") && v.funds.su >= 24000;
  const grief = has("suHe") && has("heDead");
  const waits =
    !ready || !!(has("suHe") && p.he && !has("suOriginal") && !has("joined"));
  show(
    "门前 · 她的第三十七里",
    !p.su
      ? "井沿上，潮图的最后一寸墨已经干了。"
      : waits
        ? has("suHe") && p.he
          ? "贺崇的剑还横在第二道潮线前。她收笔。“我们等下一潮。道友先行。”"
          : "她把空白留在图尾。“这一寸，我想再量一遍。”"
        : grief
          ? "她放下贺崇的断剑。“这一程，我自己走。你不必来接。”"
          : has("suHe") && p.he
            ? "贺崇把剑插在渡口。“我守潮口，你先开门。”苏婉宁已踏上第一阶。"
            : has("suOriginal")
              ? "苏婉宁翻过太虚古图。背面画的竟是另一扇门。“我先试一回。你留神脚下。”"
              : "苏婉宁把自己的名字刻在第三十七里。“这一潮最稳。我先走。”",
    "last-threshold",
    p.su ? "苏婉宁" : "",
    "sky-reply",
  );
  if (waits)
    next(
      "separateWays",
      "向井边一揖",
      "gate",
      "你收回神念，脚下第一阶亮了。",
      "suWaited",
    );
  else {
    add("seeTide", "驻足观潮", "她自备阵石，独过三关", () =>
      beginPassage(p, "independent"),
    );
    add("ownWay", "各走各的路", "她自己闯关，不出手接应", () =>
      beginPassage(p, "independent"),
    );
  }
}

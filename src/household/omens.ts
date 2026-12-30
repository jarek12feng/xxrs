import type { Page } from "../high-realms/page";
import { book } from "../economy/market";
import { done, hasAct, type Bed, type Plant, type Act } from "./record";
import type { State } from "../world";

const signs = {
  sedge: [
    "剑叶忽然离根。每逢你收剑，叶尖便跟着低下半寸。",
    "收剑入鞘，等叶尖垂下",
    "拔剑截断剑气",
    "叶尖在鞘上空走了一遍回身剑。",
    "剑气反削嫩叶，须等新叶。",
    "得剑穗，可随剑招推演一重",
  ],
  root: [
    "根须像脉搏一样轻颤。每三下就有一根细须停住，粗根还在跳。",
    "等细须再跳，循脉松土",
    "趁停脉拔起主根",
    "紫参缓缓松开石缝，细须托起两簇伴生草。",
    "一缕紫气逸回泥里，须等它再凝。",
    "另收伴生灵草六株",
  ],
  star: [
    "水上有两朵花。抬手遮星，水中那朵却还是亮的。",
    "合眼，以神识碰水中的倒影",
    "仰头接天星",
    "水里的花先开了。识海里，一颗暗星应声归位。",
    "花瓣一合，星光没入泉底。",
    "辨出暗星，得一重推演",
  ],
  frost: [
    "果上结霜，霜下有微弱的火光。寒气逼近，那一点红便缩小一圈。",
    "用掌心护住果心的火",
    "再引一道寒泉",
    "果壳裂开一线，暖雾贴着旧伤绕了一圈。",
    "红光熄了，须等果心回暖。",
    "伤势尽消，得三株灵草",
  ],
} as const;
export const signOf = (k: Plant): Act => `${k}Sign`;
export const omenText = (bed: Bed) =>
  bed.omen === "open"
    ? signs[bed.kind][0]
    : bed.omen === "failed"
      ? "异象已散，药力养足仍能采收。"
      : bed.omen === "saved"
        ? signs[bed.kind][3]
        : "";
export function readOmen(p: Page, bed: Bed) {
  const { s, b, v } = p,
    k = bed.kind,
    add = book(p, "洞府"),
    [, yes, no, pass, fail, gain] = signs[k];
  if (bed.omen === "open") {
    const right = () =>
      add(
        "omen-save",
        yes,
        "循异象再试一手",
        () => {
          bed.omen = "saved";
          b.last = pass + gain + "。";
          b.cue = "discern";
          if (k === "root") s.herbs += 6;
          else if (k === "frost") {
            s.herbs += 3;
            s.injury = 0;
          } else v.focus++;
        },
        (k === "sedge" || k === "star") && v.focus >= 4
          ? "推演已满，可先收手"
          : "",
      );
    const wrong = () =>
      add("omen-break", no, "循异象再试一手", () => {
        bed.omen = "failed";
        bed.age -= 24;
        b.last = fail + "再引泉养足，仍可采收。";
        b.cue = "failure";
      });
    if (k === "root" || k === "star") {
      wrong();
      right();
    } else {
      right();
      wrong();
    }
    add("omen-close", "收手，护住整株", "放弃异象，直接采收仍可", () => {
      bed.omen = "failed";
      b.last = "你收回灵力，枝头又静了下来。";
    });
    return true;
  }
  if (!bed.omen && !hasAct(s, signOf(k)))
    add(
      "omen-open",
      {
        root: "听参脉",
        star: "辨水中花",
        frost: "察看霜中火",
        sedge: "试接剑叶",
      }[k],
      "异象只此一回 · 失手损两年药力，亦可直接采收",
      () => {
        bed.omen = "open";
        b.last = "看清药性再出手。失手损两年药力，亦可收手保住整株。";
        b.cue = "water-drop";
      },
    );
  return false;
}
export function rememberOmen(s: State, bed: Bed) {
  if (bed.omen) done(s, signOf(bed.kind));
}

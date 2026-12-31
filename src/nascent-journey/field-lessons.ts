import type { State } from "../world";
import { isTideArt, type TideArt } from "./tide-inheritance";
import { reflectionAt, learned } from "./old-sites";
import type { NascentJourney } from "./state";

// One earlier insight and one reflection at the threshold. The proof
// belongs to the character even if they later equip a different technique.
export const lessons = {
  blade: {
    site: "lamp",
    name: "听松剑经",
    clue: "青岳宗寄来一截断桩。满院剑痕都偏了半掌，背后那只灯钩，百年来没挨过一剑。",
    solo: "收剑入鞘，再看他走一趟",
    teach: "只留半道剑痕，让他续完",
    kept: "你散去护灯的剑气。少年踉跄一步，先把灯掩进怀里。出鞘多年的本命剑，在鞘里轻轻一鸣。",
    taught:
      "少年照着剑痕走到一半，停下来等身后的师弟。再落脚时，他把那半道弧又让宽了一寸。",
    prop: "穿过灯影的剑罡",
    trouble:
      "倒影里，天门垂下一线剑罡。你每添一分剑力，江面就多裂开一寸。裂痕底下，两个孩子正并肩提灯过桥。",
    answer: "过桥的孩子走了半道，忽然侧身。剑院那半道弧，恰好多让了一寸。",
    use: "剑域让开半步，只斩余波",
    result:
      "你让剑罡从两域之间穿过。末尾那一缕扫向人间，才被你拦下。江心一线白光散尽，孩子们还在争谁提灯。",
    gain: 104,
  },
  spring: {
    site: "pear",
    name: "长春诀",
    clue: "药乡寄来一枝梨花。花下结着去年的果子，枝头却生着霜。落款的笔迹，已经换了三回。",
    solo: "散去指尖春意，等花自己落",
    teach: "留半枚春印，让她自己落剪",
    kept: "指尖的青光一散，老梨落尽了花。你掌心还捧着最后一瓣，树皮底下，冬芽已悄悄合紧。",
    taught:
      "小姑娘提剪走了一圈，偏留下最枯的那根枝。「这根得睡一冬。祖母教过我。」你把催春的印诀抹去了一笔。",
    prop: "一息枯荣的梨林",
    trouble:
      "倒影里，天门漏出一线春光。每过一息，山下梨林就开过一年花。最老的那株已经空了心。",
    answer: "山下有人沿着你留下的空白落印。满坡飞花间，唯独那根枯枝还在沉睡。",
    use: "撤去长春印，给群山还一冬",
    result:
      "你收拢地脉中的春气，任霜雪落满枝头。雪底传来极轻的一响。神识扫过百里，千万枚冬芽正一同合紧。",
    gain: 104,
  },
  breath: {
    site: "shed",
    name: "归元息",
    clue: "断潮山寄来三层蛇蜕，每层都缺了同一角。药工说，山里只有一条青蟒，泉里却有三道呼吸。",
    solo: "收回分念，听空山自息",
    teach: "授一息留影之法，听他回声",
    kept: "你一一收尽分念。水底又传来一息。崖上松枝拂过泉面，恰好划开旧蜕上的缺口。",
    taught:
      "你只传了一息。年轻的药工低头试了几回，忽然笑道：「剩下这一息，山里会替我接上。」",
    prop: "门外迟归的一息",
    trouble:
      "你试着唤回分念，天门里同时答了两声。两道身影都记得你此生的名姓，连抬手的先后也分毫不差。",
    answer: "远山传来断潮山药工的吐纳声。每过一息，便空出一息。",
    use: "停息一瞬，听谁先应",
    result:
      "你停了呼吸。一道身影仍在答话，另一道随你静了下来。收回沉默的那一缕神念时，山风刚好穿过胸口。",
    gain: 105,
  },
} as const;
export type LessonForm = keyof typeof lessons;
export interface FieldLessons {
  taughtAt?: number;
  revisedAt?: number;
  first?: { form: LessonForm; choice: "keep" | "teach" };
  last?: LessonForm | "ferry" | TideArt;
}
export const scaleAt = reflectionAt;
const formKey = (v: unknown): v is LessonForm =>
  typeof v === "string" && Object.hasOwn(lessons, v);

export function validFieldLessons(j: NascentJourney, s?: State) {
  const p = j.oldSites?.lessons;
  if (p === undefined) return true;
  if (
    !p ||
    typeof p !== "object" ||
    Array.isArray(p) ||
    !j.confluence ||
    !j.works?.complete ||
    !Object.keys(p).every((k) =>
      ["first", "last", "taughtAt", "revisedAt"].includes(k),
    ) ||
    (!p.first && !p.last) ||
    (s && (s.version < 134 || s.realm !== 3))
  )
    return false;
  const { taughtAt, revisedAt } = p;
  if (
    Object.hasOwn(p, "taughtAt") &&
    (p.first?.choice !== "teach" ||
      taughtAt === undefined ||
      !Number.isSafeInteger(taughtAt) ||
      taughtAt < 0 ||
      (s && (s.version < 136 || taughtAt > s.month)))
  )
    return false;
  if (
    Object.hasOwn(p, "revisedAt") &&
    (taughtAt === undefined ||
      revisedAt === undefined ||
      !Number.isSafeInteger(revisedAt) ||
      revisedAt < taughtAt + 12 ||
      (s && revisedAt > s.month))
  )
    return false;
  const v = j.growth?.cultivation;
  if (!Number.isInteger(v)) return false;
  const proved = (f: unknown) =>
    formKey(f) &&
    learned(j, lessons[f].site) &&
    (!s || s.growth?.training?.[f] === 2);
  if (
    Object.hasOwn(p, "first") &&
    (!p.first ||
      typeof p.first !== "object" ||
      Array.isArray(p.first) ||
      Object.keys(p.first).length !== 2 ||
      !proved(p.first.form) ||
      !["keep", "teach"].includes(p.first.choice) ||
      v < 1201)
  )
    return false;
  if (
    Object.hasOwn(p, "last") &&
    (j.fullWorks?.phase !== 3 ||
      v <= scaleAt ||
      !learned(j, "ruler") ||
      (isTideArt(p.last)
        ? p.last !== j.people?.tide
        : p.last !== "ferry" && !proved(p.last)))
  )
    return false;
  return true;
}

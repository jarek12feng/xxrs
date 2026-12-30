import { active } from "../economy/peers/house";
import type { State } from "../world";
import { hasAct } from "./record";

export function remains(s: State) {
  if (!s.high) return [];
  const rows: { title: string; body: string; item: string; place: string }[] =
    [];
  const a = s.abode,
    v = s.high,
    blade = s.journey.branch === "jian";
  const school = "/art/sect-return/hall.webp",
    yard = "/art/shadow-trail/courtyard.webp";
  if (hasAct(s, "returnForm") || hasAct(s, "keepForm"))
    rows.push({
      title: blade ? "雪阶上的脚印" : "针囊里的一页",
      item: blade ? "sword" : "manual-herb",
      place: school,
      body: hasAct(s, "returnForm")
        ? blade
          ? "雪又盖住了石阶。领剑的孩子向后让出一步，等最小的那个跟上。鞘上刻着两行小字，头一行是季衡。"
          : "药庐里，学徒没有急着下针。他等到第二道脉搏轻轻跳起来，才把温蘅那页方子翻给师弟看。"
        : blade
          ? "季衡那条断绳系在你当年留下的剑架上。绳头朝着天门，风一吹，便轻轻点一下头。"
          : "温蘅的旧针囊里，有一管没装针。夹层里多了一张你亲试过的脉图，末尾署着师徒两个名字。",
    });
  if (hasAct(s, "returnHall") || hasAct(s, "legacy"))
    rows.push({
      title: "青岳的下一课",
      item: "manual-breath",
      place: school,
      body:
        (hasAct(s, "openPeak")
          ? "山门外又摆开蒲团。领讲席的那位散修，还记得第一回去听道，连双鞋也没来得及穿。"
          : hasAct(s, "keepPath")
            ? "演法台上，金丹碎了又合。那个抓过你衣袖的孩子，如今也把自己的衣袖递给了旁人。"
            : "传功阁的门开着。") +
        (hasAct(s, "legacy")
          ? "陆怀真当年留白的地方，夹满了后人批过的小签。"
          : "玉简末尾还空着一行，等后来人自己写。"),
    });
  if (hasAct(s, "family") || hasAct(s, "lore") || hasAct(s, "wenRoot"))
    rows.push({
      title: "檐下旧席",
      item: "family-letter",
      place: yard,
      body:
        (hasAct(s, "trio")
          ? "护府阵图上挤着三个名字。最小的那个，后来被人连同他新改的那一笔，工工整整拓在了石壁上。"
          : hasAct(s, "family")
            ? "檐下的茶盏仍照那一晚的样子摆着。添茶的人连最后一盏也斟满了。"
            : hasAct(s, "lore")
              ? "桌上那份合写的阵图又添了几笔。落款挨得太近，一个名字叠进了另一个名字里。"
              : "") +
        (hasAct(s, "wenRoot")
          ? "药庐送来一卷新方。多出来的那八年，温蘅教过的孩子各写了一页。"
          : ""),
    });
  if (a && a.entrusted !== "none") {
    const c = v.lives?.student;
    const partner = v.bond !== "none" && active(s, v.bond);
    const owner =
      a.entrusted === "student" && c && !c.passed
        ? "沈砚舟"
        : a.entrusted === "partner" && partner
          ? v.bond === "su"
            ? "苏婉宁"
            : "秦照晚"
          : "守阁弟子";
    const text = hasAct(s, "dewGift")
      ? "引泉的旧石畦旁，新叶破土。木牌上那句“取药留根”，已经描过好几遍。"
      : hasAct(s, "craftGift")
        ? "炉台边传出第一声清响。旧器谱旁多了半寸新解，字迹还歪歪斜斜。"
        : hasAct(s, "lampGift")
          ? "门前亮起第一盏灯。山下有个抱着书的少年循灯走了上来。"
          : "灵泉重新漫过石阶。";
    rows.push({
      title: "府印落谁手",
      item: hasAct(s, "dewGift")
        ? "herbs"
        : hasAct(s, "craftGift")
          ? "sword-refined"
          : "manual-lantern",
      place: yard,
      body: owner + "把府印按进阵眼。" + text,
    });
  }
  return rows;
}

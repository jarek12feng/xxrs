import type { State } from "../../world";
import type { VolumeCommand } from "../../first-volume/rules";
import { northFair } from "../../first-volume/north-auction";
import { saleList } from "../sales";
import { titles } from "../peers/house";
import { consignments, windowFor } from "./orders";

export interface Entry {
  id: string;
  name: string;
  note: string;
  action?: string;
  owner?: string;
}
interface Invitation {
  title: string;
  when: string;
  items: Entry[];
}
export function invitation(s: State): Invitation | undefined {
  const b = s.qiJourney.volume,
    v = s.high,
    f = s.second;
  if (
    !b ||
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.crossing ||
    f?.duel ||
    v?.duel ||
    v?.trip ||
    v?.raid ||
    v?.council?.visit
  )
    return;
  const open = windowFor(s);
  if (s.realm === 0) {
    if (open)
      return {
        title: "坊市小拍",
        when:
          open === "open"
            ? "凝元前可举牌"
            : s.qiJourney.gates
              ? "凝元前，到坊市整备举牌"
              : "淬脉后到坊市整备，凝元前收槌",
        items: [],
      };
    if (!["home", "dose"].includes(b.scene)) return;
    const fair = northFair(s);
    if (fair)
      return {
        title: "北坡药行",
        when: fair.hint,
        items: [
          {
            id: "pill",
            name: "上品筑基丹",
            note: fair.benefit + "。芝归药行才开拍。",
            action: b.scene === "home" ? "dose" : "open",
          },
        ],
      };
    return;
  }
  if (s.realm === 1 && f) {
    if (open) {
      const items: Entry[] = [];
      if (f.mirror === "none")
        items.push({
          id: "mirror",
          name: "照隙镜",
          action: "bidmirror",
          note: "100 石起。御镜可省断潮阵资，换招辨影得手时增伤。",
        });
      if (!f.flags.ore && !f.flags.bought && !f.flags.alloy)
        items.push({
          id: "crystal",
          name: "沉纹矿晶",
          action: "bidcrystal",
          note: "100 石起。重铸二阶主器仍须炉期或另付炉钱。",
        });
      return {
        title: "晴川拍帖",
        when:
          open === "open"
            ? "余" + (f.due - s.month) + "月，离炉散场"
            : "地火分定后开拍，炉期七月",
        items,
      };
    }
    if (
      ["meet", "award"].includes(f.scene) ||
      (f.scene === "medicine" && f.holder !== "none" && s.month < f.due)
    )
      return {
        title: "晴川封匣",
        when:
          f.scene === "meet"
            ? "榜定后六个月内，若旁人得芝心可竞价"
            : "转契最迟第" + (f.due - 1) + "月动身",
        items: [
          {
            id: "medicine",
            name: "凝露芝心",
            action: "bidmedicine",
            note:
              "400 石起。" +
              (s.journey.main === "spring" ||
              (f.mirror === "me" && s.treasures.owned.mirror)
                ? "你能辨出暗蕊，可备两炉。"
                : "可作一炉主药。长春诀或照隙镜能辨暗蕊。"),
          },
        ],
      };
    return;
  }
  if (!v) return;
  if (s.realm === 2 && open) {
    const items: Entry[] = saleList(s).map((a) => ({
      id: a.k,
      name: a.name,
      owner: a.owner,
      note: [a.purpose, a.sign].filter(Boolean).join(" · "),
      action: "lot-" + a.k,
    }));
    items.push({
      id: "copper",
      name: "引雷铜骨",
      action: "bid",
      note: "首报二十四中品。可悟折骨锁剑，试雷省三十六中品、九个月，三雷首合卸力。",
    });
    return {
      title: "沧澜拍帖",
      when:
        open === "open"
          ? "余" +
            ((s.estate?.auction || s.month + 6) - s.month) +
            "月，入席争铜骨即收小拍与寄拍"
          : "丹元将过第二道水线时开拍",
      items,
    };
  }
  if (s.realm === 3 && open)
    return {
      title: "归墟飞帖",
      when:
        open === "open" ? "闭关定域或再寻一念前举牌" : "三峰事了，旧约席上见",
      items: [
        {
          id: "gem",
          name: titles.gem,
          action: "take-gem",
          note: "宜备六上品。亲自拍下另立雷契，斗法夺晶无契。",
        },
      ],
    };
}

// A side trip or a combat does not cancel the mark. Clear it once the
// corresponding sale really closes, including purchases by another bidder.
export function settleWish(before: State, s: State) {
  const b = s.qiJourney.volume,
    key = b?.fair?.wish;
  if (!key || !b?.fair) return;
  const f = s.second,
    v = s.high;
  const ended =
    before.realm !== s.realm ||
    (key === "pill" && b.flags.paid) ||
    (key.startsWith("qi-") &&
      (s.qiJourney.gates > 1 ||
        (key === "qi-bell" && s.treasures.owned.bell))) ||
    (f &&
      ((key === "mirror" && f.mirror !== "none") ||
        (key === "crystal" &&
          (f.flags.ore || f.flags.alloy || f.flags.bought)) ||
        (key === "medicine" && f.scene === "medicine" && f.holder === "none") ||
        (key !== "medicine" &&
          s.realm === 1 &&
          f.flags.closed &&
          f.scene !== "market" &&
          (f.scene !== "commission" || s.month >= f.due)))) ||
    (s.realm === 2 &&
      v &&
      (v.power >= 300 || Object.hasOwn(s.estate?.history?.lot ?? {}, key))) ||
    (s.realm === 3 && (s.estate?.peers?.deals.gem || (v?.power ?? 0) >= 1200));
  if (!ended) return;
  delete b.fair.wish;
  if (!b.fair.won) delete b.fair;
}

// Tracking is a bookmark, not a trade or a turn in the world economy.
export function track(s: State, c: VolumeCommand) {
  const b = s.qiJourney.volume;
  if (!b || !c.id || s.seen.includes(c.id) || b.step !== c.step) return s;
  const page = invitation(s);
  if (!page) return s;
  const key = c.action.slice(5);
  const item =
    page.items.find((r) => r.id === key && !r.owner) ??
    consignments(s).find((r) => r.id === key);
  if (key === "off" ? !b.fair?.wish : !item || key === b.fair?.wish) return s;
  const next = structuredClone(s),
    volume = next.qiJourney.volume!;
  next.seen = [...next.seen, c.id].slice(-512);
  volume.step++;
  if (item) (volume.fair ??= {}).wish = key;
  else {
    delete volume.fair!.wish;
    if (!volume.fair!.won) delete volume.fair;
  }
  volume.cue = "cloth-lift";
  volume.last = item
    ? "你在拍帖上圈出了" + item.name + "。"
    : "你抹去了拍帖上的朱圈。";
  volume.feedback = item ? page.when : "";
  return next;
}

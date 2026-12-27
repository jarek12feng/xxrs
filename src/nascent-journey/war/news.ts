import { gateEcho } from "../../timeline/council";
import { guests, guestProfile, standing } from "./invitations";
import { northernFavor } from "./dialogue";
import { flagBearer } from "./flag";
import type { State } from "../../world";
import type { MessageDraft } from "../../correspondence/sources";
import { fronts, places, pendingHe, spoils, sides, suAbsentAtDuel } from "./record";
import { traces } from "./discoveries";

export function warMail(s: State, before?: State): MessageDraft[] {
  const w = s.nascentJourney.war;
  if (
    !w ||
    !before ||
    s.life !== before.life ||
    s.status !== "alive" ||
    s.realm !== 3
  )
    return [];
  const prev = before.nascentJourney.war,
    out: MessageDraft[] = [];
  function send(
    id: string,
    title: string,
    body: string,
    sender = "古渡执书人",
    received = s.month,
  ) {
    out.push({
      id: "war:" + id,
      sender,
      title,
      body,
      received,
      expires: null,
      kind: id === "open" ? "invitation" : "reply",
      destination: "story",
      reliability: "personal",
    });
  }
  if (
    w.origin === "thunder" &&
    before.nascentSoul.celebration === "none" &&
    s.nascentSoul.celebration !== "none"
  )
    send(
      "ink",
      "贺帖上的旧印",
      "澄渊宗送印，照霜门送契，七家小宗只凑了一张纸。三张帖上，竟是同一笔朱批。「开闸之日，先渡掌印人。」落款沈渡虚。",
    );
  if (w.opened === undefined) return out;
  if (prev?.opened === undefined && w.origin === "thunder") {
    if (pendingHe(w))
      send(
        "open",
        "北台 · 三年生死帖",
        northernFavor(s)
          ? (northernFavor(s) === "rope" ? "断潮崖那截缆绳，我一直带着。" : "照玄那卷玉简，我翻得快散了。") +
            "北台争头筹，落剑便分生死。你若肯来，别再让了。三年后我随澄渊的头船去铸天炉，这一去，就不回来了。"
          : "归舟北台，立帖为凭。三年为限，过期我取头筹，澄渊宗的船先入铸天炉。你我此生再不相见。",
        "贺崇",
      );
    else
      send(
        "open",
        "五地封山令",
        "古渡归舟上，三方都给道友留了座。澄渊宗的冰窑先往云外铸天炉去，五年内封山。",
      );
  }
  if (w.feud && !prev?.feud)
    send(
      "north",
      "北台撤印",
      w.feud === "truce" ? "生死帖各收一半，贺长老的印原样交还。双方不再追问旧约。"
        : w.feud === "exile"
        ? "末班船已过海，贺崇再不回北台。澄渊宗的旗插上了铸天炉。"
        : w.feud === "defeated"
          ? "贺长老交还令印，自封洞府。持头筹的船已在天炉落锚。"
          : w.feud === "honor"
            ? suAbsentAtDuel(s) ? "北台所收阵盘两只，盘中俱无阵钉。贺长老遗剑已由澄渊宗领回。" : "守渡人来问，那日有没有人动过阵盘。我照实说了。两只盘都在我手里。船上的事，往后烦请到公岸交接。"
            : "贺崇的长老印已送回澄渊宗。山门三日不开。",
      w.feud === "honor" && !suAbsentAtDuel(s) ? "苏婉宁" : "北台守渡人",
      w.closed,
    );
  if (w.scout !== undefined && before.month <= w.scout && s.month > w.scout)
    send(
      "scout",
      "炉船捎来一截布",
      "前辈，手上已经结痂了。师父说我打的结一扯就散，您裹的倒牢，最后还是剪开的。我照样打了一个，烦您看看，对不对？",
      "澄渊宗 · 阿砚",
      w.scout + 1,
    );
  if (w.siege) {
    if (!prev?.siege)
      send(
        "end",
        "天门换印",
        w.siege === "broke"
          ? "沈渡虚的名字从总簿上消了。三枚碎印，各压在一页空纸上。"
          : w.siege === "shared"
            ? "七家合开的侧门没再合上。最先走过去的，是三名抬灯的小弟子。"
            : fronts[w.ceded!].name + "交割无误，侧门的渡费已清。",
      );
    return out;
  }
  for (const k of places) {
    const a = fronts[k],
      at = w.opened + a.deadline;
    if (before.month < at && at <= s.month && !w.losses[k] && !w.claims[k])
      send(
        k.toLowerCase(),
        a.site + "封山",
        a.sect + "增调了守阵人。" + traces[k].hint,
        "古渡探舟",
        at,
      );
  }
  if (spoils(w).length >= 3 && spoils(prev).length < 3)
    send(
      "seal",
      "旧契上的掌簿人",
      "我把三张地契摞到灯下。纸边的虫眼，三张都对得上。前日还跟我借笔的掌簿先生，说他从没见过这本账。你到旧界闸，替我问问他，笔什么时候还？",
    );
  return out;
}
export function warReview(s: State) {
  const w = s.nascentJourney.war,
    out: string[] = [];
  if (!w) return out;
  if (w.invitations) {
    for (const k of guests) {
      const row = w.invitations[k];
      if (row) out.push("修行第 " + row.at + " 月，与" + guestProfile(s,k,row.at).name +
        ({won:"交锋得胜。",left:"交手，中途收招。",lost:"比试落败。",proof:"合证余压之法。",legacy:"分掌五桩，受了分压诀。"}[row.answer]));
    }
    out.push(standing(s));
  }
  if (w.feud)
    out.push(
      "修行第 " +
        w.closed +
        " 月，北台撤印。" +
        {
          slain: "贺崇死在我手里。",
          truce: "我和贺崇各留半张生死帖，饮尽杯中酒。",
          honor: suAbsentAtDuel(s) ? "我与贺崇交盘一决。贺崇战死，双盘留在北台。" : "我应苏婉宁所请，撤阵一决。贺崇战死，她收走了两只阵盘。",
          ambush: suAbsentAtDuel(s) ? "我未撤潮阵，贺崇战死。北台收了那枚阵钉。" : "我未撤潮阵，贺崇战死。此后苏婉宁只托渡工传话。",
          defeated: "我败下阵来。贺崇取了头筹，从此封关。",
          exile: "贺崇得了头筹，渡海不归。",
        }[w.feud],
    );
  if (w.scout !== undefined)
    out.push(
      "修行第 " +
        w.scout +
        " 月，我在铸天炉替澄渊宗的阿砚裹了伤。" +
        (w.siege === "broke" ? flagBearer(w, s.month)!.memory : ""),
    );
  if (w.side)
    out.push(
      "古渡归舟，我选了" +
        sides[w.side] +
        "。" +
        spoils(w)
          .sort((a, b) => w.claims[a]!.at - w.claims[b]!.at)
          .map(
            (k) =>
              fronts[k].site +
              "，" +
              (w.claims[k]!.method === "trace"
                ? traces[k].result
                : "取回" + fronts[k].name + "。"),
          )
          .join(""),
    );
  if (w.siege)
    out.push(
      w.siege === "broke"
        ? gateEcho(s)?"天门阵破，印灵消散，三印归我。":"天门阵破，沈渡虚身亡，三印归我。"
        : w.siege === "shared"
          ? "我随七家小宗共开侧门。"
          : "我以" + fronts[w.ceded!].name + "换得天门侧路。",
    );
  return out;
}

import {hasAct} from "../household/record";
import { ids, cast, implement, get, owns, taken } from "../economy/peers/house";
import { past, bought } from "../economy/fortune";
import { carriesScript } from "../economy/thunder-script";
import type { Move } from "../combat";
import type { State } from "../world";
import { built } from "../abode/state";
import { knows, refinements } from "../economy/holdings";
import { techniques } from "./lineage-arts";

// Quoted before autoDecision, using the exact same effects for manual play.
export function attunement(
  s: State,
  move: Move,
  expected: Move,
  kind: string,
  shift: (d: number, i: number, n: string) => void,
) {
  const v = s.high!,
    d = v.duel!,
    a = s.estate,
    k = d.source,
    t = d.turn,
    prev = d.effect,
    hit = move === "strike",
    look = move === "discern",
    block = move === "guard",
    correct = move === expected,
    weak = d.hp * 2 <= d.maxHp!;
  if(!t&&hit&&hasAct(s,"sheath"))shift(9,0,"剑心草淬锋");
  if(!t&&look&&hasAct(s,"spirit"))shift(0,-9,"凝神花照影");
  if(t<2&&hasAct(s,"frostWard")&&(/storm|thunder|lightning|^test$|^protect/.test(k)||/雷|霜|寒/.test(d.name)))shift(0,-12,"玄霜护脉");
  if(!t&&s.abode?.charge){
    if(s.abode.mode==="sword"&&hit&&hasAct(s,"bladePool"))shift(8,0,"地火淬剑");
    if(s.abode.mode==="star"&&look&&hasAct(s,"starDial"))shift(0,-9,"暗星移位");
  }
  const carving = v.inscriptions?.at(-1);
  if (!t && carving && !carving.spent) {
    if (carving.hand === "qin") shift(14, 0, "刀背余锋");
    else if (carving.hand === "student") shift(6, -6, "渡旗回阵");
    else shift(0, -12, carving.hand === "su" ? "双潮回护" : "梨花照影");
  }
  if (s.abode?.lease && t < 2) shift(-4, 5, "分念守泉");
  if (s.abode?.charge && !t) {
    if (s.abode.mode === "sword") shift(hit ? 16 : 6, 0, "池中剑意");
    if (s.abode.mode === "star" && correct) shift(9, -9, "星盘先知");
  }
  if (
    ["homeEcho", "defendSpring", "guardLotus", "wakeSoul"].includes(k) &&
    built(s, "ward") &&
    t < 2
  )
    shift(0, -12, "护山大阵");
  if (!a) return;
  const array = k === "challenge-bud" && d.name === "七针残阵";
  const peer = array ? "sect" : ids.find((id) => cast[id][0] === d.name);
  if (peer && (kind === "human" || array)) {
    const home = get(s, peer);
    if (!t && v.disclosures?.some((r) => r.peer === peer))
      shift(hit ? -24 : -8, hit ? 8 : 0,
        cast[peer][0] + (hit ? "拆开你传的起手，趁隙反击" : "认出了你传的起手"));
    if (home && t === 0 && home.tool)
      shift(-2 * home.tool, home.tool * 2, implement(s, peer));
    if (home && t === 1 && home.art && move !== expected)
      shift(-2 * home.art, home.art * 2, cast[peer][4]);
    if (home?.used && t === 2) shift(-5, 0, "极品护身");
    if (home && home.relation < 0 && t === 1) shift(-3, 4, "旧怨未消");
    if (home && home.wound > s.month && !t) shift(5, -6, "旧伤未愈");
    if (owns(s, peer, "sand") && !t) shift(-3, 4, "剑砂淬锋");
    if (owns(s, peer, "fire") && t === 1) shift(-4, 4, "天炉紫焰");
  }
  if (taken(s, "sand") && !t && hit) shift(8, 0, "沉江剑砂");
  if (taken(s, "bud") && !t && v.scene.startsWith("storm"))
    shift(0, -14, "双生莲髓");
  if (!t && k.startsWith("storm")) {
    if (v.marks.includes("copper")) shift(0, -18, "铜骨卸雷");
    if (carriesScript(s)) shift(18, 0, "雷篆还击");
  }
  if (t === 1 && v.marks.includes("debt") &&
      ((v.rival === "he" && d.name === "贺崇") || (v.rival === "qin" && d.name === "秦照晚")))
    shift(-8, 6, "引雷铜骨反震");
  if (taken(s, "fire") && k === "split") shift(0, -7, "紫焰卸震");

  const duty = a.history?.duty;
  if (duty === "guest" && correct && !t) shift(6, -7, "衡璇星盘");
  if (duty === "elder" && v.scene === "release" && t < 2)
    shift(-6, 7, "长老宗誓");
  if (
    duty === "home" &&
    ["guardLotus", "wakeSoul", "defendSpring", "homeEcho"].includes(k)
  )
    shift(5, -7, "自辟道场");
  if (duty === "free" && k === "openVault" && !t) shift(23, -8, "散修先手");
  if (past(s, "removed") && k === "protect") shift(-4, 9, "母印火痕");
  if (past(s, "rentedGate") && k === "mark") shift(-6, 6, "一闸两念");
  if (past(s, "giftWen") && k === "protect" && weak) shift(0, -13, "温蘅留针");
  if (
    past(s, "stormHorn") &&
    !t &&
    (v.scene.startsWith("storm") || k === "protect")
  )
    shift(0, -20, "蛟骨卸雷");
  if (past(s, "openBook") && kind === "human" && t === 1)
    shift(-7, 5, "招式外传");
  if (bought(s, "map") && v.scene === "ambush" && !t) shift(9, -8, "残图辨伏");
  if (bought(s, "map", "he") && d.name === "贺崇" && !t)
    shift(-8, 7, "贺崇占潮");
  if (bought(s, "scroll", "sect") && k === "marrow") shift(-5, 5, "照霜识招");
  if (bought(s, "key", "sect") && k === "openVault") shift(-6, 5, "照霜先至");
  if (past(s, "owed") && k === "mark") shift(-5, 5, "旧阵失约");
  for (const item of s.treasures.artifacts) {
    const r = a.runes[item];
    if (!r || (v.spentTool === item && !v.marks.includes("toolFixed")))
      continue;
    const tag = refinements[item][r - 1]!;
    if (item === "tideBlade") {
      if (r === 1 && hit) shift(9, 3, tag);
      if (r === 2 && hit && prev === "discern") shift(18, 3, tag);
      if (r === 3 && hit && prev === "guard") shift(7, -7, tag);
    } else if (item === "tideSeal") {
      if (r === 1 && block) shift(0, -12, tag);
      if (r === 2 && kind !== "human") shift(5, -5, tag);
      if (r === 3 && t < 2) shift(0, -10, tag);
    } else {
      if (r === 1 && look && correct) shift(14, 0, tag);
      if (r === 2 && prev === "discern") shift(7, -4, tag);
      if (r === 3 && weak) shift(0, -12, tag);
    }
    if (weak && a.soul === item) shift(6, -9, "本命护主");
  }
  if (
    a.art &&
    s.journey.main === "blade" &&
    s.outerSea.method !== "clear" &&
    s.conclave.method !== "still" &&
    !t &&
    hit
  )
    shift(9, 0, techniques.blade[0]);
  if (knows(s, "keptRune") && v.scene === "release" && t < 2)
    shift(6, -6, "符芯针迹");
  if (knows(s, "soldMap") && v.scene === "ambush" && !t)
    shift(-5, 8, "水图外传");
  if (knows(s, "frostRent") && k === "marrow") shift(-4, 4, "寒脉分流");
  if (
    (knows(s, "atlasRent") || knows(s, "stoneOffer")) &&
    (k === "pressGate" || k === "stone")
  )
    shift(-5, 5, "星位泄露");
  if (knows(s, "paid") && k === "protect") shift(0, -6, "听雪还约");
  if (knows(s, "brokenWord") && k === "marrow") shift(-5, 6, "旧炉失约");
  if (knows(s, "gaveStar") && k === "mark") shift(5, -6, "共勘星位");
  if (knows(s, "beacon") && k === "protect") shift(0, -18, "护婴副阵");
  if (knows(s, "guarded") && k === "domain") shift(6, 0, "护泉");
}

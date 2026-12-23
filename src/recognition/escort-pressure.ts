import { cartHistory } from "../expedition/cart-history";
import { cartHelp, forkArrival } from "../arena/cart-banner";
import type { State } from "../world";
import { herbMarten } from "../qi-journey/herb-marten";
import { majorRealmLead } from "../realm-pressure";
import { realmStageLabel } from "../progression";
import type { RecognitionAction } from "./rules";

export const canSplitEscort = (s: State) =>
  s.realm === 3 && s.nascentJourney.growth.cultivation >= 600;

/** Only the optional mountain escort uses this encounter. The original trial remains a fight. */
export function escortPressure(s: State) {
  if (!majorRealmLead(s, herbMarten)) return null;
  if (s.realm === 1) return {
    action: "放开筑基灵息",
    outcome: "你放开灵息，篓绳齐齐一振。逐香灵貂缩回前爪，退到草间。背药的少年松开手，篓子在肩头稳稳当当。",
  };
  if (s.realm === 2) return {
    action: "以丹元护住全队",
    outcome: "丹元从队首铺到队尾。逐香灵貂还没跃上山道，便转身钻进草里。末尾的药工隔着山弯喊道：“这边也没风了！”",
  };
  if (!canSplitEscort(s)) return {
    action: "拂去山口逆风",
    outcome: "你拂平林间逆风，药香散进高处。逐香灵貂嗅了嗅，伏回松枝下。山口一静，隔着几道弯，也听得清车轴声。",
  };
  return {
    action: "分念照看山口",
    outcome: "你在山口照看药队，神念已随篓铃越过前坡。逐香灵貂转身退开，药队一路穿过林间。",
  };
}

export function escortPassage(before: State, after: State, action: RecognitionAction) {
  const pressure = escortPressure(before);
  if (!("tier" in action) || action.tier !== 0 || action.method !== "skill" ||
      !pressure || after.status !== "alive" || after.pending || after.social.scene ||
      after.month !== before.month + 1 || after.seen.at(-1) === before.seen.at(-1) || after.realm !== before.realm ||
      (before.realm < 2 && after.stones <= before.stones) ||
      !after.recognition.deeds.some(d => d.tier === 0)) return;
  const echo = escortEcho(before);
  return {
    realm: after.realm, gender: after.social.gender, cultivation: realmStageLabel(after),
    secondCart: !!echo && after.realm > 1,
    split: canSplitEscort(before),
    outcome: pressure.outcome + echo + forkEcho(before),
  };
}

/** The carts still use the player's old road even after the crew has changed. */
export function escortEcho(s: State) {
  const old = cartHistory(s);
  if (!old || !s.realm) return "";
  if (canSplitEscort(s))
    return "你还在替头车的药童系蓑衣，隔山的末车已传来一声「多谢」。赶车人抬头找了半天，才望见坡上的你。";
  if (s.realm >= 2)
    return old === "scattered"
      ? "前车一包，后车一包。药童拆开包袱，里头连一片碎叶也没掉。"
      : "车把式正要喊后车停下，忽然收了声。两辆车已先后过了弯，车辙旁那三道短线还露在外头。";
  if (old === "scattered") return "两包药都过了弯。你摊开手，掌心只沾了一点草香。";
  if (old === "bend") return "车轮滑向那块湿石。你脚下没动，轮子已经稳稳压回旧辙。";
  return "你的手离篓绳还有半尺，绳结就稳住了。背药的少年也伸手比了比，悄悄把袖子往上挽了一截。";
}

export function forkEcho(s: State) {
  return cartHelp(s) !== "fork" ? "" : s.realm < 2 ? forkArrival : "小旗一分，急药先走。后车的孩子也会打这手旗语了。";
}

export function oldRoadReflection(s: State, method: "skill" | "supplies") {
  if (method === "supplies") return "药童把最后一盏递给你。你同他们坐在路旁，尝出一点久违的苦味。";
  if (s.realm === 2) return "一过山口，你便收回丹元。少年挑起担子，自己走完了剩下那段上坡路。";
  return s.nascentJourney.growth.cultivation >= 1200
    ? "你本已抬手，见押尾的少年回身扶稳了新人的背篓，又把手放下。两个人的脚步渐渐合在一处。"
    : "车铃声远了。你在石上坐了一会，听松涛一阵阵漫过空山。";
}

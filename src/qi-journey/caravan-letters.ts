import type { State } from "../world";
import type { caravanAt } from "./caravan";

type Phase = ReturnType<typeof caravanAt>["phase"];
export type Letter = "herbs" | "survey";

// A battle still in progress or a legacy save cannot establish what was delivered.
function cargoAtGate(s: State) {
  const { cleared, cargo } = s.expedition;
  if (!cleared || !cargo || cargo === "tied") return;
  return cargo === "scattered" ? "half" : "whole";
}

function medicineSlip(s: State) {
  if (s.adventure.rescueChoice === "roots")
    return "你在山祠学的那个活结，我试了几回，细根果然没折。给我留四株，我想叫那两个小药童也动手试试。";
  if (s.adventure.rescueChoice === "supplies")
    return "渡口那位伤了手的船娘能摇橹了。她送来两只空篓，问我能不能也给船上留一点药。";
  return "背篓往往落在后头。我缝了几只小药囊，想让走在前头的人也能随手摸到药。";
}

function routeBook(s: State) {
  const cargo = cargoAtGate(s);
  if (cargo === "half")
    return "青嶂关那半篓药分给了两户。我挨家去问，才知道有一户隔着泉，雨天来回得走两趟。你若过泉，替我记下水线吧。";
  if (cargo === "whole")
    return "你保下的那一篓药，药童分了好几趟才送完。我跟他走了一程，走到泉边就没了路。你若过泉，替我记下水线吧。";
  return "我把往内府去的脚程倒过来算了一遍。去时能过的浅滩，回来时水就深了。劳你在图上标一标石阶。";
}

export function caravanLetter(s: State, id: Letter, phase: Phase) {
  if (!s.qiJourney.commissions.includes(id)) return id === "herbs" ? medicineSlip(s) : routeBook(s);
  if (id === "herbs") {
    const roots = s.adventure.rescueChoice === "roots";
    const ferry = s.adventure.rescueChoice === "supplies";
    return {
      loading: roots ? "小药童又来抢着扎篓了。你瞧，最小的那只结，他用左手也能解开。" :
        ferry ? "船娘缝了内袋，药包能贴身带着了。她还给领路的脚夫留了一只。" :
          "头一个领药囊的脚夫把针线借走了，说要给他徒弟也缝一个。",
      valley: roots ? "药童捎来一小截湿绳，说趟过两道水，解开结，根须上还挂着泥。" :
        ferry ? "渡口送来的药囊挂在头车。船娘教他们把袋口朝里折，过水时才不进雾。" :
          "药车还没到泉边，走在前头的徒弟已经从贴身小囊里摸出药，给师父裹好了脚。",
      home: roots ? "这张药签背面有两行歪字。小药童写的。「根都活着。下回换我教人打结。」" :
        ferry ? "船娘捎来一包晒干的药籽，托我分给药工。她还记着山上空下来的那畦地。" :
          "师徒俩回来交还空药囊。徒弟缝得比我还密，我把他的针脚描给你了。",
    }[phase];
  }
  return {
    loading: "照你记的水线，我给每车都拓了一张小图。去时认石阶，回时认岸上的白桩。",
    valley: "图是你补的，我在岸上钉了根白桩。雾里先别急着下水，等对岸应一声。",
    home: s.qiJourney.commissions.includes("herbs")
      ? "我拿你补的图去接末车，碰见温蘅在白桩边等。她数药囊，我数人。这回两边都齐了。"
      : "末车认出了白桩，先前头车一步回来了。小伙子把你的图贴在车辕上，连个角都没卷。",
  }[phase];
}

// A receipt records the actual handover. Later visits use the current journey phase instead.
export function caravanHandover(s: State, id: Letter) {
  if (id === "herbs") {
    const target = s.adventure.rescueChoice === "roots" ? "两个小药童各得两株。让他们照你的手法扎好，我再来拆结。"
      : s.adventure.rescueChoice === "supplies" ? "我给船娘留了半份。另半份发给脚夫，路上也用得着。"
        : "我把药分开装了，领路的和押尾的各带一囊。";
    return "药钱压在温蘅的回签下。「" + target + "」";
  }
  const destination = cargoAtGate(s) === "half" ? "隔泉那一户，我来跑。" : "明日我带药童去认路。";
  return "图资和一页拓本一同送回。郁青在新添的水线上点了一笔。「" + destination + "你回来也认这根白桩，别一个人摸黑过水。」";
}

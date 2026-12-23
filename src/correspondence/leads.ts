import type { State } from "../world";
import type { Letter } from "./state";
import { seaQuote } from "../outer-sea/rules";
import { tournamentLetterEdition, tournamentLetterLead } from "./conclave";
import { surveyPreparation, tideLetterEdition, tideLetterLead } from "./tide";
import { ferryTravel } from "../outer-sea/ferry-travel";
import { suAgendaLastMeet } from "../friend-journey/agenda";
/** Re-evaluates existing rules; a historical report never grants passage or a reward. */
export function messageLead(s: State, l: Letter): string {
  if (l.id.startsWith("return-lamp:")) {
    if (s.realm !== 2) return "";
    const lamp = s.outerSea.lamp;
    if (!lamp) return "古渡临海石台下，顺着引灯往桩脚看。";
    if (!lamp.verdict) return "蜡封竹筒已捞起，回古渡可接着查验。";
    if (!lamp.mirror) return "拆下的蚌镜还在渡口，等你拿主意。";
    if (!lamp.learned) return "潮桩下又响了三声。";
    return "";
  }
  if (l.id.startsWith("su-agenda:") && s.suAgenda) {
    const agenda = s.suAgenda;
    if (agenda.result) return s.month === agenda.result.occurredAt
      ? "测页刚带回古渡，等到下月再去旧地图台翻看。"
      : "到外海古渡的旧地图台可查看本期测记。";
    if (s.realm !== 2 || agenda.reply?.answer === "declined" ||
        s.tideSurvey.edition >= agenda.edition || s.month > suAgendaLastMeet(agenda.edition)) return "";
    const travel = ferryTravel(s);
    const last = suAgendaLastMeet(agenda.edition);
    if (travel && s.month + travel.months > last)
      return `回古渡至少需${travel.months}个月，已赶不上会合。她会独自勘测近壁。`;
    const route = !travel ? "回古渡的路还得先在地图上核对。"
      : travel.months ? `${travel.route}，最迟第${last - travel.months}月启程，船程${travel.months}个月。`
      : "已在古渡，到潮隙口会合。";
    return route + surveyPreparation(s);
  }
  const tournament = tournamentLetterEdition(s, l.id);
  if (tournament) return tournamentLetterLead(s, tournament);
  const tide = tideLetterEdition(l.id);
  if (tide) return tideLetterLead(s, tide);
  if (l.id.startsWith("friend:su:")) {
    const j=s.friendJourney;
    const latest=j.facts.filter(f=>f.learnedAt!==null).at(-1);
    if(latest?.id==='complete')return "她已休整完毕，先回药路静修；不必再赶去古渡探望，仍可沿旧信路通信。";
    if(j.visitedAt!==null)return "已在古渡当面探望，旧信留存；后续近况仍沿原信路送来。";
    if(s.realm!==2)return "这封旧信留作见闻，去向请以新的来信为准。";
    if(latest?.id==='returned'||latest?.id==='resting') {
      const until=j.startedAt!+18;
      if(s.month>=until)return "这次返渡休养的日子已经过去，先候新的回音，不必按旧信赶路。";
      const travel = ferryTravel(s);
      if (!travel) return "先安顿好眼前的事，再核对回古渡的路程。";
      if (!travel.months) return "已在外海古渡，去侧堤石台旁找苏婉宁。";
      const timing = s.month + travel.months >= until
        ? "照此走会错过她在古渡休养的日子，等她来信就好。"
        : `最迟第${until - travel.months - 1}月动身，预计可赶上她在侧堤休养的日子。`;
      return `${travel.route}，单程${travel.months}月。${timing}`;
    }
    return "可沿旧信路联系；古渡侧堤留有去向线索，出行期间不能当面探望。";
  }
  if (l.id.startsWith("sea:ruins")) {
    const o = s.outerSea;
    if (o.cleared === 2)
      return "此处历练已经完成；所得之后续用途，可于人物、功法与法宝处细看。";
    if (s.realm !== 2) return "这封旧信留作见闻；当前去路以地图与现场为准。";
    if (o.location === "home") return "先沿已有航路前往外海古渡，再核对行装。";
    if (o.location === "guild") return "先从沧澜会馆沿航路返回古渡。";
    if (o.location === "ruins")
      return "已经抵达遗迹，请在现场继续探查，留意阵压与退路。";
    if (o.cleared === 1 && o.reward === "none")
      return "先在古渡选择外府机缘，再准备内府之行。";
    if (!o.prepared) {
      const q = seaQuote(s, { kind: "prepare" });
      return (
        q.error ||
        `在古渡准备遗迹行装，需要${q.stones}灵石、${q.herbs}灵草、${q.months}月。`
      );
    }
    const q = seaQuote(s, { kind: "enter" });
    return q.error || `行装已备，可以从古渡沿潮路入府，行程${q.months}月。`;
  }
  return "";
}

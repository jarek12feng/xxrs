import type { State } from "../world";
import type { MessageDraft } from "../correspondence/sources";
import { tideKnown, tideSchedule, tideSurveyMonths } from "./index";
export const resultText = {
  none: "",
  careful: "你在浅廊采得灵草4，沿绳平安返渡。",
  deep: "你辨清深处潮纹，带回灵草6、玄铁料2。",
  retreated: "你在深处及时撤回，带回灵草2，擦伤增加1。",
  interrupted:
    "探潮途中停了下来，行装已经用去，未能带回材料。",
};

export function tideNoticeMessage(
  edition: number,
  opens: number,
  closes: number,
): MessageDraft {
  return {
    id: `tide:${edition}:notice`,
    kind: "opportunity",
    sender: "古渡守潮人",
    title: "潮隙侧廊将露出石道",
    body: `旧府侧廊第${opens}月露出石道，第${closes}月涨潮。先回古渡，备灵石6、灵草2。浅探往返${tideSurveyMonths.careful}个月，深探往返${tideSurveyMonths.deep}个月，均须在涨潮前返渡。`,
    destination: "world",
    reliability: "public",
    expires: closes,
  };
}
export function tideMessages(s: State): MessageDraft[] {
  if (!tideKnown(s)) return [];
  const q = tideSchedule(s.month),
    out: MessageDraft[] = [];
  if (s.realm === 2 && s.month >= q.announces && s.month < q.closes)
    out.push(tideNoticeMessage(q.edition, q.opens, q.closes));
  const t = s.tideSurvey;
  if (t.edition)
    out.push({
      id: `tide:${t.edition}:result`,
      kind: "reply",
      sender: "侧廊行旅记录",
      title: "本次潮隙之行已有结果",
      body:
        resultText[t.outcome] + "再探侧廊，得等下次退潮。",
      destination: "world",
      reliability: "personal",
      expires: null,
    });
  return out;
}

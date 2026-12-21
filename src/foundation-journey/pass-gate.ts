import type { State } from "../world";
import { capabilities } from "../turning-point/encounter";
import { vowRecoilQuote } from "../proof-chronicle/rules";
import { wellForms } from "./ferry-passage";
import { advancePlot } from "./plot";
import type { FoundationJourney } from "./state";

export type GateForm = Exclude<FoundationJourney["inheritance"], "none">;
export const gateForms = {
  spring: "接渡客过水",
  blade: "断闸开渡",
  breath: "循线取证",
};

// The well teaches the form. Earlier field experience lets the player use it
// immediately, otherwise the trial is a second way to earn the same route.
export function gatePlan(s: State, form: GateForm) {
  const q = s.foundationJourney;
  const { strong, insight, sense, echo } = capabilities(s);
  const source = {
    spring:
      s.qiJourney.springFind === "liftRoot"
        ? "赤须参药力"
        : strong
          ? "根骨 " + s.root
          : "",
    blade:
      s.qiJourney.vaultFind === "cutPin"
        ? "截流手"
        : s.mastery >= 4
          ? "剑意 " + s.mastery
          : "",
    breath: echo
      ? "分流法"
      : insight
        ? "悟性与心得"
        : sense >= 18
          ? "有效神识 " + sense
          : "",
  }[form];
  const requirement = {
    spring: "赤须参或根骨 8",
    blade: "截流手或剑意 4",
    breath: "分流法、有效神识 18 或悟性 8 且心得 3",
  }[form];
  const recoil = form === "blade" && vowRecoilQuote(s, "ferryBreak");
  const detail = {
    spring: "药队接应渡客，直接护送离渡。保住原簿，仍可补证。",
    blade:
      "一剑断闸，立即放行。原簿损毁，已核实的阵法记录也须补查。" +
      (recoil || ""),
    breath:
      "卸去执卫枪势，保全阵法与药债两证。放行方式另选，公示仍须本人同意。",
  }[form];
  const stones = form === "spring" && !source ? 80 : 0;
  const error =
    s.realm !== 1 || s.social.gender !== "male" || form !== q.inheritance
      ? "须在无名渡用刚学的传承。"
      : s.journey.main !== form
        ? "先将沉井传承对应的功法设为主修。"
        : !source && !q.won.includes("application")
          ? "需" + requirement + "，或先通过井底试法阵。"
          : s.stones < stones
            ? "药队接应需灵石 " + stones
            : "";
  return {
    label: wellForms[form].name + " · " + gateForms[form],
    detail,
    stones,
    error,
    cost:
      (source || (q.won.includes("application") ? "试法阵" : "沉井传承")) +
      " · 一月" +
      (stones ? " · 药队灵石 " + stones : "") +
      " · 免战，不领首胜奖赏",
  };
}

export function passGate(s: State, form: GateForm, cost: number) {
  const q = s.foundationJourney;
  s.stones -= cost;
  q.won.push("exit");
  q.ferry = 3;
  if (form === "breath") {
    for (const proof of ["control", "registry"] as const)
      if (!q.evidence.includes(proof)) q.evidence.push(proof);
    q.last =
      "你将枪上的劲引回阵枢，执卫松开双手。铜线尽头，救济副簿压在一叠盖了缓行印的清债凭单下。两份凭据已封好，渡客还在等你开口。";
  } else {
    advancePlot(s, {
      kind: "ferryOutcome",
      outcome: form === "spring" ? "escort" : "break",
    });
    q.last =
      (form === "spring"
        ? "你把长春真气送入渡客腕底。老人撑起身子，推开面前的枪杆。"
        : "剑光贴着石阶一转，挑开枪尖，斩向闸下的铜线。") + q.last;
  }
  q.last +=
    " 行前一月" +
    (cost ? "，付药队灵石 " + cost : "") +
    "。离渡石阶已过，未领交锋奖赏。";
}

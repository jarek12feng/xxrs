import { plans } from "./content";
import type { State } from "../world";
import {
  availablePlans,
  companionshipError,
  methodError,
  type CompanionAction,
  type Method,
} from "./rules";
export function companionshipView(s: State) {
  const q = s.companionship,
    shen = s.social.gender === "male";
  const blocked = companionshipError(s);
  const options: {
    action: CompanionAction;
    label: string;
    hint: string;
    disabled: string;
  }[] = [];
  if (q.stage === "unstarted")
    options.push({
      action: "start",
      label: "商量这次同行",
      hint: "同道亦可相邀；不耗月份，随时可回山",
      disabled: blocked,
    });
  if (q.stage === "prepare") {
    for (const [method, label, hint] of [
      [
        "strength",
        shen ? "稳石卸力，让她测量坡度" : "分开乱流，与他配合灯讯",
        "根骨 + 剑意 ≥12；不耗材料",
      ],
      [
        "insight",
        shen ? "辨清承力处，一起探看落脚处" : "辨认回流阵眼，校正风标",
        "神识 ≥8、心得 ≥2；不消耗",
      ],
      [
        "supplies",
        shen ? "调药护根，沿尺绳探路" : "护脉稳阵，以灯讯引船",
        "消耗灵草 4",
      ],
    ] as const)
      options.push({
        action: method,
        label,
        hint,
        disabled: blocked || methodError(s, method as Method),
      });
  }
  if (q.stage === "dispute")
    for (const plan of availablePlans(s)) {
      const config = plans[plan];
      options.push({
        action: plan,
        label: config.label,
        hint:
          plan === "public"
            ? "不耗材料；旅人需问路，药工轮值引导"
            : plan === "detour"
              ? "灵石 −6；错过本次刻印，药队先护粮再维护"
              : plan === "relay"
                ? "灵石 −6；两名渡工轮流试灯，夜航照常"
                : "不耗材料；暂减夜航班次，药船延至天明",
        disabled:
          blocked ||
          (s.stones < config.cost ? `需要灵石 ${config.cost}；可劳作筹措` : ""),
      });
    }
  if (q.stage === "trial")
    options.push({
      action: "test",
      label: "亲自试走归路",
      hint:
        s.journey.support === "guard"
          ? "护身诀已装配：新增伤势 0，完成交接"
          : "未装配护身诀：新增伤势 2，退回重试；可先于功法中装配",
      disabled:
        blocked || (s.injury > 2 ? "先免费静养，将伤势降至 2 或以下" : ""),
    });
  if (q.stage === "done")
    options.push({
      action: "revisit",
      label: "回访这条归路",
      hint: "重走旧路，看看故人近况",
      disabled: blocked,
    });
  const conflict = shen
    ? "试印图送到药舍，一家人为井口与果树的标记找来：他们拒绝了以孩子抵债的私约，不愿公开住处。苏婉宁起初说“我没写名字”，细看后却沉默了。运粮队正等公共路图；刻坊的人已在门外催稿，苏婉宁握着刻刀，没有答应交出去。"
    : "空船归泊，尹照川又在值夜簿上填满自己的名字。学徒上回认错风标，是因那半格偏差漏记在灯谱外。“这事怪我。”他说着，仍不肯搁笔。你提醒他，你闭关时也来不了。他翻了翻簿子，笔尖停在自己的名字上。";
  return {
    title: shen ? "图上没有你的名字" : "留一盏不等人的灯",
    stage: {
      unstarted: "相约",
      prepare: "合力开路",
      dispute: "路图之争",
      trial: "试行归路",
      done: "归路已通",
    }[q.stage],
    body:
      q.stage === "dispute"
        ? conflict
        : q.last ||
          (shen
            ? "为自己的远行勘路。你稳住险段，她量出凡人能走的坡度；共同历险后，再决定图该怎样公开。"
            : "为自己的远行练习护身与稳阵。你在上游校验，他守主灯报信；让这条归路不再只靠一个人值守。"),
    last: q.last,
    image: `/art/companionship/${shen ? (q.stage === "done" ? "print-workshop" : "survey-shelter") : "lamp-room"}.webp`,
    portrait: `/art/companionship/${shen ? "shentinglan" : "yinzhaochuan"}-${q.stage === "dispute" ? "disagree" : q.stage === "prepare" ? "travel" : "work"}.webp`,
    name: shen ? "苏婉宁" : "尹照川",
    speechTurns: shen ? {
      unstarted: ['梁下的坡度，我想再量一遍。你若肯稳住上头几块松石，我便能下去看看。'],
      prepare: ['尺绳在这里。你看哪一边能站稳，我从另一边下去量。'],
      dispute: ['我没写他们的名字……可井口和果树都在，谁都能照着图找过去。', '刻坊催得急，也不能就这样交出去。你陪我想想，这张图该怎么改？'],
      trial: ['新图先别急着送。咱们自己走一趟，看看背粮的人能不能踩稳。'],
      done: ['这条归路总算能走了。下回再出门，我也能少惦记一处。'],
    }[q.stage] : {
      unstarted: ['上游风标又偏了半格。我守着主灯，你肯去替我看一眼么？'],
      prepare: ['看见我的灯再动。风大时喊话听不清，咱们照灯讯来。'],
      dispute: ['那半格偏差，是我漏记的。学徒认错风标，不能全怪他。', '可值夜簿上除了我，又该填谁？你也有闭关的时候，总不能回回都来。'],
      trial: ['灯谱改过了。先照新灯讯走一遍，我在这头看着。'],
      done: ['今夜这盏灯总算不只等着我了。你放心赶自己的路，有消息便捎回来。'],
    }[q.stage],
    options,
    reward:
      "完成险段可习得护身诀（已有则心得 +2，上限 4）。装配后交锋每合减伤 2，历练不新增伤势；归路试验也会用到它。",
  };
}

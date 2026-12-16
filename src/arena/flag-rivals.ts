import type { Duel, Stance } from "../social";

type Step = "brace" | "wheel";

// Both the observation and the live action use the same three-beat exchange.
// The middle beat depends only on the player's last saved move, never a future roll.
const exchanges = {
  brace: {
    style: "挑旗引步",
    opening: "巩砚说你掌了头旗，脚下生了根。我往辙外走，你跟不跟？",
    story: "裴逐风往辙外晃出两道身影，眼睛却盯着陪练的脚。等那人站定，他才收剑护胸。",
    advice: "「头旗输给你那天，他在台下看了全场。你瞧，他晃那一下，眼睛可没离开你的脚。」",
    first: "discern", answer: "break", last: "endure",
    tells: {
      discern: "裴逐风往辙外一晃，两道影子分开，只有一道踩碎了石粉。",
      break: "「好眼力。」裴逐风收了虚影，横剑压低，护住中路。",
      endure: "裴逐风贴着辙线疾进，剑光一闪，第二剑已经跟上。",
    },
  },
  wheel: {
    style: "截辙回锋",
    opening: "头旗还在巩砚手上。你绕过他那半步，能不能也绕过我？",
    story: "裴逐风横剑拦住外辙。陪练刚挤进中路，他便借力滑开，石阶上只留了个影子。",
    advice: "「我扛旗回来，跟他拆过几趟。别光看他拦得紧，留心剑身受力时，他后脚往哪儿挪。」",
    first: "break", answer: "discern", last: "endure",
    tells: {
      break: "裴逐风封住外辙，剑脊横在胸前。后脚贴地，纹丝不动。",
      discern: "「借你这股劲！」裴逐风滑出辙外，眼前剑影还在，脚步声却到了身侧。",
      endure: "裴逐风沿外辙抢进两步，剑尖直逼面门，来势一招紧过一招。",
    },
  },
} as const;

export function peiExchange(step: Step, duel?: Duel | null) {
  const e = exchanges[step];
  const following = duel && duel.turn % 3 === 1;
  const answered = duel?.previous === (step === "brace" ? "discern" : "strike");
  const middle = following && !answered ? "endure" : e.answer;
  const pattern: Stance[] = [e.first, middle, e.last];
  return { style: e.style, opening: e.opening, story: e.story, pattern };
}

export function peiTell(step: Step, duel: Duel, stance: Stance) {
  if (duel.turn % 3 === 1 && stance === "endure")
    return "「慢了！」裴逐风不等你站稳，剑光已追着你的脚步连落两次。";
  return exchanges[step].tells[stance];
}

export function gongComment(step: Step, beatPei: boolean) {
  if (!beatPei) return exchanges[step].advice;
  return step === "brace"
    ? "「裴逐风认了输，眼睛还盯着你的脚。下回押车，我替你看车尾。」"
    : "「这趟你连裴逐风都绕过去了。下回走山路，我扛旗，你挑路。」";
}

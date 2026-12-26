import type { State } from "./world";
import { ended, formalSuExchange, married, unbound } from "./ties/record";
import { cliffDebt, trialPending } from "./foundation-journey/tide-cliff/record";

export function surveyTerms(s: State) {
  if (formalSuExchange(s)) return "formal";
  if (s.foundationJourney.rescue === 4 && trialPending(s) && cliffDebt(s)) return "unsettled";
  return "familiar";
}

/** A promise to wait remains in the record even after the couple has married. */
export function suPromiseGreeting(s: State) {
  if (s.social.gender !== "male" || companionIntimacy(s) !== "beloved") return;
  const ceremony = s.nascentSoul.ceremony;
  if (ceremony === "witnessed") return "两个人都落了名。走，饭菜还热着，咱们把这顿饭吃完。";
  if (ceremony === "discussed") return "约书还摊着呢。你过来看看，咱们还有哪件事没说定？";
  if (unbound(s)) return "快让我看看你。说好各自去修行，我可没说不想你呀。";
  if (s.ties?.choice === "wait" || ceremony === "deferred")
    return "约书我收好了。今日若只想坐坐，就陪我喝杯茶吧。";
  if (s.foundationJourney.bond === "promised") return "我已经落了名。你若还想坐一会儿，我陪你呀。";
}

// 苏婉宁与贺崇的婚约、玩家的定情和双方结契是三件不同的事。
export function companionIntimacy(s: State) {
  if (married(s) || ended(s)) return "ordinary";
  if (unbound(s)) return "beloved";
  const bond = s.foundationJourney.bond;
  const ceremony = s.nascentSoul.ceremony;
  if (bond === "covenant" || ceremony === "married" || ceremony === "renewed") return "spouse";
  return s.social.bonded || bond === "promised" ? "beloved" : "ordinary";
}

export function companionIntroduction(s: State) {
  if (s.social.gender === "male")
    return s.realm >= 2
      ? "前辈，您可走过溪边那条路？这坡太陡，背药篓的人怕是上不来。"
      : "道友，劳驾问一声。背着药篓走这儿太陡了，绕到溪边能走么？";
  if (s.realm === 3) return "晚辈尹照川，见过前辈。您脚下那块石板得挪一挪，底下的阵纹断了。";
  if (s.realm === 2) return "前辈留步！这引路阵还没修好。昨夜药队跟着灯走，险些掉进水里。";
  return "道友，劳你替我照照这儿。怪了，昨晚才接好的第三道纹，怎么又断了？";
}

export function meetReply(s: State, offer: "help" | "share" | "listen") {
  const senior = s.realm >= 2;
  if (s.social.gender === "male") {
    switch (offer) {
      case "help": return senior ? "别急着下坡。我带着灵草，陪你认一认药径" : "道友，我带了两株灵草。咱们一块儿认认路？";
      case "share": return senior ? "过来瞧瞧。我这卷书上记着一条沿溪的路" : "道友，你瞧这页，画的是不是那条溪？";
      case "listen": return senior ? "先坐吧。你从哪儿走来的？慢慢说" : "我也想听听这条路怎么走。道友，请坐";
    }
  }
  switch (offer) {
    case "help": return senior ? "先把手伸出来。流着血怎么接阵？我这儿有药" : "道友，你手划破了！我有灵草，先裹一裹吧";
    case "share": return senior ? "别急着补。拿这页旧阵图比比，看看哪儿断了" : "我也见过这道纹。来，咱们翻开旧卷对一对";
    case "listen": return senior ? "不急，我听着呢。你从哪道阵纹查起的？" : "道友，坐下歇口气吧。你从头跟我说说";
  }
}

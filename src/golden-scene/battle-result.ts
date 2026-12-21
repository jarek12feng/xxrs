import { conclaveSetback } from "../conclave/setback";
import { lizhaoReentry } from "../lizhao/setback-feedback";
import { nascentRetryRoute } from "../nascent-soul/setback-feedback";
import { innerVaultReentry } from "../outer-sea/reentry";
import type { State } from "../core";

type Outcome = "win" | "loss" | "withdraw";

export function goldenBattleNext(before: State, after: State, outcome: Outcome): string | undefined {
  if (after.status !== "alive") return;

  if (before.outerSea.duel) {
    if (outcome === "win")
      return after.outerSea.cleared === 1
        ? "回到外海古渡，在随身法宝与功法处先选镇潮印或澄息篇。"
        : after.outerSea.notice === null
          ? "回到外海古渡，可与顾沧遥、叶问苓同看诸宗会帖。"
          : after.outerSea.reward === "manual"
            ? "两府已通，镇潮印的封纹解开了。"
            : "回到外海古渡，可在随身法宝与功法处参悟新解封的《澄息篇》。";
    if (before.outerSea.duel.depth === 2)
      return (after.outerSea.innerReview ? "到临海静修处可重练一合。" : "") + innerVaultReentry(after);
    return outcome === "loss"
      ? "在古渡静养至伤势不超过 1，沿退潮石道重返外府。石纹合拢时记得换招。"
      : "回古渡点验行装，准备好后可沿退潮石道重返外府。";
  }

  const conclave = before.conclave.duel;
  if (conclave) {
    if (outcome !== "win") {
      const setback = conclaveSetback(after);
      if (setback) return `${after.injury > 1 ? "先在会谷歇脚处静养。" : ""}${setback.guidance}`;
      return "回会谷歇脚处点验伤势与行装，再从斗法台或归潮入口继续。";
    }
    if (conclave.kind === "vault")
      return after.conclave.depth === 1
        ? "回会谷温养定神珠，再备行装探索归潮深层。"
        : "回会谷参悟抱元凝神录。留好凝婴灵髓，日后用它炼制化婴丹。";
    if (conclave.tournament && after.conclave.tournament.result !== "champion")
      return "留在会谷歇脚，点验行装后回到大比石台，准备下一轮。";
    if (after.conclave.depth === 2)
      return "留在会谷，可到问法席与道友交谈，或整备后继续道途。";
    return after.conclave.wins >= 2 && after.conclave.route === "none"
      ? "到叶问苓身边商议归潮秘境的入境路线。"
      : after.conclave.wins < 2
        ? "回会谷石台继续入境考核。再取一胜，便可与叶问苓商议入境。"
        : "在会谷点验入境行装，再沿已选路线前往归潮秘境。";
  }

  const lizhao = before.lizhao.duel?.kind;
  if (lizhao) {
    if (outcome === "win" && lizhao === "inner" && after.lizhao.recipeVerified)
      return "炉傀已演过药理，去旧丹室的分药台或回港商议余药归属。";
    if (outcome === "win")
      return lizhao === "han"
        ? "到韩砺舟身边查看雇契，决定如何处置。"
        : lizhao === "inner"
          ? "带上封瓶的定性辅药，沿药池前路去旧丹室互验药方。"
          : "在分潮石道继续深入定性药池，或先回离照港补给。";
    return lizhaoReentry(after);
  }

  const artifact = before.itemGrowth.golden.duel?.kind;
  if (artifact === "claim" || artifact === "proof") {
    if (outcome === "win")
      return artifact === "claim"
        ? "回旧器谱与温养台，核对灵石、有效神识与六个月温养用时。"
        : after.itemGrowth.golden.proven
          ? "返回药船，可从外层通路去离照药池，继续用潮纹剑行险。"
          : "可再赴试罡石台。先守势或辨影蓄潮，再抓住反击窗口出剑。";
    return artifact === "claim"
      ? outcome === "loss"
        ? "回药船点验行装。伤势不超过2便可再备一程，也可以先养伤。"
        : "回药船重新筹备护神之法，再进旧器室取剑胚。"
      : "回药船整备，潮纹剑仍可用于下次试罡。";
  }

  const thunder = before.nascentSoul.thunder.battle?.kind;
  if (thunder === "practice")
    return outcome === "win"
      ? "回古渡静室，核对丹元、化婴丹与护持准备。"
      : "回古渡静室调息，备好法宝和护持后，可再到引雷台试雷。";
  if (thunder === "tribulation" && outcome !== "win")
    return nascentRetryRoute(after);
}

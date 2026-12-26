import type { State } from "../world";
import type { WriteAction } from "./personal";
import { companionIntimacy } from "../companion-voice";
import { formalSuExchange } from "../ties/record";

export function playerLetter(s: State, a: WriteAction): string {
  if (a.recipient === "ye") {
    const { stage, aggressor } = s.secretPact;
    const promised = stage === "promised";
    if (
      stage === "resolved" &&
      (a.topic === "greeting" || a.topic === "inquiry")
    ) {
      const greeting = a.topic === "greeting";
      if (s.secretPact.settled && aggressor !== "none")
        return greeting
          ? "叶道友，我一路平安。多谢你替我们保管旧约，止争那一页我也收好了。"
          : "叶道友，照玄府的旧事已了。你那边的阵图可补全了？";
      if (aggressor === "player")
        return greeting
          ? "叶道友，我平安出来了。那天是我先伸手夺简的。你在旧约上记的那一笔，我认。"
          : "叶道友，出府以后，你可还好？我知道自己失了信，若你不愿回信，也不必勉强。";
      if (aggressor === "rival")
        return greeting
          ? "叶照，我平安无事。贺崇拔剑那会儿，多亏你还替我守着退路。"
          : "叶照，你近来可好？那日贺崇忽然拔剑，隔着那道回风，我都没来得及问你伤着没有。";
      if (s.secretPact.outcome === "left")
        return greeting
          ? "叶道友，我已平安出府。那日我先退了出来，多谢你替我收起旧约。"
          : "叶道友，自石台一别，近来可好？旧阵的回风还厉害么？";
      return greeting
        ? "叶照，我一路平安。前些天解绳结，忽然想起咱们一块儿进照玄府的光景了。"
        : "叶照，近来又在琢磨什么阵法？哪日得闲，带上阵盘来坐坐吧，我备好茶等你。";
    }
    switch (a.topic) {
      case "invite":
        return "叶道友，算我一个。到了古道外缘，咱们先把分宝的约定过一遍，再一道进府。";
      case "later":
        return "叶道友，这趟我还走不开。名册上先别算我，免得耽误你们动身。";
      case "inquiry":
        return promised
          ? "叶照，阵钉试得如何了？要是还缺人手，给我捎个信吧。"
          : "叶道友，听说照玄府的旧阵还在。你手头若有阵图，可否借我看看？";
      case "greeting":
        return promised
          ? "叶照，我这边一切平安。咱们约在古道外缘见，我记着呢。"
          : "叶道友，来帖收到了。我这边平安。你若往古道去，当心那里的罡风。";
    }
  }

  const formal = formalSuExchange(s);
  if (formal && s.realm === 1) {
    switch (a.topic) {
      case "greeting": return "苏道友，我已平安归来。愿山路无恙，药队往来顺遂。";
      case "inquiry": return "苏道友，雨后山路可还好走？若有改过的路标，烦请托药队带张副图来。";
      case "later": return "苏道友，我还定不下动身的日子。下回勘路，请照原定的日子走，不必等我。";
    }
  }
  if (formal) {
    switch (a.topic) {
      case "invite":
        return "苏道友，我想同你当面核对几处水线。若得空，咱们在古渡见。";
      case "later":
        return "苏道友，我还定不下去古渡的日子。船期照旧，不必等我。";
      case "inquiry":
        return "苏道友，近来水路可还太平？若有新画的险滩，烦请托船家带张副图来。";
      case "greeting":
        return "苏道友，我一路平安。愿渡口风平，出船归船都顺当。";
    }
  }
  const close = companionIntimacy(s);
  const marriedToPlayer = close === "spouse";
  const dear = close !== "ordinary";
  switch (a.topic) {
    case "greeting":
      if (marriedToPlayer)
        return "婉宁，我一路平安。昨夜收功时听见潮声，顺口喊了你一声，才想起咱俩隔着好几座山呢。";
      if (dear)
        return "婉宁，我平安得很。方才提笔想了半天，还是最想问你，咱们什么时候能见上一面呀？";
      if (s.realm === 3)
        return "婉宁，我已结婴，一切平安。下次见面，你可别学旁人喊我前辈啊。";
      if (s.realm === 2 && s.goldenStory.reunion.metAt !== null)
        return "婉宁，我一路平安。侧堤上那几道水线，你记在图上，我倒记在了靴子上，洗了两遍也没洗掉。";
      return s.realm === 2
        ? "婉宁，我结丹了，一切平安！如今从云上看下去，才知道你画一条河得走多少路。"
        : "婉宁，我这边平安。你呢？最近又把哪条岔路添进图里了？";
    case "inquiry":
      if (s.realm === 1 && [1, 2, 3].includes(s.foundationJourney.rescue) && s.foundationJourney.target === "companion")
        return "婉宁，若有人把这张纸递到你手里，烦在背面画个路标。我在古道外等信。";
      if (marriedToPlayer)
        return "婉宁，近来修行还顺当么？我试着听潮调息，气息总比浪头快半拍。下回咱俩一起试试？";
      if (dear)
        return "婉宁，近来可好？我想听听你这一路的事，哪怕只说说今早吃了什么也好。";
      return "婉宁，这阵子走到哪儿了？碰上难走的路就记下来，改日咱们一块儿去探探。";
    case "invite":
      return marriedToPlayer
        ? "婉宁，咱们在古渡碰头吧。你挑一段想探的水路，这回换我给你掌舵。"
        : dear
          ? "婉宁，咱们在古渡见一面吧。我攒了一肚子话，写到纸上又嫌不够。"
          : "婉宁，我打算走一趟古渡。你若也去，带上图，咱们一道看看潮水吧。";
    case "later":
      if (marriedToPlayer)
        return "婉宁，我还得再留些日子。你先去探路吧，沿途给我留个记号，我好去寻你。";
      return dear
        ? "我也巴不得早些见你，可眼下实在走不开。等我定下日子，头一个就告诉你，好么？"
        : "婉宁，我这边还要耽搁些日子。你先照自己的打算走，回头咱们再约。";
  }
}

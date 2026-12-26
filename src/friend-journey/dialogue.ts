import type { State } from '../world';
import { formalSuExchange } from '../ties/record';
import { companionIntimacy } from '../companion-voice';

export function friendDialogue(game: State, present: boolean): readonly string[] {
  if (!present) return [];
  const journey = game.friendJourney;
  if (formalSuExchange(game)) {
    if (journey.visitedAt === null) return ["道友来得巧。劳你压一压图角，我把新量的几处指给你看。"];
    if (journey.carried === "lamp") return ["照虚灯下，两页残纹合成了一朵莲。", "原拓归道友，副本留在渡房。"];
    if (journey.carried === "seal") return ["镇渊印压住了横流。", "道友看，这一道是新量出来的暗槽。"];
    return journey.suppliedAt !== null
      ? ["多谢道友捎来的灵草。浅滩下的阵纹已经拓全了。", "我把窄口另画一页，劳你交给掌尺人。"]
      : ["臂上只擦伤了一点。石桩外头那段没量完。", "图上先空着，免得有人照着走。"];
  }
  if (journey.visitedAt === null && companionIntimacy(game) === "spouse")
    return [journey.carried === "lamp" ? "夫君，替我挡一挡日头。你瞧，灯光一透，两页就合上了。"
      : journey.carried === "seal" ? "夫君，手借我一下。咱们把印按在这儿，你看这道细线。"
      : journey.suppliedAt !== null ? "夫君，过来帮我压住图角。这道窄口，我来回量了三遍。"
      : "夫君，我在这儿。别急着翻，石桩后头这半行都洇开了。"];
  if (journey.carried) {
    if (journey.visitedAt === null) return [journey.carried === "lamp" ? "帮我挡一挡日头。灯光一透，这两页就合上了。" : "你来试试，把印往图上这么一压。看这条细线！"];
    return journey.carried === "lamp"
      ? ["照虚灯映出两道水影，只有底下那道跟着我动。", "我把阵纹拓全啦。这一页你收着。下回去侧廊，照着它能省一半阵资。"]
      : ["横流撞在镇渊印上，水底一下就露出来了。", "我在这里画了道暗槽。下回照水从这里起阵，能省一半阵资。"];
  }
  if (journey.visitedAt !== null && journey.visitedAt < game.month)
    return journey.suppliedAt !== null
      ? ['还记得上回那道窄口么？我把这段单拎出来，画大了些。', '这一笔若是连错了，灵脉就成了死脉。']
      : ['上回给你看过的那半页，我又抄了一份。', '石桩外头还空着。等我亲自量过再填。'];
  if (journey.visitedAt === null && journey.facts.at(-1)?.id === 'resting')
    return journey.suppliedAt !== null
      ? ['来得巧。我正拿这张图对底下的阵纹。']
      : ['纸倒是晒干了。你看，石桩后头这半行，墨都洇开了。'];
  if (game.friendJourney.visitedAt === null) return game.friendJourney.suppliedAt !== null
    ? ['来，帮我按住这头。浅滩最窄的地方，我来回量了三遍。你看这儿。']
    : ['慢些，别碰那两页。纸还湿着，一揭就破。'];
  return game.friendJourney.suppliedAt !== null
    ? ['幸亏有你捎来的灵草。我还怕弄丢了，把药包系在腰上，打了个死结！', '你瞧，浅滩下的阵纹。我把它翻了个面儿，正好接上咱俩画的这道线。']
    : ['胳膊是在石桩后头擦伤的。你瞧，还能抬。', '可惜桩外那段没量完。前一页你看看，和咱们探到的灵脉接上了么？'];
}

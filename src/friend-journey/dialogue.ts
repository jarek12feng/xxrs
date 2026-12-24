import type { State } from '../world';

export function friendDialogue(game: State, present: boolean): readonly string[] {
  if (!present) return [];
  const journey = game.friendJourney;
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

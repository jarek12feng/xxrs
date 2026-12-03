import type { State } from '../world';

export function friendDialogue(game: State, present: boolean): readonly string[] {
  if (!present) return [];
  if (game.friendJourney.visitedAt === null) return ['你来了。石台上那两块压图的石头，拣一块轻的挪开。咱们看里面那一页。'];
  return game.friendJourney.suppliedAt !== null
    ? ['认得这个结么？你捎来的灵草就绑在这里。横流一来我解了一束，气息稳下来，这几张图也没丢。', '看看这道实线，浅滩能落脚的地方就这么宽。这些够药船用了，剩下的我在岸上理。']
    : ['我从石桩背后退回来，测尺还在，纸湿了两页，手臂也擦伤了。', '摸摸这里，纸已经起了毛。那一段先留白，把前一页给药船就好。'];
}

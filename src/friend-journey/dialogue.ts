import type { State } from '../world';

export function friendDialogue(game: State, present: boolean): readonly string[] {
  if (!present) return [];
  if (game.friendJourney.visitedAt === null) return ['你来了。我还想着，见了面有事同你说。'];
  return game.friendJourney.suppliedAt !== null
    ? ['你捎来的灵草，我在船上用上了。那会儿真想当面谢你一声。', '船让横流一推，差点把我甩下去。还好测完了浅滩，这一页能给药船。']
    : ['胳膊是在石桩后头擦伤的。你瞧，还能抬。', '可惜桩外那段没量完。前一页你看看，药船用得上。'];
}

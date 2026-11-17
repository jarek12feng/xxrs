import type { State } from '../world';

export function friendDialogue(game: State, present: boolean): readonly string[] {
  if (!present) return [];
  if (game.friendJourney.visitedAt === null) return ['你来了。测记就在石台上，坐下说吧。'];
  return game.friendJourney.suppliedAt !== null
    ? ['你捎来的灵草正好用上，横流里稳住了气息，这几张图也没丢。', '浅滩我重新标过了。余下几日不往外跑，就在这里慢慢理图。']
    : ['横流卷走几页测记，撤回时擦伤了，不过已无大碍。', '没看准的先留着，不能让后来人照着猜测走。', '我记着先养伤。补图的事，等手臂好了再说。'];
}

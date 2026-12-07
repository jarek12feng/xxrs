import { hasFoundationRecipe, relicJourneyError } from '../foundation';
import type { State } from '../world';
import { qiSites } from './content';
import { qiCaveComplete, qiNotesPower } from './narrative';
import { preparationReady } from './preparation';

export function vaultPreparation(s: State) {
  const qiMissing = Math.max(0, qiSites[1].qi - s.qi);
  const hasMap = hasFoundationRecipe(s);
  const trained = preparationReady(s);
  const canReturnAlone = !hasMap && !relicJourneyError(s);
  const mapHint = hasMap ? ''
    : canReturnAlone ? '旧约已过。可从洞府丹炉独自重返青石遗府，取丹方与内府图。'
    : s.story.stage === 'waiting' ? `青石遗府第 ${s.story.deadline} 月开府，赴陆迟的旧约可取丹方与内府图。`
    : '循陆迟的青石遗府之约取丹方与内府图。';
  return {
    qiMissing, hasMap, trained, canReturnAlone, mapHint,
    ready: !qiMissing && hasMap && trained,
    caveApplied: qiCaveComplete(s),
    notesDamage: qiNotesPower(s),
  };
}

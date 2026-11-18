import { goldenCompletionPlayer } from '../../tools/golden-completion-checkpoint';
import { lizhaoCheckpoint } from '../../tools/lizhao-checkpoint';
import { chooseLizhaoMove } from '../../tools/lizhao-fixture';

/** Make the vulnerable patrol through public commands, including removing deployed artifacts. */
export function vulnerablePatrol() {
  const p = goldenCompletionPlayer(lizhaoCheckpoint());
  p.lizhao({kind:'visit'});
  p.lizhao({kind:'route',route:'independent'});
  p.herbs(12);
  p.work(2000);
  p.lizhao({kind:'prepare',preparation:'purify'});
  p.lizhao({kind:'enter'});
  const fight = () => {
    p.lizhao({kind:'fight'});
    p.until(() => !p.state.lizhao.duel, () => p.lizhao({kind:'move',move:chooseLizhaoMove(p.state)}), 'harvest', 18);
  };
  fight(); p.lizhao({kind:'deeper'}); fight();
  p.lizhao({kind:'chamber'}); p.lizhao({kind:'verify'});
  p.lizhao({kind:'assay',move:'drain'}); p.lizhao({kind:'assay',move:'bind'});
  p.lizhao({kind:'allocate',allocation:'seize'}); p.lizhao({kind:'return'});p.lizhao({kind:'rumor'});
  for (const item of [...p.state.treasures.artifacts,...p.state.treasures.equipped,...(p.state.journey.equipped?[p.state.journey.equipped]:[])]) {
    p.send({type:'treasure',action:{kind:'withdraw',item}});
  }
  return p.state;
}

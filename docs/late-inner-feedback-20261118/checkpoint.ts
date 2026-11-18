import {lateFailureCheckpoint} from '../remaining-task-failures-20261118/late-checkpoint';
import {goldenCompletionPlayer} from '../../tools/golden-completion-checkpoint';
import {chooseLizhaoMove} from '../../tools/lizhao-fixture';
export function innerFeedbackCheckpoint(mode='inner') {
 const p=goldenCompletionPlayer(lateFailureCheckpoint('lizhao'));
 const fight=()=>{p.lizhao({kind:'fight'});p.until(()=>!p.state.lizhao.duel,()=>p.lizhao({kind:'move',move:chooseLizhaoMove(p.state)}),'lizhao check',20);if(p.state.status!=='alive')throw Error('Checkpoint died');};
 fight();if(!p.state.lizhao.outerCleared)throw Error('Outer route failed');p.lizhao({kind:'deeper'});
 if(mode==='inner')return p.state;
 fight();if(!p.state.lizhao.cleared)throw Error('Inner route failed');p.lizhao({kind:'chamber'});
 if(mode==='assay')return p.state;
 p.lizhao({kind:'verify'});p.lizhao({kind:'assay',move:'drain'});p.lizhao({kind:'assay',move:'bind'});p.lizhao({kind:'allocate',allocation:'seize'});p.lizhao({kind:'return'});p.work(3600);p.lizhao({kind:'rumor'});
 if(mode==='han')return p.state;
 p.lizhao({kind:'respond',response:'ambush'});fight();if(p.state.lizhao.pursuit!=='defeated')throw Error('Han not defeated');return p.state;
}

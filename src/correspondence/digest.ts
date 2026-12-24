import { pendingSuNews } from "../golden-story/companion";
import type { State } from '../world';
import type { Letter } from './state';
import { commitments, lastDepartureMonth, messageThreads, type Commitment } from './view';
import { messageStatus } from './rules';

/** Prioritise known correspondence only: this never discovers an event or reads a letter. */
export function importantLetter(l: Letter): boolean {
  return !l.id.startsWith('personal:') && (l.followed ||
    ['invitation', 'request'].includes(l.kind) ||
    l.reliability === 'personal' || l.id.startsWith('friend:'));
}
export function correspondenceHighlights(s: State) {
  return messageThreads(s.correspondence.letters).flatMap(group => {
    const letter = [...group.letters].reverse().find(l => !l.read && importantLetter(l));
    return letter ? [{ letter, title: group.title, status: messageStatus(s, letter) }] : [];
  });
}
export function commitmentTiming(s: State, c: Commitment): string {
  if (c.deadline === null) return '无硬性截止，可按自己的安排前往。';
  if (c.id === "stone:ask") return `最迟第${c.deadline-1}月到山下药车旁，过期巩砚会运走听息石。`;
  const remaining = c.deadline - s.month;
  if (remaining <= 0) return '本届入场已截止，旧信仍可回看。';
  const lastDeparture = lastDepartureMonth(c);
  if (c.id.startsWith('su-agenda:')) {
    if (lastDeparture === null) return `她只等到第${c.deadline - 1}月，先在地图上核对回古渡的路程。`;
    if (lastDeparture < s.month) return '按当前航程已赶不上会合，她会独自勘测近壁。';
    return c.travelMonths
      ? `回古渡需${c.travelMonths}个月，最迟第${lastDeparture}月动身。`
      : `已在古渡，最迟第${lastDeparture}月去潮隙口会合。`;
  }
  if (c.window && lastDeparture !== null) {
    const tide = c.window.kind === 'tide';
    const activity = tide ? `涨潮前须留${c.window.months}个月探查和返渡。` : `散会前须留${c.window.months}个月交锋。`;
    if (lastDeparture < s.month) return tide ? '按当前航程已赶不上涨潮前返渡，可候下次。' : `按当前路程已赶不上本届报名，可候下届。${activity}`;
    const action = c.travelMonths ? '启程' : tide ? '从古渡动身' : '报名';
    return `最迟第${lastDeparture}月${action}，另留整备余量。${activity}`;
  }
  if (lastDeparture === null) return `距截止还有${remaining}个月。路程还得核对，暂不能保证赶得上。`;
  if (lastDeparture < s.month) return `路上至少还要${c.travelMonths}个月，已经赶不上本届了。`;
  return c.travelMonths
    ? `路上至少要${c.travelMonths}个月，最迟第${lastDeparture}月启程。若要置办行装，还得再早些。`
    : `已在当地，最迟第${lastDeparture}月入场。`;
}
/** Only newly delivered snapshots from the actual interval, grouped and bounded. */
export function deliveredLetters(before: State, after: State): Letter[] {
  if (before.life !== after.life || after.month <= before.month || after.status !== 'alive') return [];
  const known = new Set(before.correspondence.letters.map(l => l.id));
  return after.correspondence.letters.filter(l => !known.has(l.id) &&
    !l.id.startsWith('personal:') && l.received > before.month && l.received <= after.month);
}
export function returnCorrespondence(before: State, after: State, arrived = deliveredLetters(before, after)): string[] {
  if (before.life !== after.life || after.month <= before.month || after.status !== 'alive') return [];
  const groups = messageThreads(arrived);
  const important = groups.filter(g => g.letters.some(importantLetter));
  const ordinary = groups.filter(g => !g.letters.some(importantLetter));
  const notes: string[] = [];
  if (arrived.length) {
    notes.push(`这段时日收到${arrived.length}封来信，记着${groups.length}件事；可到“传讯”逐封查看。`);
    for (const g of important.slice(0, 3)) {
      const l = g.latest;
      notes.push(`${l.reliability === 'hearsay' ? '沿途转述' : l.sender}：${l.title}。${messageStatus(after, l)}。`);
    }
    if (important.length > 3) notes.push(`另有${important.length - 3}件人物或关注消息留在信册。`);
    const expired = ordinary.filter(g => g.latest.expires !== null && g.latest.expires <= after.month).length;
    if (ordinary.length) notes.push(`另有${ordinary.length}件普通见闻与会讯${expired ? `，其中${expired}件已过本次日期，可留作旧闻` : ''}。`);
  }
  const plans = commitments(after).sort((a,b) => (a.deadline ?? Infinity) - (b.deadline ?? Infinity));
  for (const c of plans.slice(0, 2)) notes.push(`${c.title}：${commitmentTiming(after, c)}`);
  return notes;
}

// Delivery, urgency and read state are independent. A newer report supersedes
// earlier requests in that thread, even if the earlier letter is still sealed.
export function needsAttention(s: State, l: Letter) {
  if (l.response !== 'none' || l.expires !== null && l.expires <= s.month) return false;
  if (l.expires !== null) return l.followed || l.kind === 'request' || l.kind === 'invitation';
  if (l.id === 'companion:4') return pendingSuNews(s);
  if (l.id === 'pact:invitation') return s.realm === 1 && s.secretPact.stage === 'none';
  if (l.id === 'rescue:request') return s.realm === 1 && s.foundationJourney.rescue < 4;
  if (l.id === 'reunion:invitation') return s.realm === 2 && s.goldenStory.reunion.stage === 'none';
  if (l.id === 'moon-pool:invite') return s.realm === 1 && !s.foundationJourney.moon?.prize && !s.foundationJourney.won.includes('culmination');
  if (l.id === 'old-debt:shore') return s.realm === 2 && !s.conclave.rival?.answer;
  if (l.id === 'war:open') return s.realm === 3 && !s.nascentJourney.war?.side && !s.nascentJourney.ending.snapshot;
  return false;
}
export function activeLetters(s: State, threads = messageThreads(s.correspondence.letters)) {
  return threads.map(g=>g.latest).filter(l=>!l.read && needsAttention(s,l))
    .sort((a,b)=>(a.expires ?? Infinity)-(b.expires ?? Infinity));
}

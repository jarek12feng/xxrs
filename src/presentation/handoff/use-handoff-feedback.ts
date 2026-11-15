import { watch } from 'vue';
import { useActorPlayback } from '../actor-action/use-actor-playback';
import { handoffFrames, type HandoffFrame, type HandoffProfile } from './content';

/** The caller arms a local request before emitting its command. Only persisted props
 * may acknowledge it. No resource logic, command dispatch or save data lives here. */
export function useHandoffFeedback<T>(saved: () => T, visible: () => boolean) {
  const player = useActorPlayback<HandoffFrame>();
  let pending: { before: T; profile: HandoffProfile; accepts: (before: T, after: T) => boolean } | undefined;
  let previousProfile: HandoffProfile | undefined;
  function cancel() { pending = undefined; player.stop(); }
  function arm(profile: HandoffProfile, accepts: (before: T, after: T) => boolean) {
    pending = visible() ? { before: saved(), profile, accepts } : undefined;
  }
  watch(saved, next => {
    const request = pending;
    pending = undefined;
    if (!visible()) { cancel(); return; }
    if (!request || next === request.before || !request.accepts(request.before, next)) return;
    player.play(handoffFrames(request.profile, previousProfile === request.profile));
    previousProfile = request.profile;
  });
  watch(visible, shown => { if (!shown) { cancel(); previousProfile = undefined; } });
  watch(player.hidden, hidden => { if (hidden) cancel(); });
  return { frame: player.frame, arm, cancel };
}

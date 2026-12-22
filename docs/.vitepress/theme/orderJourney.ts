// Both journeys run entirely in the browser. A decision changes only this example.
export type Journey = 'release' | 'recovery'
export type Phase = 'review' | 'reason' | 'rejected' | 'deployed' | 'verified'
export type Action = 'explain' | 'cancel' | 'reject' | 'approve' | 'check' | 'reset'

export function nextPhase(state: Phase, action: Action): Phase {
  if (action === 'reset') return 'review'
  if (state === 'review' && action === 'explain') return 'reason'
  if (state === 'reason' && action === 'cancel') return 'review'
  if (state === 'reason' && action === 'reject') return 'rejected'
  if (state === 'review' && action === 'approve') return 'deployed'
  if (state === 'deployed' && action === 'check') return 'verified'
  return state
}

export function releaseState(mode: Journey, phase: Phase) {
  const recovery = mode === 'recovery'
  const before = recovery ? 'v1.8.4' : 'v1.8.3'
  const after = recovery ? 'v1.8.3' : 'v1.8.4'
  const changed = phase === 'deployed' || phase === 'verified'
  return {
    before,
    after,
    current: changed ? after : before,
    changed,
    checked: phase === 'verified',
    done: phase === 'verified' || phase === 'rejected',
  }
}

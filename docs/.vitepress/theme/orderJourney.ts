// Pure browser simulation — never connects to a real cluster.
export type Journey = 'release' | 'recovery'
export type Decision = 'pending' | 'approved' | 'rejected'

export interface AuditEntry {
  tone: 'ok' | 'blocked' | 'pending' | 'info'
  code: string
  text: string
}

export function initialStep(): number {
  return 0
}

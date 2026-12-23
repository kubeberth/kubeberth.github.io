export type Journey = 'release' | 'teamflow' | 'recovery'
export type Decision = 'pending' | 'approved' | 'rejected'

export interface AuditEntry {
  tone: 'ok' | 'blocked' | 'warn' | 'bad' | 'info'
  code: string
  text: string
}

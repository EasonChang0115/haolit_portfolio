/** 斷線重連的示範：伺服器留完整紀錄，重連後只補客戶端還沒有的回合。 */
import type { Unit } from './rps.ts'

export interface Turn {
  seq: number
  you: Unit
  foe: Unit
  /** 斷線期間由電腦代打。 */
  auto?: boolean
}

export const lastSeq = (turns: Turn[]) => turns.at(-1)?.seq ?? 0

export const missedTurns = (log: Turn[], after: number) => log.filter((turn) => turn.seq > after)

/** 依序接上新回合；重複的略過，跳號的不接（要等前面的補到）。 */
export function applyTurns(view: Turn[], incoming: Turn[]) {
  const next = [...view]
  for (const turn of [...incoming].sort((a, b) => a.seq - b.seq))
    if (turn.seq === lastSeq(next) + 1) next.push(turn)
  return next
}

export const inSync = (a: Turn[], b: Turn[]) =>
  a.length === b.length &&
  a.every((turn, i) => turn.seq === b[i].seq && turn.you === b[i].you && turn.foe === b[i].foe)

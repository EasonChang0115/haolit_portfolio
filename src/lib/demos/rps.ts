/** 軍鬥牌頁面的示範規則：騎兵剋弓兵、弓兵剋步兵、步兵剋騎兵。不是原產品的對戰 AI。 */
export type Unit = 'infantry' | 'cavalry' | 'archer'
export type Outcome = 'win' | 'lose' | 'draw'

export const UNITS: Unit[] = ['infantry', 'cavalry', 'archer']
export const UNIT_NAMES: Record<Unit, string> = {
  infantry: '步兵',
  cavalry: '騎兵',
  archer: '弓兵',
}
const BEATS: Record<Unit, Unit> = { cavalry: 'archer', archer: 'infantry', infantry: 'cavalry' }

/** 剋住 `unit` 的兵種。 */
export const counter = (unit: Unit) => UNITS.find((u) => BEATS[u] === unit)!

/** 從 `you` 的角度看勝負。 */
export const judge = (you: Unit, foe: Unit): Outcome =>
  you === foe ? 'draw' : BEATS[you] === foe ? 'win' : 'lose'

const mostCommon = (units: Unit[]) => {
  const counts = UNITS.map((unit) => ({ unit, count: units.filter((u) => u === unit).length }))
  return counts.reduce((best, next) => (next.count > best.count ? next : best))
}

/**
 * 記住出牌習慣：先看「你上次出這張之後通常接什麼」，沒有紀錄再看最常出什麼，
 * 然後出剋它的兵。只看 `history`（不看這一回合你選了什麼）。
 */
export function decide(history: Unit[], random = Math.random): { move: Unit; reason: string } {
  const last = history.at(-1)
  if (!last) {
    return {
      move: UNITS[Math.floor(random() * UNITS.length)],
      reason: '還不知道你的習慣，這回合我隨便出。',
    }
  }
  const followers = history.filter((_, i) => i > 0 && history[i - 1] === last)
  const basis = followers.length ? followers : history
  const { unit, count } = mostCommon(basis)
  const seen = followers.length
    ? `你上次出${UNIT_NAMES[last]}之後，最常接${UNIT_NAMES[unit]}（${count} 次）`
    : `你目前最常出${UNIT_NAMES[unit]}（${count} 次）`
  const move = counter(unit)
  return { move, reason: `${seen}，所以我出剋它的${UNIT_NAMES[move]}。` }
}

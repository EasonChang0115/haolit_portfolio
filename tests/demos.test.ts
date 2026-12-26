import { describe, expect, it } from 'vitest'
import { almost, DISHES, INGREDIENTS, pickDish } from '@/lib/demos/recipes'
import { counter, decide, judge, type Unit } from '@/lib/demos/rps'
import { applyTurns, inSync, lastSeq, missedTurns, type Turn } from '@/lib/demos/sync'

describe('軍鬥牌示範：出牌判斷', () => {
  it('騎兵剋弓兵、弓兵剋步兵、步兵剋騎兵', () => {
    expect(judge('cavalry', 'archer')).toBe('win')
    expect(judge('archer', 'infantry')).toBe('win')
    expect(judge('infantry', 'cavalry')).toBe('win')
    expect(judge('archer', 'cavalry')).toBe('lose')
    expect(judge('archer', 'archer')).toBe('draw')
    expect(counter('archer')).toBe('cavalry')
  })

  it('沒有紀錄時照亂數出', () => {
    expect(decide([], () => 0).move).toBe('infantry')
    expect(decide([], () => 0.99).move).toBe('archer')
  })

  it('看你上次出的兵之後最常接什麼，出剋它的', () => {
    const history: Unit[] = ['cavalry', 'archer', 'cavalry', 'archer', 'cavalry']
    const { move, reason } = decide(history)
    expect(move).toBe('cavalry')
    expect(reason).toContain('你上次出騎兵之後，最常接弓兵（2 次）')
  })

  it('沒接過就看最常出的兵', () => {
    const { move, reason } = decide(['archer', 'archer', 'infantry'])
    expect(move).toBe('cavalry')
    expect(reason).toContain('最常出弓兵（2 次）')
  })
})

describe('斷線重連', () => {
  const turn = (seq: number): Turn => ({ seq, you: 'infantry', foe: 'archer' })
  const log = [1, 2, 3, 4].map(turn)

  it('只補漏掉的回合，補完兩邊一致', () => {
    const view = log.slice(0, 2)
    expect(missedTurns(log, lastSeq(view)).map((t) => t.seq)).toEqual([3, 4])
    expect(inSync(view, log)).toBe(false)
    expect(inSync(applyTurns(view, missedTurns(log, lastSeq(view))), log)).toBe(true)
  })

  it('重複和亂序的訊息不會弄亂畫面，跳號的先不接', () => {
    expect(applyTurns(log.slice(0, 2), [turn(4), turn(2), turn(3)])).toEqual(log)
    expect(applyTurns(log.slice(0, 2), [turn(4)])).toEqual(log.slice(0, 2))
  })
})

describe('homary 示範：選菜', () => {
  it('挑用到最多食材的菜', () => {
    expect(pickDish(['雞蛋'])?.name).toBe('蛋花湯')
    expect(pickDish(['雞蛋', '番茄'])?.name).toBe('番茄炒蛋')
    expect(pickDish(['雞蛋', '番茄', '白飯', '青蔥'])?.name).toBe('蔥花蛋炒飯')
  })

  it('做不出菜時提示差哪一樣', () => {
    expect(pickDish(['番茄'])).toBeUndefined()
    expect(almost(['番茄'])).toMatchObject({ missing: '雞蛋' })
    expect(almost([])).toBeUndefined()
  })

  it('每樣食材單獨選，都有菜或下一步提示', () => {
    for (const item of INGREDIENTS) expect(pickDish([item]) ?? almost([item])).toBeDefined()
    for (const dish of DISHES) expect(pickDish(dish.needs)).toBeDefined()
  })
})

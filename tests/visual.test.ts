import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bezier, bezierLength, casteljau, type Point } from '@/lib/bezier'
import { armholeCm, patternPoints, PATTERN, VIEW } from '@/lib/pattern'
import { shape, SHAPE_NAMES } from '@/lib/shapes'

describe('貝茲曲線', () => {
  const curve: Point[] = [[0, 0], [0, 10], [10, 10], [10, 0]]

  it('兩端落在端點，中點符合公式', () => {
    expect(bezier(curve, 0)).toEqual([0, 0])
    expect(bezier(curve, 1)).toEqual([10, 0])
    expect(bezier(curve, 0.5)).toEqual([5, 7.5])
  })

  it('每一層作圖比上一層少一個點', () => {
    expect(casteljau(curve, 0.3).map((level) => level.length)).toEqual([4, 3, 2, 1])
  })

  it('直線的長度就是兩端距離', () => {
    expect(bezierLength([[0, 0], [1, 0], [2, 0], [3, 0]])).toBeCloseTo(3)
  })

  it('拖動袖圈控制點，長度和粒子都跟著變', () => {
    const moved = PATTERN.map((p, i): Point => (i === 4 ? [p[0] - 30, p[1]] : p))
    expect(armholeCm(moved)).not.toBeCloseTo(armholeCm(PATTERN))
    expect(patternPoints(moved, 200)).not.toEqual(patternPoints(PATTERN, 200))
  })

  it('版型粒子落在畫面範圍內', () => {
    const points = patternPoints(PATTERN, 500)
    for (let i = 0; i < points.length; i += 3) {
      expect(Math.abs(points[i])).toBeLessThan(VIEW.width / 2)
      expect(Math.abs(points[i + 1])).toBeLessThan(VIEW.height / 2)
    }
  })
})

describe('粒子形狀', () => {
  it.each(SHAPE_NAMES)('%s 產生指定數量、有範圍的點', (name) => {
    const { points, width, height } = shape(name)(600)
    expect(points).toHaveLength(1800)
    expect(points.every(Number.isFinite)).toBe(true)
    expect(width).toBeGreaterThan(0)
    expect(height).toBeGreaterThan(0)
  })
})

describe('作品顏色的文字對比達 WCAG AA', () => {
  const css = readFileSync(new URL('../src/styles/globals.css', import.meta.url), 'utf8')
  const luminance = (hex: string) =>
    [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
  const contrast = (a: string, b: string) => {
    const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (high + 0.05) / (low + 0.05)
  }
  const all = (name: string) =>
    [...css.matchAll(new RegExp(`--${name}: (#[0-9a-f]{6})`, 'g'))].map((m) => m[1])

  it.each(['hao', 'pg', 'sw', 'jd', 'hm', 'km', 'ls', 'pc'])('%s', (key) => {
    // 第一個是淺色，其餘是深色（手動切換與跟隨系統兩組）。
    const [light, ...dark] = all(`${key}-text`)
    for (const background of [all('paper')[0], all('sheet')[0], all('tint')[0]])
      expect(contrast(light, background)).toBeGreaterThanOrEqual(4.5)
    for (const color of dark)
      for (const background of [all('paper')[1], all('sheet')[1], all('tint')[1]])
        expect(contrast(color, background)).toBeGreaterThanOrEqual(4.5)
  })
})

import { expect, test } from 'vitest'
import { estimate, estimates } from '../lib/quick-estimates'

test('a shop quote already reflects purity, unlike a 24K reference', () => {
  const [shop, jewelry, budget] = estimates.emas
  expect(estimate(shop, ['5', '1.500.000', '25000']).rows[0][1]).toBe('Rp 7.475.000')
  expect(estimate(shop, ['0,1', '10000', '2000']).rows[0]).toEqual(['Kekurangan untuk menutup biaya', 'Rp 1.000'])
  expect(estimate(jewelry, ['5', '18', '2000000']).rows[1][1]).toBe('3,75 g')
  expect(estimate(jewelry, ['5', '25', '2000000']).rows).toEqual([])
  expect(estimate(budget, ['2', '3']).rows[0][1]).toBe('0,666666 g')
  expect(estimate(budget, ['1000000', '0']).rows).toEqual([])
})

test('TikTok estimates distinguish a missing RPM from zero and avoid division by zero', () => {
  const [income, engagement, monthly] = estimates.tiktok
  expect(estimate(income, ['50000', '']).rows).toEqual([])
  expect(estimate(income, ['50000', '0']).rows[0][1]).toBe('Rp 0')
  expect(estimate(income, ['50000', '1500']).rows[0][1]).toBe('Rp 75.000')
  expect(estimate(engagement, ['0', '450']).rows).toEqual([])
  expect(estimate(engagement, ['10000', '450']).rows[0][1]).toBe('4,50%')
  expect(estimate(monthly, ['3', '500000', '250000']).rows[0][1]).toBe('Rp 1.750.000')
})

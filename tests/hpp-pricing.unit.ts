import { expect, test } from 'vitest'
import { preset, simulate } from '../lib/hpp-pricing'

test('prices the coffee example from allocated ingredients and wages', () => {
  const v = preset(0)
  const rows = ['m0', 'm1', 'm2', 'w0']
  expect(simulate(v, rows)).toMatchObject({ materials: 285000, labor: 50000, hpp: 7300, price: 12167 })
  expect(simulate({...v, mode: 'Markup'}).price).toBe(10220)
  expect(simulate({...v, pack: '500', fee: '10', flat: '200'}).price).toBe(16000)
  expect(simulate({...v, m0size: '0'}, rows).errors.m0size).toBeTruthy()
  expect(simulate({...v, w0size: '100,1'}, rows).errors.w0size).toBeTruthy()
  expect(simulate({...v, fee: '60'}).errors.target).toBeTruthy()
  expect(simulate(preset(1)).hpp).toBe(12000)
  expect(simulate(preset(2)).hpp).toBe(13000)
})

import { expect, test } from 'vitest'
import { cashCsv, cashReport } from '../lib/operations/cash-report'

const period = { start: '2026-01-01', end: '2026-01-31', opening: '2.000.000' }
const shop = { ...period, sales: '12000000', stock: '7000000', wages: '2000000', expenses: '1000000',
  assets: '3000000', funds: '1500000', delay: '2000000', reserve: '1000000' }

test('separates operating, investment and financing cash from the delayed payment scenario', () => {
  const report = cashReport({ ...shop, receipts: '9999', payments: '1' }, true)
  expect(report).toMatchObject({ success: true, closing: 2500000n, simulated: 500000n, gap: 500000n })
  if (!report.success) throw Error('Expected a valid report')
  expect(report.breakdown.map(row => row.incoming - row.outgoing)).toEqual([2000000n, -3000000n, 1500000n])
  expect(cashCsv(shop, report)).toContain('Saldo akhir;2500000')
})
test('quick mode ignores itemized amounts and allows a signed opening balance', () => {
  expect(cashReport({ ...period, sales: '123', opening: '-1.000', receipts: '500', payments: '0' }, false))
    .toMatchObject({ success: true, closing: -500n, gap: 500n })
  expect(cashReport({ ...period, sales: '500', stock: '1000', funds: '1000' }, true))
    .toMatchObject({ success: true, notes: expect.stringContaining('Pengeluaran operasi') })
})
test('rejects invalid dates, malformed rupiah, excessive delays and totals over 13 digits', () => {
  expect(cashReport({ ...shop, end: '2025-12-31', wages: '1.23', delay: '13500001' }, true))
    .toMatchObject({ success: false, errors: { end: expect.any(String), wages: expect.any(String), delay: expect.any(String) } })
  expect(cashReport({ ...shop, sales: '9999999999999' }, true)).toMatchObject({ success: false, errors: { sales: expect.any(String) } })
})

import { z } from 'zod'
import { calculateCashFlow } from './engines'

export const groups = [
  { label: 'Operasi', incoming: [['sales', 'Penjualan tunai dan piutang tertagih'], ['other', 'Penerimaan usaha lain']],
    outgoing: [['stock', 'Belanja stok dan bahan'], ['wages', 'Gaji dan upah'], ['expenses', 'Sewa, listrik, dan biaya lain']] },
  { label: 'Investasi', incoming: [['sold', 'Penjualan aset']], outgoing: [['assets', 'Pembelian alat dan aset']] },
  { label: 'Pendanaan', incoming: [['funds', 'Pinjaman cair dan setoran modal']],
    outgoing: [['repaid', 'Pelunasan pokok pinjaman dan penarikan pemilik']] },
] as const

export const totals = [['receipts', 'Kas masuk'], ['payments', 'Kas keluar']] as const
export const items = groups.flatMap(group => [...group.incoming, ...group.outgoing])
export const scenarios = [['delay', 'Penerimaan yang tertunda'], ['reserve', 'Target saldo minimum']] as const
export type CashData = Record<string, string>
type Line = [string, bigint]
const amount = z.string().trim().max(17, { abort: true }).regex(/^(?:\d{1,13}|\d{1,3}(?:\.\d{3})+)$/)
  .transform(value => BigInt(value.replaceAll('.', ''))).refine(value => value < 10_000_000_000_000n)

export function cashReport(data: CashData, detailed: boolean) {
  const errors: Record<string, string> = {}
  const values: Record<string, bigint> = {}
  for (const [key] of [...(detailed ? items : totals), ...scenarios]) {
    const optional = detailed || key === 'delay' || key === 'reserve'
    const input = data[key]?.trim() || (optional ? '0' : '')
    const result = amount.safeParse(input)
    if (!result.success) errors[key] = 'Isi rupiah utuh nonnegatif hingga 13 digit. Contoh 150000 atau 150.000.'
    values[key] = result.success ? result.data : 0n
  }
  const sum = (fields: readonly (readonly [string, string])[]) =>
    fields.reduce((total, [key]) => total + values[key], 0n)
  const breakdown = detailed ? groups.map(group => ({
    label: group.label, incoming: sum(group.incoming), outgoing: sum(group.outgoing),
  })) : []
  const receipts = detailed ? breakdown.reduce((n, row) => n + row.incoming, 0n) : values.receipts
  const payments = detailed ? breakdown.reduce((n, row) => n + row.outgoing, 0n) : values.payments
  const opening = data.opening?.trim() ?? ''
  const normalized = /^-?\d{1,3}(?:\.\d{3})+$/.test(opening) ? opening.replaceAll('.', '') : opening
  const result = calculateCashFlow({ start: data.start, end: data.end, opening: normalized,
    receipts: String(receipts), payments: String(payments) })
  if (!result.success) {
    for (const [key, messages] of Object.entries(result.errors)) {
      if (detailed && (key === 'receipts' || key === 'payments')) {
        errors[key === 'receipts' ? 'sales' : 'stock'] = 'Total per arah kas maksimal 13 digit.'
      } else if (messages?.[0]) errors[key] = messages[0]
    }
  }
  if (values.delay > receipts) errors.delay = 'Nilai tertunda tidak boleh melebihi kas masuk.'
  if (!result.success || Object.keys(errors).length) return { success: false as const, errors }

  const { net, closing } = result.values
  const simulated = closing - values.delay
  const gap = values.reserve > simulated ? values.reserve - simulated : 0n
  const lines: Line[] = [['Arus kas bersih', net], ['Kas masuk', receipts], ['Kas keluar', payments]]
  for (const row of breakdown) lines.push([row.label + ' bersih', row.incoming - row.outgoing])
  if (values.delay) lines.push(['Saldo jika pembayaran terlambat', simulated])
  if (values.reserve || gap) lines.push(['Kekurangan terhadap target', gap])
  const status = net > 0n ? 'Surplus' : net < 0n ? 'Defisit' : 'Impas'
  const notes = [status + ' selama periode ini.']
  if (closing < 0n) notes.push('Peringatan: saldo akhir negatif.')
  else if (net < 0n) notes.push('Saldo awal menutup selisih pengeluaran.')
  if (breakdown.length && breakdown[0].incoming < breakdown[0].outgoing)
    notes.push('Pengeluaran operasi melebihi penerimaan usaha.')
  if (values.delay) notes.push('Simulasi menunda penerimaan hingga setelah tanggal akhir. Pengeluaran tetap.')
  return { success: true as const, opening: BigInt(normalized), closing, lines, notes: notes.join(' '), breakdown, values, gap, simulated }
}

export function cashCsv(data: CashData, report: Extract<ReturnType<typeof cashReport>, { success: true }>) {
  const rows = [
    ['Tanggal awal', data.start], ['Tanggal akhir', data.end],
    ['Saldo awal', report.opening],
    ...(report.breakdown.length ? items.map(([key, label]) => [label, report.values[key]]) : []),
    ...report.lines, ['Saldo akhir', report.closing],
    ...scenarios.map(([key, label]) => [label, report.values[key]]),
  ]
  return '\uFEFFKomponen;Nilai\r\n' + rows.map(row => row.join(';')).join('\r\n')
}

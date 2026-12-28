import { z } from 'zod'

export type Values = Record<string, string>
export const examples = [
  ['Es kopi · 50 cup', 50, 285000, 50000, 30000],
  ['Ayam geprek · 20 porsi', 20, 190000, 40000, 10000],
  ['Kue brownies · 12 kotak', 12, 108000, 36000, 12000],
] as const

export function preset(index: number): Values {
  const [, units, materials, labor, overhead] = examples[index] ?? ['', '', '', '', '']
  return {
    units: String(units), materials: String(materials), labor: String(labor), overhead: String(overhead),
    pack: '0', dep: '0', misc: '0', mode: 'Margin', target: '40', fee: '0', flat: '0',
    m0name: index === 0 ? 'Kopi (g)' : 'Total bahan', m0price: index === 0 ? '160000' : String(materials || 0),
    m0size: index === 0 ? '1000' : '1', m0used: index === 0 ? '750' : '1',
    w0name: index === 0 ? 'Barista' : 'Total upah', w0price: index === 0 ? '100000' : String(labor || 0),
    w0size: index === 0 ? '50' : '100',
    ...(index === 0 && { m1name: 'Susu (ml)', m1price: '22000', m1size: '1000', m1used: '6000',
      m2name: 'Gula dan es', m2price: '33000', m2size: '1', m2used: '1' }),
  }
}

const decimal = z.string().trim().regex(/^\d{1,13}([.,]\d{1,4})?$/)
export function simulate(v: Values, rows?: string[]) {
  const errors: Values = {}
  function read(key: string) {
    const parsed = decimal.safeParse(v[key])
    if (!parsed.success) {
      errors[key] = 'Isi angka tanpa pemisah ribuan, maksimal 13 digit dan 4 desimal.'
      return 0
    }
    return Number(parsed.data.replace(',', '.'))
  }
  const items = (rows ?? []).map(id => {
    const material = id.startsWith('m')
    const price = read(id+'price'), size = read(id+'size'), used = material ? read(id+'used') : 0
    if (material && !size) errors[id+'size'] = 'Isi kemasan harus lebih dari nol.'
    if (!material && size > 100) errors[id+'size'] = 'Porsi kerja maksimal 100%.'
    return { material, name: v[id+'name'], price, size, used, amount: material ? price * used / (size || 1) : price * size / 100 }
  })
  const sum = (material: boolean) => items.reduce((s, item) => s + (item.material === material ? item.amount : 0), 0)
  const materials = rows ? sum(true) : read('materials')
  const labor = rows ? sum(false) : read('labor')
  const energy = read('overhead'), units = read('units')
  if (!units) errors.units = 'Jumlah unit harus lebih dari nol.'
  else if (!Number.isInteger(units)) errors.units = 'Jumlah unit harus bulat.'
  const pack = read('pack') * units, dep = read('dep'), misc = read('misc')
  const total = materials + labor + energy + dep + misc + pack
  const hpp = total / units
  const margin = v.mode === 'Margin', target = read('target'), fee = read('fee'), flat = read('flat')
  const divisor = (100 - (fee + (margin ? target : 0))) / 100
  if (fee >= 100) errors.fee = 'Tarif harus di bawah 100%.'
  else if (divisor <= 0)
    errors.target = 'Jumlah margin dan tarif harus di bawah 100%.'
  const raw = (hpp * (margin ? 1 : 1 + target / 100) + flat) / divisor
  const price = Math.ceil(raw - Number.EPSILON * raw * 2)
  const cost = price * fee / 100 + flat, profit = price - cost - hpp
  const message = Object.values(errors)[0] || (!total ? 'Isi biaya produksi untuk menghitung harga jual.'
    : price * units > 1e14 || price < 1 ? 'Nominal terlalu besar untuk simulasi.' : '')
  return { errors, message, items, materials, labor, energy, dep, misc, pack, total, units, hpp, price, cost, profit,
    actual: profit / price * 100 }
}

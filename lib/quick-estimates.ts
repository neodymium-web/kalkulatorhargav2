import Decimal from 'decimal.js'

const Amount = Decimal.clone({ precision: 40 })
const rupiah = (value: Decimal) => 'Rp ' + BigInt(value.toFixed(0)).toLocaleString('id-ID')
const grams = (value: Decimal) => value.gt(0) && value.lt('0.000001')
  ? '< 0,000001 g'
  : value.toDecimalPlaces(6, Decimal.ROUND_DOWN).toFixed().replace('.', ',') + ' g'

type Field = { label: string; sample: string; initial?: string; decimal?: boolean; zero?: boolean; karat?: boolean }
export type Estimate = {
  title: string
  hint: string
  fields: Field[]
  calculate: (values: Decimal[]) => [string, string][]
}

const weight = { label: 'Berat emas tanpa batu (gram)', sample: '5', decimal: true }
const price = { label: 'Harga per gram (Rp)', sample: '1.500.000' }
const views = { label: 'Tayangan yang memenuhi syarat', sample: '50.000', zero: true }

export const estimates: Record<'emas' | 'tiktok', Estimate[]> = {
  emas: [
    {
      title: 'Jual emas ke toko',
      hint: 'Gunakan harga beli kembali dari toko untuk kadar emas Anda. Misalnya, pilih harga 18K untuk cincin 18K. Kadar sudah masuk dalam harga.',
      fields: [weight, { ...price, label: 'Harga buyback toko per gram (Rp)' },
        { label: 'Potongan total (Rp)', sample: '25.000', initial: '0', zero: true }],
      calculate: ([mass, rate, fee]) => {
        const gross = mass.mul(rate)
        return [[gross.lt(fee) ? 'Kekurangan untuk menutup biaya' : 'Hasil jual setelah potongan', rupiah(gross.minus(fee).abs())], ['Nilai sebelum potongan', rupiah(gross)]]
      },
    },
    {
      title: 'Taksir perhiasan dari harga 24K',
      hint: 'Pakai harga emas murni per gram. Nilai logam belum memperhitungkan ongkos pembuatan atau potongan toko.',
      fields: [weight, { label: 'Kadar perhiasan', sample: '18', karat: true },
        { ...price, label: 'Harga acuan 24K per gram (Rp)', sample: '2.000.000' }],
      calculate: ([mass, karat, rate]) => [
        ['Taksiran nilai logam', rupiah(mass.mul(karat).mul(rate).div(24))],
        ['Setara emas murni', grams(mass.mul(karat).div(24))],
        ['Nilai per gram perhiasan', rupiah(rate.mul(karat).div(24))],
      ],
    },
    {
      title: 'Ubah rupiah ke gram',
      hint: 'Gunakan harga jual per gram dari penjual. Hasil mengasumsikan harga proporsional tanpa biaya tambahan atau batas pecahan.',
      fields: [{ label: 'Anggaran (Rp)', sample: '3.000.000' }, price],
      calculate: ([budget, rate]) => [['Berat yang bisa dibeli', grams(budget.div(rate))]],
    },
  ],
  tiktok: [
    {
      title: 'Penghasilan dari tayangan',
      hint: 'Gunakan RPM dari laporan Anda atau angka simulasi. Jika akun atau video tidak menghasilkan reward, isi RPM 0.',
      fields: [views, { label: 'Pendapatan per 1.000 tayangan (RPM, Rp)', sample: '1.500', zero: true }],
      calculate: ([count, rpm]) => [['Estimasi penghasilan', rupiah(count.mul(rpm).div(1000))]],
    },
    {
      title: 'Engagement per video',
      hint: 'Masukkan rata-rata interaksi per video dari periode yang sama. Jumlahkan suka, komentar, dan bagikan, lalu bagi dengan jumlah video.',
      fields: [{ label: 'Jumlah pengikut', sample: '10.000' },
        { label: 'Rata-rata interaksi per video', sample: '450', decimal: true, zero: true }],
      calculate: ([followers, interactions]) => {
        const rate = interactions.mul(100).div(followers)
        return [['Engagement berdasarkan pengikut', rate.gt(0) && rate.lt('0.005') ? '< 0,01%' : rate.toFixed(2).replace('.', ',') + '%']]
      },
    },
    {
      title: 'Sponsor dan affiliate per bulan',
      hint: 'Gunakan bayaran bersih per video dan komisi bersih bulanan. Isi 0 untuk sumber yang tidak ada.',
      fields: [{ label: 'Video berbayar per bulan', sample: '3', zero: true },
        { label: 'Bayaran per video (Rp)', sample: '500.000', zero: true },
        { label: 'Komisi affiliate per bulan (Rp)', sample: '250.000', zero: true }],
      calculate: ([videos, fee, commission]) => [
        ['Estimasi per bulan', rupiah(videos.mul(fee).plus(commission))],
        ['Dari sponsor', rupiah(videos.mul(fee))], ['Dari affiliate', rupiah(commission)],
      ],
    },
  ],
}

export function estimate(tool: Estimate, raw: string[]) {
  const values: Decimal[] = []
  const errors = tool.fields.map((field, index) => {
    const text = raw[index]?.trim()
    const input = !field.decimal && text && /^\d{1,3}(\.\d{3})+$/.test(text)
      ? text.replaceAll('.', '') : text
    if (!input) return undefined
    const pattern = field.decimal ? /^\d{1,13}([.,]\d{1,6})?$/ : /^\d{1,13}$/
    if (!pattern.test(input)) return field.decimal
      ? 'Isi angka positif hingga 13 digit dan maksimal 6 desimal.'
      : 'Isi bilangan bulat hingga 13 digit.'
    const value = new Amount(input.replace(',', '.'))
    if (!field.zero && value.isZero()) return 'Angka harus lebih dari nol.'
    if (field.karat && value.gt(24)) return 'Kadar maksimal 24 karat.'
    values.push(value)
  })
  return { errors, rows: values.length === tool.fields.length ? tool.calculate(values) : [] }
}

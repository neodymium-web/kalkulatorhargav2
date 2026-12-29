'use client'

import { useId, useState } from 'react'
import { cashCsv, cashReport, groups, items, scenarios, totals, type CashData } from '../../lib/operations/cash-report'
import { CalculatorForm, ResultPanel } from '../ui/calculator'
import { Button, Input } from '../ui/controls'
import styles from '../ui/calculator.module.css'
import css from './cash-report.module.css'

const rp = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format
const base = [['start', 'Tanggal awal'], ['end', 'Tanggal akhir'], ['opening', 'Saldo awal']] as const
const example = {
  start: '2026-01-01', end: '2026-01-31', opening: '2.000.000', sales: '12.000.000',
  stock: '7.000.000', wages: '2.000.000', expenses: '1.000.000', assets: '3.000.000',
  funds: '1.500.000', delay: '2.000.000', reserve: '1.000.000',
}

export function CashReportForm() {
  const id = useId()
  const [data, setData] = useState<CashData>({})
  const [detailed, setDetailed] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const report = submitted ? cashReport(data, detailed) : undefined
  const errors = report?.success === false ? report.errors : undefined
  const invalidFields = errors && [...base, ...(detailed ? items : totals), ...scenarios]
    .filter(([key]) => errors[key]).map(([key, label]) => ({ id: id+key, label }))

  function input([key, label]: readonly [string, string]) {
    const date = key === 'start' || key === 'end'
    return <Input key={key} id={id+key} name={key} type={date ? 'date' : 'text'}
      label={date ? label : label + ' (Rp)'} inputMode={date || key === 'opening' ? undefined : 'numeric'}
      value={data[key] ?? ''} placeholder={date ? undefined : '0'} error={errors?.[key]}
      onChange={e => { setData({ ...data, [key]: e.target.value }); setSubmitted(false) }} />
  }

  function download() {
    if (!report?.success) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([cashCsv(data, report)], { type: 'text/csv;charset=utf-8' }))
    link.download = 'arus-kas-' + data.start + '-' + data.end + '.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return <div className={styles.grid}>
    <CalculatorForm title="Data arus kas" hint="Gunakan rupiah utuh. Saldo awal boleh negatif. Titik pemisah ribuan boleh dipakai."
      hintId={id+'hint'} invalidFields={invalidFields} submitLabel="Hitung"
      onSubmit={e => { e.preventDefault(); setSubmitted(true) }}>
      <div className={css.actions}>
        {[false, true].map(mode => <Button key={String(mode)} aria-pressed={mode === detailed}
          variant={mode === detailed ? 'primary' : 'secondary'}
          onClick={() => { setDetailed(mode); setSubmitted(false) }}>{mode ? 'Rincian usaha' : 'Hitung cepat'}</Button>)}
      </div>
      <div className={css.actions}>
        <Button variant="secondary" onClick={() => {
          if (Object.values(data).some(Boolean) && !window.confirm('Ganti semua isian dengan contoh warung?')) return
          setData(example); setDetailed(true); setSubmitted(true)
        }}>Coba contoh warung</Button>
        <Button variant="text" onClick={() => { setData({}); setSubmitted(false) }}>Kosongkan semua</Button>
      </div>
      {base.map(input)}
      <p className={styles.hint}>Kedua mode memakai periode dan saldo awal yang sama. Hanya transaksi di mode aktif yang dihitung.</p>
      {detailed ? <>
        <p>Kosongkan pos yang tidak dipakai. Catat hanya uang yang berpindah selama periode ini.</p>
        {groups.map(group => <fieldset key={group.label} className={css.group}>
          <legend>{group.label}</legend>
          <strong>Masuk</strong>{group.incoming.map(input)}
          <strong>Keluar</strong>{group.outgoing.map(input)}
        </fieldset>)}
      </> : totals.map(input)}
      <h3 className={css.full}>Simulasi pembayaran terlambat</h3>
      <p className={styles.hint}>Opsional. Berapa dari kas masuk tadi yang baru diterima setelah periode berakhir?
        Isi target saldo untuk melihat kekurangannya. Kolom kosong bernilai nol.</p>
      {scenarios.map(input)}
    </CalculatorForm>
    <div className={css.output}>
      {report?.success ? <>
        <ResultPanel result={{ label: 'Saldo akhir', value: rp(report.closing) }}
          details={report.lines.map(([label, amount]) => ({label, value: rp(amount)}))}
          assumptions={report.notes} />
        <Button variant="secondary" onClick={download}>Unduh laporan CSV</Button>
      </> : <ResultPanel message={errors ? 'Periksa kolom yang ditandai.' : 'Isi semua kolom utama atau pilih contoh warung untuk melihat hasil.'} />}
    </div>
  </div>
}

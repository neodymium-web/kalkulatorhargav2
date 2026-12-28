'use client'

import { useId, useRef, useState } from 'react'
import { examples, preset, simulate, type Values } from '../../lib/hpp-pricing'
import { CalculatorForm, ResultPanel } from '../ui/calculator'
import { Button, Input, Select } from '../ui/controls'
import styles from '../ui/calculator.module.css'
import css from './hpp.module.css'

const money = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 2, minimumFractionDigits: 0 })
const rp = money.format
const initialRows = ['m0', 'w0']

function download(data: (string | number)[][]) {
  const csv = data.map(row => row.map(value => '"' + String(value).replace(/^(\s*[=+@-])/, "'$1").replaceAll('"', '""') + '"').join(';')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'rincian-hpp.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function HppForm() {
  const id = useId()
  const serial = useRef(3)
  const [v, set] = useState(() => preset(-1))
  const [rows, setRows] = useState(initialRows)
  const [detail, setDetail] = useState(false)
  const [live, setLive] = useState(false)
  const [submitted, submit] = useState(false)
  const result = simulate(v, detail ? rows : undefined)
  const show = submitted || live
  const valid = show && !result.message
  const labels: Values = { materials: 'Bahan baku', labor: 'Tenaga kerja langsung', overhead: 'Overhead produksi',
    units: 'Jumlah unit', pack: 'Kemasan per unit', dep: 'Penyusutan alat', misc: 'Overhead lain',
    target: 'Target', fee: 'Biaya marketplace', flat: 'Biaya tetap per unit' }
  const invalid = submitted ? Object.keys(result.errors).map(k => ({ id: id+k, label: labels[k] ?? 'Rincian biaya' })) : undefined
  function change(next: Values) {
    set(next)
    submit(false)
  }
  function field(k: string, label = labels[k] + ' (Rp)') {
    return <Input id={id+k} name={k} label={label} inputMode={k.endsWith('name') ? 'text' : 'decimal'}
      value={v[k]} error={show ? result.errors[k] : undefined}
      onChange={e => change({ ...v, [k]: e.target.value })} />
  }
  function load(index: number) {
    change(preset(index))
    setRows(index === 0 ? ['m0', 'm1', 'm2', 'w0'] : initialRows)
    setLive(index >= 0 || detail)
  }
  function switchMode(next: boolean) {
    if (detail === next) return
    const r = simulate(v, rows)
    const values = { ...v }
    let list = rows
    if (detail && Object.keys(r.errors).some(k => /^[mw]\d/.test(k))) { submit(true); return }
    for (const key of ['materials', 'labor'] as const) {
      const prefix = key === 'materials' ? 'm' : 'w'
      const total = String(Number(r[key].toFixed(4)))
      if (!next) values[key] = total
      else if (v[key] && Number(v[key].replace(',', '.')) !== Number(total)) {
        if (result.errors[key]) { submit(true); return }
        if (r[key] && !window.confirm('Ganti rincian ' + labels[key] + ' dengan total dari mode cepat?')) continue
        list = [...list.filter(k => !k.startsWith(prefix)), prefix+'0']
        values[prefix+'0name'] = 'Total dari mode cepat'
        values[prefix+'0price'] = v[key]
        values[prefix+'0size'] = prefix === 'm' ? '1' : '100'
        values[prefix+'0used'] = '1'
      }
    }
    setRows(list)
    change(values)
    setDetail(next)
    setLive(true)
  }
  function group(material: boolean) {
    const prefix = material ? 'm' : 'w'
    const title = material ? 'Bahan' : 'Tenaga kerja'
    return <>
      <p>{material ? 'Gunakan satuan yang sama untuk isi dan pemakaian, misalnya gram.' : 'Upah Rp100.000 dengan porsi kerja 50% membebankan Rp50.000 ke produksi ini.'}</p>
      {rows.filter(k => k.startsWith(prefix)).map((k, i) => <fieldset key={k} className={css.row}>
        <legend>{title} {i+1}</legend>
        {field(k+'name', material ? 'Nama bahan' : 'Nama pekerja')}
        {field(k+'price', material ? 'Harga kemasan (Rp)' : 'Upah (Rp)')}
        {field(k+'size', material ? 'Isi kemasan' : 'Porsi kerja (%)')}
        {material && field(k+'used', 'Dipakai')}
        <Button variant="secondary" onClick={() => { setRows(rows.filter(x => x !== k)); submit(false) }}>Hapus {title.toLowerCase()} {i+1}</Button>
      </fieldset>)}
      <Button variant="secondary" onClick={() => {
        const k = prefix + serial.current++
        setRows([...rows, k])
        change({ ...v, [k+'name']: '', [k+'price']: '0', [k+'size']: material ? '1' : '100', [k+'used']: '1' })
      }}>+ Tambah {title.toLowerCase()}</Button>
    </>
  }
  const r = result
  const details = [
    ['Harga jual minimum', rp(r.price)], ['Total biaya produksi', rp(r.total)], ['Bahan', rp(r.materials)],
    ['Upah', rp(r.labor)], ['Kemasan', rp(r.pack)], ['Overhead', rp(r.energy+r.dep+r.misc)],
    ['Biaya jual per unit', rp(r.cost)], ['Laba per unit', rp(r.profit)], ['Laba jika habis', rp(r.profit*r.units)],
    ['Margin aktual', r.actual.toFixed(2).replace('.', ',')+'%'],
  ]
  return <div className={styles.grid}>
    <CalculatorForm title="Biaya satu kali produksi" hint="Isi 0 jika tidak ada biaya. Gunakan koma untuk desimal dan hindari pemisah ribuan."
      hintId={id+'hint'} submitLabel="Hitung HPP" invalidFields={invalid} onSubmit={e => { e.preventDefault(); submit(true) }}>
      <Select id={id+'example'} label="Mulai dari contoh atau isi sendiri" value="" onChange={e => load(Number(e.target.value))}>
        <option value="" disabled>Pilih contoh produksi</option>
        {examples.map(([name], i) => <option key={name} value={i}>{name}</option>)}
        <option value="-1">Mulai dari nol</option>
      </Select>
      <div className={css.actions}>{['Hitung cepat', 'Rincian biaya'].map((label, i) =>
        <Button key={label} aria-pressed={detail === Boolean(i)} variant={detail === Boolean(i) ? 'primary' : 'secondary'}
          onClick={() => switchMode(Boolean(i))}>{label}</Button>)}</div>
      {detail ? <>{group(true)}{group(false)}</> : <>{field('materials')}{field('labor')}</>}
      {field('overhead', 'Overhead produksi (listrik dan gas, Rp)')}
      {field('units', 'Jumlah unit layak jual')}
      {field('pack')}{field('dep')}{field('misc')}
      <p>Masukkan kemasan sekali saja. Overhead lain berlaku untuk seluruh produksi.</p>
      <h3 className={css.wide}>Harga dan keuntungan</h3>
      <Select id={id+'mode'} label="Dasar keuntungan" value={v.mode} onChange={e => change({...v, mode: e.target.value})}>
        <option>Margin</option><option>Markup</option>
      </Select>
      {field('target', 'Target (%)')}{field('fee', 'Biaya marketplace (%)')}{field('flat')}
      <p>Bagi biaya per pesanan dengan jumlah produk dalam pesanan. Untuk penjualan langsung tanpa biaya, isi 0.</p>
      <Button variant={live ? 'primary' : 'secondary'} role="switch" aria-checked={live}
        onClick={() => { setLive(!live); submit(false) }}>
        Hitung otomatis <span aria-hidden="true">({live ? 'aktif' : 'nonaktif'})</span>
      </Button>
      <Button variant="secondary" onClick={() => load(-1)}>Kosongkan semua</Button>
      {valid && <a className={css.mini} href="#hasil-hpp">HPP {rp(r.hpp)} · Jual {rp(r.price)} ↓</a>}
    </CalculatorForm>
    <div className={css.summary} id="hasil-hpp">
      {valid ? <ResultPanel result={{ label: 'HPP per unit', value: rp(r.hpp) }}
        details={details.map(([label, value]) => ({label, value}))}
        assumptions="Estimasi sebelum pajak untuk satu batch dengan semua unit terjual." />
        : <ResultPanel message={show ? (Object.keys(r.errors).length ? 'Periksa kolom yang ditandai.' : r.message) : 'Isi biaya dan jumlah unit untuk melihat hasil.'} />}
      <Button disabled={!valid} onClick={() => download([
        ['Komponen','Nama atau nilai','Harga atau upah','Isi atau porsi %','Pemakaian','Biaya'],
        ...r.items.map(x => [x.material ? 'Bahan' : 'Upah', x.name, x.price, x.size, x.material ? x.used : '', x.amount]),
        ['Jumlah',r.units],['Kemasan per unit',v.pack],['Listrik dan gas',r.energy],['Penyusutan',r.dep],['Lainnya',r.misc],
        [v.mode+' %',v.target],['Tarif %',v.fee],['Biaya tetap per unit',v.flat],['HPP',rp(r.hpp)],...details,
      ])}>Unduh rincian CSV</Button>
    </div>
  </div>
}

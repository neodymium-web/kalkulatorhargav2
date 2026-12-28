'use client'

import { useId, useState } from 'react'
import { estimate, estimates, type Estimate } from '../lib/quick-estimates'
import { Button, Input, Select } from './ui/controls'
import styles from './ui/calculator.module.css'

function QuickFields({ tool }: { tool: Estimate }) {
  const id = useId()
  const empty = tool.fields.map(field => field.initial ?? '')
  const [values, setValues] = useState(empty)
  const { errors, rows } = estimate(tool, values)
  const sample = tool.fields.map(field => field.sample)
  const isExample = values.every((value, index) => value === sample[index])
  return <div className={styles.grid}>
    <div>
      <div className={styles.fields}>
        {tool.fields.map((field, index) => {
          const props = {
            label: field.label, id: id + index, value: values[index], error: errors[index],
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
              setValues(values.map((old, i) => i === index ? event.target.value : old)),
          }
          return field.karat ? <Select key={field.label} {...props}>
            <option value="">Pilih karat</option>
            {Array.from({ length: 24 }, (_, i) => <option key={i} value={24-i}>{24-i}K</option>)}
          </Select> : <Input key={field.label} {...props} inputMode={field.decimal ? 'decimal' : 'numeric'}
            placeholder={'Contoh ' + field.sample} />
        })}
      </div>
      <Button variant="secondary" onClick={() => setValues(sample)}>Coba contoh</Button>{' '}
      <Button variant="text" onClick={() => setValues(empty)}>Atur ulang</Button>
    </div>
    <div aria-live="polite" aria-atomic="true" className={`${styles.panel} ${styles.result}`} style={{ overflowWrap: 'anywhere' }}>
      {rows.length ? <dl>{rows.map(([label, value], index) =>
        <div className={index ? styles.secondary : styles.primary} key={label}>
          <dt>{label}</dt><dd>{value}</dd>
        </div>)}</dl> : <p className={styles.message}>Lengkapi angka di atas untuk melihat hasil.</p>}
      {isExample && <p className={styles.hint}>Angka contoh untuk latihan. Ganti dengan data Anda.</p>}
    </div>
  </div>
}

export function QuickEstimate({ kind }: { kind: keyof typeof estimates }) {
  const [index, setIndex] = useState(0)
  const id = useId()
  const tools = estimates[kind]
  const tool = tools[index]
  return <section className={styles.panel} style={{ marginBlock: 'var(--space-6)' }} aria-labelledby={id}>
    <h2 id={id}>Hitung cepat</h2>
    <noscript>Aktifkan JavaScript untuk melihat hasil hitung cepat.</noscript>
    <Select id={id + '-mode'} label="Apa yang ingin Anda hitung?" hint={tool.hint}
      value={index} onChange={event => setIndex(Number(event.target.value))}>
      {tools.map((mode, i) => <option key={mode.title} value={i}>{mode.title}</option>)}
    </Select>
    <QuickFields key={index} tool={tool} />
  </section>
}

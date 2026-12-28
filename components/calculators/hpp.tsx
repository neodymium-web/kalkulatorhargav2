import Link from 'next/link'
import styles from '../ui/layout.module.css'
import type { CalculatorViewProps } from './views'

export function HppMethodology({ formulaVersion }: CalculatorViewProps) {
  return <>
    <h2>Cara menghitung HPP</h2>
    <p>Total biaya produksi = bahan baku + tenaga kerja langsung + kemasan + overhead produksi.</p>
    <p>HPP per unit = total biaya produksi ÷ jumlah unit yang layak jual.</p>
    <h3>Contoh perhitungan</h3>
    <p>Jika biaya bahan baku Rp120.000, tenaga kerja Rp60.000, dan overhead Rp20.000,
      total biaya produksi adalah Rp200.000. Untuk 50 unit, HPP per unit adalah Rp4.000.</p>
    <h3>Cara menghitung HPP makanan dan minuman</h3>
    <p>Untuk 50 cup es kopi, bahan Rp285.000, upah Rp50.000 dan overhead Rp30.000
      menghasilkan HPP Rp7.300 per cup. Jika ada produk rusak, bagi seluruh biaya dengan jumlah cup yang bisa dijual.
      Gunakan kalkulator <Link href="/kalkulator/yield-bahan">susut bahan</Link> untuk menghitung bahan bersih.</p>
    <h3>Apa beda margin dan markup?</h3>
    <p>Margin membandingkan laba dengan harga jual. Markup membandingkan laba dengan HPP.
      Tanpa biaya penjualan, HPP Rp7.300 dengan margin 40% memerlukan harga minimal Rp12.167.
      Dengan markup 40%, harganya Rp10.220.</p>
    <h3>Bagaimana menghitung harga jual di marketplace?</h3>
    <p>Untuk margin, bagi HPP ditambah biaya tetap per unit dengan (1 − tarif platform − target margin).
      Untuk markup, bagi HPP × (1 + target markup) ditambah biaya tetap dengan (1 − tarif platform).
      Gunakan persentase dalam bentuk pecahan. HPP ditampilkan hingga dua desimal.
      Harga minimum dibulatkan ke atas ke rupiah penuh.</p>
    <h3>Apakah hasil ini sama dengan harga pokok penjualan?</h3>
    <p>Hasil menunjukkan biaya unit yang diproduksi. <Link href="/kalkulator/harga-pokok-penjualan">Harga pokok penjualan</Link> juga memperhitungkan
      persediaan awal dan akhir untuk menentukan biaya barang yang terjual.</p>
    <p className={styles.version}>Versi rumus {formulaVersion}</p>
  </>
}

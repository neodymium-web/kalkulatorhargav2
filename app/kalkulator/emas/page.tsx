import Link from 'next/link'
import { Breadcrumb } from '../../../components/breadcrumb'
import { QuickEstimate } from '../../../components/quick-estimate'
import { GoldForm } from '../../../components/supplemental/gold-form'
import { pageMetadata } from '../../../lib/seo'
import layout from '../../../components/ui/layout.module.css'
import styles from '../../../components/supplemental/supplemental.module.css'

export const metadata = pageMetadata(
  'Kalkulator Emas: Gram ke Rupiah, Karat & Buyback',
  'Hitung nilai jual emas setelah potongan, taksir perhiasan dari kadar karat, atau ubah rupiah ke gram dengan harga per gram pilihan Anda.',
  '/kalkulator/emas',
)

export default function GoldPage() {
  return <div className={`${layout.container} ${layout.page} ${styles.page}`}>
    <Breadcrumb current="Kalkulator emas" />
    <h1>Kalkulator harga emas dan buyback</h1>
    <p className={layout.intro}>Berapa rupiah yang Anda terima jika menjual emas? Masukkan berat dan harga beli kembali per gram dari toko. Untuk emas batangan ANTAM, cek <a href="https://www.logammulia.com/id/sell/gold" target="_blank" rel="noopener noreferrer">harga buyback Logam Mulia</a>.</p>
    <QuickEstimate kind="emas" />
    <section className={layout.methodology}>
      <h2>Cara menghitung harga emas perhiasan</h2>
      <p>Misalnya cincin 18K berbobot 5 gram setelah batu dilepas. Kadar idealnya 18 ÷ 24 = 75%, setara 3,75 gram emas murni. Dengan contoh harga 24K Rp2.000.000 per gram, nilai logamnya Rp7.500.000.</p>
      <h3>Kalau toko sudah memberi harga 18K?</h3>
      <p>Langsung kalikan berat bersih dengan harga tersebut. Jika toko menawarkan Rp1.500.000 per gram dan memotong Rp25.000 untuk satu transaksi, Anda menerima Rp7.475.000. Mengalikan lagi dengan 75% akan menghitung kadar dua kali.</p>
      <h3>Mengapa hasilnya berbeda dari harga di nota?</h3>
      <p>Harga beli bisa mencakup ongkos pembuatan, batu, dan kemasan. Toko bisa memakai hasil uji kadar dan potongan yang berbeda saat membeli kembali. Bandingkan jumlah yang benar-benar diterima setelah semua biaya.</p>
      <p>Hitung cepat membulatkan ke rupiah terdekat. Konversi anggaran ke gram dibulatkan ke bawah hingga enam desimal.</p>
    </section>
    <h2>Bandingkan modal dan hasil jual emas</h2>
    <p className={layout.intro}>Pakai perhitungan rinci untuk memisahkan berat batu, mencatat tanggal harga, dan menghitung untung atau rugi. Di sini kedua harga harus per gram emas murni.</p>
    <GoldForm />
    <section className={layout.methodology}>
      <h2>Rumus dan batas perhitungan rinci</h2>
      <p>Berat emas murni = (berat total − berat nonemas) × kadar. Gunakan karat ÷ 24 atau angka kemurnian ÷ 1.000. Cap 585 berarti 58,5%, sedikit berbeda dari 14 ÷ 24.</p>
      <p>Modal adalah nilai beli ditambah biaya. Hasil jual adalah nilai buyback dikurangi biaya jual. Selisih keduanya dihitung setelah setiap arus kas dibulatkan ke rupiah terdekat. Harga yang melewati batas usia pilihan Anda perlu diperbarui.</p>
      <h3>Referensi kadar emas</h3>
      <p><a href="https://www.royalmint.com/invest/discover/gold-news/metal-fineness-explained">Royal Mint</a> dan <a href="https://www.gold.org/about-gold/about-gold-jewellery">World Gold Council</a> menjelaskan satuan kadar. Semua harga di kalkulator ini Anda isi sendiri.</p>
      <p>Lanjutkan dengan <Link href="/kalkulator/imbal-hasil-investasi">menghitung persentase keuntungan investasi</Link> atau <Link href="/kalkulator/target-tabungan">menentukan tabungan bulanan</Link>.</p>
    </section>
  </div>
}

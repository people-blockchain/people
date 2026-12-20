---
title: "People Blockchain — ringkasan teknis"
description: "Blockchain di mana setiap pengguna adalah manusia yang terverifikasi. Dimiliki oleh orang-orang, bukan VC."
slug: /ringkasan teknis
version: "1.0"
date: 2026-10
status: public-draft
---

# People Blockchain — ringkasan teknis

> **Blockchain di mana setiap pengguna adalah manusia yang terverifikasi.**
> **Dimiliki oleh orang-orang, bukan VC.**

*v1.0 · Oktober 2026 · Angka-angka bersifat awal dan dapat berubah sesuai tata kelola komunitas. Tidak ada janji penghasilan dalam dokumen ini.*

---

## Sekilas

| | |
|---|---|
| Pasokan | **1.000.000.000 PPL**, tetap |
| Setiap aset yang diluncurkan | **10% dijamin** saat peluncuran (hingga **27%** total dengan sisa kurva) dari pasokan masuk ke dana komunitas aset itu sendiri |
| Biaya jaringan terbakar | **0%** — setiap biaya dibagikan |
| Siapa yang mendapat hadiah | **Manusia terverifikasi** (Telegram dengan nomor ponsel atau Human Passport) |
| Pendanaan | **Pendanaan mandiri.** Tanpa VC. Tanpa alokasi investor. |
| Jaringan hari ini | PEOPLE Mainnet Beta — Cosmos EVM, ID rantai `people_97401-1` / EVM `97401` |

---

## 1. Masalahnya

**Crypto dibangun untuk orang-orang dalam.** Sebagian besar chain mengasumsikan Anda dapat membaca kode, mengelola frasa awal, dan mendeteksi scam sendiri.

**Bot mendapat hadiah.** bagi-bagi dan program hadiah diambil oleh skrip dan akun palsu. Orang nyata mendapat sangat sedikit.

**Peluncuran menguntungkan paus.** Putaran pribadi dan alokasi orang dalam berarti komunitas sering datang terakhir dan membayar harga tertinggi.

## 2. Jawaban kami

**Blockchain untuk orang biasa.** Ponsel atau browser sudah cukup. Luncurkan aset, cetak kartu klub atau kumpulkan uang untuk ide — dengan formulir, bukan kode.

**Manusia terverifikasi, bukan bot.** Hadiah pergi ke akun yang lulus pemeriksaan manusia gratis. Satu orang, satu akun. Pendaftaran saja tidak menghasilkan apa pun.

**10% setiap aset baru masuk ke dana komunitasnya — dijamin.** Saat peluncuran, kreator juga dapat mengirim sisa kurva yang belum terjual (hingga ~17%) ke dana alih-alih dibakar — hingga 27% total. Terintegrasi dalam protokol, bukan dijanjikan dalam postingan. Dana dikelola kunci waktu PEOPLE dan dibayarkan ke orang terverifikasi seiring waktu, bukan instan; ini bukan janji imbal hasil. Tidak pernah dicampur dengan biaya jaringan.

---

## 3. Produk

Apa yang dapat Anda lakukan tanpa kode:

| Alat | Apa yang dilakukannya | Status |
|---|---|---|
| **aset tanpa kode** | Nama, kode, gambar, pasokan. aset aktif di kurva harga-nya sendiri; perdagangan pertama menetapkan harga. 10% pasokan masuk ke dana komunitas aset saat peluncuran (hingga ~17% lagi dari sisa kurva yang belum terjual jika kreator memilih); bagian kreator pembukaan selama 180 hari. | Aktif di PEOPLE Mainnet Beta |
| **Kartu klub NFT** | Kartu keanggotaan untuk klub, kafe, atau komunitas — satu per anggota, dengan gambar yang Anda unggah atau hasilkan. | Aktif di PEOPLE Mainnet Beta |
| **Penggalangan dana** | Kumpulkan dukungan untuk proyek dengan template kontrak yang ditinjau: escrow, pembukaan bertahap, aset-weighted vote. Komunitas Anda membeli di kurva, jadi permintaan menetapkan harga — bukan putaran pribadi. | Aktif di PEOPLE Mainnet Beta |
| **Kontrak AI** | Jelaskan kontrak pintar dalam kata-kata polos. Ini dirakit dari template OpenZeppelin dan Anda melihat hasilnya sebelum Anda deploy. | Aktif di PEOPLE Mainnet Beta |
| **Agen AI komunitas** | Agen yang bekerja untuk grup: dompet komunitas berbasis Safe dengan batasan pengeluaran, daftar putih, dan pembekuan darurat. Parameter berubah hanya melalui suara aset; setiap tindakan terlihat di penjelajah. | PEOPLE Mainnet Beta: 1 agen komunitas aktif |

---

## 4. Teknologi

**Cosmos EVM.** People berjalan di stack Cosmos EVM: kontrak pintar yang kompatibel dengan Ethereum dan alamat 0x di chain Cosmos.

| Parameter | Nilai |
|---|---|
| Cosmos ID rantai | `people_97401-1` |
| EVM ID rantai | `97401` |
| Koin asli | PPL (base denom `appl`, 18 decimals) |
| Prefiks alamat | `people1…` (dan akun yang sama seperti `0x…` di EVM) |
| Status jaringan | PEOPLE Mainnet Beta aktif; PEOPLE Mainnet Beta telah dibuka 10 Desember 2026 |

**Validator.** Validator menjalankan jaringan dan dibayar dari dana validator pra-alokasi ditambah 30% dari setiap biaya jaringan. Validator PEOPLE Mainnet Beta berjalan untuk pengujian saja; pembukaan validasi dan penyimpanan ke publik adalah tahap roadmap yang lebih lambat.

**Verifikasi — satu pemeriksaan bahwa Anda adalah orang.** Gratis, dilakukan sekali:

- **Level 1 — Telegram:** bagikan nomor ponsel Anda sekali di bot Telegram kami. Satu nomor per founder. Mendapat 50% dari poin dasar.
- **Level 2 — Human Passport:** verifikasi dengan Human Passport. Mendapat 100% dari poin dasar.
- **Tanpa verifikasi, tanpa poin.** Tidak ada poin founder di PEOPLE Mainnet Beta dan tidak ada hadiah PPL pribadi di jaringan utama tanpa itu.

---

## 5. Tokenomika

**Pasokan tetap: 1.000.000.000 PPL.** Tahun 1–4: inflasi 0%. Mulai tahun ke-5, emisi baru apa pun dibatasi pada 2% per tahun dan hanya melalui suara komunitas.

### Alokasi Genesis

| Ember | Bagian | PPL |
|---|---:|---:|
| Komunitas & hadiah | 35% | 350.000.000 |
| Validator & penyimpanan | 20% | 200.000.000 |
| Tim & founder | 15% | 150.000.000 |
| Ekosistem treasury (DAO) | 15% | 150.000.000 |
| Penjualan komunitas | 10% | 100.000.000 |
| Likuiditas | 5% | 50.000.000 |

- **pembukaan bertahap tim & founder (15% dari pasokan):** 0% saat peluncuran, 6 bulan waktu tunggu, kemudian 18 bulan linear (24 bulan total).
- **Tidak ada ember investor.** Tidak ada alokasi VC atau putaran pribadi.
- **Hadiah berasal dari dana yang ada.** Founder, hadiah, ambassador, dan bagi-bagi dibayar hanya dari bucket Komunitas & hadiah. Tidak ada koin baru yang dicetak untuk mereka.

### Pembagian biaya jaringan

Setiap biaya protokol, termasuk biaya fraksional, dibagi dengan cara yang sama:

| Penerima | Bagian |
|---|---:|
| Validator | 30% |
| Dana komunitas | 25% |
| Treasury | 20% |
| Likuiditas | 10% |
| Dana pertumbuhan | 15% |
| Terbakar | 0% |

**Pembelian kembali.** Bagian treasury (20%) dan likuiditas (10%) digunakan untuk pembelian kembali PPL publik. Tidak ada yang terbakar untuk membuat kelangkaan palsu — biaya kembali ke jaringan dan orangnya.

**Biaya peluncuran aset.** Aktif di PEOPLE Mainnet Beta: pabrik yang telah diterapkan masih mengenakan biaya tetap dalam PPL — 1,045005 PPL untuk meluncurkan aset dan 2,925 PPL untuk mencetak NFT. Rencana yang disetujui adalah biaya tetap **5 USD per peluncuran aset dan 10 USD per cetak NFT**, dapat dibayar dalam PPL, USDT, atau USDC, dengan diskon 20% saat membayar dalam PPL pada harga TWAP. Opsi stablecoin dan diskon TWAP belum ada dalam kode yang diterapkan. 100% biaya peluncuran masuk ke buyback PPL publik, dan PPL yang dibeli kembali dibagi 30/25/20/10/15 oleh multi-tanda tangan treasury, sama seperti buyback lainnya.

---

## 6. Satu Juta Founder

**Jadilah salah satu dari satu juta orang pertama yang terverifikasi.** Dapatkan nomor founder, ajak teman dan dapatkan poin ketika *mereka* melakukan hal nyata di jaringan.

**Poin berasal dari tindakan nyata, bukan pendaftaran.** Anda mendapatkan poin undangan hanya setelah pihak yang diundang Anda telah terverifikasi, membuat dompet, dan melakukan setidaknya satu tindakan PEOPLE Mainnet Beta nyata (tukar, dana likuiditas, cetak NFT, peluncuran aset, atau suara tata kelola). Pendaftaran saja = 0.

**Bagaimana poin menjadi PPL:**

> **PPL per poin = dana musiman ÷ semua poin yang diperoleh dalam musim**

- **Dana musim 1:** 6.000.000 PPL, dibayar dari dana Satu Juta Founder yang ada. Tidak ada koin baru. Ketika dana kosong, program berhenti.
- **Pembayaran:** 10% sekaligus, 90% sisanya dalam irisan mingguan yang sama selama 52 minggu.
- **Anti-farming:** dua tingkat undangan saja, batas per musim pada undangan aktif, dan clawback poin dari akun yang ditandai sebagai bot.

*Awal. Poin, tingkat PPL-per-poin, dan anggaran musim dapat berubah sebelum jaringan utama. Bukan janji penghasilan.*

---

## 7. Roadmap

| Tahap | Apa yang terjadi | Gerbang |
|---|---|---|
| **Musim 0 — PEOPLE Mainnet Beta** | Dompet, verifikasi, peluncuran aset, kartu NFT, tukar, poin Satu Juta Founder. | Sekarang |
| **PEOPLE Mainnet Beta + penjualan PPL** | PEOPLE Mainnet Beta telah dibuka pada 10 Desember 2026: Anda membayar dengan USDC atau USDT di Base (PplCurveHub), dan PPL langsung dikreditkan di PEOPLE Mainnet Beta. Parameter dipublikasikan (kurva eksponensial dari **$0.005**/PPL, hingga **100M PPL** di kurva, batas kelulusan **$4M**) di `/buy`. Transfer antar orang dibuka setelah sekitar 1.000 peserta terverifikasi. | Dibuka 10 Desember 2026 · PplCurveHub di Base dan multi-tanda tangan penerima dipublikasikan |
| **penyimpanan & validator** | penyimpanan dan partisipasi validator terbuka di luar proyek. | Setelah jaringan utama |

Tidak ada tanggal yang dijanjikan. Setiap tahap dimulai ketika gerbangnya terpenuhi.

---

## 8. Tim & pendanaan

- **Anonim sesuai pilihan.** Tim kecil. Kami menerbitkan pekerjaan, kode, dan aturan, bukan wajah.
- **Pendanaan mandiri.** Tidak ada uang VC. Tidak ada alokasi investor. Tidak ada putaran pribadi.
- **Aturan yang sama seperti semua orang.** Tim's 15% vests: 0% saat peluncuran, 6 bulan waktu tunggu, kemudian 18 bulan linear (24 bulan total). Tidak ada baris tim dalam pembagian biaya jaringan.

---

## 9. Keamanan


- Ditinjau oleh model AI: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (dijalankan oleh tim proyek). Ini bukan audit keamanan. Belum ada audit eksternal. Bug hadiah on every page.
- **multi-tanda tangan.** Kas biaya jaringan: multi-tanda tangan 2-dari-3 di jaringan PEOPLE. Dana penjualan: multi-tanda tangan proyek di Base; alamat dan ambang tanda tangannya dipublikasikan sebelum penjualan dibuka.
- **Alamat yang dipublikasikan.** Kontrak penjualan dan multi-tanda tangan penerima dipublikasikan sebelum penjualan dibuka; kontrak pembukaan bertahap dan kunci LP saat peluncuran jaringan penuh. Tanpa placeholder.
- **Pertahanan bot.** Verifikasi manusia, batas per-perangkat dan per-IP, batas poin harian, dan clawback bot.
- **Blok bangunan yang terbukti.** Kontrak tanpa kode dirakit dari template OpenZeppelin.

---

## 10. Risiko & penolakan tanggung jawab

- **Bukan janji penghasilan.** PPL, poin, dan hadiah bukan produk investasi. Tidak ada di sini yang menjanjikan keuntungan, hasil, atau return.
- **Harga dapat turun ke nol.** Harga aset bisa naik, turun, atau ke nol.
- **PEOPLE Mainnet Beta bukan jaringan utama.** aset PEOPLE Mainnet Beta dan saldo tidak memiliki nilai. Poin adalah catatan aktivitas, bukan jaminan pembayaran.
- **Semuanya awal.** Angka, jadwal, dan aturan dapat berubah sebelum jaringan utama dan tunduk pada tata kelola komunitas.
- **Risiko teknologi.** Perangkat lunak dapat memiliki bug. Audit mengurangi risiko; itu tidak menghilangkannya.
- **Regulasi.** Aturan berbeda per negara dan dapat berubah. Parameter penjualan PPL ada di `/buy` (kurva dari **$0.005**/PPL); pembelian tetap nonaktif hingga hub di-deploy. Untuk membeli diperlukan satu kali verifikasi manusia gratis (Telegram atau Human Passport); tidak ada dokumen identitas (KYC) yang dikumpulkan.
- **Lakukan riset sendiri.** ringkasan teknis ini adalah informasi, bukan saran keuangan, hukum, atau pajak.

---

## Bagaimana kami berbeda

Hanya fakta publik yang dapat diverifikasi tentang jaringan lain. Sumber di bawah.

| | Ethereum | Solana | People |
|---|---|---|---|
| Biaya terbakar | Biaya dasar terbakar ¹ | 50% dari biaya dasar terbakar ² | **0% terbakar** |
| Siapa yang menerima biaya | Validator mendapat biaya prioritas (tip) ¹ | Validator mendapat 50% dari biaya dasar dan 100% dari biaya prioritas ² | **Validator 30 · Komunitas 25 · Treasury 20 · Likuiditas 10 · Pertumbuhan 15** |
| Pendanaan awal | Penjualan ether publik, 2014 (42 hari, dibayar dalam BTC) ³ | Putaran Seri A $20M yang dipimpin oleh Multicoin Capital (2019); investor menerima aset SOL ⁴ | **Pendanaan mandiri. Tanpa VC, tanpa alokasi investor** |
| Pembuatan akun | Membuat akun tidak memerlukan biaya; tidak ada pemeriksaan identitas ⁵ | Bukan persyaratan protokol | **Hadiah hanya untuk manusia terverifikasi** |
| Bagian komunitas aset baru | Bukan aturan protokol | Bukan aturan protokol | **10% dijamin** (hingga **27%** total) (10% saat peluncuran + sisa kurva opsional) |

1. ethereum.org — Gas dan biaya: https://ethereum.org/en/developers/docs/gas/
2. solana.com — Biaya jaringan: https://solana.com/docs/core/fees
3. ethereum.org — History (2014 Ether sale): https://ethereum.org/en/history/
4. Solana Labs, «Solana menyelesaikan pendanaan 20 juta USD dipimpin Multicoin Capital» (30 Jul 2019): https://medium.com/solana-labs/solana-completes-20-million-raise-led-by-multicoin-capital-3d7f939475b6 · CoinDesk (30 Jul 2019): https://www.coindesk.com/markets/2019/07/30/multicoin-leads-20-million-round-for-speed-focused-solana
5. ethereum.org — Accounts: https://ethereum.org/en/developers/docs/accounts/

*Sumber diperiksa Oktober 2026. "Bukan aturan/persyaratan protokol" berarti dokumentasi yang dikutip tidak menjelaskan aturan seperti itu. Ini membandingkan pilihan desain, bukan kualitas.*

---

## Tautan

- Website: https://peopleblockchain.network
- Sejuta Pendiri: https://peopleblockchain.network/founders
- ringkasan teknis: https://peopleblockchain.network/ringkasan teknis
- Telegram: https://t.me/people_blockchain
- X: https://x.com/Peoplebchain
- YouTube: https://www.youtube.com/@PeoplesBlockchain

---

### Apa yang berubah di v1.0

- Hingga **27%** pasokan dapat masuk ke dana komunitas: **10%** saat peluncuran dijamin, plus hingga **~17%** sisa kurva jika kreator memilih dana alih-alih pembakaran saat peluncuran. Dibayar via kunci waktu PEOPLE ke orang terverifikasi seiring waktu — bukan instan, bukan janji imbal hasil.
- pembukaan bertahap tim adalah **0% saat peluncuran, waktu tunggu 6 bulan, lalu 18 bulan linear** (total 24 bulan).

- Biaya peluncuran: rencana yang disetujui adalah biaya tetap **5 USD per peluncuran aset dan 10 USD per cetak NFT**, dapat dibayar dalam PPL, USDT, atau USDC, dengan diskon 20% saat membayar dalam PPL pada harga TWAP; pabrik yang telah diterapkan masih mengenakan biaya PPL tetap.
- **Penjualan komunitas PPL** memakai kurva eksponensial yang dipublikasikan di `/buy` (mulai **$0.005**/PPL; harga dan batas publik; beli nonaktif hingga hub). Untuk membeli diperlukan satu kali verifikasi manusia gratis (Telegram atau Human Passport); tidak ada dokumen identitas (KYC) yang dikumpulkan.
- Keamanan: Ditinjau oleh model AI: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (dijalankan oleh tim proyek). Ini bukan audit keamanan. Belum ada audit eksternal.; bug hadiah on every page.
- multi-tanda tangan. Kas biaya jaringan: multi-tanda tangan 2-dari-3 di jaringan PEOPLE. Dana penjualan: multi-tanda tangan proyek di Base; alamat dan ambang tanda tangannya dipublikasikan sebelum penjualan dibuka.
- Jika kurva aset tidak habis terjual dalam **180 hari** sejak peluncuran, siapa pun dapat memfinalisasinya dan aset yang tidak terjual masuk ke kolam komunitas aset tersebut. Kurva yang habis terjual tetap pindah ke likuiditas seperti sebelumnya. (Aktif di PEOPLE Mainnet Beta.)
- Penjualan berlangsung hingga habis terjual (kurva tutup saat $4M terkumpul) atau 24 bulan sejak dibuka, mana yang lebih dulu. Tidak ada perpanjangan. PPL yang tidak terjual masuk ke Community Pool. Tidak ada pengembalian dana: setiap pembelian bersifat final.

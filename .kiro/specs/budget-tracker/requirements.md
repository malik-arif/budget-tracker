# Requirements Document

## Introduction

Aplikasi finansial untuk membudget pemasukan dan pengeluaran. Aplikasi ini memungkinkan pengguna untuk mencatat transaksi keuangan (pemasukan dan pengeluaran), mengkategorikan transaksi, menetapkan anggaran per kategori, dan melihat ringkasan keuangan untuk membantu pengelolaan keuangan pribadi.

## Glossary

- **Budget_Tracker**: Sistem aplikasi utama yang mengelola pencatatan dan pelaporan keuangan pengguna
- **Transaction**: Catatan keuangan tunggal yang merepresentasikan pemasukan atau pengeluaran
- **Income**: Transaksi pemasukan yang menambah saldo pengguna
- **Expense**: Transaksi pengeluaran yang mengurangi saldo pengguna
- **Category**: Label klasifikasi untuk mengelompokkan transaksi berdasarkan jenis (contoh: makanan, transportasi, gaji)
- **Budget**: Batas pengeluaran yang ditetapkan pengguna untuk kategori tertentu dalam periode waktu tertentu
- **Balance**: Selisih antara total pemasukan dan total pengeluaran
- **Period**: Rentang waktu untuk pelaporan dan penganggaran (bulanan)

## Requirements

### Requirement 1: Pencatatan Transaksi

**User Story:** Sebagai pengguna, saya ingin mencatat transaksi pemasukan dan pengeluaran, sehingga saya dapat melacak arus keuangan saya.

#### Acceptance Criteria

1. WHEN pengguna menambahkan transaksi baru, THE Budget_Tracker SHALL menyimpan transaksi dengan informasi: jumlah, tipe (Income atau Expense), Category, tanggal, dan deskripsi opsional
2. WHEN pengguna menambahkan transaksi dengan jumlah kurang dari atau sama dengan nol, THE Budget_Tracker SHALL menolak transaksi dan menampilkan pesan error yang menjelaskan bahwa jumlah harus lebih besar dari nol
3. WHEN pengguna menambahkan transaksi tanpa memilih Category, THE Budget_Tracker SHALL menolak transaksi dan menampilkan pesan error yang menjelaskan bahwa Category wajib dipilih
4. THE Budget_Tracker SHALL menampilkan daftar semua transaksi yang telah dicatat, diurutkan berdasarkan tanggal terbaru
5. WHEN pengguna menghapus transaksi, THE Budget_Tracker SHALL menghapus transaksi dari daftar dan memperbarui Balance

### Requirement 2: Pengelolaan Kategori

**User Story:** Sebagai pengguna, saya ingin mengelola kategori transaksi, sehingga saya dapat mengorganisir pengeluaran dan pemasukan berdasarkan jenisnya.

#### Acceptance Criteria

1. THE Budget_Tracker SHALL menyediakan kategori bawaan untuk pengeluaran: Makanan, Transportasi, Belanja, Tagihan, Hiburan, dan Lainnya
2. THE Budget_Tracker SHALL menyediakan kategori bawaan untuk pemasukan: Gaji, Freelance, Investasi, dan Lainnya
3. WHEN pengguna membuat kategori baru, THE Budget_Tracker SHALL menyimpan kategori dengan nama unik dan tipe (Income atau Expense)
4. WHEN pengguna membuat kategori dengan nama yang sudah ada pada tipe yang sama, THE Budget_Tracker SHALL menolak pembuatan dan menampilkan pesan error bahwa nama kategori sudah digunakan
5. WHEN pengguna menghapus kategori yang memiliki transaksi terkait, THE Budget_Tracker SHALL menolak penghapusan dan menampilkan pesan bahwa kategori masih digunakan oleh transaksi

### Requirement 3: Penetapan Anggaran (Budget)

**User Story:** Sebagai pengguna, saya ingin menetapkan batas anggaran per kategori pengeluaran per bulan, sehingga saya dapat mengontrol pengeluaran saya.

#### Acceptance Criteria

1. WHEN pengguna menetapkan Budget untuk suatu Category pengeluaran, THE Budget_Tracker SHALL menyimpan batas anggaran dengan jumlah dan Period bulanan
2. WHEN pengguna menetapkan Budget dengan jumlah kurang dari atau sama dengan nol, THE Budget_Tracker SHALL menolak penetapan dan menampilkan pesan error bahwa jumlah anggaran harus lebih besar dari nol
3. WHILE Budget telah ditetapkan untuk suatu Category, THE Budget_Tracker SHALL menampilkan persentase penggunaan anggaran berdasarkan total pengeluaran pada Category tersebut dalam Period berjalan
4. WHEN total pengeluaran pada suatu Category mencapai 80% dari Budget yang ditetapkan, THE Budget_Tracker SHALL menampilkan peringatan bahwa anggaran hampir habis
5. WHEN total pengeluaran pada suatu Category melebihi Budget yang ditetapkan, THE Budget_Tracker SHALL menampilkan peringatan bahwa anggaran telah terlampaui

### Requirement 4: Ringkasan Keuangan

**User Story:** Sebagai pengguna, saya ingin melihat ringkasan keuangan saya, sehingga saya dapat memahami kondisi keuangan secara keseluruhan.

#### Acceptance Criteria

1. THE Budget_Tracker SHALL menampilkan Balance yang dihitung dari total Income dikurangi total Expense
2. THE Budget_Tracker SHALL menampilkan total Income dan total Expense untuk Period berjalan
3. WHEN pengguna memilih Period tertentu, THE Budget_Tracker SHALL menampilkan ringkasan keuangan khusus untuk Period yang dipilih
4. THE Budget_Tracker SHALL menampilkan rincian pengeluaran per Category untuk Period berjalan
5. THE Budget_Tracker SHALL menampilkan rincian pemasukan per Category untuk Period berjalan

### Requirement 5: Filter dan Pencarian Transaksi

**User Story:** Sebagai pengguna, saya ingin memfilter dan mencari transaksi, sehingga saya dapat menemukan transaksi tertentu dengan mudah.

#### Acceptance Criteria

1. WHEN pengguna memfilter transaksi berdasarkan tipe, THE Budget_Tracker SHALL menampilkan hanya transaksi dengan tipe yang dipilih (Income atau Expense)
2. WHEN pengguna memfilter transaksi berdasarkan Category, THE Budget_Tracker SHALL menampilkan hanya transaksi pada Category yang dipilih
3. WHEN pengguna memfilter transaksi berdasarkan rentang tanggal, THE Budget_Tracker SHALL menampilkan hanya transaksi dalam rentang tanggal yang ditentukan
4. WHEN pengguna mencari transaksi berdasarkan deskripsi, THE Budget_Tracker SHALL menampilkan transaksi yang deskripsinya mengandung kata kunci pencarian tanpa memperhatikan huruf besar atau kecil
5. WHEN filter diterapkan dan tidak ada transaksi yang cocok, THE Budget_Tracker SHALL menampilkan pesan bahwa tidak ada transaksi yang ditemukan

### Requirement 6: Persistensi Data

**User Story:** Sebagai pengguna, saya ingin data keuangan saya tersimpan secara persisten, sehingga data tidak hilang ketika aplikasi ditutup.

#### Acceptance Criteria

1. WHEN pengguna menambahkan, mengubah, atau menghapus transaksi, THE Budget_Tracker SHALL menyimpan perubahan ke penyimpanan persisten
2. WHEN aplikasi dibuka, THE Budget_Tracker SHALL memuat semua data transaksi, kategori, dan anggaran yang tersimpan sebelumnya
3. IF terjadi kegagalan saat menyimpan data, THEN THE Budget_Tracker SHALL menampilkan pesan error dan mempertahankan data dalam memori hingga penyimpanan berhasil dilakukan

# ITS MAPS — Aplikasi Navigasi Multi Tujuan Kampus ITS

**ITS MAPS** adalah aplikasi web navigasi multi-tujuan di area Kampus ITS Sukolilo, Surabaya, yang dibuat untuk **Proyek 2** mata kuliah **Struktur Data dan Analisa Algoritma (EC234303)**.

Pengguna dapat memilih **1 titik awal** dan **beberapa titik tujuan** di peta, lalu aplikasi menghitung rute terpendek melewati jaringan jalan kampus secara mandiri menggunakan algoritma **Dijkstra** dan **Greedy** (tanpa API routing eksternal).

---

## Video Demo

> **Placeholder Video Demo:** Ganti tautan di bawah ini dengan link video demo (YouTube, Google Drive, atau file video lokal) sebelum pengumpulan/presentasi.

- **Link Video Demo:** `[Tonton Video Demo ITS MAPS](LINK_VIDEO_DEMO_DI_SINI)`
- **Durasi / Catatan:** `<!-- Isi durasi atau ringkasan alur demo di sini, misal: 03:00 - Demo pilih titik, bandingkan mode Sesuai Urutan vs Greedy, animasi kendaraan, dan BFS/DFS/Tree -->`

<!--
Jika ingin menyematkan file video lokal di repo GitHub/lokal, simpan file ke folder assets/ lalu ganti komentar ini dengan:
![Demo ITS MAPS](assets/demo-its-maps.mp4)
-->

---

## Screenshot Aplikasi

> **Placeholder Screenshot:** Simpan gambar hasil tangkapan layar ke folder `assets/` (atau sesuaikan path-nya) lalu ganti path di bawah ini.

| Tampilan Utama & Peta | Hasil Rute & Perbandingan |
|---|---|
| `![Tampilan Utama](assets/screenshot-utama.png)` | `![Hasil Rute](assets/screenshot-rute.png)` |

| Eksplorasi BFS / DFS / Pohon | Tampilan Mobile |
|---|---|
| `![Eksplorasi Jaringan](assets/screenshot-pohon.png)` | `![Tampilan HP](assets/screenshot-mobile.png)` |

---

## Fitur Utama

1. **Pemilihan Multi-Tujuan Interaktif di Peta**
   - Klik marker pertama untuk menentukan **Titik Awal (`S`)**.
   - Klik marker berikutnya untuk menambahkan **Daftar Tujuan (`1, 2, ...`)**.
   - Klik marker tujuan lagi atau tombol `×` di panel untuk membatalkan tujuan.
2. **Dua Mode Pencarian Rute**
   - **Sesuai Urutan (`ruteSesuaiUrutan`):** Mengunjungi tujuan persis sesuai urutan input pengguna; tiap ruas dihitung rute terpendeknya dengan Dijkstra.
   - **Otomatis / Greedy (`ruteGreedy`):** Mengabaikan urutan input; dari posisi saat ini selalu menuju tujuan belum dikunjungi yang paling dekat lewat jalan (berdasarkan jarak Dijkstra).
3. **Ringkasan Rute & Perbandingan Otomatis**
   - Menampilkan chip urutan kunjungan, rincian tiap ruas (warna sesuai peta, node yang dilewati, jarak meter), total jarak tempuh, serta kalimat perbandingan langsung dengan mode lainnya.
   - Nomor marker tujuan di peta otomatis menyesuaikan urutan kunjungan sebenarnya, dan peta melakukan zoom otomatis ke seluruh rute.
4. **Animasi Kendaraan**
   - Ikon kendaraan bergerak mulus di sepanjang jalur yang terpilih setelah rute selesai dihitung.
5. **Eksplorasi Jaringan (BFS, DFS, & Pohon)**
   - **BFS & DFS:** Menyalakan marker satu per satu berwarna ungu bernomor sesuai urutan penelusuran.
   - **Pohon (Tree):** Menampilkan struktur pohon hasil BFS dalam bentuk teks berindentasi di panel.
   - Jika titik awal belum dipilih, penelusuran otomatis dimulai dari **Taman Alumni ITS**.
6. **Desain Responsif**
   - Di desktop: panel kontrol di sebelah kiri dan peta berbingkai di kanan. Di layar HP: peta berada di atas dan panel pindah ke bawah peta.

---

## Cara Menjalankan

Aplikasi ini dibuat hanya dengan HTML, CSS, dan JavaScript murni (tanpa framework, tanpa `npm`, dan tanpa *build tool*):

1. Pastikan perangkat terhubung ke internet (untuk memuat library **Leaflet 1.9.4** dari CDN jsdelivr dan tile peta **OpenStreetMap**).
2. Buka folder proyek di VS Code lalu jalankan `index.html` menggunakan ekstensi **Live Server**, **atau** langsung *double-click* file `index.html` untuk membukanya di browser.

---

## Struktur File

```text
├── index.html        -> Kerangka halaman HTML dan urutan pemuatan script
├── css/
│   └── style.css     -> Seluruh tampilan tema malam berbulan, marker, dan responsif HP
├── js/
│   ├── data.js       -> Data 15 lokasi ITS (node) dan 26 jalan dua arah (edge)
│   ├── algoritma.js  -> Implementasi murni seluruh algoritma (tanpa kode DOM/peta)
│   └── app.js        -> Interaksi peta Leaflet, tombol panel, visualisasi rute, & animasi
└── README.md         -> Dokumentasi proyek
```

Urutan pemuatan script di `index.html`: `leaflet.min.js` → `js/data.js` → `js/algoritma.js` → `js/app.js`.

---

## Penjelasan Tiap Algoritma

Seluruh algoritma ditulis di `js/algoritma.js` dengan gaya prosedural sederhana agar mudah dipahami dan dijelaskan:

1. **Rumus Haversine (`hitungJarakMeter`)**
   - Menghitung jarak lengkung permukaan bumi (dalam meter, dibulatkan) antara dua titik koordinat `(lat1, lng1)` dan `(lat2, lng2)` menggunakan jari-jari rata-rata bumi `6.371.000` meter.
   - Dipakai untuk menghitung bobot panjang setiap ruas jalan secara otomatis tanpa input manual.
2. **Representasi Graph (`buatGraph`)**
   - Mengubah daftar lokasi dan pasangan jalan dua arah menjadi **Adjacency List**, misalnya:
     `{ perpus: [{ ke: "rektorat", jarak: 145 }, ...] }`.
3. **BFS — Breadth-First Search (`bfs`)**
   - Menelusuri graph secara melebar lapis demi lapis mulai dari titik awal menggunakan struktur data **Queue (FIFO)** berbasis array (`push` untuk masuk antrean, `shift` untuk keluar antrean).
   - Fungsi `semuaTerhubung` memanfaatkan hasil BFS ini untuk memastikan seluruh tujuan dapat dicapai dari titik awal.
4. **DFS — Depth-First Search (`dfs`)**
   - Menelusuri graph secara mendalam mengikuti satu cabang sampai ujung sebelum mundur (*backtrack*), diimplementasikan menggunakan **rekursi**.
5. **Dijkstra (`dijkstra`)**
   - Mencari lintasan terpendek antara dua simpul pada graph berbobot non-negatif.
   - Diimplementasikan versi sederhana tanpa *heap* (mencari simpul dengan jarak sementara terkecil memakai loop `for` biasa), melakukan relaksasi pada tetangganya, lalu menyusun jalur secara mundur dari tabel `sebelumnya`.
6. **Tree dari Hasil BFS (`buatPohon`)**
   - Membangun struktur **Tree** berakar dari titik awal berdasarkan proses BFS. Setiap simpul mencatat siapa `induk`-nya (`null` untuk akar) dan daftar `anak`-nya, lalu dirender sebagai pohon berindentasi di panel.
7. **Mode Rute: Sesuai Urutan & Greedy (`ruteSesuaiUrutan`, `ruteGreedy`)**
   - `ruteSesuaiUrutan`: Memanggil `dijkstra()` berurutan dari `awal → tujuan[0] → tujuan[1] → ...`.
   - `ruteGreedy`: Menerapkan strategi *Nearest Neighbor* — pada setiap langkah, menghitung jarak **lewat jalan (hasil Dijkstra)** ke seluruh tujuan yang tersisa, lalu memilih tujuan dengan jarak paling kecil hingga semua tujuan habis dikunjungi.

---

## Kaitan dengan Materi EAS (EC234303)

| Materi EAS | Implementasi di ITS MAPS | Fungsi Terkait |
|---|---|---|
| **Graph** | Peta kampus dimodelkan sebagai *undirected weighted graph* memakai **Adjacency List** (15 simpul lokasi & 26 sisi jalan berbobot jarak Haversine). | `buatGraph`, `hitungJarakMeter` |
| **Tree** | Hasil penelusuran BFS membentuk *Spanning Tree* dengan relasi *parent-child* (`induk` & `anak`) yang ditampilkan sebagai pohon berindentasi. | `buatPohon` |
| **BFS (Breadth-First Search)** | Menelusuri tetangga lapis demi lapis dengan **Queue**, dipakai untuk cek ketercapaian rute, pembentuk Tree, dan visualisasi langkah demi langkah. | `bfs`, `semuaTerhubung`, `buatPohon` |
| **DFS (Depth-First Search)** | Menelusuri cabang hingga mentok dengan **Rekursi** untuk membandingkan pola kunjungan terhadap BFS secara visual. | `dfs` |
| **Dijkstra** | Algoritma *Single-Source Shortest Path* untuk menemukan jalur jalan terpendek antar dua lokasi di tiap ruas perjalanan. | `dijkstra` |
| **Greedy** | Strategi *Nearest Neighbor* pada mode **Otomatis (Greedy)** yang selalu mengambil pilihan lokal terdekat di setiap langkah. | `ruteGreedy` |

---

## Catatan Penting: Greedy Tidak Selalu Optimal Global

Mode **Otomatis (Greedy / Nearest Neighbor)** mengambil keputusan terbaik secara **lokal** pada tiap langkah (*selalu pilih tujuan belum dikunjungi yang terdekat dari posisi saat ini*). Karena tidak mempertimbangkan sisa perjalanan di langkah berikutnya, Greedy **tidak selalu menghasilkan total jarak terpendek secara keseluruhan** dibanding mencoba seluruh kemungkinan permutasi urutan (*Traveling Salesperson Problem / TSP*).

Contoh sederhananya: jika dari titik awal `S` ada tujuan `A` di arah barat (jarak 100 m) dan tujuan `B` di arah timur (jarak 120 m) lalu tujuan `C` lebih jauh ke timur (jarak 100 m dari `B`), Greedy akan memilih `S → A (100) → B (220) → C (100) = 420 m`, padahal urutan `S → B (120) → C (100) → A (320)` atau variasi tertentu pada jaringan jalan lain bisa berujung jarak total yang berbeda. Inilah mengapa pada beberapa kombinasi titik di **ITS MAPS**, selisih antara mode *Sesuai Urutan* dan *Otomatis (Greedy)* bisa menunjukkan kasus di mana pilihan serakah di awal justru membuat sisa perjalanan di akhir lebih jauh.

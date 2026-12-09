/*
 * FILE INTERAKSI & TAMPILAN PETA (app.js)
 *
 * Menghubungkan data (data.js) dan algoritma (algoritma.js) dengan tampilan web:
 * - Inisialisasi peta Leaflet & OpenStreetMap
 * - Klik marker untuk memilih titik awal dan daftar tujuan
 * - Menghitung dan menggambar rute berwarna (Sesuai Urutan / Greedy)
 * - Mode Belajar: animasi penelusuran BFS, DFS, dan tampilan Pohon (Tree)
 * - Animasi ikon kendaraan bergerak di sepanjang rute
 */

// ============================================================================
// 1. INISIALISASI PETA & GRAPH
// ============================================================================
const peta = L.map("peta").setView(KOORDINAT_PUSAT_ITS, ZOOM_AWAL);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(peta);

// Bangun adjacency list sekali di awal dari data lokasi dan jalan
const graphKampus = buatGraph(DAFTAR_LOKASI, DAFTAR_JALAN);

// Daftar warna kontras untuk membedakan tiap ruas rute di peta dan panel
const WARNA_RUAS = [
    "#f97316", // Oren
    "#c026d3", // Magenta
    "#14b8a6", // Tosca
    "#6366f1", // Indigo
    "#ef4444", // Merah
    "#10b981", // Hijau emerald
    "#8b5cf6", // Ungu
    "#0ea5e9"  // Biru langit
];

// Variabel status aplikasi
let titikAwal = null;
let daftarTujuan = [];
let modeRute = "urut";
let hasilRuteSaatIni = null;

// Penyimpanan objek Leaflet agar mudah diperbarui atau dihapus
const daftarMarker = {};
let daftarGarisRute = [];

// Status untuk Mode Belajar (BFS/DFS) dan animasi kendaraan
let urutanBelajarAktif = {};
let timerBelajar = null;
let timerKendaraan = null;
let markerKendaraan = null;

// ============================================================================
// 2. FUNGSI BANTU UMUM
// ============================================================================
function cariLokasiById(idDicari) {
    for (let i = 0; i < DAFTAR_LOKASI.length; i++) {
        if (DAFTAR_LOKASI[i].id === idDicari) {
            return DAFTAR_LOKASI[i];
        }
    }
    return null;
}

function formatJarak(meter) {
    // Tampilkan format ribuan titik agar mudah dibaca (contoh: 1.250 m)
    return meter.toLocaleString("id-ID") + " m";
}

function tampilkanPesan(teks) {
    const kotak = document.getElementById("kotak-pesan");
    kotak.textContent = teks;
    kotak.classList.remove("tersembunyi");
}

function sembunyikanPesan() {
    const kotak = document.getElementById("kotak-pesan");
    kotak.textContent = "";
    kotak.classList.add("tersembunyi");
}

// ============================================================================
// 3. MENGGAMBAR JALAN & MARKER DI PETA
// ============================================================================
function gambarSemuaJalan() {
    for (let i = 0; i < DAFTAR_JALAN.length; i++) {
        const pasangan = DAFTAR_JALAN[i];
        const lokasiAsal = cariLokasiById(pasangan[0]);
        const lokasiTujuan = cariLokasiById(pasangan[1]);

        if (lokasiAsal !== null && lokasiTujuan !== null) {
            L.polyline(
                [
                    [lokasiAsal.lat, lokasiAsal.lng],
                    [lokasiTujuan.lat, lokasiTujuan.lng]
                ],
                {
                    color: "#64748b",
                    weight: 3,
                    opacity: 0.65,
                    dashArray: "6, 6"
                }
            ).addTo(peta);
        }
    }
}

function buatIkonMarker(jenis, teksIsi) {
    // Atur ukuran dan class CSS sesuai jenis marker saat ini
    let kelas = "marker-lingkaran marker-biasa";
    let ukuran = [16, 16];
    let jangkar = [8, 8];

    if (jenis === "awal") {
        kelas = "marker-lingkaran marker-awal";
        ukuran = [28, 28];
        jangkar = [14, 14];
    } else if (jenis === "tujuan") {
        kelas = "marker-lingkaran marker-tujuan";
        ukuran = [26, 26];
        jangkar = [13, 13];
    } else if (jenis === "belajar") {
        kelas = "marker-lingkaran marker-belajar";
        ukuran = [28, 28];
        jangkar = [14, 14];
    }

    return L.divIcon({
        className: "",
        html: '<div class="' + kelas + '">' + teksIsi + "</div>",
        iconSize: ukuran,
        iconAnchor: jangkar
    });
}

function cariUrutanKunjunganAktual(idLokasi) {
    if (hasilRuteSaatIni === null) {
        return -1;
    }

    // Indeks 0 pada hasilRuteSaatIni.urutan adalah titik awal ("S"),
    // sehingga tujuan dimulai dari indeks 1
    for (let i = 1; i < hasilRuteSaatIni.urutan.length; i++) {
        if (hasilRuteSaatIni.urutan[i] === idLokasi) {
            return i;
        }
    }
    return -1;
}

function cariIndeksInputTujuan(idLokasi) {
    for (let i = 0; i < daftarTujuan.length; i++) {
        if (daftarTujuan[i] === idLokasi) {
            return i;
        }
    }
    return -1;
}

function perbaruiSemuaIkonMarker() {
    for (let i = 0; i < DAFTAR_LOKASI.length; i++) {
        const idLokasi = DAFTAR_LOKASI[i].id;
        const marker = daftarMarker[idLokasi];

        // Prioritas 1: Jika Mode Belajar sedang aktif menandai node ini, tampilkan ungu bernomor
        if (urutanBelajarAktif[idLokasi] !== undefined) {
            marker.setIcon(buatIkonMarker("belajar", urutanBelajarAktif[idLokasi]));
            continue;
        }

        // Prioritas 2: Titik awal berwarna kuning dengan huruf "S"
        if (idLokasi === titikAwal) {
            marker.setIcon(buatIkonMarker("awal", "S"));
            continue;
        }

        // Prioritas 3: Titik tujuan berwarna merah bernomor
        const indeksTujuan = cariIndeksInputTujuan(idLokasi);
        if (indeksTujuan !== -1) {
            // Jika rute sudah dihitung, gunakan angka urutan kunjungan sebenarnya
            let nomorTampil = indeksTujuan + 1;
            const urutanAktual = cariUrutanKunjunganAktual(idLokasi);
            if (urutanAktual !== -1) {
                nomorTampil = urutanAktual;
            }
            marker.setIcon(buatIkonMarker("tujuan", nomorTampil));
            continue;
        }

        // Prioritas 4: Marker biasa berwarna tosca kecil
        marker.setIcon(buatIkonMarker("biasa", ""));
    }
}

function gambarSemuaMarker() {
    for (let i = 0; i < DAFTAR_LOKASI.length; i++) {
        const lokasi = DAFTAR_LOKASI[i];

        const marker = L.marker([lokasi.lat, lokasi.lng], {
            icon: buatIkonMarker("biasa", "")
        }).addTo(peta);

        // Tooltip muncul saat kursor diarahkan (hover) ke marker
        marker.bindTooltip(lokasi.nama, {
            direction: "top",
            offset: [0, -10]
        });

        // Pasang event klik untuk memilih titik awal atau tujuan
        marker.on("click", function () {
            tanganiKlikMarker(lokasi.id);
        });

        daftarMarker[lokasi.id] = marker;
    }
}

// ============================================================================
// 4. INTERAKSI PILIH TITIK & PANEL KIRI
// ============================================================================
function tanganiKlikMarker(idLokasi) {
    hentikanAnimasiBelajar();
    hapusRuteDiPeta();
    sembunyikanPesan();

    // Klik pertama atau ketika titik awal belum ada -> jadikan titik awal
    if (titikAwal === null) {
        // Pastikan lokasi tidak ganda di daftar tujuan
        const indeks = cariIndeksInputTujuan(idLokasi);
        if (indeks !== -1) {
            daftarTujuan.splice(indeks, 1);
        }
        titikAwal = idLokasi;
    } else if (titikAwal === idLokasi) {
        // Klik ulang titik awal -> batalkan pilihan titik awal
        titikAwal = null;
    } else {
        // Cek apakah lokasi sudah ada di daftar tujuan
        const indeksTujuan = cariIndeksInputTujuan(idLokasi);
        if (indeksTujuan !== -1) {
            // Klik tujuan lagi -> batal (hapus dari daftar tujuan)
            daftarTujuan.splice(indeksTujuan, 1);
        } else {
            // Tambahkan sebagai tujuan baru
            daftarTujuan.push(idLokasi);
        }
    }

    perbaruiPanelPilihan();
    perbaruiSemuaIkonMarker();
}

function hapusTujuanPadaIndeks(indeks) {
    hentikanAnimasiBelajar();
    hapusRuteDiPeta();
    daftarTujuan.splice(indeks, 1);
    perbaruiPanelPilihan();
    perbaruiSemuaIkonMarker();
}

function perbaruiPanelPilihan() {
    const wadahAwal = document.getElementById("tampilan-titik-awal");
    const wadahTujuan = document.getElementById("daftar-tujuan-panel");

    // 1. Perbarui tampilan Titik Awal
    if (titikAwal === null) {
        wadahAwal.className = "item-kosong";
        wadahAwal.innerHTML = "Belum dipilih (klik titik di peta)";
    } else {
        const lokasiAwal = cariLokasiById(titikAwal);
        wadahAwal.className = "item-titik";
        wadahAwal.innerHTML =
            '<div class="item-titik-kiri">' +
                '<span class="lencana-titik lencana-awal">S</span>' +
                '<span class="nama-titik-panel">' + lokasiAwal.nama + "</span>" +
            "</div>" +
            '<button class="tombol-hapus" type="button" title="Hapus titik awal">&times;</button>';

        // Pasang event klik pada tombol × titik awal
        const tombolHapusAwal = wadahAwal.querySelector(".tombol-hapus");
        tombolHapusAwal.addEventListener("click", function () {
            hentikanAnimasiBelajar();
            hapusRuteDiPeta();
            titikAwal = null;
            perbaruiPanelPilihan();
            perbaruiSemuaIkonMarker();
        });
    }

    // 2. Perbarui tampilan Daftar Tujuan
    wadahTujuan.innerHTML = "";
    if (daftarTujuan.length === 0) {
        wadahTujuan.innerHTML = '<div class="item-kosong">Belum ada tujuan dipilih</div>';
        return;
    }

    for (let i = 0; i < daftarTujuan.length; i++) {
        const lokasiTujuan = cariLokasiById(daftarTujuan[i]);
        const item = document.createElement("div");
        item.className = "item-titik";

        item.innerHTML =
            '<div class="item-titik-kiri">' +
                '<span class="lencana-titik lencana-tujuan">' + (i + 1) + "</span>" +
                '<span class="nama-titik-panel">' + lokasiTujuan.nama + "</span>" +
            "</div>" +
            '<button class="tombol-hapus" type="button" title="Hapus tujuan">&times;</button>';

        // Simpan nilai i ke variabel lokal agar dipakai event klik tombol ×
        const indeksHapus = i;
        const tombolHapus = item.querySelector(".tombol-hapus");
        tombolHapus.addEventListener("click", function () {
            hapusTujuanPadaIndeks(indeksHapus);
        });

        wadahTujuan.appendChild(item);
    }
}

// ============================================================================
// 5. MENGGAMBAR RUTE, MENAMPILKAN HASIL, & PERBANDINGAN MODE
// ============================================================================
function hapusRuteDiPeta() {
    hentikanAnimasiKendaraan();

    for (let i = 0; i < daftarGarisRute.length; i++) {
        peta.removeLayer(daftarGarisRute[i]);
    }
    daftarGarisRute = [];
    hasilRuteSaatIni = null;

    const kartuHasil = document.getElementById("kartu-hasil");
    kartuHasil.classList.add("tersembunyi");
}

function gambarRuteDiPeta(hasilRute) {
    const jumlahRuas = hasilRute.ruas.length;
    const semuaTitikRute = [];

    // Hitung ketebalan garis: ruas lebih awal dibuat lebih TEBAL,
    // supaya jika dua ruas melewati jalan yang sama, ruas awal tetap terlihat di pinggirnya
    function hitungKetebalan(indeksRuas) {
        let tebal = 4 + ((jumlahRuas - 1 - indeksRuas) * 3);
        if (tebal > 18) {
            tebal = 18;
        }
        return tebal;
    }

    // Tahap A: Gambar SEMUA garis putih terlebih dahulu sebagai alas/border
    for (let i = 0; i < jumlahRuas; i++) {
        const ruas = hasilRute.ruas[i];
        const koordinatRuas = [];

        for (let j = 0; j < ruas.jalur.length; j++) {
            const lok = cariLokasiById(ruas.jalur[j]);
            if (lok !== null) {
                const pasangan = [lok.lat, lok.lng];
                koordinatRuas.push(pasangan);
                semuaTitikRute.push(pasangan);
            }
        }

        const garisPutih = L.polyline(koordinatRuas, {
            color: "#ffffff",
            weight: hitungKetebalan(i) + 4,
            opacity: 0.95,
            lineCap: "round",
            lineJoin: "round"
        }).addTo(peta);

        daftarGarisRute.push(garisPutih);
    }

    // Tahap B: Setelah semua garis putih selesai, baru gambar semua garis berwarna di atasnya
    for (let i = 0; i < jumlahRuas; i++) {
        const ruas = hasilRute.ruas[i];
        const koordinatRuas = [];

        for (let j = 0; j < ruas.jalur.length; j++) {
            const lok = cariLokasiById(ruas.jalur[j]);
            if (lok !== null) {
                koordinatRuas.push([lok.lat, lok.lng]);
            }
        }

        const warna = WARNA_RUAS[i % WARNA_RUAS.length];
        const garisWarna = L.polyline(koordinatRuas, {
            color: warna,
            weight: hitungKetebalan(i),
            opacity: 0.92,
            lineCap: "round",
            lineJoin: "round"
        }).addTo(peta);

        daftarGarisRute.push(garisWarna);
    }

    // Zoom peta otomatis agar seluruh rute terlihat pas di layar
    if (semuaTitikRute.length > 0) {
        peta.fitBounds(semuaTitikRute, { padding: [45, 45] });
    }
}

function tampilkanPanelHasil(hasilDipilih, hasilUrut, hasilGreedy) {
    const kartuHasil = document.getElementById("kartu-hasil");
    const wadahChip = document.getElementById("wadah-chip-urutan");
    const daftarRuasPanel = document.getElementById("daftar-ruas");
    const angkaTotal = document.getElementById("angka-total-jarak");
    const teksPerbandingan = document.getElementById("teks-perbandingan");

    // 1. Tampilkan urutan kunjungan sebagai chip (S Awal -> 1 Tujuan -> ...)
    wadahChip.innerHTML = "";
    for (let i = 0; i < hasilDipilih.urutan.length; i++) {
        const lok = cariLokasiById(hasilDipilih.urutan[i]);
        const chip = document.createElement("span");
        chip.className = "chip-urutan";

        if (i === 0) {
            chip.innerHTML =
                '<span class="chip-lencana lencana-awal">S</span>' +
                "<span>" + lok.nama + "</span>";
        } else {
            chip.innerHTML =
                '<span class="chip-lencana lencana-tujuan">' + i + "</span>" +
                "<span>" + lok.nama + "</span>";
        }

        wadahChip.appendChild(chip);

        // Tambahkan panah pemisah antar chip kecuali elemen terakhir
        if (i < hasilDipilih.urutan.length - 1) {
            const panah = document.createElement("span");
            panah.className = "panah-chip";
            panah.innerHTML = "&rarr;";
            wadahChip.appendChild(panah);
        }
    }

    // 2. Tampilkan rincian tiap ruas lengkap dengan strip warna & node yang dilewati
    daftarRuasPanel.innerHTML = "";
    for (let i = 0; i < hasilDipilih.ruas.length; i++) {
        const ruas = hasilDipilih.ruas[i];
        const warna = WARNA_RUAS[i % WARNA_RUAS.length];
        const lokDari = cariLokasiById(ruas.dari);
        const lokKe = cariLokasiById(ruas.ke);

        // Susun teks nama semua node yang dilewati pada ruas ini
        const namaJalur = [];
        for (let j = 0; j < ruas.jalur.length; j++) {
            const lokLewat = cariLokasiById(ruas.jalur[j]);
            if (lokLewat !== null) {
                namaJalur.push(lokLewat.nama);
            }
        }

        const itemRuas = document.createElement("div");
        itemRuas.className = "item-ruas";
        itemRuas.innerHTML =
            '<div class="strip-warna-ruas" style="background-color: ' + warna + ';"></div>' +
            '<div class="isi-ruas">' +
                '<div class="kepala-ruas">' +
                    "<span>" + lokDari.nama + " &rarr; " + lokKe.nama + "</span>" +
                    '<span class="jarak-ruas">' + formatJarak(ruas.jarak) + "</span>" +
                "</div>" +
                '<div class="jalur-ruas">Lewat: ' + namaJalur.join(" &rarr; ") + "</div>" +
            "</div>";

        daftarRuasPanel.appendChild(itemRuas);
    }

    // 3. Tampilkan total jarak di kotak gelap
    angkaTotal.textContent = formatJarak(hasilDipilih.total);

    // 4. Tampilkan satu kalimat perbandingan dengan mode lainnya
    const selisih = Math.abs(hasilUrut.total - hasilGreedy.total);
    if (selisih === 0) {
        teksPerbandingan.textContent =
            "Total jarak mode ini sama persis (" + formatJarak(hasilDipilih.total) + ") dengan mode lainnya.";
    } else if (modeRute === "urut") {
        if (hasilUrut.total > hasilGreedy.total) {
            teksPerbandingan.textContent =
                "Dibanding mode Otomatis (Greedy) (" + formatJarak(hasilGreedy.total) + "), rute Sesuai Urutan lebih panjang " + formatJarak(selisih) + ".";
        } else {
            teksPerbandingan.textContent =
                "Pada kasus ini, rute Sesuai Urutan justru lebih hemat " + formatJarak(selisih) + " dibanding Otomatis (Greedy) (" + formatJarak(hasilGreedy.total) + ").";
        }
    } else {
        if (hasilGreedy.total < hasilUrut.total) {
            teksPerbandingan.textContent =
                "Mode Otomatis (Greedy) menghemat " + formatJarak(selisih) + " dibanding mode Sesuai Urutan (" + formatJarak(hasilUrut.total) + ").";
        } else {
            teksPerbandingan.textContent =
                "Pada kasus ini, mode Otomatis (Greedy) lebih panjang " + formatJarak(selisih) + " dibanding Sesuai Urutan (" + formatJarak(hasilUrut.total) + ") karena pilihan terdekat di awal bukan total paling optimal.";
        }
    }

    kartuHasil.classList.remove("tersembunyi");
}

function hitungRute() {
    hentikanAnimasiBelajar();
    sembunyikanPesan();

    if (titikAwal === null) {
        tampilkanPesan("Pilih titik awal di peta terlebih dahulu.");
        return;
    }

    if (daftarTujuan.length === 0) {
        tampilkanPesan("Pilih minimal satu titik tujuan di peta.");
        return;
    }

    if (!semuaTerhubung(graphKampus, titikAwal, daftarTujuan)) {
        tampilkanPesan("Sebagian tujuan tidak dapat dicapai dari titik awal.");
        return;
    }

    hapusRuteDiPeta();

    // Hitung kedua mode sekaligus agar bisa dibandingkan total jaraknya
    const hasilUrut = ruteSesuaiUrutan(graphKampus, titikAwal, daftarTujuan);
    const hasilGreedy = ruteGreedy(graphKampus, titikAwal, daftarTujuan);
    const hasilDipilih = (modeRute === "urut") ? hasilUrut : hasilGreedy;

    hasilRuteSaatIni = hasilDipilih;

    // Perbarui nomor marker agar sesuai urutan kunjungan sebenarnya, lalu gambar rute & kendaraan
    perbaruiSemuaIkonMarker();
    gambarRuteDiPeta(hasilDipilih);
    tampilkanPanelHasil(hasilDipilih, hasilUrut, hasilGreedy);
    mulaiAnimasiKendaraan(hasilDipilih);
}

// ============================================================================
// 6. TAHAP 9: ANIMASI KENDARAAN DI SEPANJANG RUTE
// ============================================================================
function hentikanAnimasiKendaraan() {
    if (timerKendaraan !== null) {
        clearInterval(timerKendaraan);
        timerKendaraan = null;
    }
    if (markerKendaraan !== null) {
        peta.removeLayer(markerKendaraan);
        markerKendaraan = null;
    }
}

function mulaiAnimasiKendaraan(hasilRute) {
    hentikanAnimasiKendaraan();

    // Gabungkan semua titik koordinat jalur dari ruas pertama sampai terakhir
    const titikJalur = [];
    for (let i = 0; i < hasilRute.ruas.length; i++) {
        const jalurRuas = hasilRute.ruas[i].jalur;
        for (let j = 0; j < jalurRuas.length; j++) {
            const lok = cariLokasiById(jalurRuas[j]);
            if (lok !== null) {
                // Hindari titik kembar berurutan di perbatasan dua ruas
                const terakhir = titikJalur[titikJalur.length - 1];
                if (!terakhir || terakhir[0] !== lok.lat || terakhir[1] !== lok.lng) {
                    titikJalur.push([lok.lat, lok.lng]);
                }
            }
        }
    }

    if (titikJalur.length < 2) {
        return;
    }

    // Buat ikon kendaraan kecil di titik awal
    const ikonKendaraan = L.divIcon({
        className: "",
        html: '<div class="marker-kendaraan" title="Kendaraan">&#128663;</div>',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });

    markerKendaraan = L.marker(titikJalur[0], {
        icon: ikonKendaraan,
        zIndexOffset: 1000
    }).addTo(peta);

    // Gerakkan kendaraan perlahan dari titik ke titik menggunakan interpolasi linear
    let indeksSegmen = 0;
    let kemajuan = 0; // Nilai dari 0.0 sampai 1.0 di antara dua titik

    timerKendaraan = setInterval(function () {
        if (indeksSegmen >= titikJalur.length - 1) {
            clearInterval(timerKendaraan);
            timerKendaraan = null;
            return;
        }

        const titikA = titikJalur[indeksSegmen];
        const titikB = titikJalur[indeksSegmen + 1];

        kemajuan = kemajuan + 0.04;
        if (kemajuan >= 1) {
            kemajuan = 0;
            indeksSegmen = indeksSegmen + 1;

            if (indeksSegmen >= titikJalur.length - 1) {
                markerKendaraan.setLatLng(titikJalur[titikJalur.length - 1]);
                clearInterval(timerKendaraan);
                timerKendaraan = null;
                return;
            }
        }

        // Hitung posisi antara titikA dan titikB secara proporsional
        const latSekarang = titikA[0] + (titikB[0] - titikA[0]) * kemajuan;
        const lngSekarang = titikA[1] + (titikB[1] - titikA[1]) * kemajuan;
        markerKendaraan.setLatLng([latSekarang, lngSekarang]);
    }, 30);
}

// ============================================================================
// 7. MODE BELAJAR: ANIMASI BFS, DFS, DAN POHON (TREE)
// ============================================================================
function hentikanAnimasiBelajar() {
    if (timerBelajar !== null) {
        clearInterval(timerBelajar);
        timerBelajar = null;
    }
    urutanBelajarAktif = {};
}

function ambilTitikMulaiBelajar() {
    // Sesuai kesepakatan: jika titik awal belum dipilih, gunakan Taman Alumni sebagai default
    if (titikAwal !== null) {
        return { id: titikAwal, pakaiDefault: false };
    }
    return { id: "taman_alumni", pakaiDefault: true };
}

function jalankanAnimasiPenelusuran(jenis) {
    hentikanAnimasiBelajar();
    perbaruiSemuaIkonMarker();

    const infoAwal = ambilTitikMulaiBelajar();
    const lokasiAwal = cariLokasiById(infoAwal.id);
    const urutan = (jenis === "BFS")
        ? bfs(graphKampus, infoAwal.id)
        : dfs(graphKampus, infoAwal.id);

    const kotakHasil = document.getElementById("hasil-belajar");
    const judul = document.getElementById("judul-belajar");
    const isi = document.getElementById("isi-belajar");

    let keteranganDefault = infoAwal.pakaiDefault ? " (default Taman Alumni)" : "";
    judul.textContent = "Penelusuran " + jenis + " dari " + lokasiAwal.nama + keteranganDefault;
    isi.textContent = "Memulai animasi...";
    kotakHasil.classList.remove("tersembunyi");

    let langkah = 0;
    const daftarTeksUrutan = [];

    // Nyalakan marker ungu satu per satu setiap 550 milidetik
    function prosesLangkahBerikutnya() {
        if (langkah >= urutan.length) {
            clearInterval(timerBelajar);
            timerBelajar = null;
            return;
        }

        const idNode = urutan[langkah];
        const lokasiNode = cariLokasiById(idNode);

        urutanBelajarAktif[idNode] = langkah + 1;
        perbaruiSemuaIkonMarker();

        daftarTeksUrutan.push((langkah + 1) + ". " + lokasiNode.nama);
        isi.textContent = daftarTeksUrutan.join(" -> ");

        langkah = langkah + 1;
    }

    // Jalankan langkah pertama langsung tanpa menunggu jeda awal
    prosesLangkahBerikutnya();
    timerBelajar = setInterval(prosesLangkahBerikutnya, 550);
}

function tampilkanPohonBFS() {
    hentikanAnimasiBelajar();
    perbaruiSemuaIkonMarker();

    const infoAwal = ambilTitikMulaiBelajar();
    const lokasiAwal = cariLokasiById(infoAwal.id);
    const pohon = buatPohon(graphKampus, infoAwal.id);

    const barisTeks = [];

    // Fungsi rekursif untuk menyusun teks pohon berindentasi yang mudah dibaca
    function susunBarisPohon(idSimpul, awalan, apakahTerakhir, apakahAkar) {
        const dataLokasi = cariLokasiById(idSimpul);
        const simpul = pohon.simpul[idSimpul];

        if (apakahAkar) {
            barisTeks.push(dataLokasi.nama + " (Akar)");
        } else {
            const sambungan = apakahTerakhir ? "└── " : "├── ";
            barisTeks.push(awalan + sambungan + dataLokasi.nama);
        }

        const daftarAnak = simpul.anak;
        for (let i = 0; i < daftarAnak.length; i++) {
            const anakTerakhir = (i === daftarAnak.length - 1);
            let awalanBaru = "";
            if (!apakahAkar) {
                awalanBaru = awalan + (apakahTerakhir ? "    " : "│   ");
            }
            susunBarisPohon(daftarAnak[i], awalanBaru, anakTerakhir, false);
        }
    }

    susunBarisPohon(pohon.akar, "", true, true);

    const kotakHasil = document.getElementById("hasil-belajar");
    const judul = document.getElementById("judul-belajar");
    const isi = document.getElementById("isi-belajar");

    let keteranganDefault = infoAwal.pakaiDefault ? " (default Taman Alumni)" : "";
    judul.textContent = "Pohon (Tree) BFS dari " + lokasiAwal.nama + keteranganDefault;
    isi.innerHTML = '<pre class="pohon-teks">' + barisTeks.join("\n") + "</pre>";
    kotakHasil.classList.remove("tersembunyi");
}

// ============================================================================
// 8. RESET & PENDAFTARAN EVENT TOMBOL PANEL
// ============================================================================
function resetAplikasi() {
    hentikanAnimasiBelajar();
    hapusRuteDiPeta();
    sembunyikanPesan();

    titikAwal = null;
    daftarTujuan = [];

    document.getElementById("hasil-belajar").classList.add("tersembunyi");

    perbaruiPanelPilihan();
    perbaruiSemuaIkonMarker();
    peta.setView(KOORDINAT_PUSAT_ITS, ZOOM_AWAL);
}

function pasangEventPanel() {
    // Pilihan radio mode rute
    const radioMode = document.querySelectorAll('input[name="mode-rute"]');
    const labelUrut = document.getElementById("label-mode-urut");
    const labelGreedy = document.getElementById("label-mode-greedy");

    for (let i = 0; i < radioMode.length; i++) {
        radioMode[i].addEventListener("change", function () {
            modeRute = this.value;
            if (modeRute === "urut") {
                labelUrut.classList.add("aktif");
                labelGreedy.classList.remove("aktif");
            } else {
                labelGreedy.classList.add("aktif");
                labelUrut.classList.remove("aktif");
            }
        });
    }

    document.getElementById("tombol-hitung").addEventListener("click", hitungRute);
    document.getElementById("tombol-reset").addEventListener("click", resetAplikasi);
    document.getElementById("tombol-bfs").addEventListener("click", function () {
        jalankanAnimasiPenelusuran("BFS");
    });
    document.getElementById("tombol-dfs").addEventListener("click", function () {
        jalankanAnimasiPenelusuran("DFS");
    });
    document.getElementById("tombol-pohon").addEventListener("click", tampilkanPohonBFS);
}

// Jalankan aplikasi saat halaman selesai dimuat
gambarSemuaJalan();
gambarSemuaMarker();
perbaruiPanelPilihan();
pasangEventPanel();

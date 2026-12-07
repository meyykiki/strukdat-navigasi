/*
 * FILE INTERAKSI & TAMPILAN PETA (app.js)
 *
 * Pada Tahap 1, file ini bertugas:
 * 1. Menginisialisasi peta Leaflet dengan pusat di kampus ITS Sukolilo.
 * 2. Memasang peta dasar (tile) gratis dari OpenStreetMap.
 * 3. Menggambar semua garis jalan (edge) dengan garis abu-abu putus-putus.
 * 4. Menampilkan semua titik lokasi (node) sebagai marker lingkaran berwarna tosca.
 */

// 1. Membuat objek peta di dalam elemen HTML <div id="peta">
const peta = L.map("peta").setView(KOORDINAT_PUSAT_ITS, ZOOM_AWAL);

// 2. Menambahkan lapisan gambar peta jalan dari OpenStreetMap
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(peta);

// Fungsi bantuan untuk mencari objek lokasi berdasarkan id-nya.
// Ditulis dengan loop for biasa agar mirip cara kerja di C++/Python.
function cariLokasiById(idDicari) {
    for (let i = 0; i < DAFTAR_LOKASI.length; i++) {
        if (DAFTAR_LOKASI[i].id === idDicari) {
            return DAFTAR_LOKASI[i];
        }
    }
    // Jika tidak ditemukan, kembalikan null
    return null;
}

// 3. Menggambar semua jalan di peta terlebih dahulu
// Alasan digambar lebih dulu: supaya garis jalan berada di lapisan bawah marker,
// sehingga tidak menutupi titik lokasi yang bisa diklik nanti.
function gambarSemuaJalan() {
    for (let i = 0; i < DAFTAR_JALAN.length; i++) {
        const pasangan = DAFTAR_JALAN[i];
        const lokasiAsal = cariLokasiById(pasangan[0]);
        const lokasiTujuan = cariLokasiById(pasangan[1]);

        // Pastikan kedua lokasi valid sebelum menggambar garis
        if (lokasiAsal !== null && lokasiTujuan !== null) {
            const titikGaris = [
                [lokasiAsal.lat, lokasiAsal.lng],
                [lokasiTujuan.lat, lokasiTujuan.lng]
            ];

            L.polyline(titikGaris, {
                color: "#64748b",
                weight: 3,
                opacity: 0.7,
                dashArray: "6, 6"
            }).addTo(peta);
        }
    }
}

// 4. Menampilkan semua titik lokasi sebagai marker lingkaran di peta
function gambarSemuaMarker() {
    for (let i = 0; i < DAFTAR_LOKASI.length; i++) {
        const lokasi = DAFTAR_LOKASI[i];

        // L.divIcon membuat marker dari elemen HTML <div> agar mudah diberi gaya CSS
        const ikonMarker = L.divIcon({
            className: "", // Kosongkan class bawaan Leaflet agar tidak ada kotak putih bawaan
            html: '<div class="marker-biasa"></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8] // Titik tengah lingkaran tepat menempel di koordinat
        });

        const marker = L.marker([lokasi.lat, lokasi.lng], {
            icon: ikonMarker
        }).addTo(peta);

        // Menampilkan nama lokasi saat kursor diarahkan ke marker (hover)
        marker.bindTooltip(lokasi.nama, {
            direction: "top",
            offset: [0, -8]
        });
    }
}

// Jalankan fungsi untuk menggambar jalan dan marker saat halaman dimuat
gambarSemuaJalan();
gambarSemuaMarker();

/*
 * DATA LOKASI (NODE) DAN JALAN (EDGE) KAMPUS ITS SUKOLILO
 *
 * Catatan penting:
 * - Koordinat di bawah ini adalah perkiraan awal area kampus ITS Sukolilo.
 *   Harap diverifikasi ulang menggunakan Google Maps atau OpenStreetMap.
 * - Setiap lokasi memiliki "id" unik sebagai pengenal dalam graph.
 * - Panjang jalan tidak ditulis manual karena akan dihitung otomatis
 *   dari koordinat memakai rumus Haversine pada algoritma.js.
 */

// Titik tengah peta saat aplikasi pertama kali dibuka (area tengah ITS)
const KOORDINAT_PUSAT_ITS = [-7.2830, 112.7943];
const ZOOM_AWAL = 15;

// Daftar 15 lokasi (simpul/node dalam Graph)
const DAFTAR_LOKASI = [
    {
        id: "bundaran_its",
        nama: "Bundaran ITS",
        lat: -7.279207,
        lng: 112.790461
    },
    {
        id: "teknik_lingkungan",
        nama: "Departemen Teknik Lingkungan ITS",
        lat: -7.279876,
        lng: 112.792218
    },
    {
        id: "taman_alumni",
        nama: "Taman Alumni ITS",
        lat: -7.280633,
        lng: 112.792061
    },
    {
        id: "depot_jone",
        nama: "Depot J-One",
        lat: -7.287378,
        lng: 112.794540
    },
    {
        id: "asrama",
        nama: "Asrama Mahasiswa ITS",
        lat: -7.288077,
        lng: 112.792694
    },
    {
        id: "vokasi",
        nama: "Vokasi ITS",
        lat: -7.278587,
        lng: 112.791609
    },
    {
        id: "perpus",
        nama: "Perpustakaan ITS",
        lat: -7.281384,
        lng: 112.795665
    },
    {
        id: "rektorat",
        nama: "Rektorat",
        lat: -7.281325,
        lng: 112.794279
    },
    {
        id: "robotika",
        nama: "ITS Robotic Center",
        lat: -7.277555,
        lng: 112.797446
    },
    {
        id: "dkv",
        nama: "DKV ITS",
        lat: -7.278280,
        lng: 112.796978
    },
    {
        id: "tower2",
        nama: "Gedung Tower 2 ITS",
        lat: -7.285059,
        lng: 112.795310
    },
    {
        id: "masjid",
        nama: "Masjid Manarul Ilmi ITS",
        lat: -7.282344,
        lng: 112.793056
    },
    {
        id: "kantin",
        nama: "Kantin Pusat ITS",
        lat: -7.283843,
        lng: 112.793980
    },
    {
        id: "sistem_informasi",
        nama: "Departemen Sistem Informasi ITS",
        lat: -7.279838,
        lng: 112.796909
    },
    {
        id: "ikoma",
        nama: "Co-Working Space IKOMA ITS",
        lat: -7.286721,
        lng: 112.793873
    }
];

// Daftar jalan dua arah (sisi/edge dalam Graph) sebagai pasangan id lokasi.
// Sengaja tidak semua lokasi dihubungkan langsung agar algoritma pencarian rute
// terpendek (Dijkstra) benar-benar mencari jalur terbaik melewati node perantara.
const DAFTAR_JALAN = [
    ["bundaran_its", "taman_alumni"],
    ["bundaran_its", "masjid"],
    ["bundaran_its", "vokasi"],
    ["taman_alumni", "vokasi"],
    ["taman_alumni", "rektorat"],
    ["taman_alumni", "masjid"],
    ["vokasi", "tower2"],
    ["rektorat", "perpus"],
    ["rektorat", "masjid"],
    ["rektorat", "kantin"],
    ["perpus", "tower2"],
    ["perpus", "teknik_lingkungan"],
    ["perpus", "kantin"],
    ["tower2", "sistem_informasi"],
    ["teknik_lingkungan", "sistem_informasi"],
    ["teknik_lingkungan", "kantin"],
    ["teknik_lingkungan", "depot_jone"],
    ["masjid", "kantin"],
    ["masjid", "dkv"],
    ["dkv", "kantin"],
    ["dkv", "robotika"],
    ["kantin", "ikoma"],
    ["robotika", "ikoma"],
    ["robotika", "asrama"],
    ["ikoma", "depot_jone"],
    ["asrama", "depot_jone"]
];

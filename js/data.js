/*
 * DATA LOKASI (NODE) DAN JALAN (EDGE) KAMPUS ITS SUKOLILO
 *
 * Catatan penting:
 * - Koordinat di bawah ini adalah perkiraan awal area kampus ITS Sukolilo.
 *   Harap diverifikasi ulang menggunakan Google Maps atau OpenStreetMap.
 * - Setiap lokasi memiliki "id" unik sebagai pengenal dalam graph.
 * - Panjang jalan tidak ditulis manual karena akan dihitung otomatis
 *   dari koordinat memakai rumus Haversine pada Tahap 2.
 */

// Titik tengah peta saat aplikasi pertama kali dibuka (area tengah ITS)
const KOORDINAT_PUSAT_ITS = [-7.2820, 112.7938];
const ZOOM_AWAL = 16;

// Daftar 13 lokasi (simpul/node dalam Graph)
const DAFTAR_LOKASI = [
    {
        id: "taman_alumni",
        nama: "Taman Alumni",
        lat: -7.2804,
        lng: 112.7932
    },
    {
        id: "bundaran_its",
        nama: "Area Bundaran ITS",
        lat: -7.2793,
        lng: 112.7905
    },
    {
        id: "graha",
        nama: "Graha Sepuluh Nopember",
        lat: -7.2769,
        lng: 112.7916
    },
    {
        id: "scc",
        nama: "Student Community Center (SCC) / Gedung PKM",
        lat: -7.2788,
        lng: 112.7929
    },
    {
        id: "rektorat",
        nama: "Rektorat",
        lat: -7.2816,
        lng: 112.7938
    },
    {
        id: "masjid",
        nama: "Masjid Manarul Ilmi ITS",
        lat: -7.2824,
        lng: 112.7928
    },
    {
        id: "perpus",
        nama: "Perpustakaan",
        lat: -7.2816,
        lng: 112.7957
    },
    {
        id: "tower2",
        nama: "Tower 2 (ITS Tower 2)",
        lat: -7.2803,
        lng: 112.7967
    },
    {
        id: "kantin",
        nama: "Kantin Pusat",
        lat: -7.2837,
        lng: 112.7941
    },
    {
        id: "tower1",
        nama: "Tower 1 (Gedung Menara Sains)",
        lat: -7.2851,
        lng: 112.7950
    },
    {
        id: "elektro",
        nama: "Departemen Teknik Elektro",
        lat: -7.2842,
        lng: 112.7966
    },
    {
        id: "robotika",
        nama: "Pusat Robotika ITS",
        lat: -7.2861,
        lng: 112.7930
    },
    {
        id: "asrama",
        nama: "Asrama Mahasiswa ITS",
        lat: -7.2882,
        lng: 112.7927
    }
];

// Daftar jalan dua arah (sisi/edge dalam Graph) sebagai pasangan id lokasi.
// Sengaja tidak semua lokasi dihubungkan langsung agar algoritma pencarian rute
// terpendek (Dijkstra) benar-benar mencari jalur terbaik melewati node perantara.
const DAFTAR_JALAN = [
    ["bundaran_its", "graha"],
    ["bundaran_its", "taman_alumni"],
    ["bundaran_its", "masjid"],
    ["graha", "scc"],
    ["scc", "taman_alumni"],
    ["scc", "tower2"],
    ["taman_alumni", "rektorat"],
    ["taman_alumni", "masjid"],
    ["rektorat", "perpus"],
    ["rektorat", "masjid"],
    ["rektorat", "kantin"],
    ["perpus", "tower2"],
    ["perpus", "elektro"],
    ["perpus", "kantin"],
    ["tower2", "elektro"],
    ["masjid", "kantin"],
    ["masjid", "robotika"],
    ["kantin", "tower1"],
    ["kantin", "elektro"],
    ["tower1", "elektro"],
    ["tower1", "robotika"],
    ["robotika", "asrama"],
    ["tower1", "asrama"]
];

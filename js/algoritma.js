/*
 * FILE ALGORITMA (algoritma.js)
 *
 * Berisi seluruh logika struktur data & algoritma murni:
 * 1. hitungJarakMeter()  -> Rumus Haversine (jarak dua koordinat di bumi)
 * 2. buatGraph()         -> Mengubah daftar lokasi & jalan menjadi Adjacency List
 * 3. bfs()               -> Breadth-First Search menggunakan Queue (antrean)
 * 4. dfs()               -> Depth-First Search menggunakan Rekursi
 * 5. semuaTerhubung()    -> Mengecek ketercapaian semua tujuan memakai BFS
 * 6. dijkstra()          -> Mencari rute terpendek antar dua titik (tanpa heap)
 * 7. buatPohon()         -> Membentuk struktur Tree dari hasil BFS
 * 8. ruteSesuaiUrutan()  -> Multi-tujuan sesuai urutan input pengguna
 * 9. ruteGreedy()        -> Multi-tujuan otomatis (Nearest Neighbor lewat jalan)
 *
 * Catatan: Tidak ada kode tampilan (HTML/DOM/Leaflet) di dalam file ini.
 */

// Fungsi bantu internal untuk mencari data lokasi berdasarkan id-nya
function cariDataLokasi(daftarLokasi, idDicari) {
    for (let i = 0; i < daftarLokasi.length; i++) {
        if (daftarLokasi[i].id === idDicari) {
            return daftarLokasi[i];
        }
    }
    return null;
}

// ============================================================================
// 1. RUMUS HAVERSINE: Menghitung jarak antara dua koordinat (dalam meter)
// ============================================================================
function hitungJarakMeter(lat1, lng1, lat2, lng2) {
    // Langkah 1: Tetapkan jari-jari rata-rata bumi dalam meter (6.371 km)
    const jariJariBumi = 6371000;

    // Langkah 2: Ubah selisih lintang dan bujur dari derajat ke radian
    // (fungsi sin dan cos di JavaScript memakai satuan radian)
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLng = (lng2 - lng1) * (Math.PI / 180);

    const radLat1 = lat1 * (Math.PI / 180);
    const radLat2 = lat2 * (Math.PI / 180);

    // Langkah 3: Hitung bagian dalam rumus Haversine (a)
    // Rumus ini memperhitungkan kelengkungan permukaan bumi
    const sinDLat = Math.sin(dLat / 2);
    const sinDLng = Math.sin(dLng / 2);
    const a = (sinDLat * sinDLat) +
              Math.cos(radLat1) * Math.cos(radLat2) * (sinDLng * sinDLng);

    // Langkah 4: Hitung sudut pusat (c) lalu kalikan dengan jari-jari bumi
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const jarak = jariJariBumi * c;

    // Bulatkan ke bilangan bulat meter terdekat agar rapi saat ditampilkan
    return Math.round(jarak);
}

// ============================================================================
// 2. MEMBUAT GRAPH (ADJACENCY LIST)
// ============================================================================
function buatGraph(daftarLokasi, daftarJalan) {
    const graph = {};

    // Langkah 1: Siapkan daftar tetangga kosong untuk setiap lokasi (node)
    for (let i = 0; i < daftarLokasi.length; i++) {
        const idLokasi = daftarLokasi[i].id;
        graph[idLokasi] = [];
    }

    // Langkah 2: Masukkan setiap jalan sebagai sisi dua arah (undirected edge)
    for (let i = 0; i < daftarJalan.length; i++) {
        const idAsal = daftarJalan[i][0];
        const idTujuan = daftarJalan[i][1];

        const lokasiAsal = cariDataLokasi(daftarLokasi, idAsal);
        const lokasiTujuan = cariDataLokasi(daftarLokasi, idTujuan);

        if (lokasiAsal !== null && lokasiTujuan !== null) {
            // Hitung panjang jalan otomatis memakai rumus Haversine
            const jarak = hitungJarakMeter(
                lokasiAsal.lat, lokasiAsal.lng,
                lokasiTujuan.lat, lokasiTujuan.lng
            );

            // Karena jalan dua arah, tambahkan tetangga di kedua sisi
            graph[idAsal].push({ ke: idTujuan, jarak: jarak });
            graph[idTujuan].push({ ke: idAsal, jarak: jarak });
        }
    }

    return graph;
}

// ============================================================================
// 3. BFS (BREADTH-FIRST SEARCH) MENGGUNAKAN QUEUE
// ============================================================================
function bfs(graph, asal) {
    // Jika titik asal tidak ada di graph, kembalikan array kosong
    if (!graph[asal]) {
        return [];
    }

    // Langkah 1: Siapkan antrean (queue), daftar kunjungan, dan penanda sudah dikunjungi
    const antrean = [];
    const urutanKunjungan = [];
    const sudahDikunjungi = {};

    // Langkah 2: Masukkan titik awal ke antrean dan tandai sudah dikunjungi
    // Alasan ditandai saat masuk antrean: supaya node yang sama tidak masuk antrean berkali-kali
    antrean.push(asal);
    sudahDikunjungi[asal] = true;

    // Langkah 3: Selama antrean belum kosong, keluarkan elemen paling depan (FIFO)
    while (antrean.length > 0) {
        const sekarang = antrean.shift();
        urutanKunjungan.push(sekarang);

        // Langkah 4: Cek semua tetangga dari node yang sedang diproses
        const daftarTetangga = graph[sekarang];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;

            if (!sudahDikunjungi[idTetangga]) {
                sudahDikunjungi[idTetangga] = true;
                antrean.push(idTetangga);
            }
        }
    }

    return urutanKunjungan;
}

// ============================================================================
// 4. DFS (DEPTH-FIRST SEARCH) MENGGUNAKAN REKURSI
// ============================================================================
function dfs(graph, asal) {
    if (!graph[asal]) {
        return [];
    }

    const urutanKunjungan = [];
    const sudahDikunjungi = {};

    // Fungsi rekursif untuk menelusuri satu cabang sampai mentok sebelum mundur
    function telusuri(nodeSekarang) {
        // Langkah 1: Catat dan tandai node yang sedang dikunjungi
        sudahDikunjungi[nodeSekarang] = true;
        urutanKunjungan.push(nodeSekarang);

        // Langkah 2: Kunjungi tetangga pertama yang belum pernah dikunjungi
        const daftarTetangga = graph[nodeSekarang];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;

            if (!sudahDikunjungi[idTetangga]) {
                telusuri(idTetangga);
            }
        }
    }

    // Langkah 3: Mulai penelusuran dari titik asal
    telusuri(asal);

    return urutanKunjungan;
}

// ============================================================================
// 5. CEK KETERHUBUNGAN SEMUA TUJUAN DENGAN BFS
// ============================================================================
function semuaTerhubung(graph, asal, daftarTujuan) {
    // Langkah 1: Jalankan BFS dari titik awal untuk mendapat semua node yang bisa dicapai
    const bisaDicapai = bfs(graph, asal);

    // Langkah 2: Cek satu per satu apakah setiap tujuan ada di dalam hasil BFS
    for (let i = 0; i < daftarTujuan.length; i++) {
        const idTujuan = daftarTujuan[i];
        let ditemukan = false;

        for (let j = 0; j < bisaDicapai.length; j++) {
            if (bisaDicapai[j] === idTujuan) {
                ditemukan = true;
                break;
            }
        }

        // Jika ada satu saja tujuan yang tidak terhubung, langsung kembalikan false
        if (!ditemukan) {
            return false;
        }
    }

    return true;
}

// ============================================================================
// 6. ALGORITMA DIJKSTRA SEDERHANA (TANPA HEAP)
// ============================================================================
function dijkstra(graph, asal, tujuan) {
    // Jika asal dan tujuan sama, jaraknya 0 dan jalurnya hanya titik itu sendiri
    if (asal === tujuan) {
        return { jarak: 0, jalur: [asal] };
    }

    // Langkah 1: Siapkan tabel jarak terpendek sementara, node sebelumnya, dan status selesai
    const jarakTerpendek = {};
    const sebelumnya = {};
    const sudahSelesai = {};
    const semuaNode = Object.keys(graph);

    for (let i = 0; i < semuaNode.length; i++) {
        const idNode = semuaNode[i];
        jarakTerpendek[idNode] = Infinity; // Awalnya semua dianggap tak hingga
        sebelumnya[idNode] = null;
        sudahSelesai[idNode] = false;
    }

    // Jarak dari titik asal ke dirinya sendiri pasti 0
    jarakTerpendek[asal] = 0;

    // Langkah 2: Ulangi sebanyak jumlah node untuk memproses satu per satu
    for (let langkah = 0; langkah < semuaNode.length; langkah++) {
        // Cari node yang BELUM selesai dengan jarak sementara PALING KECIL
        let nodeTerdekat = null;
        let jarakMinimal = Infinity;

        for (let i = 0; i < semuaNode.length; i++) {
            const idNode = semuaNode[i];
            if (!sudahSelesai[idNode] && jarakTerpendek[idNode] < jarakMinimal) {
                jarakMinimal = jarakTerpendek[idNode];
                nodeTerdekat = idNode;
            }
        }

        // Jika tidak ada lagi node yang bisa dijangkau atau sudah sampai di tujuan, berhenti
        if (nodeTerdekat === null || nodeTerdekat === tujuan) {
            break;
        }

        // Tandai node ini sudah final (jarak terpendeknya tidak akan berubah lagi)
        sudahSelesai[nodeTerdekat] = true;

        // Langkah 3: Cek semua tetangga dari nodeTerdekat (proses relaksasi)
        const daftarTetangga = graph[nodeTerdekat];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const tetangga = daftarTetangga[i];
            if (!sudahSelesai[tetangga.ke]) {
                const jarakBaru = jarakTerpendek[nodeTerdekat] + tetangga.jarak;

                // Jika lewat nodeTerdekat ternyata lebih pendek, perbarui catatannya
                if (jarakBaru < jarakTerpendek[tetangga.ke]) {
                    jarakTerpendek[tetangga.ke] = jarakBaru;
                    sebelumnya[tetangga.ke] = nodeTerdekat;
                }
            }
        }
    }

    // Jika jarak tujuan tetap Infinity, berarti tidak ada jalur yang menghubungkan
    if (jarakTerpendek[tujuan] === Infinity) {
        return { jarak: Infinity, jalur: [] };
    }

    // Langkah 4: Susun jalur secara mundur dari tujuan ke asal lewat catatan "sebelumnya"
    const jalurTerbalik = [];
    let penelusur = tujuan;
    while (penelusur !== null) {
        jalurTerbalik.push(penelusur);
        penelusur = sebelumnya[penelusur];
    }

    // Balikkan urutannya agar menjadi dari asal -> tujuan
    const jalur = [];
    for (let i = jalurTerbalik.length - 1; i >= 0; i--) {
        jalur.push(jalurTerbalik[i]);
    }

    return {
        jarak: jarakTerpendek[tujuan],
        jalur: jalur
    };
}

// ============================================================================
// 7. MEMBANGUN STRUKTUR TREE DARI HASIL BFS
// ============================================================================
function buatPohon(graph, asal) {
    if (!graph[asal]) {
        return { akar: null, simpul: {} };
    }

    // Langkah 1: Siapkan wadah simpul pohon dan antrean BFS
    const simpul = {};
    const antrean = [];
    const sudahDikunjungi = {};

    // Langkah 2: Jadikan titik awal sebagai akar (root) pohon yang tidak punya induk
    simpul[asal] = {
        id: asal,
        induk: null,
        anak: []
    };
    sudahDikunjungi[asal] = true;
    antrean.push(asal);

    // Langkah 3: Jalankan BFS; setiap node baru yang ditemukan dicatat sebagai anak
    // dari node yang pertama kali menemukannya
    while (antrean.length > 0) {
        const indukSekarang = antrean.shift();
        const daftarTetangga = graph[indukSekarang];

        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;

            if (!sudahDikunjungi[idTetangga]) {
                sudahDikunjungi[idTetangga] = true;

                // Buat simpul anak baru dengan mencatat siapa induknya
                simpul[idTetangga] = {
                    id: idTetangga,
                    induk: indukSekarang,
                    anak: []
                };

                // Daftarkan simpul ini ke daftar anak milik induknya
                simpul[indukSekarang].anak.push(idTetangga);
                antrean.push(idTetangga);
            }
        }
    }

    return {
        akar: asal,
        simpul: simpul
    };
}

// ============================================================================
// 8. FITUR WAJIB 1: RUTE SESUAI URUTAN INPUT
// ============================================================================
function ruteSesuaiUrutan(graph, asal, daftarTujuan) {
    const urutan = [asal];
    const ruas = [];
    let total = 0;
    let posisiSekarang = asal;

    // Langkah 1: Kunjungi tujuan satu per satu persis sesuai urutan yang dimasukkan pengguna
    for (let i = 0; i < daftarTujuan.length; i++) {
        const tujuanBerikutnya = daftarTujuan[i];

        // Langkah 2: Cari jalur terpendek antar posisi sekarang ke tujuan berikutnya dengan Dijkstra
        const hasil = dijkstra(graph, posisiSekarang, tujuanBerikutnya);

        if (hasil.jarak === Infinity) {
            return { urutan: [], ruas: [], total: Infinity };
        }

        urutan.push(tujuanBerikutnya);
        ruas.push({
            dari: posisiSekarang,
            ke: tujuanBerikutnya,
            jarak: hasil.jarak,
            jalur: hasil.jalur
        });

        total = total + hasil.jarak;
        posisiSekarang = tujuanBerikutnya;
    }

    return {
        urutan: urutan,
        ruas: ruas,
        total: total
    };
}

// ============================================================================
// 9. FITUR WAJIB 2: RUTE OTOMATIS (GREEDY / NEAREST NEIGHBOR)
// ============================================================================
function ruteGreedy(graph, asal, daftarTujuan) {
    // Langkah 1: Salin daftar tujuan ke array sementara agar daftar asli tidak ikut berubah
    const belumDikunjungi = [];
    for (let i = 0; i < daftarTujuan.length; i++) {
        belumDikunjungi.push(daftarTujuan[i]);
    }

    const urutan = [asal];
    const ruas = [];
    let total = 0;
    let posisiSekarang = asal;

    // Langkah 2: Selama masih ada tujuan yang belum dikunjungi,
    // selalu pilih tujuan yang jarak LEWAT JALAN-nya (Dijkstra) paling dekat
    while (belumDikunjungi.length > 0) {
        let indeksTerbaik = -1;
        let hasilTerbaik = null;

        for (let i = 0; i < belumDikunjungi.length; i++) {
            const kandidat = belumDikunjungi[i];
            const hasil = dijkstra(graph, posisiSekarang, kandidat);

            if (hasilTerbaik === null || hasil.jarak < hasilTerbaik.jarak) {
                hasilTerbaik = hasil;
                indeksTerbaik = i;
            }
        }

        // Jika tidak ada jalan yang bisa ditempuh, hentikan
        if (hasilTerbaik === null || hasilTerbaik.jarak === Infinity) {
            return { urutan: [], ruas: [], total: Infinity };
        }

        // Langkah 3: Catat tujuan terdekat yang terpilih sebagai ruas berikutnya
        const tujuanTerpilih = belumDikunjungi[indeksTerbaik];
        urutan.push(tujuanTerpilih);
        ruas.push({
            dari: posisiSekarang,
            ke: tujuanTerpilih,
            jarak: hasilTerbaik.jarak,
            jalur: hasilTerbaik.jalur
        });

        total = total + hasilTerbaik.jarak;
        posisiSekarang = tujuanTerpilih;

        // Langkah 4: Hapus tujuan yang sudah dikunjungi dari daftar sisa
        belumDikunjungi.splice(indeksTerbaik, 1);
    }

    return {
        urutan: urutan,
        ruas: ruas,
        total: total
    };
}

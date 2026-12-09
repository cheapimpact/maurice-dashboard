import type { TopicId } from "./upkp";

/** One part of a topic's study notes. Rows read as a two-column table; points as bullets. */
export type MaterialSection = {
  title: string;
  /** The rule it comes from, shown under the title. */
  source?: string;
  text?: string;
  rows?: readonly (readonly [string, string])[];
  points?: readonly string[];
};

export type Material = { intro: string; sections: readonly MaterialSection[] };

const BERAKHLAK = "UU 20/2023; SE MenPANRB 20/2021";
const KMK = "KMK 312/KMK.01/2011";

/**
 * Maurice's study notes per topic. Same rule as the question bank: only facts checked against the regulation,
 * each part citing it. Written in Indonesian because the exam is.
 */
export const MATERIALS: Partial<Record<TopicId, Material>> = {
  verbal: {
    intro:
      "Tes verbal menguji kosakata dan nalar bahasa: sinonim, antonim, analogi, ejaan, kalimat efektif, dan pemahaman bacaan. Pegangannya KBBI dan EYD Edisi V.",
    sections: [
      {
        title: "Sinonim dan antonim",
        source: "KBBI daring",
        points: [
          "Samakan kelas katanya: sinonim kata sifat juga kata sifat.",
          "Kenali unsur serapan: nir- (tanpa: nirlaba), pra- (sebelum: prasejarah), pasca- (sesudah: pascapanen), anti- (melawan: antikorupsi).",
          "Pasangan antonim yang sering keluar: heterogen–homogen, konveks (cembung)–konkaf (cekung), surplus–defisit, eksplisit–implisit, abstrak–konkret, fana–abadi.",
          "Waspadai pengecoh yang dekat maknanya tetapi bukan padanan, misalnya skeptis (ragu) dengan pesimis (tidak berpengharapan).",
        ],
      },
      {
        title: "Analogi",
        text: "Rumuskan hubungan pasangan pertama dalam satu kalimat, lalu uji tiap pilihan dengan kalimat yang sama. Pilihan yang hanya “berhubungan” belum tentu hubungannya sama.",
        rows: [
          ["Bahan → hasil", "Kayu : meja = benang : kain"],
          ["Alat → yang diukur", "Termometer : suhu = barometer : tekanan udara"],
          ["Pelaku → alat", "Nelayan : jala = petani : cangkul"],
          ["Pemimpin → kendaraan", "Pilot : pesawat = nakhoda : kapal"],
          ["Keadaan → cara mengatasi", "Haus : minum = lapar : makan"],
          ["Pelaku → yang dilayani", "Dokter : pasien = guru : murid"],
        ],
      },
      {
        title: "Kata baku",
        source: "KBBI daring",
        rows: [
          ["analisis", "bukan analisa"],
          ["praktik", "bukan praktek"],
          ["sistem", "bukan sistim"],
          ["risiko", "bukan resiko"],
          ["nasihat", "bukan nasehat"],
          ["apotek", "bukan apotik"],
          ["jadwal", "bukan jadual"],
          ["kuitansi", "bukan kwitansi"],
          ["ijazah", "bukan ijasah"],
          ["izin", "bukan ijin"],
          ["objek", "bukan obyek"],
          ["aktivitas, kreativitas", "bukan aktifitas, kreatifitas"],
          ["hakikat", "bukan hakekat"],
        ],
      },
      {
        title: "Ejaan yang sering diuji",
        source: "EYD Edisi V",
        points: [
          "Di- dan ke- sebagai awalan ditulis serangkai (dikirim, ketua); sebagai kata depan ditulis terpisah (di kantor, ke Jakarta).",
          "Gabungan kata ditulis terpisah (tanggung jawab, kerja sama), juga bila hanya mendapat awalan atau akhiran (bertanggung jawab, tanggung jawabnya). Bila mendapat awalan dan akhiran sekaligus, ditulis serangkai (pertanggungjawaban, dipertanggungjawabkan).",
          "Unsur terikat ditulis serangkai: antarkota, pascasarjana, nonformal, subbagian, tunanetra. Di depan huruf kapital pakai tanda hubung: non-Indonesia.",
          "Nama jabatan ditulis kapital bila diikuti nama orang atau instansi (Menteri Keuangan), huruf kecil bila tidak merujuk orang atau instansi tertentu (seorang menteri).",
        ],
      },
      {
        title: "Kalimat efektif",
        points: [
          "Buang kata mubazir: “para hadirin” (hadirin sudah jamak), “sangat penting sekali”, “agar supaya”, “demi untuk”, “naik ke atas”, “saling bantu-membantu”.",
          "Subjek tidak didahului kata depan: “Kepada peserta diharap hadir” kehilangan subjek; cukup “Peserta diharap hadir.”",
        ],
      },
      {
        title: "Pemahaman bacaan",
        points: [
          "Gagasan utama biasanya di kalimat pertama (deduktif) atau terakhir (induktif). Kata “namun”, “karena itu”, dan “jadi” menandai pokoknya.",
          "Jawaban harus didukung teks, bukan pengetahuanmu sendiri.",
          "Pilihan yang terlalu luas (“selalu”, “semua”) atau hanya membahas satu detail biasanya pengecoh.",
        ],
      },
    ],
  },

  numerik: {
    intro: "Tes numerik menguji hitungan cepat, deret, dan soal cerita. Hafalkan pola dan rumus di bawah, lalu latih kecepatan: satu menit per soal.",
    sections: [
      {
        title: "Pola deret",
        rows: [
          ["Selisih tetap atau bertingkat", "5, 8, 11 (+3) · 100, 95, 85, 70 (−5, −10, −15)"],
          ["Kali lalu tambah", "5, 11, 23, 47 (×2 + 1)"],
          ["Pengali bertambah", "1, 1, 2, 6, 24 (×1, ×2, ×3, ×4)"],
          ["Kuadrat", "2, 5, 10, 17, 26 (n² + 1)"],
          ["Bilangan segitiga", "1, 3, 6, 10, 15 (+2, +3, +4, +5)"],
          ["Bilangan prima", "2, 3, 5, 7, 11, 13, 17"],
          ["Selang-seling", "7, 10, 8, 11, 9 (+3, −2), atau dua deret yang bergantian"],
          ["Jumlah dua suku sebelumnya", "1, 1, 2, 3, 5, 8 (Fibonacci)"],
          ["Huruf", "Ubah ke angka, A = 1 sampai Z = 26: B, E, H, K = 2, 5, 8, 11"],
        ],
      },
      {
        title: "Persen dan pecahan",
        points: [
          "Hafalkan padanan: 12,5% = 1/8 · 20% = 1/5 · 25% = 1/4 · 37,5% = 3/8 · 62,5% = 5/8 · 75% = 3/4.",
          "Diskon bertingkat dikalikan, bukan dijumlahkan: 20% lalu 10% = 0,8 × 0,9 = 0,72, jadi diskon totalnya 28%.",
          "Naik lalu turun dengan persen yang sama tidak kembali ke semula: setelah naik 25%, perlu turun 20% untuk kembali.",
          "Untung atau rugi dihitung dari harga beli: beli 80.000, jual 100.000 → untung 25%.",
          "a² − b² = (a + b)(a − b): 25² − 15² = 40 × 10 = 400.",
        ],
      },
      {
        title: "Soal cerita",
        rows: [
          ["Kerja bersama", "Jumlahkan kecepatannya: 1/4 + 1/6 = 5/12 per jam → selesai dalam 12/5 jam = 2 jam 24 menit"],
          ["Pekerja × hari tetap", "6 orang 12 hari = 72 orang-hari, jadi 8 orang perlu 9 hari"],
          ["Kecepatan rata-rata", "Jarak total ÷ waktu total. Pergi 60, pulang 90 km/jam → 72 km/jam, bukan 75"],
          ["Satuan kecepatan", "km/jam ÷ 3,6 = m/detik: 72 km/jam = 20 m/detik"],
          ["Rata-rata", "Kerjakan lewat jumlahnya: rata-rata 72 untuk 10 orang berarti total 720"],
          ["Perbandingan", "Hitung nilai satu bagian dulu: Rp15 juta untuk 2 : 3 : 5 → satu bagian Rp1,5 juta"],
          ["Skala peta", "Jarak peta × skala: 6 cm × 250.000 = 1.500.000 cm = 15 km"],
          ["Sudut jarum jam", "|30 × jam − 5,5 × menit|: pukul 03.30 → |90 − 165| = 75°"],
        ],
      },
      {
        title: "Peluang dan kombinasi",
        points: [
          "Kombinasi, bila urutan tidak penting: C(n, r) = n! ÷ (r! (n − r)!). Memilih 3 dari 6 orang = 20 cara.",
          "Permutasi, bila urutan atau jabatan dibedakan: P(n, r) = n! ÷ (n − r)!. Ketua, sekretaris, dan bendahara dari 6 orang = 120 cara.",
          "Peluang = banyak kejadian yang diinginkan ÷ banyak semua kemungkinan. Dua dadu berjumlah 7: 6 dari 36 = 1/6.",
          "Ambil sekaligus: 2 merah dari 4 merah dan 6 biru = C(4,2) ÷ C(10,2) = 6/45 = 2/15.",
        ],
      },
      {
        title: "Statistik dasar",
        rows: [
          ["Rata-rata", "Jumlah data ÷ banyak data"],
          ["Median", "Nilai tengah setelah data diurutkan; rata-rata dua nilai tengah bila banyak datanya genap"],
          ["Modus", "Nilai yang paling sering muncul"],
        ],
      },
      {
        title: "Trik cepat",
        points: [
          "Perkirakan dulu, lalu coret pilihan yang jauh dari perkiraan.",
          "Dua persamaan dua variabel: kurangkan keduanya supaya satu variabel hilang.",
          "Kerjakan perkalian dan pembagian sebelum penjumlahan: 0,125 + 0,375 × 4 = 1,625, bukan 2.",
          "Macet di satu soal? Tandai, lewati, kembali di akhir.",
        ],
      },
    ],
  },

  logika: {
    intro: "Tes logika menguji penarikan kesimpulan. Kesimpulan yang benar harus pasti benar dari premisnya, bukan sekadar mungkin atau masuk akal.",
    sections: [
      {
        title: "Silogisme",
        rows: [
          ["Semua A adalah B. Semua B adalah C.", "Semua A adalah C."],
          ["Semua A adalah B. Sebagian C adalah A.", "Sebagian C adalah B."],
          ["Tidak ada A yang B. Sebagian C adalah A.", "Sebagian C bukan B."],
          ["Semua A adalah B. X adalah B.", "X belum tentu A. Menyimpulkan “X adalah A” adalah kesalahan."],
        ],
        points: ["Ragu? Gambar diagram Venn."],
      },
      {
        title: "Jika p maka q",
        rows: [
          ["Modus ponens", "p → q, dan p benar. Jadi q."],
          ["Modus tollens", "p → q, dan q salah. Jadi p salah."],
          ["Silogisme", "p → q dan q → r. Jadi p → r."],
          ["Setara", "p → q ≡ ~q → ~p (kontraposisi) ≡ ~p atau q"],
          ["Tidak setara", "q → p (konvers) dan ~p → ~q (invers)"],
        ],
      },
      {
        title: "Ingkaran",
        rows: [
          ["p dan q", "~p atau ~q"],
          ["p atau q", "~p dan ~q"],
          ["Jika p maka q", "p dan ~q"],
          ["Semua A adalah B", "Ada (sebagian) A yang bukan B"],
          ["Sebagian A adalah B", "Tidak ada A yang B"],
        ],
      },
      {
        title: "Perbandingan kuantitatif",
        points: [
          "Hitung kedua nilai sampai tuntas sebelum membandingkan: 25% dari 48 sama dengan 48% dari 25.",
          "Bila nilainya bisa lebih dari satu (x² = 16 berarti x = 4 atau −4), jawabannya sering “tidak dapat ditentukan”.",
          "Pecahan: samakan penyebut atau kalikan silang. 3/7 dan 4/9 → 27/63 dan 28/63.",
        ],
      },
      {
        title: "Susunan, urutan, dan hari",
        points: [
          "Tulis semua posisi (1, 2, 3 …), isi dulu dari syarat yang paling pasti: ujung, tengah, “tepat di sebelah”.",
          "Syarat “tepat setelah” berarti dua hal itu satu blok. Syarat “tidak” mencoret kemungkinan.",
          "Maju n hari: pakai sisa n ÷ 7. 100 hari setelah Senin → sisa 2 → Rabu.",
          "Soal benar–bohong: anggap tiap orang sebagai pelaku satu per satu, lalu hitung pernyataan yang benar.",
        ],
      },
    ],
  },

  figural: {
    intro: "Tes figural memakai gambar: deret gambar, analogi gambar, dan gambar yang berbeda. Bank soal di sini belum memuatnya karena perlu gambar, jadi latih soalnya di KLC atau situs tryout.",
    sections: [
      {
        title: "Yang biasanya berubah",
        rows: [
          ["Rotasi", "45°, 90°, atau 180°, searah atau berlawanan arah jarum jam"],
          ["Pencerminan", "Horizontal atau vertikal"],
          ["Jumlah", "Sisi, titik, garis, atau bentuk bertambah atau berkurang dengan tetap"],
          ["Posisi", "Benda bergeser satu langkah setiap gambar"],
          ["Arsiran", "Berganti hitam–putih atau berpindah bagian"],
          ["Ukuran", "Membesar atau mengecil"],
        ],
      },
      {
        title: "Cara mengerjakan",
        points: [
          "Amati satu unsur dulu (misalnya hanya titik hitamnya), baru unsur berikutnya.",
          "Bandingkan gambar 1 → 2 dan 2 → 3. Perubahan yang sama berlaku ke gambar berikutnya.",
          "Coret pilihan yang salah satu unsurnya tidak cocok, lalu cek unsur lain pada sisanya.",
          "Analogi gambar: terapkan perubahan A → B ke gambar C.",
        ],
      },
      {
        title: "Rotasi atau cermin?",
        points: [
          "Dua kali pencerminan (horizontal lalu vertikal) sama dengan rotasi 180°.",
          "Pencerminan membalik arah putar: pola yang searah jarum jam menjadi berlawanan arah. Rotasi tidak.",
        ],
      },
    ],
  },

  etika: {
    intro:
      "Etika PNS di UPKP mencakup disiplin PNS (PP 94/2021), kode etik (PP 42/2004), gratifikasi (UU Tipikor), dan nilai dasar ASN BerAKHLAK. Hafalkan angka-angkanya: hari, persen, dan bulan.",
    sections: [
      {
        title: "Jenis hukuman disiplin",
        source: "PP 94/2021 Pasal 8",
        rows: [
          ["Ringan", "Teguran lisan · teguran tertulis · pernyataan tidak puas secara tertulis"],
          ["Sedang", "Pemotongan tunjangan kinerja 25% selama 6, 9, atau 12 bulan"],
          [
            "Berat",
            "Penurunan jabatan setingkat lebih rendah selama 12 bulan · pembebasan dari jabatan menjadi jabatan pelaksana selama 12 bulan · pemberhentian dengan hormat tidak atas permintaan sendiri sebagai PNS",
          ],
        ],
      },
      {
        title: "Tidak masuk kerja tanpa alasan yang sah",
        source: "PP 94/2021 Pasal 9–11 dan 15",
        text: "Dihitung kumulatif dalam 1 tahun.",
        rows: [
          ["3 hari kerja", "Teguran lisan"],
          ["4–6 hari", "Teguran tertulis"],
          ["7–10 hari", "Pernyataan tidak puas secara tertulis"],
          ["11–13 hari", "Tunjangan kinerja dipotong 25% selama 6 bulan"],
          ["14–16 hari", "Tunjangan kinerja dipotong 25% selama 9 bulan"],
          ["17–20 hari", "Tunjangan kinerja dipotong 25% selama 12 bulan"],
          ["21–24 hari", "Penurunan jabatan setingkat lebih rendah selama 12 bulan"],
          ["25–27 hari", "Pembebasan dari jabatan menjadi jabatan pelaksana selama 12 bulan"],
          ["28 hari atau lebih", "Pemberhentian dengan hormat tidak atas permintaan sendiri"],
          ["10 hari berturut-turut", "Pemberhentian dengan hormat tidak atas permintaan sendiri; gajinya dihentikan sejak bulan berikutnya"],
        ],
      },
      {
        title: "Larangan yang sering diuji",
        source: "PP 94/2021 Pasal 5",
        points: [
          "Menyalahgunakan wewenang.",
          "Menjadi perantara untuk keuntungan pribadi atau orang lain dengan memakai kewenangan orang lain.",
          "Memiliki, menjual, membeli, menggadaikan, menyewakan, atau meminjamkan barang milik negara secara tidak sah.",
          "Menerima hadiah yang berhubungan dengan jabatan atau pekerjaannya.",
          "Mendukung calon presiden, kepala daerah, atau anggota legislatif dengan ikut kampanye, memakai atribut partai atau atribut PNS, atau memakai fasilitas negara.",
        ],
      },
      {
        title: "Gratifikasi",
        source: "UU 20/2001 Pasal 12B–12C jo. UU 1/2026",
        points: [
          "Gratifikasi kepada pegawai negeri dianggap suap bila berhubungan dengan jabatannya dan berlawanan dengan kewajiban atau tugasnya.",
          "Nilai Rp10 juta atau lebih: penerima yang membuktikan itu bukan suap. Di bawah Rp10 juta: penuntut umum yang membuktikan itu suap.",
          "Ancamannya penjara seumur hidup atau 4–20 tahun, ditambah denda. Sejak 2 Januari 2026 dendanya mengikuti kategori denda KUHP baru (UU 1/2026). Minimum 4 tahunnya tetap, karena korupsi dikecualikan dari penghapusan pidana minimum khusus.",
          "Jalan keluarnya: laporkan ke KPK paling lambat 30 hari kerja sejak diterima. KPK lalu menetapkan dalam 30 hari kerja apakah gratifikasi itu milik penerima atau milik negara.",
        ],
      },
      {
        title: "Kode etik PNS",
        source: "PP 42/2004",
        points: [
          "Lima ruang lingkup etika: dalam bernegara, dalam berorganisasi, dalam bermasyarakat, terhadap diri sendiri, dan terhadap sesama PNS (Pasal 7).",
          "Pelanggaran kode etik dikenai sanksi moral, dibuat tertulis dan dinyatakan oleh pejabat pembina kepegawaian, secara tertutup atau terbuka (Pasal 15).",
        ],
      },
      {
        title: "Nilai dasar ASN BerAKHLAK",
        source: BERAKHLAK,
        text: "Tujuh nilai ini menjadi nilai dasar ASN dalam UU 20/2023. Panduan perilakunya dari SE MenPANRB 20/2021, bersama employer branding “Bangga Melayani Bangsa”.",
        rows: [
          ["Berorientasi Pelayanan", "Memahami dan memenuhi kebutuhan masyarakat · ramah, cekatan, solutif, dan dapat diandalkan · melakukan perbaikan tiada henti"],
          [
            "Akuntabel",
            "Jujur, bertanggung jawab, cermat, disiplin, dan berintegritas tinggi · memakai kekayaan dan barang milik negara secara bertanggung jawab, efektif, dan efisien · tidak menyalahgunakan kewenangan jabatan",
          ],
          ["Kompeten", "Meningkatkan kompetensi diri untuk menjawab tantangan yang selalu berubah · membantu orang lain belajar · melaksanakan tugas dengan kualitas terbaik"],
          ["Harmonis", "Menghargai setiap orang apa pun latar belakangnya · suka menolong orang lain · membangun lingkungan kerja yang kondusif"],
          [
            "Loyal",
            "Memegang teguh Pancasila, UUD 1945, setia kepada NKRI dan pemerintahan yang sah · menjaga nama baik sesama ASN, pimpinan, instansi, dan negara · menjaga rahasia jabatan dan negara",
          ],
          ["Adaptif", "Cepat menyesuaikan diri menghadapi perubahan · terus berinovasi dan mengembangkan kreativitas · bertindak proaktif"],
          [
            "Kolaboratif",
            "Memberi kesempatan berbagai pihak untuk berkontribusi · terbuka bekerja sama untuk menghasilkan nilai tambah · menggerakkan pemanfaatan berbagai sumber daya untuk tujuan bersama",
          ],
        ],
      },
    ],
  },

  nilai: {
    intro: "Kementerian Keuangan punya lima nilai, masing-masing dengan definisi dan dua perilaku utama. Soalnya sering berupa kasus: cari perilaku yang paling cocok.",
    sections: [
      {
        title: "Lima nilai dan definisinya",
        source: KMK,
        rows: [
          ["Integritas", "Berpikir, berkata, berperilaku, dan bertindak dengan baik dan benar serta memegang teguh kode etik dan prinsip-prinsip moral."],
          ["Profesionalisme", "Bekerja tuntas dan akurat atas dasar kompetensi terbaik dengan penuh tanggung jawab dan komitmen yang tinggi."],
          [
            "Sinergi",
            "Membangun dan memastikan hubungan kerja sama internal yang produktif serta kemitraan yang harmonis dengan para pemangku kepentingan, untuk menghasilkan karya yang bermanfaat dan berkualitas.",
          ],
          ["Pelayanan", "Memberikan layanan yang memenuhi kepuasan pemangku kepentingan yang dilakukan dengan sepenuh hati, transparan, cepat, akurat, dan aman."],
          ["Kesempurnaan", "Senantiasa melakukan upaya perbaikan di segala bidang untuk menjadi dan memberikan yang terbaik."],
        ],
      },
      {
        title: "Sepuluh perilaku utama",
        source: KMK,
        rows: [
          ["Integritas", "Bersikap jujur, tulus, dan dapat dipercaya · menjaga martabat dan tidak melakukan hal-hal tercela"],
          ["Profesionalisme", "Mempunyai keahlian dan pengetahuan yang luas · bekerja dengan hati"],
          ["Sinergi", "Memiliki sangka baik, saling percaya, dan menghormati · menemukan dan melaksanakan solusi terbaik"],
          ["Pelayanan", "Melayani dengan berorientasi pada kepuasan pemangku kepentingan · bersikap proaktif dan cepat tanggap"],
          ["Kesempurnaan", "Melakukan perbaikan terus-menerus · mengembangkan inovasi dan kreativitas"],
        ],
      },
      {
        title: "Cara menjawab soal kasus",
        points: [
          "Cari kata kuncinya. Jujur, tidak tercela → Integritas. Keahlian, tuntas, akurat → Profesionalisme. Kerja sama, sangka baik, solusi terbaik → Sinergi. Pengguna jasa, proaktif, cepat tanggap → Pelayanan. Perbaikan, inovasi → Kesempurnaan.",
          "Jangan tertukar dengan BerAKHLAK: “perbaikan tiada henti” di BerAKHLAK masuk Berorientasi Pelayanan, sedangkan “perbaikan terus-menerus” di nilai Kemenkeu masuk Kesempurnaan.",
        ],
      },
      {
        title: "Semboyan",
        source: "Lambang Kementerian Keuangan",
        points: ["Nagara Dana Rakca: penjaga keuangan negara."],
      },
    ],
  },

  kepegawaian: {
    intro:
      "Tata aturan kepegawaian bersumber dari UU 20/2023 tentang ASN, PP 11/2017 jo. PP 17/2020 tentang Manajemen PNS, PP 99/2000 jo. PP 12/2002 tentang Kenaikan Pangkat, PP 30/2019 tentang Penilaian Kinerja, dan Perpres 21/2023 tentang hari dan jam kerja.",
    sections: [
      {
        title: "Pegawai dan jabatan ASN",
        source: "UU 20/2023",
        points: [
          "Pegawai ASN terdiri atas PNS dan PPPK. PNS diangkat secara tetap; PPPK diangkat berdasarkan perjanjian kerja untuk jangka waktu tertentu.",
          "Jabatan ASN terdiri atas jabatan manajerial dan jabatan nonmanajerial (Pasal 13).",
          "Jabatan manajerial: jabatan pimpinan tinggi (utama, madya, pratama), administrator, dan pengawas. Jabatan nonmanajerial: jabatan fungsional dan jabatan pelaksana.",
          "Jenjang fungsional keahlian: ahli pertama, ahli muda, ahli madya, ahli utama. Keterampilan: pemula, terampil, mahir, penyelia.",
        ],
      },
      {
        title: "Pangkat dan golongan ruang",
        source: "PP 99/2000",
        rows: [
          ["I/a – I/d", "Juru Muda · Juru Muda Tingkat I · Juru · Juru Tingkat I"],
          ["II/a – II/d", "Pengatur Muda · Pengatur Muda Tingkat I · Pengatur · Pengatur Tingkat I"],
          ["III/a – III/d", "Penata Muda · Penata Muda Tingkat I · Penata · Penata Tingkat I"],
          ["IV/a – IV/e", "Pembina · Pembina Tingkat I · Pembina Utama Muda · Pembina Utama Madya · Pembina Utama"],
        ],
      },
      {
        title: "Golongan awal menurut ijazah",
        rows: [
          ["SLTA", "II/a"],
          ["Diploma III", "II/c"],
          ["S-1 / D-IV", "III/a"],
          ["S-2", "III/b"],
          ["S-3", "III/c"],
        ],
      },
      {
        title: "Kenaikan pangkat",
        source: "PP 99/2000 jo. PP 12/2002",
        points: [
          "Reguler: paling cepat 4 tahun dalam pangkat terakhir.",
          "Penyesuaian ijazah: PNS yang memperoleh ijazah lebih tinggi dapat naik pangkat sesuai ijazahnya bila tugasnya memerlukan keahlian itu, kinerjanya baik, dan lulus Ujian Penyesuaian Kenaikan Pangkat (UPKP).",
          "Pangkat tertinggi lewat penyesuaian ijazah sama dengan golongan awal ijazah itu: UPKP IV (D-III) → Pengatur II/c, UPKP V (S-1/D-IV) → Penata Muda III/a, UPKP VI (S-2) → Penata Muda Tingkat I III/b.",
        ],
      },
      {
        title: "Cuti PNS",
        source: "PP 11/2017 Pasal 310 dst.",
        text: "Ada tujuh jenis cuti.",
        rows: [
          [
            "Tahunan",
            "12 hari kerja, setelah bekerja paling kurang 1 tahun terus-menerus. Sisa yang tidak dipakai bisa dibawa: paling lama 18 hari kerja setahun, atau 24 hari kerja bila tidak diambil 2 tahun atau lebih berturut-turut",
          ],
          ["Besar", "Paling lama 3 bulan, setelah bekerja paling singkat 5 tahun terus-menerus"],
          ["Sakit", "Paling lama 1 tahun, dapat ditambah paling lama 6 bulan; gugur kandungan paling lama 1,5 bulan"],
          ["Melahirkan", "3 bulan untuk anak pertama sampai ketiga; anak keempat dan seterusnya memakai cuti besar"],
          ["Karena alasan penting", "Paling lama 1 bulan, misalnya keluarga dekat sakit keras atau meninggal, atau melangsungkan perkawinan"],
          ["Bersama", "Ditetapkan Presiden"],
          [
            "Di luar tanggungan negara",
            "Paling lama 3 tahun, dapat diperpanjang paling lama 1 tahun, bagi PNS yang telah bekerja paling singkat 5 tahun terus-menerus. Selama itu tidak menerima penghasilan dan tidak dihitung masa kerja",
          ],
        ],
      },
      {
        title: "Jam kerja, kompetensi, dan kinerja",
        points: [
          "Jam kerja 37 jam 30 menit seminggu dalam 5 hari kerja, di luar istirahat; selama Ramadan 32 jam 30 menit (Perpres 21/2023 Pasal 4).",
          "Pengembangan kompetensi paling sedikit 20 jam pelajaran setahun (PP 11/2017 jo. PP 17/2020).",
          "Kinerja dinilai dari Sasaran Kinerja Pegawai (SKP) yang disepakati bersama atasan (PP 30/2019; teknisnya PermenPANRB 6/2022).",
        ],
      },
    ],
  },

  keuangan: {
    intro:
      "Pengelolaan keuangan negara berpijak pada paket tiga undang-undang: UU 17/2003 tentang Keuangan Negara, UU 1/2004 tentang Perbendaharaan Negara, dan UU 15/2004 tentang Pemeriksaan Pengelolaan dan Tanggung Jawab Keuangan Negara, di bawah UUD 1945 Pasal 23–23E.",
    sections: [
      {
        title: "Siapa memegang apa",
        source: "UU 17/2003 Pasal 6; UU 1/2004 Pasal 7",
        rows: [
          ["Presiden", "Selaku kepala pemerintahan memegang kekuasaan pengelolaan keuangan negara"],
          ["Menteri Keuangan", "Pengelola fiskal dan wakil pemerintah dalam kepemilikan kekayaan negara yang dipisahkan; juga Bendahara Umum Negara"],
          ["Menteri/pimpinan lembaga", "Pengguna Anggaran/Pengguna Barang kementerian/lembaga yang dipimpinnya"],
          ["Gubernur/bupati/walikota", "Mengelola keuangan daerah dan mewakili pemerintah daerah dalam kepemilikan kekayaan daerah yang dipisahkan"],
        ],
      },
      {
        title: "APBN",
        source: "UU 17/2003 Pasal 4, 11, 12",
        points: [
          "Tahun anggaran: 1 Januari sampai 31 Desember.",
          "APBN terdiri atas anggaran pendapatan, anggaran belanja, dan pembiayaan.",
          "Pendapatan negara terdiri atas penerimaan pajak, penerimaan negara bukan pajak, dan hibah.",
          "Defisit dibatasi paling banyak 3% dari PDB, dan jumlah pinjaman paling banyak 60% dari PDB (Penjelasan Pasal 12 ayat (3)).",
        ],
      },
      {
        title: "Siklus dan tenggat",
        source: "UU 17/2003 Pasal 13, 15, 30; UU 1/2004 Pasal 55; UU 15/2004 Pasal 17",
        rows: [
          ["Pertengahan Mei", "Pemerintah menyampaikan pokok-pokok kebijakan fiskal dan kerangka ekonomi makro tahun berikutnya ke DPR"],
          ["Agustus", "RUU APBN beserta Nota Keuangan diajukan ke DPR"],
          [
            "2 bulan sebelum tahun anggaran",
            "Batas keputusan DPR atas RUU APBN. Bila DPR tidak menyetujui, pemerintah boleh membelanjakan paling tinggi sebesar APBN tahun sebelumnya",
          ],
          ["2 bulan setelah tahun anggaran", "Menteri/pimpinan lembaga menyampaikan laporan keuangannya ke Menteri Keuangan"],
          ["3 bulan setelah tahun anggaran", "Presiden menyampaikan laporan keuangan pemerintah pusat ke BPK"],
          ["2 bulan kemudian", "BPK menyelesaikan pemeriksaan dan menyampaikan laporan hasil pemeriksaan ke DPR dan DPD"],
          ["6 bulan setelah tahun anggaran", "Presiden menyampaikan RUU pertanggungjawaban pelaksanaan APBN ke DPR"],
        ],
      },
      {
        title: "Perbendaharaan dan kerugian negara",
        source: "UU 1/2004",
        points: [
          "Menteri Keuangan adalah Bendahara Umum Negara (Pasal 7).",
          "Pembayaran atas beban APBN tidak boleh dilakukan sebelum barang dan/atau jasa diterima (Pasal 21).",
          "Bendahara dilarang berdagang, memborong pekerjaan, atau menjual jasa, langsung maupun tidak langsung (Pasal 10).",
          "Kerugian negara dilaporkan ke menteri/pimpinan lembaga dan diberitahukan ke BPK paling lambat 7 hari kerja setelah diketahui (Pasal 60).",
          "Ganti kerugian bendahara ditetapkan BPK (Pasal 62); pegawai bukan bendahara oleh menteri/pimpinan lembaga/kepala daerah (Pasal 63).",
        ],
      },
      {
        title: "Pemeriksaan BPK",
        source: "UU 15/2004",
        points: [
          "Tiga jenis pemeriksaan: pemeriksaan keuangan, pemeriksaan kinerja, dan pemeriksaan dengan tujuan tertentu (Pasal 4).",
          "Opini atas laporan keuangan: wajar tanpa pengecualian, wajar dengan pengecualian, tidak wajar, dan tidak menyatakan pendapat (Penjelasan Pasal 16).",
          "Rekomendasi BPK wajib ditindaklanjuti; jawaban atau penjelasannya disampaikan paling lambat 60 hari setelah laporan hasil pemeriksaan diterima (Pasal 20).",
          "Laporan keuangan disusun sesuai Standar Akuntansi Pemerintahan yang ditetapkan dengan PP, kini PP 71/2010 yang berbasis akrual (UU 17/2003 Pasal 32).",
        ],
      },
      {
        title: "UUD 1945 tentang keuangan",
        rows: [
          ["Pasal 23", "APBN ditetapkan setiap tahun dengan UU. RAPBN diajukan Presiden, dibahas bersama DPR dengan pertimbangan DPD; bila DPR tidak menyetujui, pemerintah menjalankan APBN tahun lalu"],
          ["Pasal 23A", "Pajak dan pungutan lain yang bersifat memaksa diatur dengan UU"],
          ["Pasal 23B", "Macam dan harga mata uang ditetapkan dengan UU"],
          ["Pasal 23C", "Hal-hal lain mengenai keuangan negara diatur dengan UU"],
          ["Pasal 23D", "Bank sentral; susunan, kedudukan, kewenangan, tanggung jawab, dan independensinya diatur dengan UU"],
          ["Pasal 23E", "BPK yang bebas dan mandiri memeriksa pengelolaan dan tanggung jawab keuangan negara"],
        ],
      },
      {
        title: "Barang milik negara",
        source: "PP 27/2014 jo. PP 28/2020",
        rows: [
          [
            "Pemanfaatan",
            "Sewa · pinjam pakai · kerja sama pemanfaatan · bangun guna serah/bangun serah guna · kerja sama penyediaan infrastruktur · kerja sama terbatas untuk pembiayaan infrastruktur",
          ],
          ["Pemindahtanganan", "Penjualan · tukar-menukar · hibah · penyertaan modal pemerintah pusat"],
        ],
      },
    ],
  },

  wawasan: {
    intro: "Wawasan kebangsaan mencakup empat konsensus dasar berbangsa, UUD 1945, sistem peraturan, sejarah kemerdekaan, dan simbol negara.",
    sections: [
      {
        title: "Empat konsensus dasar",
        points: [
          "Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika.",
          "Bhinneka Tunggal Ika berasal dari kitab Sutasoma karya Mpu Tantular.",
          "Bentuk NKRI tidak dapat diubah (UUD 1945 Pasal 37 ayat (5)).",
        ],
      },
      {
        title: "Garuda Pancasila",
        source: "UU 24/2009",
        rows: [
          ["Bintang", "Sila 1 · Ketuhanan Yang Maha Esa"],
          ["Rantai", "Sila 2 · Kemanusiaan yang adil dan beradab"],
          ["Pohon beringin", "Sila 3 · Persatuan Indonesia"],
          ["Kepala banteng", "Sila 4 · Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan"],
          ["Padi dan kapas", "Sila 5 · Keadilan sosial bagi seluruh rakyat Indonesia"],
        ],
        points: [
          "Jumlah bulunya melambangkan 17 Agustus 1945: sayap 17, ekor 8, pangkal ekor 19, leher 45.",
          "Lambang negara dirancang Sultan Hamid II. Lagu kebangsaan Indonesia Raya diciptakan W.R. Supratman.",
        ],
      },
      {
        title: "Pasal kunci UUD 1945",
        text: "UUD 1945 diamandemen empat kali oleh MPR: 1999, 2000, 2001, dan 2002.",
        rows: [
          ["Pembukaan alinea 1", "Kemerdekaan ialah hak segala bangsa; penjajahan harus dihapuskan"],
          ["Pembukaan alinea 4", "Tujuan negara dan rumusan dasar negara Pancasila"],
          ["Pasal 1", "(1) Negara kesatuan berbentuk republik · (2) kedaulatan di tangan rakyat, dilaksanakan menurut UUD · (3) negara hukum"],
          ["Pasal 6A ayat (1)", "Presiden dan Wakil Presiden dipilih satu pasangan secara langsung oleh rakyat"],
          ["Pasal 7", "Masa jabatan 5 tahun; sesudahnya dapat dipilih kembali hanya untuk satu kali masa jabatan"],
          ["Pasal 20 ayat (1)", "DPR memegang kekuasaan membentuk undang-undang"],
          ["Pasal 22E", "Pemilu langsung, umum, bebas, rahasia, jujur, dan adil setiap lima tahun sekali"],
          ["Pasal 24A", "Mahkamah Agung: mengadili tingkat kasasi dan menguji peraturan di bawah UU terhadap UU"],
          ["Pasal 24B", "Komisi Yudisial mengusulkan pengangkatan hakim agung"],
          [
            "Pasal 24C",
            "Mahkamah Konstitusi: menguji UU terhadap UUD, sengketa kewenangan lembaga negara, pembubaran partai politik, perselisihan hasil pemilu, dan putusan atas pendapat DPR soal pelanggaran Presiden/Wakil Presiden",
          ],
          ["Pasal 27 ayat (3)", "Setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara"],
          ["Pasal 31 ayat (4)", "Anggaran pendidikan sekurang-kurangnya 20% dari APBN dan APBD"],
          ["Pasal 33 ayat (3)", "Bumi, air, dan kekayaan alam dikuasai negara untuk sebesar-besar kemakmuran rakyat"],
          ["Pasal 36", "Bahasa negara ialah bahasa Indonesia"],
        ],
      },
      {
        title: "Hierarki peraturan perundang-undangan",
        source: "UU 12/2011 Pasal 7 ayat (1)",
        rows: [
          ["1", "UUD 1945"],
          ["2", "Ketetapan MPR"],
          ["3", "Undang-Undang/Peraturan Pemerintah Pengganti Undang-Undang"],
          ["4", "Peraturan Pemerintah"],
          ["5", "Peraturan Presiden"],
          ["6", "Peraturan Daerah Provinsi"],
          ["7", "Peraturan Daerah Kabupaten/Kota"],
        ],
      },
      {
        title: "Tanggal penting",
        rows: [
          ["20 Mei 1908", "Budi Utomo berdiri; diperingati sebagai Hari Kebangkitan Nasional"],
          ["28 Oktober 1928", "Sumpah Pemuda di Kongres Pemuda II; Indonesia Raya pertama kali diperdengarkan"],
          ["29 Mei 1945", "Sidang pertama BPUPKI (ketua Radjiman Wedyodiningrat)"],
          ["1 Juni 1945", "Pidato Soekarno tentang Pancasila di sidang BPUPKI: Hari Lahir Pancasila"],
          ["22 Juni 1945", "Piagam Jakarta dirumuskan Panitia Sembilan yang diketuai Soekarno"],
          ["16 Agustus 1945", "Peristiwa Rengasdengklok"],
          ["17 Agustus 1945", "Proklamasi di Jalan Pegangsaan Timur 56; naskahnya diketik Sayuti Melik"],
          ["18 Agustus 1945", "PPKI (ketua Soekarno) mengesahkan UUD 1945 serta memilih Presiden dan Wakil Presiden"],
          ["19 Desember 1948", "Pemerintahan Darurat Republik Indonesia berdiri: Hari Bela Negara (Keppres 28/2006)"],
          ["27 Desember 1949", "Pengakuan kedaulatan hasil Konferensi Meja Bundar"],
          ["13 Desember 1957", "Deklarasi Djuanda tentang wilayah perairan Indonesia"],
          ["5 Juli 1959", "Dekrit Presiden: kembali ke UUD 1945"],
        ],
      },
      {
        title: "Wilayah negara kepulauan",
        points: [
          "Deklarasi Djuanda (1957) memperkenalkan konsep negara kepulauan: laut di antara pulau-pulau adalah bagian wilayah Indonesia.",
          "Konsep itu diakui Konvensi Hukum Laut PBB (UNCLOS 1982), yang diratifikasi dengan UU 17/1985.",
        ],
      },
    ],
  },

  kepribadian: {
    intro: "Tes kepribadian dan sikap kerja tidak punya jawaban benar yang bisa dihafal. Hasilnya dibaca dari pola jawabanmu secara keseluruhan.",
    sections: [
      {
        title: "Cara menjawab",
        points: [
          "Jawab jujur dan konsisten. Pernyataan yang mirip sering diulang dengan kalimat berbeda untuk melihat konsistensi.",
          "Bayangkan dirimu dalam situasi kerja sehari-hari, bukan versi ideal yang dibuat-buat.",
          "Jawaban pertama biasanya paling jujur; jangan terlalu lama di satu pernyataan.",
          "Hasilnya berupa rekomendasi, bukan skor: yang kamu butuhkan “Direkomendasikan”.",
        ],
      },
    ],
  },

  kecermatan: {
    intro: "Tes kecepatan dan ketelitian menguji fokus dalam waktu singkat. Format resminya dijelaskan di pengarahan dan simulasi panitia, jadi ikuti keduanya.",
    sections: [
      {
        title: "Persiapan",
        points: [
          "Ikuti simulasi resmi supaya tidak kaget dengan format dan tombolnya.",
          "Tidur cukup malam sebelumnya; tes ini sangat bergantung pada konsentrasi.",
          "Cari ritme yang stabil dari awal sampai akhir, jangan cepat di awal lalu kehabisan tenaga.",
          "Latih fokus dengan tugas sejenis, misalnya mencari angka atau huruf yang hilang dari deretan acak dalam waktu terbatas.",
        ],
      },
    ],
  },
};

/** Rough reading time at 180 words a minute, a careful pace for regulation text. */
export function readingMinutes(material: Material) {
  const words = [
    material.intro,
    ...material.sections.flatMap((section) => [section.title, section.text ?? "", ...(section.rows ?? []).flat(), ...(section.points ?? [])]),
  ]
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 180));
}

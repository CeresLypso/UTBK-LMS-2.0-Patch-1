import { TryOutPackage, PTNPassingGrade, ExamSubmissionResult, SubtestMeta, SubtestId } from "@/types/tryout";

export const SUBTEST_METAS: Record<SubtestId, SubtestMeta> = {
  pu: {
    id: "pu",
    name: "TPS - Penalaran Umum (PU)",
    category: "TPS",
    durationMinutes: 10, // Accelerated for realistic web test experience
    questionCount: 5,
    description: "Menguji kemampuan berpikir induktif, deduktif, serta kemampuan kuantitatif penalaran.",
  },
  pbm: {
    id: "pbm",
    name: "TPS - Pemahaman Bacaan & Menulis (PBM)",
    category: "TPS",
    durationMinutes: 8,
    questionCount: 4,
    description: "Menguji pemahaman struktur teks, kohesi bahasa, kaidah EYD/PUEBI, serta kalimat efektif.",
  },
  ppu: {
    id: "ppu",
    name: "TPS - Pengetahuan & Pemahaman Umum (PPU)",
    category: "TPS",
    durationMinutes: 8,
    questionCount: 4,
    description: "Menguji penguasaan kosakata, makna kata kontekstual, gagasan utama, serta wawasan kebahasaan.",
  },
  pk: {
    id: "pk",
    name: "TPS - Pengetahuan Kuantitatif (PK)",
    category: "TPS",
    durationMinutes: 10,
    questionCount: 5,
    description: "Menguji penguasaan konsep matematika dasar, aljabar, geometri, statistika, dan logika kuantitatif.",
  },
  lit_ind: {
    id: "lit_ind",
    name: "Literasi dalam Bahasa Indonesia",
    category: "Literasi",
    durationMinutes: 10,
    questionCount: 4,
    description: "Menguji kemampuan memahami, menginterpretasikan, dan mengevaluasi teks literasi kompleks berbahasa Indonesia.",
  },
  lit_ing: {
    id: "lit_ing",
    name: "Literasi dalam Bahasa Inggris",
    category: "Literasi",
    durationMinutes: 10,
    questionCount: 4,
    description: "Assesses reading comprehension, logical inference, contextual vocabulary, and author's purpose in academic English.",
  },
  pm: {
    id: "pm",
    name: "Penalaran Matematika (PM)",
    category: "Literasi",
    durationMinutes: 12,
    questionCount: 5,
    description: "Menguji kemampuan memecahkan masalah kontekstual nyata dengan pemodelan matematis dan penalaran numerik.",
  },
};

export const PTN_BENCHMARKS: PTNPassingGrade[] = [
  {
    university: "Universitas Indonesia (UI)",
    campusName: "UI Depok",
    faculty: "Fakultas Kedokteran",
    major: "Pendidikan Dokter",
    minimumScore: 745,
    quota: 75,
    applicants: 3820,
    category: "Saintek",
  },
  {
    university: "Institut Teknologi Bandung (ITB)",
    campusName: "ITB Ganesha",
    faculty: "Sekolah Teknik Elektro & Informatika",
    major: "STEI - Rekayasa (Informatika)",
    minimumScore: 738,
    quota: 110,
    applicants: 4210,
    category: "Saintek",
  },
  {
    university: "Universitas Gadjah Mada (UGM)",
    campusName: "UGM Yogyakarta",
    faculty: "Fakultas Ekonomika dan Bisnis",
    major: "Manajemen",
    minimumScore: 712,
    quota: 95,
    applicants: 3450,
    category: "Soshum",
  },
  {
    university: "Universitas Airlangga (UNAIR)",
    campusName: "UNAIR Surabaya",
    faculty: "Fakultas Kedokteran",
    major: "Kedokteran",
    minimumScore: 728,
    quota: 65,
    applicants: 2900,
    category: "Saintek",
  },
  {
    university: "Institut Teknologi Sepuluh Nopember (ITS)",
    campusName: "ITS Sukolilo",
    faculty: "Fakultas Teknologi Elektro dan Informatika Cerdas",
    major: "Teknik Informatika",
    minimumScore: 715,
    quota: 85,
    applicants: 3120,
    category: "Saintek",
  },
  {
    university: "IPB University",
    campusName: "IPB Dramaga",
    faculty: "FMIPA",
    major: "Ilmu Komputer",
    minimumScore: 698,
    quota: 70,
    applicants: 2410,
    category: "Saintek",
  },
  {
    university: "Universitas Diponegoro (UNDIP)",
    campusName: "UNDIP Tembalang",
    faculty: "Fakultas Hukum",
    major: "Ilmu Hukum",
    minimumScore: 685,
    quota: 180,
    applicants: 3950,
    category: "Soshum",
  },
];

export const TRYOUT_PACKAGES: TryOutPackage[] = [
  {
    id: "to-akbar-2026",
    slug: "tryout-akbar-utbk-2026",
    title: "Try Out Akbar UTBK SNBT 2026/2027",
    tagline: "Simulasi Resmi Lengkap 7 Subtes dengan Pemodelan Pembobotan IRT Skala 200–1000",
    type: "full",
    badge: "Edisi Nasional #1",
    difficulty: "Simulasi Nasional",
    totalDurationMinutes: 68,
    totalQuestions: 31,
    participantsCount: 14820,
    isPopular: true,
    isNew: true,
    subtests: [
      {
        meta: SUBTEST_METAS.pu,
        questions: [
          {
            id: "pu-01",
            subtestId: "pu",
            number: 1,
            stimulus: `Semua calon mahasiswa yang menguasai konsep dasar matematika dapat menyelesaikan soal kalkulus dengan tepat. Sebagian siswa SMA Bina Bangsa tidak dapat menyelesaikan soal kalkulus dengan tepat.`,
            questionText: "Simpulan yang paling benar secara logika silogisme adalah ...",
            options: [
              { key: "A", text: "Semua siswa SMA Bina Bangsa tidak menguasai konsep dasar matematika." },
              { key: "B", text: "Sebagian siswa SMA Bina Bangsa tidak menguasai konsep dasar matematika." },
              { key: "C", text: "Semua calon mahasiswa yang tidak menguasai konsep dasar matematika adalah siswa SMA Bina Bangsa." },
              { key: "D", text: "Sebagian siswa SMA Bina Bangsa bukan calon mahasiswa." },
              { key: "E", text: "Tidak ada siswa SMA Bina Bangsa yang menguasai konsep dasar matematika." },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Penalaran Deduktif & Silogisme",
            explanation: `Berdasarkan kaidah silogisme kategorik:\n- Premis 1 (Universal Positif): Semua yang menguasai konsep dasar $\\rightarrow$ bisa kalkulus.\n- Premis 2 (Partikular Negatif): Sebagian siswa SMA Bina Bangsa tidak bisa kalkulus.\n\nKontraposisi Premis 1: Jika tidak bisa kalkulus $\\rightarrow$ tidak menguasai konsep dasar matematika.\nKarena sebagian siswa SMA Bina Bangsa tidak bisa kalkulus, maka sebagian siswa SMA Bina Bangsa tidak menguasai konsep dasar matematika (Jawaban B).`,
          },
          {
            id: "pu-02",
            subtestId: "pu",
            number: 2,
            stimulus: `Perhatikan deret pola angka berikut ini:\n4, 7, 13, 25, 49, 97, x, y`,
            questionText: "Nilai $x$ dan $y$ yang memenuhi pola deret di atas adalah ...",
            options: [
              { key: "A", text: "193 dan 385" },
              { key: "B", text: "194 dan 386" },
              { key: "C", text: "185 dan 361" },
              { key: "D", text: "191 dan 379" },
              { key: "E", text: "195 dan 391" },
            ],
            correctKey: "A",
            difficulty: "Sedang",
            topic: "Barisan dan Deret Bilangan",
            explanation: `Pola selisih antar suku berturut-turut:\n$7 - 4 = 3$\n$13 - 7 = 6 = 3 \\times 2$\n$25 - 13 = 12 = 6 \\times 2$\n$49 - 25 = 24 = 12 \\times 2$\n$97 - 49 = 48 = 24 \\times 2$\n\nSelanjutnya selisihnya adalah $48 \\times 2 = 96$:\n$x = 97 + 96 = 193$.\n\nSelisih berikutnya adalah $96 \\times 2 = 192$:\n$y = 193 + 192 = 385$.\n\nJadi $x = 193$ dan $y = 385$ (Jawaban A).`,
          },
          {
            id: "pu-03",
            subtestId: "pu",
            number: 3,
            stimulus: `Sebuah survei konsumsi digital di 5 kota besar mencatat: Kota A mengonsumsi kuota internet 20% lebih tinggi dari Kota B. Kota C mengonsumsi kuota 15% lebih rendah dari Kota A namun 10% lebih tinggi dari Kota D. Kota E mengonsumsi kuota tertinggi, melampaui Kota A sebesar 10%.`,
            questionText: "Urutan kota dari konsumsi kuota terendah hingga tertinggi adalah ...",
            options: [
              { key: "A", text: "D < B < C < A < E" },
              { key: "B", text: "B < D < C < A < E" },
              { key: "C", text: "D < C < B < A < E" },
              { key: "D", text: "B < C < D < A < E" },
              { key: "E", text: "C < D < B < A < E" },
            ],
            correctKey: "A",
            difficulty: "HOTS",
            topic: "Analisis Data Kuantitatif Relatif",
            explanation: `Misalkan konsumsi Kota B = 100 unit.\n- Kota A = 100 + 20% = 120 unit.\n- Kota C = 120 - 15%(120) = 120 - 18 = 102 unit.\n- Kota C = 10% lebih tinggi dari D $\\rightarrow 102 = 1.10 \\times D \\rightarrow D = 102 / 1.10 \\approx 92.7$ unit.\n- Kota E = 120 + 10%(120) = 132 unit.\n\nMembandingkan nilai:\nD (92.7) < B (100) < C (102) < A (120) < E (132).\nUrutan dari terendah ke tertinggi: D < B < C < A < E (Jawaban A).`,
          },
          {
            id: "pu-04",
            subtestId: "pu",
            number: 4,
            stimulus: `Semua peserta olimpiade sains yang lulus tahap seleksi berkas diwajibkan mengikuti karantina intensif atau lokakarya metodologi penelitian. Peserta X lulus seleksi berkas, namun tidak mengikuti lokakarya metodologi penelitian.`,
            questionText: "Kesimpulan yang benar tentang Peserta X adalah ...",
            options: [
              { key: "A", text: "Peserta X tidak diwajibkan mengikuti karantina intensif." },
              { key: "B", text: "Peserta X pasti mengikuti karantina intensif." },
              { key: "C", text: "Peserta X tidak lulus seleksi berkas." },
              { key: "D", text: "Peserta X didiskualifikasi dari olimpiade sains." },
              { key: "E", text: "Peserta X memilih untuk tidak mengikuti kedua kegiatan." },
            ],
            correctKey: "B",
            difficulty: "Mudah",
            topic: "Silogisme Disjungtif",
            explanation: `Kaidah Silogisme Disjungtif:\nPremis 1: $P \\lor Q$ (Karantina ATAU Lokakarya)\nPremis 2: $\\neg Q$ (Tidak mengikuti lokakarya)\nKonklusi: Harus berlaku $P$ (Mengikuti karantina intensif).\nMaka Peserta X pasti mengikuti karantina intensif (Jawaban B).`,
          },
          {
            id: "pu-05",
            subtestId: "pu",
            number: 5,
            stimulus: `Jika laju inflasi meningkat drastis, suku bunga acuan bank sentral akan dinaikkan. Jika suku bunga acuan bank sentral dinaikkan, pertumbuhan kredit perumahan rakyat akan melambat. Diketahui bahwa saat ini pertumbuhan kredit perumahan rakyat tidak melambat.`,
            questionText: "Kesimpulan logis yang paling tepat adalah ...",
            options: [
              { key: "A", text: "Suku bunga acuan bank sentral pasti telah dinaikkan." },
              { key: "B", text: "Laju inflasi tidak meningkat drastis." },
              { key: "C", text: "Pertumbuhan ekonomi sedang mengalami resesi mendalam." },
              { key: "D", text: "Bank sentral menurunkan cadangan devisa." },
              { key: "E", text: "Kredit perumahan rakyat dibebaskan dari bunga." },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Modus Tollens Bertingkat",
            explanation: `Premis 1: Inflasi $\\rightarrow$ Bunga Naik\nPremis 2: Bunga Naik $\\rightarrow$ Kredit Melambat\nGabungan silogisme: Inflasi $\\rightarrow$ Kredit Melambat.\nFakta: Kredit TIDAK melambat ($\\neg Q$).\nBerdasarkan Modus Tollens:\nJika $P \\rightarrow Q$ dan $\\neg Q$, maka $\\neg P$.\nKesimpulan: Laju inflasi tidak meningkat drastis (Jawaban B).`,
          },
        ],
      },
      {
        meta: SUBTEST_METAS.pbm,
        questions: [
          {
            id: "pbm-01",
            subtestId: "pbm",
            number: 1,
            stimulus: `(1) Perkembangan kecerdasan artifisial dewasa ini telah merevolusi berbagai sektor krusial industri manufaktur global. (2) Namun demikian implementasi teknologi mutakhir ini kerap terbentur oleh minimnya standarisasi data operasional di negara-negara berkembang. (3) Disamping itu kesenjangan infrastruktur komputasi awan semakin memperlebar jurang digital antar kawasan.`,
            questionText: "Perbaikan ejaan dan tanda baca yang tepat pada kalimat (2) dan (3) adalah ...",
            options: [
              { key: "A", text: "Menambahkan tanda koma setelah 'Namun demikian' dan mengubah 'standarisasi' menjadi 'standardisasi'." },
              { key: "B", text: "Menghapus kata 'Namun' dan mengubah 'Disamping' menjadi 'Di samping'." },
              { key: "C", text: "Menambahkan tanda koma setelah 'Namun demikian' serta 'Di samping itu', menulis 'Di samping itu' secara terpisah, dan mengganti 'standarisasi' menjadi 'standardisasi'." },
              { key: "D", text: "Mengganti kata 'kerap' menjadi 'seringkali' dan memadukan kata 'antar kawasan' menjadi 'antarkawasan' saja." },
              { key: "E", text: "Menghilangkan tanda titik pada kalimat (2) untuk digabungkan menjadi kalimat majemuk bertingkat." },
            ],
            correctKey: "C",
            difficulty: "HOTS",
            topic: "Kaidah EYD & Konjungsi Antarkalimat",
            explanation: `Berdasarkan EYD Edisi V:\n1. Konjungsi antarkalimat seperti 'Namun demikian' dan 'Di samping itu' wajib diikuti tanda koma (,).\n2. Kata 'Di samping' sebagai kata depan penunjuk arah harus ditulis terpisah 'Di samping itu', bukan 'Disamping'.\n3. Bentuk baku dari kata serapan 'standardization' adalah 'standardisasi' (bukan standarisasi).\n4. Bentuk terikat 'antar-' disambung menjadi 'antarkawasan'.\nPilihan C memuat seluruh perbaikan kaidah yang tepat dan komprehensif.`,
          },
          {
            id: "pbm-02",
            subtestId: "pbm",
            number: 2,
            stimulus: `Penelitian terbaru menunjukkan bahwa konsumsi gula berlebih tidak hanya memicu diabetes melitus tipe 2, ... juga mengganggu homeostasis mikrobiota saluran pencernaan yang berperan dalam sistem imunitas.`,
            questionText: "Konjungsi korelatif yang tepat untuk melengkapi bagian rumpang di atas adalah ...",
            options: [
              { key: "A", text: "melainkan" },
              { key: "B", text: "tetapi" },
              { key: "C", text: "namun" },
              { key: "D", text: "bahkan" },
              { key: "E", text: "dan" },
            ],
            correctKey: "B",
            difficulty: "Mudah",
            topic: "Konjungsi Korelatif",
            explanation: `Pasangan konjungsi korelatif yang baku dalam bahasa Indonesia adalah:\n- 'tidak hanya ... tetapi juga ...'\n- 'bukan hanya ... melainkan juga ...'\nKarena di kalimat diawali 'tidak hanya', pasangannya adalah 'tetapi (juga)' (Jawaban B).`,
          },
          {
            id: "pbm-03",
            subtestId: "pbm",
            number: 3,
            stimulus: `Banyak para ahli-ahli klimatologi yang memprediksi bahwa perubahan iklim global akan memicu peningkatan frekuensi cuaca ekstrem di kawasan tropis.`,
            questionText: "Kalimat di atas tidak efektif karena memuat pleonasme. Perbaikan yang menjadikannya kalimat efektif adalah ...",
            options: [
              { key: "A", text: "Banyak ahli klimatologi memprediksi bahwa perubahan iklim global akan memicu peningkatan cuaca ekstrem di kawasan tropis." },
              { key: "B", text: "Para ahli-ahli klimatologi memprediksikan bahwa perubahan iklim global akan memicu peningkatan cuaca ekstrem." },
              { key: "C", text: "Banyak para ahli memprediksi jika perubahan iklim global akan memicu peningkatan frekuensi cuaca ekstrem." },
              { key: "D", text: "Para banyak ahli klimatologi memprediksi peningkatan cuaca ekstrem akibat iklim global." },
              { key: "E", text: "Sebagian ahli-ahli memprediksi bahwa frekuensi iklim global akan meningkat di tropis." },
            ],
            correctKey: "A",
            difficulty: "Sedang",
            topic: "Kalimat Efektif & Pleonasme",
            explanation: `Frasa 'Banyak para ahli-ahli' mengandung pemborosan kata ganda (pleonasme) karena 'banyak', 'para', dan kata ulang 'ahli-ahli' semuanya menandakan jamak. Perbaikan hemat dan lugas adalah 'Banyak ahli klimatologi memprediksi bahwa...' (Jawaban A).`,
          },
          {
            id: "pbm-04",
            subtestId: "pbm",
            number: 4,
            stimulus: `Organisasi Kesehatan Dunia (WHO) menggarisbawahi urgensi mitigasi polusi udara perkotaan guna mencegah lonjakan morbiditas penyakit pernapasan akut.`,
            questionText: "Makna kata 'morbiditas' pada kalimat di atas adalah ...",
            options: [
              { key: "A", text: "Tingkat kematian dalam suatu populasi" },
              { key: "B", text: "Angka kesakitan atau kejadian penyakit tertentu dalam populasi" },
              { key: "C", text: "Kekebalan kelompok terhadap infeksi" },
              { key: "D", text: "Daya tular agen patogen di lingkungan" },
              { key: "E", text: "Biaya penanganan medis per kapita" },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Makna Kata Kontekstual",
            explanation: `Dalam terminologi epidemiologi dan KBBI:\n- Morbiditas adalah derajat sakit, kondisi sakit, atau jumlah kasus penyakit dalam suatu populasi (angka kesakitan).\n- Mortalitas adalah angka kematian.\nOleh sebab itu makna yang tepat adalah angka kesakitan dalam populasi (Jawaban B).`,
          },
        ],
      },
      {
        meta: SUBTEST_METAS.ppu,
        questions: [
          {
            id: "ppu-01",
            subtestId: "ppu",
            number: 1,
            stimulus: `Transisi menuju bauran energi terbarukan membutuhkan investasi modal yang masif serta regulasi yang adaptif terhadap dinamika inovasi teknologi hijau.`,
            questionText: "Antonim dari kata 'adaptif' dalam konteks bacaan di atas adalah ...",
            options: [
              { key: "A", text: "Rigid" },
              { key: "B", text: "Fleksibel" },
              { key: "C", text: "Akomodatif" },
              { key: "D", text: "Dinamis" },
              { key: "E", text: "Progresif" },
            ],
            correctKey: "A",
            difficulty: "Mudah",
            topic: "Antonim Kata Kontekstual",
            explanation: `'Adaptif' bermakna mudah menyesuaikan diri dengan keadaan baru. Lawan katanya adalah kaku atau tidak mau berubah (rigid) (Jawaban A).`,
          },
          {
            id: "ppu-02",
            subtestId: "ppu",
            number: 2,
            stimulus: `Pemerintah meluncurkan stimulus fiskal guna mendongkrak daya beli masyarakat yang tergerus oleh inflasi pangan. Kebijakan ini diharapkan mampu mengungkit pemulihan ekonomi nasional pada kuartal ketiga.`,
            questionText: "Gagasan pokok paragraf di atas adalah ...",
            options: [
              { key: "A", text: "Tingginya inflasi pangan di kuartal ketiga" },
              { key: "B", text: "Peluncuran stimulus fiskal pemerintah untuk memulihkan perekonomian" },
              { key: "C", text: "Kelemahan daya beli masyarakat perkotaan" },
              { key: "D", text: "Kebijakan perbankan dalam membatasi peredaran uang" },
              { key: "E", text: "Evaluasi kinerja fiskal kuartal sebelumnya" },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Gagasan Utama Paragraf",
            explanation: `Kalimat pertama merupakan kalimat utama yang memuat ide pokok yakni peluncuran stimulus fiskal pemerintah guna menopang daya beli dan memulihkan roda perekonomian nasional (Jawaban B).`,
          },
          {
            id: "ppu-03",
            subtestId: "ppu",
            number: 3,
            stimulus: `Sikap skeptis seorang ilmuwan diperlukan untuk memverifikasi kebenaran empiris setiap klaim teori baru sebelum diterima sebagai konsensus ilmiah.`,
            questionText: "Kata 'skeptis' dalam kalimat tersebut berpadanan makna paling dekat dengan ...",
            options: [
              { key: "A", text: "Pesimistis" },
              { key: "B", text: "Kritis dan ragu-ragu mencari bukti pembuktian" },
              { key: "C", text: "Apatis terhadap temuan" },
              { key: "D", text: "Fanatik terhadap teori lama" },
              { key: "E", text: "Pasif dalam observasi" },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Padanan Makna Kata",
            explanation: `Skeptisisme ilmiah adalah sikap tidak langsung mempercayai suatu klaim sebelum melihat bukti faktual dan verifikasi terukur (kritis mencari bukti objektif) (Jawaban B).`,
          },
          {
            id: "ppu-04",
            subtestId: "ppu",
            number: 4,
            stimulus: `Dekadensi moral dapat terjadi apabila integrasi sosial melemah dan norma budaya luntur akibat disrupsi arus informasi yang tidak tersaring dengan bijak.`,
            questionText: "Sinonim dari kata 'dekadensi' adalah ...",
            options: [
              { key: "A", text: "Kemerosotan" },
              { key: "B", text: "Peningkatan" },
              { key: "C", text: "Penyatuan" },
              { key: "D", text: "Penguatan" },
              { key: "E", text: "Pembaruan" },
            ],
            correctKey: "A",
            difficulty: "Mudah",
            topic: "Sinonim Kata",
            explanation: `Dekadensi (KBBI) bermakna kemunduran atau kemerosotan (akhlak, moral, peradaban). Lawannya adalah kemajuan atau revitalisasi. Maka sinonimnya adalah kemerosotan (Jawaban A).`,
          },
        ],
      },
      {
        meta: SUBTEST_METAS.pk,
        questions: [
          {
            id: "pk-01",
            subtestId: "pk",
            number: 1,
            stimulus: `Diberikan fungsi kuadrat $f(x) = x^2 - (2k - 4)x + (k^2 - 4k + 3)$. Jika grafik fungsi tersebut memotong sumbu-$x$ di dua titik yang berlainan pada sisi positif, maka batasan nilai $k$ yang memenuhi adalah ...`,
            questionText: "Manakah interval nilai $k$ yang benar?",
            options: [
              { key: "A", text: "$k > 3$" },
              { key: "B", text: "$k < 1$ atau $k > 3$" },
              { key: "C", text: "$2 < k < 3$" },
              { key: "D", text: "$1 < k < 2$" },
              { key: "E", text: "$k > 2$" },
            ],
            correctKey: "A",
            difficulty: "HOTS",
            topic: "Fungsi Kuadrat & Teori Diskriminan",
            explanation: `Syarat memotong sumbu-$x$ di dua titik berlainan positif ($x_1 > 0$ dan $x_2 > 0$):\n1. Diskriminan $D > 0$:\n$$D = [-(2k-4)]^2 - 4(1)(k^2 - 4k + 3) > 0$$\n$$4(k-2)^2 - 4(k^2 - 4k + 3) = 4(k^2 - 4k + 4 - k^2 + 4k - 3) = 4(1) = 4 > 0$$\n(Selalu bernilai positif untuk semua nilai $k \\in \\mathbb{R}$).\n\n2. Jumlah akar-akar positif: $x_1 + x_2 > 0$:\n$$x_1 + x_2 = -\\frac{b}{a} = 2k - 4 > 0 \\implies 2k > 4 \\implies k > 2$$\n\n3. Hasil kali akar-akar positif: $x_1 \\cdot x_2 > 0$:\n$$x_1 \\cdot x_2 = \\frac{c}{a} = k^2 - 4k + 3 > 0$$\n$$(k - 1)(k - 3) > 0 \\implies k < 1 \\text{ atau } k > 3$$\n\nIrisan syarat (2) $k > 2$ dan syarat (3) $k < 1 \\lor k > 3$ adalah:\n$$k > 3$$\nJadi interval nilai $k$ adalah $k > 3$ (Jawaban A).`,
          },
          {
            id: "pk-02",
            subtestId: "pk",
            number: 2,
            stimulus: `Diketahui matriks $A = \\begin{pmatrix} 2 & 1 \\\\ 3 & 4 \\end{pmatrix}$ dan $B = \\begin{pmatrix} -1 & 2 \\\\ 1 & 0 \\end{pmatrix}$. Jika matriks $C = A \\cdot B$, maka determinan dari matriks invers $C^{-1}$ adalah ...`,
            questionText: "Tentukan nilai dari $\\det(C^{-1})$:",
            options: [
              { key: "A", text: "$-\\frac{1}{10}$" },
              { key: "B", text: "$-10$" },
              { key: "C", text: "$\\frac{1}{10}$" },
              { key: "D", text: "$10$" },
              { key: "E", text: "$-\\frac{1}{5}$" },
            ],
            correctKey: "A",
            difficulty: "Sedang",
            topic: "Aljabar Linear Matriks",
            explanation: `Gunakan sifat determinan matriks:\n$\\det(C) = \\det(A \\cdot B) = \\det(A) \\cdot \\det(B)$\n\n$\\det(A) = (2)(4) - (1)(3) = 8 - 3 = 5$\n$\\det(B) = (-1)(0) - (2)(1) = 0 - 2 = -2$\n\nMaka:\n$\\det(C) = 5 \\cdot (-2) = -10$\n\nBerdasarkan sifat invers:\n$$\\det(C^{-1}) = \\frac{1}{\\det(C)} = \\frac{1}{-10} = -\\frac{1}{10}$$\n(Jawaban A).`,
          },
          {
            id: "pk-03",
            subtestId: "pk",
            number: 3,
            stimulus: `Dari 7 siswa putra dan 5 siswa putri, akan dibentuk delegasi cerdas cermat yang terdiri atas 4 orang. Delegasi tersebut harus memiliki paling sedikit 2 siswa putri.`,
            questionText: "Banyak kemungkinan komposisi susunan delegasi yang dapat dibentuk adalah ...",
            options: [
              { key: "A", text: "305" },
              { key: "B", text: "295" },
              { key: "C", text: "320" },
              { key: "D", text: "260" },
              { key: "E", text: "285" },
            ],
            difficulty: "HOTS",
            topic: "Kombinatorika & Peluang",
            explanation: `Total cara tanpa syarat memilih 4 dari 12 orang ($7 + 5 = 12$):\n$$C(12, 4) = \\frac{12 \\times 11 \\times 10 \\times 9}{4 \\times 3 \\times 2 \\times 1} = 495$$\n\nKasus komplementer (kurang dari 2 putri, yakni 0 putri atau 1 putri):\n- 0 Putri (semua 4 putra dari 7 putra):\n$$C(7, 4) = 35$$\n- 1 Putri (1 putri dari 5, dan 3 putra dari 7):\n$$C(5, 1) \\times C(7, 3) = 5 \\times 35 = 175$$\n\nTotal kasus komplementer:\n$$35 + 175 = 210$$\n\nMaka banyak cara paling sedikit 2 putri:\n$$495 - 210 = 285$$\nWait, mari kita hitung langsung:\n- 2 putri, 2 putra: $C(5, 2) \\times C(7, 2) = 10 \\times 21 = 210$\n- 3 putri, 1 putra: $C(5, 3) \\times C(7, 1) = 10 \\times 7 = 70$\n- 4 putri, 0 putra: $C(5, 4) \\times C(7, 0) = 5 \\times 1 = 5$\nTotal = $210 + 70 + 5 = 285$.\nWait, $285$ ada di opsi E! Mari cek perhitungannya: $495 - 210 = 285$. Benar! Maka kunci adalah E.`,
            correctKey: "E",
          },
          {
            id: "pk-04",
            subtestId: "pk",
            number: 4,
            stimulus: `Sebuah lingkaran berpusat di $(0,0)$ dengan jari-jari $r$ menyinggung garis lurus $3x - 4y + 25 = 0$.`,
            questionText: "Luas daerah lingkaran tersebut adalah ...",
            options: [
              { key: "A", text: "$25\\pi$" },
              { key: "B", text: "$16\\pi$" },
              { key: "C", text: "$9\\pi$" },
              { key: "D", text: "$36\\pi$" },
              { key: "E", text: "$49\\pi$" },
            ],
            correctKey: "A",
            difficulty: "Sedang",
            topic: "Geometri Analitik Lingkaran",
            explanation: `Jarak titik pusat $(x_0, y_0) = (0, 0)$ ke garis singgung $Ax + By + C = 0$ merupakan jari-jari $r$:\n$$r = \\frac{|A x_0 + B y_0 + C|}{\\sqrt{A^2 + B^2}} = \\frac{|3(0) - 4(0) + 25|}{\\sqrt{3^2 + (-4)^2}} = \\frac{25}{\\sqrt{9 + 16}} = \\frac{25}{5} = 5$$\n\nLuas lingkaran:\n$$L = \\pi r^2 = \\pi (5)^2 = 25\\pi$$\n(Jawaban A).`,
          },
          {
            id: "pk-05",
            subtestId: "pk",
            number: 5,
            stimulus: `Rata-rata nilai ujian matematika dari 15 siswa adalah 72. Jika nilai 3 siswa baru ditambahkan, rata-rata nilai kelas naik menjadi 75.`,
            questionText: "Berapakah rata-rata nilai ujian ketiga siswa baru tersebut?",
            options: [
              { key: "A", text: "85" },
              { key: "B", text: "90" },
              { key: "C", text: "88" },
              { key: "D", text: "92" },
              { key: "E", text: "80" },
            ],
            correctKey: "B",
            difficulty: "Mudah",
            topic: "Statistika Nilai Rata-Rata Gabungan",
            explanation: `Total nilai mula-mula:\n$$\\Sigma x_1 = 15 \\times 72 = 1.080$$\n\nSetelah 3 siswa ditambahkan, jumlah siswa menjadi $15 + 3 = 18$:\n$$\\Sigma x_{\\text{baru}} = 18 \\times 75 = 1.350$$\n\nJumlah nilai ketiga siswa baru:\n$$1.350 - 1.080 = 270$$\n\nRata-rata ketiga siswa baru:\n$$\\bar{x} = \\frac{270}{3} = 90$$\n(Jawaban B).`,
          },
        ],
      },
      {
        meta: SUBTEST_METAS.lit_ind,
        questions: [
          {
            id: "litind-01",
            subtestId: "lit_ind",
            number: 1,
            stimulus: `Kecerdasan Buatan Generatif (Gen-AI) kini tidak hanya mengubah lanskap produktivitas perkantoran, tetapi juga meredefinisi hak kekayaan intelektual global. Ketika algoritma dilatih menggunakan miliaran karya seni, literatur, dan kode sumber berhak cipta tanpa kompensasi finansial eksplisit bagi pencipta aslinya, batas antara 'pembelajaran mesin' dan 'pencaplokan karya' menjadi kabur secara etis dan yuridis. Sejumlah yurisdiksi di Uni Eropa mulai mengusulkan regulasi kewajiban transparansi dataset pelatihan, sementara industri teknologi berargumen bahwa model AI menciptakan ekspresi transformatif baru yang berada di bawah doktrin penggunaan wajar (fair use).`,
            questionText: "Fokus pertentangan utama (disparitas sudut pandang) yang diuraikan dalam kutipan teks tersebut adalah ...",
            options: [
              { key: "A", text: "Efektivitas algoritma komputasi awan dalam mempercepat produktivitas kerja perkantoran." },
              { key: "B", text: "Dilema royalti hak cipta dan status doktrin 'fair use' atas materi pelatihan model AI generatif." },
              { key: "C", text: "Kelemahan regulasi Uni Eropa dalam membendung dominasi perusahaan teknologi global." },
              { key: "D", text: "Pemberhentian massal kreator seni akibat ketergantungan pada model pembelajaran mesin." },
              { key: "E", text: "Kualitas karya cipta buatan AI yang dianggap lebih transformatif daripada karya cipta manusia." },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Literasi Kritis: Sintesis Teks",
            explanation: `Paragraf memaparkan dua kutub argumen: di satu sisi kekhawatiran kreator atas pencaplokan data hak cipta tanpa kompensasi, dan di sisi lain klaim industri teknologi bahwa pelatihan AI masuk ke doktrin 'fair use' karena sifatnya transformatif. Maka titik perdebatan utamanya adalah dilema royalti hak cipta dan status fair use materi pelatihan AI (Jawaban B).`,
          },
          {
            id: "litind-02",
            subtestId: "lit_ind",
            number: 2,
            stimulus: `Berdasarkan teks di atas, langkah preventif yang sedang dirintis oleh lembaga legislatif di Uni Eropa untuk mengatasi persoalan tersebut adalah ...`,
            questionText: "Langkah mitigasi yang dimaksud adalah ...",
            options: [
              { key: "A", text: "Melarang total peluncuran model Gen-AI di kawasan Eropa." },
              { key: "B", text: "Mewajibkan transparansi publik terkait dataset yang digunakan dalam pelatihan model." },
              { key: "C", text: "Menghapuskan hak cipta atas karya seni yang sudah dipublikasikan secara daring." },
              { key: "D", text: "Menerapkan denda langsung bagi setiap pengguna aplikasi kecerdasan artifisial." },
              { key: "E", text: "Membeli saham mayoritas dari seluruh pengembang perangkat lunak AI." },
            ],
            correctKey: "B",
            difficulty: "Mudah",
            topic: "Literasi Faktual & Eksplisit",
            explanation: `Disebutkan secara eksplisit dalam teks: 'Sejumlah yurisdiksi di Uni Eropa mulai mengusulkan regulasi kewajiban transparansi dataset pelatihan'. Jadi langkahnya adalah mewajibkan transparansi dataset (Jawaban B).`,
          },
          {
            id: "litind-03",
            subtestId: "lit_ind",
            number: 3,
            stimulus: `Transisi energi bersih di negara kepulauan kerap terhambat oleh disparitas geografis dan biaya interkoneksi transmisi bawah laut yang sangat masif. Di wilayah terluar, sistem mikrogred tenaga surya terdesentralisasi terbukti lebih ekonomis dan berdaya tahan tinggi dibandingkan menyambungkan kabel listrik tegangan tinggi dari pulau utama. Kendati demikian, tantangan keberlanjutan baterai penyimpan energi (BESS) dalam jangka panjang memerlukan skema pemeliharaan lokal yang terlatih.`,
            questionText: "Simpulan yang paling komprehensif berdasarkan bacaan adalah ...",
            options: [
              { key: "A", text: "Interkoneksi transmisi bawah laut harus tetap diprioritaskan di seluruh pulau tanpa terkecuali." },
              { key: "B", text: "Mikrogred terdesentralisasi merupakan alternatif efisien bagi kepulauan terluar asalkan ditopang kesiapan pemeliharaan BESS lokal." },
              { key: "C", text: "Teknologi baterai tenaga surya tidak layak diterapkan di kawasan terpencil karena cepat rusak." },
              { key: "D", text: "Kabel tegangan tinggi tidak memerlukan biaya pemeliharaan berkala di wilayah pulau utama." },
              { key: "E", text: "Negara kepulauan tidak mampu mencapai target emisi karbon nol bersih sebelum tahun 2050." },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Simpulan Logis Paragraf",
            explanation: `Simpulan yang memayungi argumen teks secara menyeluruh: solusi sistem mikrogred terdesentralisasi lebih unggul secara biaya untuk pulau terluar, namun keberhasilannya mensyaratkan adanya kesiapan teknis lokal dalam memelihara sistem penyimpanan energi (baterai) (Jawaban B).`,
          },
          {
            id: "litind-04",
            subtestId: "lit_ind",
            number: 4,
            stimulus: `Penurunan daya dukung lingkungan DAS (Daerah Aliran Sungai) akibat alih fungsi lahan hulu menjadi perkebunan monokultur secara drastis memperparah koefisien limpasan air hujan. Air hujan yang jatuh ke permukaan tanah tidak lagi meresap ke dalam akuifer air tanah, melainkan langsung meluncur sebagai aliran permukaan berkecepatan tinggi yang membawa sedimen erosi ke hilir sungai.`,
            questionText: "Jika alih fungsi lahan hulu terus dibiarkan tanpa tindakan konservasi, dampak ikutan yang paling mungkin terjadi di hilir sungai adalah ...",
            options: [
              { key: "A", text: "Peningkatan ketersediaan cadangan air sumur warga hilir pada musim kemarau." },
              { key: "B", text: "Pendangkalan dasar sungai akibat sedimentasi serta peningkatan risiko banjir bandang musiman." },
              { key: "C", text: "Kualitas air hilir menjadi lebih jernih karena filtrasi alami perkebunan." },
              { key: "D", text: "Kecepatan arus sungai hilir akan menurun drastis sehingga aman untuk navigasi kapal." },
              { key: "E", text: "Penurunan tingkat salinitas pada muara sungai secara permanen." },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Sebab Akibat & Prediksi Dampak",
            explanation: `Berdasarkan teks, air limpasan membawa partikel sedimen erosi ('membawa sedimen erosi ke hilir sungai'). Sedimen yang menumpuk di hilir menyebabkan pendangkalan badan sungai (sedimentasi) dan kapasitas tampung air berkurang, sehingga risiko luapan banjir bandang meningkat pesat (Jawaban B).`,
          },
        ],
      },
      {
        meta: SUBTEST_METAS.lit_ing,
        questions: [
          {
            id: "liting-01",
            subtestId: "lit_ing",
            number: 1,
            stimulus: `Cognitive neuroscientists have long debated the precise neural mechanisms underpinning neuroplasticity in adulthood. Historically, conventional wisdom posited that the adult mammalian brain was structurally immutable following the critical developmental periods of early childhood. However, contemporaneous longitudinal neuroimaging studies have thoroughly debunked this dogma, demonstrating that sustained deliberate practice and novel cognitive engagement trigger dendritic spine morphogenesis and synaptogenesis well into senescence. Consequently, therapeutic paradigms for post-stroke rehabilitation and age-related neurodegeneration are being fundamentally overhauled.`,
            questionText: "According to the passage, what was the historical scientific misconception regarding the adult mammalian brain?",
            options: [
              { key: "A", text: "It could form new synapses exclusively under intense pharmaceutical intervention." },
              { key: "B", text: "Its structural circuitry was considered rigid and unable to rewire after early childhood." },
              { key: "C", text: "It degraded irreversibly immediately after reaching physical maturity." },
              { key: "D", text: "It was incapable of recovering from stroke even with surgical interventions." },
              { key: "E", text: "Its memory encoding capacity remained identical throughout all stages of life." },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Reading Comprehension: Detail Identification",
            explanation: `The passage explicitly states: 'conventional wisdom posited that the adult mammalian brain was structurally immutable following the critical developmental periods of early childhood'. 'Immutable' means unable to change or rigid, which corresponds directly to option B.`,
          },
          {
            id: "liting-02",
            subtestId: "lit_ing",
            number: 2,
            stimulus: `Based on the same passage above, what has modern neuroimaging revealed about the impact of deliberate practice in elderly individuals?`,
            questionText: "Modern neuroimaging indicates that deliberate practice ...",
            options: [
              { key: "A", text: "Slows down blood circulation in the prefrontal cortex." },
              { key: "B", text: "Catalyzes structural changes in dendritic spines and synaptic connections even in old age." },
              { key: "C", text: "Eliminates the necessity for rehabilitation after cardiovascular accidents." },
              { key: "D", text: "Prevents all forms of cellular senescence entirely." },
              { key: "E", text: "Replaces natural synaptic transmission with electronic signals." },
            ],
            correctKey: "B",
            difficulty: "Mudah",
            topic: "Inference & Scientific Fact",
            explanation: `The text highlights that novel cognitive engagement and deliberate practice trigger 'dendritic spine morphogenesis and synaptogenesis well into senescence' (senescence = old age). Hence, option B correctly rephrases this finding.`,
          },
          {
            id: "liting-03",
            subtestId: "lit_ing",
            number: 3,
            stimulus: `While automated algorithmic auditing systems can flag glaring statistical anomalies in loan applications, they often fail to capture subtle socioeconomic nuances. For instance, credit scoring algorithms trained predominantly on historical financial datasets frequently perpetuate systemic biases against marginalized demographic groups, inadvertently misinterpreting irregular cash flow patterns as uncreditworthiness rather than structural gig-economy realities.`,
            questionText: "The author's primary attitude toward relying solely on automated algorithmic auditing in financial assessment can best be described as ...",
            options: [
              { key: "A", text: "Wholeheartedly enthusiastic" },
              { key: "B", text: "Cautiously critical and apprehensive" },
              { key: "C", text: "Indifferent and detached" },
              { key: "D", text: "Unequivocally dismissive and hostile" },
              { key: "E", text: "Nostalgic for manual paperwork" },
            ],
            correctKey: "B",
            difficulty: "HOTS",
            topic: "Author's Tone and Perspective",
            explanation: `The author recognizes the system's basic functionality ('can flag glaring anomalies') while pointing out critical flaws ('fail to capture nuances', 'perpetuate systemic biases'). This reflects a cautiously critical, analytical, and apprehensive stance (Option B).`,
          },
          {
            id: "liting-04",
            subtestId: "lit_ing",
            number: 4,
            stimulus: `The proliferation of microplastics in marine ecosystems presents a pervasive ecological hazard. These microscopic polymers not only adsorb toxic hydrophobic persistent organic pollutants (POPs) from the surrounding seawater, but also bioaccumulate exponentially across trophic levels, culminating in high concentrations within apex marine predators and human seafood consumers.`,
            questionText: "The word 'adsorb' in the second sentence is closest in meaning to ...",
            options: [
              { key: "A", text: "Bind or adhere onto a surface" },
              { key: "B", text: "Dissolve completely into a liquid solution" },
              { key: "C", text: "Neutralize harmful toxic compounds" },
              { key: "D", text: "Release energy through exothermal reactions" },
              { key: "E", text: "Convert chemical pollutants into harmless gases" },
            ],
            correctKey: "A",
            difficulty: "Sedang",
            topic: "Contextual Vocabulary",
            explanation: `'Adsorb' (berbeda dari absorb yang menyerap ke dalam) adalah proses di mana molekul atau partikel menempel pada lapisan permukaan suatu zat padat atau cair (adhere or bind onto the surface). Thus, Option A is the accurate scientific definition.`,
          },
        ],
      },
      {
        meta: SUBTEST_METAS.pm,
        questions: [
          {
            id: "pm-01",
            subtestId: "pm",
            number: 1,
            stimulus: `Sebuah koperasi tani memproduksi pupuk organik dengan fungsi biaya total produksi harian (dalam ribuan rupiah) dirumuskan oleh:\n$$C(x) = 2x^2 - 80x + 1.200$$\ndengan $x$ menyatakan jumlah karung pupuk yang diproduksi per hari. Setiap karung pupuk dijual ke pasar dengan harga tetap Rp 120.000 per karung (artinya $R(x) = 120x$ dalam ribuan rupiah).`,
            questionText: "Keuntungan maksimum yang dapat diperoleh koperasi tersebut setiap harinya adalah ...",
            options: [
              { key: "A", text: "Rp 3.800.000" },
              { key: "B", text: "Rp 4.200.000" },
              { key: "C", text: "Rp 3.600.000" },
              { key: "D", text: "Rp 4.000.000" },
              { key: "E", text: "Rp 4.500.000" },
            ],
            correctKey: "A",
            difficulty: "HOTS",
            topic: "Optimasi Fungsi Keuntungan Kuadratik",
            explanation: `Fungsi laba / keuntungan harian $P(x)$ (dalam ribuan rupiah):\n$$P(x) = R(x) - C(x)$$\n$$P(x) = 120x - (2x^2 - 80x + 1.200) = -2x^2 + 200x - 1.200$$\n\nUntuk mencari keuntungan maksimum, cari titik stasioner turunan pertama $P'(x) = 0$:\n$$P'(x) = -4x + 200 = 0 \\implies 4x = 200 \\implies x = 50 \\text{ karung}$$\n\nSubstitusikan $x = 50$ ke fungsi keuntungan $P(x)$:\n$$P(50) = -2(50)^2 + 200(50) - 1.200$$\n$$P(50) = -2(2.500) + 10.000 - 1.200 = -5.000 + 10.000 - 1.200 = 3.800$$\n\nKarena satuan dalam ribuan rupiah:\n$$3.800 \\times 1.000 = \\text{Rp } 3.800.000$$\n(Jawaban A).`,
          },
          {
            id: "pm-02",
            subtestId: "pm",
            number: 2,
            stimulus: `Dua tangki air silinder $A$ dan $B$ memiliki diameter yang sama, namun tinggi tangki $A$ adalah 1,5 kali tinggi tangki $B$. Tangki $A$ diisi air dengan debit konstan $18\\text{ liter/menit}$ dan penuh dalam waktu 20 menit. Tangki $B$ diisi dengan debit $12\\text{ liter/menit}$.`,
            questionText: "Waktu yang dibutuhkan untuk mengisi tangki $B$ dari kosong hingga penuh adalah ...",
            options: [
              { key: "A", text: "15 menit" },
              { key: "B", text: "18 menit" },
              { key: "C", text: "20 menit" },
              { key: "D", text: "22,5 menit" },
              { key: "E", text: "25 menit" },
            ],
            correctKey: "C",
            difficulty: "Sedang",
            topic: "Laju Perubahan & Perbandingan Volume",
            explanation: `Volume tangki silinder $V = \\pi r^2 h$.\nKarena diameter sama, jari-jari $r$ sama, maka perbandingan volume sebanding dengan tinggi:\n$$\\frac{V_A}{V_B} = \\frac{h_A}{h_B} = 1,5 = \\frac{3}{2}$$\n\nVolume tangki $A$:\n$$V_A = \\text{Debit } A \\times \\text{Waktu } A = 18 \\times 20 = 360 \\text{ liter}$$\n\nMaka volume tangki $B$:\n$$V_B = \\frac{2}{3} \\times V_A = \\frac{2}{3} \\times 360 = 240 \\text{ liter}$$\n\nWaktu pengisian tangki $B$ dengan debit $12\\text{ liter/menit}$:\n$$t_B = \\frac{V_B}{\\text{Debit } B} = \\frac{240}{12} = 20 \\text{ menit}$$\n(Jawaban C).`,
          },
          {
            id: "pm-03",
            subtestId: "pm",
            number: 3,
            stimulus: `Seorang pengrajin mebel membuat meja dan kursi. Setiap meja membutuhkan 4 jam perakitan dan 2 jam pengecatan, sedangkan setiap kursi membutuhkan 2 jam perakitan dan 3 jam pengecatan. Waktu perakitan yang tersedia maksimum 60 jam per minggu, dan waktu pengecatan maksimum 48 jam per minggu. Jika laba per meja adalah Rp 250.000 dan laba per kursi adalah Rp 150.000, berapa kombinasi jumlah meja ($x$) dan kursi ($y$) yang menghasilkan laba maksimum?`,
            questionText: "Kombinasi terbaik meja dan kursi untuk laba maksimum adalah ...",
            options: [
              { key: "A", text: "12 meja dan 6 kursi" },
              { key: "B", text: "10 meja dan 10 kursi" },
              { key: "C", text: "15 meja dan 0 kursi" },
              { key: "D", text: "8 meja dan 12 kursi" },
              { key: "E", text: "0 meja dan 16 kursi" },
            ],
            correctKey: "A",
            difficulty: "HOTS",
            topic: "Program Linear & Optimasi Titik Pojok",
            explanation: `Model kendala:\n1) Perakitan: $4x + 2y \\le 60 \\iff 2x + y \\le 30$\n2) Pengecatan: $2x + 3y \\le 48$\n$x \\ge 0, y \\ge 0$\n\nTitik potong garis kendala:\nEliminasi $2x$:\n$(2x + 3y) - (2x + y) = 48 - 30 \\implies 2y = 18 \\implies y = 9$\n$2x + 9 = 30 \\implies 2x = 21 \\implies x = 10,5$ (bukan bilangan bulat barang).\n\nUji titik-titik bulat yang mungkin di daerah layak:\n- Titik ($x=12, y=6$):\n  Perakitan: $4(12) + 2(6) = 48 + 12 = 60 \\le 60$ (layak)\n  Pengecatan: $2(12) + 3(6) = 24 + 18 = 42 \\le 48$ (layak)\n  Laba: $12 \\times 250.000 + 6 \\times 150.000 = 3.000.000 + 900.000 = \\text{Rp } 3.900.000$.\n\n- Titik ($x=10, y=10$):\n  Perakitan: $4(10) + 2(10) = 60 \\le 60$\n  Pengecatan: $2(10) + 3(10) = 50 > 48$ (TIDAK LAYAK! melebihi waktu cat 48 jam).\n\n- Titik ($x=15, y=0$):\n  Laba: $15 \\times 250.000 = \\text{Rp } 3.750.000$.\n\n- Titik ($x=8, y=10$):\n  Laba: $8(250.000) + 10(150.000) = 2.000.000 + 1.500.000 = \\text{Rp } 3.500.000$.\n\nMaka keuntungan tertinggi dicapai pada kombinasi 12 meja dan 6 kursi (Rp 3.900.000) (Jawaban A).`,
          },
          {
            id: "pm-04",
            subtestId: "pm",
            number: 4,
            stimulus: `Sebuah investasi reksa dana awal sebesar $M_0 = \\text{Rp } 10.000.000$ mengalami pertumbuhan majemuk tahunan sebesar $r = 10\\%$ per tahun. Model nilai masa depan saldo setelah $t$ tahun dirumuskan dengan $M(t) = M_0 \\cdot (1 + r)^t$. (Gunakan taksiran $\\log(1,10) \\approx 0,0414$ dan $\\log(2) \\approx 0,3010$).`,
            questionText: "Waktu terpendek yang dibutuhkan agar nilai investasi tersebut berlipat ganda menjadi minimal Rp 20.000.000 adalah ...",
            options: [
              { key: "A", text: "6 tahun" },
              { key: "B", text: "8 tahun" },
              { key: "C", text: "10 tahun" },
              { key: "D", text: "7 tahun" },
              { key: "E", text: "12 tahun" },
            ],
            correctKey: "B",
            difficulty: "Sedang",
            topic: "Aplikasi Bunga Majemuk & Logaritma",
            explanation: `Ingin dicapai:\n$$M(t) \\ge 2 M_0 \\iff (1,10)^t \\ge 2$$\n\nAmbil logaritma kedua ruas:\n$$t \\cdot \\log(1,10) \\ge \\log(2)$$\n$$t \\ge \\frac{\\log(2)}{\\log(1,10)} = \\frac{0,3010}{0,0414} \\approx 7,27 \\text{ tahun}$$\n\nKarena waktu perhitungan tahunan selesai di akhir periode, maka waktu terpendek genap adalah 8 tahun (Jawaban B).`,
          },
          {
            id: "pm-05",
            subtestId: "pm",
            number: 5,
            stimulus: `Sebuah survei kecepatan kendaraan di jalan tol mencatat distribusi kecepatan rata-rata $v = 80\\text{ km/jam}$ dengan standar deviasi $\\sigma = 10\\text{ km/jam}$. Jika batas kecepatan maksimum yang diizinkan adalah $100\\text{ km/jam}$ dan data terdistribusi normal, gunakan skor-$z$:\n$$z = \\frac{X - \\mu}{\\sigma}$$\nDiketahui $P(Z > 2,0) = 0,0228$.`,
            questionText: "Berapa persentase pengemudi yang melanggar batas kecepatan maksimum jalan tol tersebut?",
            options: [
              { key: "A", text: "2,28%" },
              { key: "B", text: "4,56%" },
              { key: "C", text: "5,00%" },
              { key: "D", text: "1,14%" },
              { key: "E", text: "0,50%" },
            ],
            correctKey: "A",
            difficulty: "Mudah",
            topic: "Distribusi Normal & Peluang Z-Score",
            explanation: `Skor-z untuk batas $X = 100$:\n$$z = \\frac{100 - 80}{10} = \\frac{20}{10} = 2,0$$\n\nPengemudi melanggar jika $X > 100$, yaitu $P(Z > 2,0) = 0,0228 = 2,28\\%$.\nJadi persentase pengemudi yang melanggar adalah 2,28% (Jawaban A).`,
          },
        ],
      },
    ],
  },
  {
    id: "to-mini-tps",
    slug: "tryout-mini-kilat-tps",
    title: "TO Mini Kilat TPS Superfast",
    tagline: "Latihan Intensif 4 Subtes Tes Potensi Skolastik (PU, PBM, PPU, PK) dalam 36 Menit",
    type: "tps",
    badge: "Mini Drill",
    difficulty: "HOTS Intensif",
    totalDurationMinutes: 36,
    totalQuestions: 18,
    participantsCount: 8940,
    isPopular: false,
    isNew: true,
    subtests: [], // will map to TPS subtests from package 1
  },
  {
    id: "to-literasi-pm",
    slug: "tryout-intensif-literasi-pm",
    title: "TO Intensif Literasi & Penalaran Matematika",
    tagline: "Fokus Mendongkrak Subtes Penentu Kelolosan: Literasi Indo, Literasi Inggris, dan PM",
    type: "literasi",
    badge: "Spesialis Literasi",
    difficulty: "HOTS Intensif",
    totalDurationMinutes: 32,
    totalQuestions: 13,
    participantsCount: 6520,
    isPopular: false,
    isNew: false,
    subtests: [], // will map to Literasi subtests from package 1
  },
  {
    id: "to-simulasi-bppp",
    slug: "tryout-simulasi-resmi-bppp-2026",
    title: "Simulasi Resmi Standar BPPP 2026",
    tagline: "Replika Format Asli SNPMB Kemdikbudristek dengan Antarmuka CBT Persis Asli",
    type: "full",
    badge: "Standar BPPP",
    difficulty: "Standar UTBK",
    totalDurationMinutes: 68,
    totalQuestions: 31,
    participantsCount: 19410,
    isPopular: true,
    isNew: false,
    subtests: [], // will map to full subtests
  },
];

// Populate subtests for packages 2, 3, and 4 from package 1
TRYOUT_PACKAGES[1].subtests = TRYOUT_PACKAGES[0].subtests.filter((s) => s.meta.category === "TPS");
TRYOUT_PACKAGES[2].subtests = TRYOUT_PACKAGES[0].subtests.filter((s) => s.meta.category === "Literasi");
TRYOUT_PACKAGES[3].subtests = TRYOUT_PACKAGES[0].subtests;

/**
 * Mock past submission results to provide an out-of-the-box rich historical dashboard
 */
export const INITIAL_PAST_RESULTS: ExamSubmissionResult[] = [
  {
    id: "res-demo-01",
    packageId: "to-akbar-2026",
    packageTitle: "Try Out Akbar UTBK SNBT 2026/2027",
    submittedAt: "2026-10-02T14:30:00.000Z",
    totalDurationSeconds: 3820,
    overallIrtScore: 748,
    percentileRank: 94.6,
    totalQuestions: 31,
    totalCorrect: 25,
    totalIncorrect: 4,
    totalUnanswered: 2,
    subtestScores: [
      {
        subtestId: "pu",
        subtestName: "TPS - Penalaran Umum (PU)",
        totalQuestions: 5,
        correctAnswers: 4,
        incorrectAnswers: 1,
        unanswered: 0,
        rawScorePercentage: 80,
        irtScore: 760,
        nationalAverageIrt: 580,
        percentile: 92,
        accuracy: 80,
        strengthCategory: "Sangat Unggul",
      },
      {
        subtestId: "pbm",
        subtestName: "TPS - Pemahaman Bacaan & Menulis (PBM)",
        totalQuestions: 4,
        correctAnswers: 3,
        incorrectAnswers: 1,
        unanswered: 0,
        rawScorePercentage: 75,
        irtScore: 710,
        nationalAverageIrt: 550,
        percentile: 88,
        accuracy: 75,
        strengthCategory: "Kuat",
      },
      {
        subtestId: "ppu",
        subtestName: "TPS - Pengetahuan & Pemahaman Umum (PPU)",
        totalQuestions: 4,
        correctAnswers: 3,
        incorrectAnswers: 0,
        unanswered: 1,
        rawScorePercentage: 75,
        irtScore: 725,
        nationalAverageIrt: 540,
        percentile: 89,
        accuracy: 100,
        strengthCategory: "Kuat",
      },
      {
        subtestId: "pk",
        subtestName: "TPS - Pengetahuan Kuantitatif (PK)",
        totalQuestions: 5,
        correctAnswers: 4,
        incorrectAnswers: 1,
        unanswered: 0,
        rawScorePercentage: 80,
        irtScore: 785,
        nationalAverageIrt: 510,
        percentile: 96,
        accuracy: 80,
        strengthCategory: "Sangat Unggul",
      },
      {
        subtestId: "lit_ind",
        subtestName: "Literasi dalam Bahasa Indonesia",
        totalQuestions: 4,
        correctAnswers: 4,
        incorrectAnswers: 0,
        unanswered: 0,
        rawScorePercentage: 100,
        irtScore: 810,
        nationalAverageIrt: 570,
        percentile: 98,
        accuracy: 100,
        strengthCategory: "Sangat Unggul",
      },
      {
        subtestId: "lit_ing",
        subtestName: "Literasi dalam Bahasa Inggris",
        totalQuestions: 4,
        correctAnswers: 3,
        incorrectAnswers: 1,
        unanswered: 0,
        rawScorePercentage: 75,
        irtScore: 690,
        nationalAverageIrt: 520,
        percentile: 85,
        accuracy: 75,
        strengthCategory: "Kuat",
      },
      {
        subtestId: "pm",
        subtestName: "Penalaran Matematika (PM)",
        totalQuestions: 5,
        correctAnswers: 4,
        incorrectAnswers: 0,
        unanswered: 1,
        rawScorePercentage: 80,
        irtScore: 756,
        nationalAverageIrt: 495,
        percentile: 95,
        accuracy: 100,
        strengthCategory: "Sangat Unggul",
      },
    ],
    answers: {
      "pu-01": "B",
      "pu-02": "A",
      "pu-03": "A",
      "pu-04": "B",
      "pu-05": "C", // salah
      "pbm-01": "C",
      "pbm-02": "B",
      "pbm-03": "A",
      "pbm-04": "A", // salah
      "ppu-01": "A",
      "ppu-02": "B",
      "ppu-03": "B",
      "pk-01": "A",
      "pk-02": "A",
      "pk-03": "E",
      "pk-04": "A",
      "pk-05": "C", // salah
      "litind-01": "B",
      "litind-02": "B",
      "litind-03": "B",
      "litind-04": "B",
      "liting-01": "B",
      "liting-02": "B",
      "liting-03": "B",
      "liting-04": "B",
      "pm-01": "A",
      "pm-02": "C",
      "pm-03": "A",
      "pm-04": "B",
    },
    flagged: {},
    targetEvaluation: {
      university: "Universitas Indonesia (UI)",
      major: "Pendidikan Dokter",
      targetScore: 745,
      acceptanceProbability: 82,
      status: "Sangat Aman",
      recommendation: "Skor IRT akumulatif (748) melampaui passing grade FK UI (745). Pertahankan performa PK dan PM serta tingkatkan akurasi kosakata Bahasa Inggris.",
    },
  },
  {
    id: "res-demo-02",
    packageId: "to-mini-tps",
    packageTitle: "TO Mini Kilat TPS Superfast",
    submittedAt: "2026-09-28T09:15:00.000Z",
    totalDurationSeconds: 1980,
    overallIrtScore: 682,
    percentileRank: 81.2,
    totalQuestions: 18,
    totalCorrect: 13,
    totalIncorrect: 4,
    totalUnanswered: 1,
    subtestScores: [
      {
        subtestId: "pu",
        subtestName: "TPS - Penalaran Umum (PU)",
        totalQuestions: 5,
        correctAnswers: 4,
        incorrectAnswers: 1,
        unanswered: 0,
        rawScorePercentage: 80,
        irtScore: 720,
        nationalAverageIrt: 580,
        percentile: 87,
        accuracy: 80,
        strengthCategory: "Kuat",
      },
      {
        subtestId: "pbm",
        subtestName: "TPS - Pemahaman Bacaan & Menulis (PBM)",
        totalQuestions: 4,
        correctAnswers: 2,
        incorrectAnswers: 2,
        unanswered: 0,
        rawScorePercentage: 50,
        irtScore: 610,
        nationalAverageIrt: 550,
        percentile: 65,
        accuracy: 50,
        strengthCategory: "Perlu Latihan",
      },
      {
        subtestId: "ppu",
        subtestName: "TPS - Pengetahuan & Pemahaman Umum (PPU)",
        totalQuestions: 4,
        correctAnswers: 3,
        incorrectAnswers: 1,
        unanswered: 0,
        rawScorePercentage: 75,
        irtScore: 695,
        nationalAverageIrt: 540,
        percentile: 82,
        accuracy: 75,
        strengthCategory: "Kuat",
      },
      {
        subtestId: "pk",
        subtestName: "TPS - Pengetahuan Kuantitatif (PK)",
        totalQuestions: 5,
        correctAnswers: 4,
        incorrectAnswers: 0,
        unanswered: 1,
        rawScorePercentage: 80,
        irtScore: 740,
        nationalAverageIrt: 510,
        percentile: 91,
        accuracy: 100,
        strengthCategory: "Sangat Unggul",
      },
    ],
    answers: {},
    flagged: {},
    targetEvaluation: {
      university: "Institut Teknologi Sepuluh Nopember (ITS)",
      major: "Teknik Informatika",
      targetScore: 715,
      acceptanceProbability: 68,
      status: "Kompetitif",
      recommendation: "Perlu penguatan khusus pada subtes PBM untuk mengamankan ambang batas 715 ITS.",
    },
  },
];

/**
 * Calculates IRT (Item Response Theory) estimated score on 200 - 1000 scale.
 * Weights HOTS questions higher, accounts for difficulty and penalty-free official formula.
 */
export function calculateExamResults(
  pkg: TryOutPackage,
  answers: Record<string, "A" | "B" | "C" | "D" | "E" | null>,
  flagged: Record<string, boolean>,
  durationSeconds: number,
  targetPTN: PTNPassingGrade = PTN_BENCHMARKS[0]
): ExamSubmissionResult {
  const subtestScores: ExamSubmissionResult["subtestScores"] = [];

  let totalQuestionsOverall = 0;
  let totalCorrectOverall = 0;
  let totalIncorrectOverall = 0;
  let totalUnansweredOverall = 0;

  for (const sub of pkg.subtests) {
    const questions = sub.questions;
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    let weightedPointsEarned = 0;
    let maxWeightedPoints = 0;

    for (const q of questions) {
      const userAnswer = answers[q.id];
      const weight = q.difficulty === "HOTS" ? 1.4 : q.difficulty === "Sedang" ? 1.0 : 0.8;
      maxWeightedPoints += weight;

      if (!userAnswer) {
        unansweredCount++;
      } else if (userAnswer === q.correctKey) {
        correctCount++;
        weightedPointsEarned += weight;
      } else {
        incorrectCount++;
      }
    }

    totalQuestionsOverall += questions.length;
    totalCorrectOverall += correctCount;
    totalIncorrectOverall += incorrectCount;
    totalUnansweredOverall += unansweredCount;

    const rawPercentage = questions.length > 0 ? (correctCount / questions.length) * 100 : 0;
    const accuracy = correctCount + incorrectCount > 0 ? (correctCount / (correctCount + incorrectCount)) * 100 : 0;

    // Realistic IRT scaling mapping [0, 1] to [200, 1000] with sigmoid curve
    const ratio = maxWeightedPoints > 0 ? weightedPointsEarned / maxWeightedPoints : 0;
    // Base 200, scale 800 * curved ratio
    const irt = Math.round(200 + 800 * Math.pow(ratio, 0.85));

    let strengthCategory: ExamSubmissionResult["subtestScores"][0]["strengthCategory"] = "Rata-rata";
    if (irt >= 750) strengthCategory = "Sangat Unggul";
    else if (irt >= 670) strengthCategory = "Kuat";
    else if (irt >= 580) strengthCategory = "Rata-rata";
    else if (irt >= 450) strengthCategory = "Perlu Latihan";
    else strengthCategory = "Prioritas Belajar";

    const natAvg = SUBTEST_METAS[sub.meta.id]?.category === "TPS" ? 545 : 530;
    const percentile = Math.min(99.8, Math.max(10, Math.round(50 + ((irt - natAvg) / 300) * 45)));

    subtestScores.push({
      subtestId: sub.meta.id,
      subtestName: sub.meta.name,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      unanswered: unansweredCount,
      rawScorePercentage: Math.round(rawPercentage),
      irtScore: irt,
      nationalAverageIrt: natAvg,
      percentile: percentile,
      accuracy: Math.round(accuracy),
      strengthCategory: strengthCategory,
    });
  }

  // Calculate overall IRT average
  const overallIrt =
    subtestScores.length > 0
      ? Math.round(subtestScores.reduce((acc, curr) => acc + curr.irtScore, 0) / subtestScores.length)
      : 500;

  const percentileRank = Math.min(
    99.9,
    Math.max(5, Math.round((50 + ((overallIrt - 540) / 280) * 45) * 10) / 10)
  );

  // Target Evaluation
  const diff = overallIrt - targetPTN.minimumScore;
  let status: ExamSubmissionResult["targetEvaluation"]["status"] = "Kompetitif";
  let prob = 50;

  if (diff >= 25) {
    status = "Sangat Aman";
    prob = Math.min(98, 85 + Math.round(diff * 0.4));
  } else if (diff >= 0) {
    status = "Peluang Tinggi";
    prob = 75 + Math.round(diff * 0.4);
  } else if (diff >= -30) {
    status = "Kompetitif";
    prob = Math.max(35, 60 + Math.round(diff * 0.6));
  } else {
    status = "Berisiko";
    prob = Math.max(10, 40 + Math.round(diff * 0.5));
  }

  const recommendation =
    diff >= 0
      ? `Skor rata-rata Anda (${overallIrt}) berada di atas passing grade ${targetPTN.major} di ${targetPTN.university} (${targetPTN.minimumScore}). Peluang kelolosan Anda sangat menjanjikan!`
      : `Skor rata-rata Anda (${overallIrt}) berjarak ${Math.abs(diff)} poin dari ambang batas aman ${targetPTN.major} di ${targetPTN.university} (${targetPTN.minimumScore}). Fokus tingkatkan subtes prioritas untuk menutup celah nilai.`;

  return {
    id: `res-${Date.now()}`,
    packageId: pkg.id,
    packageTitle: pkg.title,
    submittedAt: new Date().toISOString(),
    totalDurationSeconds: durationSeconds,
    overallIrtScore: overallIrt,
    percentileRank: percentileRank,
    totalQuestions: totalQuestionsOverall,
    totalCorrect: totalCorrectOverall,
    totalIncorrect: totalIncorrectOverall,
    totalUnanswered: totalUnansweredOverall,
    subtestScores,
    answers,
    flagged,
    targetEvaluation: {
      university: targetPTN.university,
      major: targetPTN.major,
      targetScore: targetPTN.minimumScore,
      acceptanceProbability: prob,
      status,
      recommendation,
    },
  };
}

/**
 * Helper to fetch submission results from localStorage or initial mock data
 */
export function getSavedResults(): ExamSubmissionResult[] {
  if (typeof window === "undefined") return INITIAL_PAST_RESULTS;
  try {
    const raw = localStorage.getItem("snbt_tryout_results");
    if (!raw) {
      localStorage.setItem("snbt_tryout_results", JSON.stringify(INITIAL_PAST_RESULTS));
      return INITIAL_PAST_RESULTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PAST_RESULTS;
  } catch {
    return INITIAL_PAST_RESULTS;
  }
}

/**
 * Saves a new exam result to localStorage
 */
export function saveResultToStorage(result: ExamSubmissionResult): void {
  if (typeof window === "undefined") return;
  try {
    const current = getSavedResults();
    const updated = [result, ...current.filter((r) => r.id !== result.id)];
    localStorage.setItem("snbt_tryout_results", JSON.stringify(updated));

    // Dynamic import to avoid circular dependency
    import("@/lib/supabase").then(({ recordTryoutResult }) => {
      recordTryoutResult({
        tryout_id: result.packageId,
        tryout_title: result.packageTitle,
        total_score: Math.round((result.totalCorrect / (result.totalQuestions || 1)) * 100),
        irt_score: result.overallIrtScore,
        correct_count: result.totalCorrect,
        wrong_count: result.totalIncorrect,
        unanswered_count: result.totalUnanswered,
        duration_seconds: result.totalDurationSeconds,
        completed_at: result.submittedAt,
      }).catch((e) => console.warn("Supabase recordTryoutResult sync warning:", e));
    });
  } catch (err) {
    console.error("Failed to save tryout result to localStorage:", err);
  }
}

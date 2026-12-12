import { AiCognitiveRequest, AiCognitiveResponse, AiMode, AiQuestionContext } from '@/types/ai';

/**
 * Intelligent Local Socratic & Academic Solver
 * Active when Gemini API key is not connected or during offline fallback.
 * Actually parses inputs, solves equations, breaks down questions, and returns substantive academic answers.
 */
export function generateFallbackAiResponse(req: AiCognitiveRequest): AiCognitiveResponse {
  const { mode = 'clue', message = '', questionContext } = req;
  const trimmed = message.trim();
  const lowerMsg = trimmed.toLowerCase();

  // 1. If Question Context is present, generate a tailored substantive breakdown
  if (questionContext && questionContext.questionText) {
    return handleSubstantiveQuestionContext(req);
  }

  // 2. Direct Math Equation / Calculation Resolver
  const mathSolution = trySolveMathQuery(trimmed);
  if (mathSolution) {
    return {
      mode: 'trick',
      reply: mathSolution,
      suggestedFollowUps: [
        'Bagaimana membuktikan langkah perhitungannya?',
        'Beri contoh soal variasi dengan angka berbeda',
        'Trik mengerjakan tipe soal ini dalam 30 detik',
      ],
      fallbackUsed: true,
      modelUsed: 'Cognitive Math Engine (Local)',
    };
  }

  // 3. Logic & Syllogism Queries (Modus Ponens, Tollens, Silogisme, De Morgan)
  if (
    lowerMsg.includes('silogisme') ||
    lowerMsg.includes('modus ponens') ||
    lowerMsg.includes('modus tollens') ||
    lowerMsg.includes('implikasi') ||
    lowerMsg.includes('kontraposisi') ||
    lowerMsg.includes('de morgan') ||
    lowerMsg.includes('premis')
  ) {
    return handleLogicQuery(trimmed);
  }

  // 4. Grammar & Bahasa Indonesia Queries (EYD, Kalimat Efektif, Konjungsi, PBM/PPU)
  if (
    lowerMsg.includes('eyd') ||
    lowerMsg.includes('kalimat efektif') ||
    lowerMsg.includes('konjungsi') ||
    lowerMsg.includes('huruf kapital') ||
    lowerMsg.includes('tanda baca') ||
    lowerMsg.includes('makna kata') ||
    lowerMsg.includes('pbm') ||
    lowerMsg.includes('ppu')
  ) {
    return handleIndonesianGrammarQuery(trimmed);
  }

  // 5. PTN Passing Grade, Target Score & IRT Queries
  // NOTE: only match on explicit PTN keywords — `targetUniversity` is always
  // sent by the chat UI and must not route every fallback into this template.
  if (
    lowerMsg.includes('ptn') ||
    lowerMsg.includes('passing grade') ||
    lowerMsg.includes('skor irt') ||
    lowerMsg.includes('target skor') ||
    lowerMsg.includes('itb') ||
    lowerMsg.includes('ugm') ||
    lowerMsg.includes('unair') ||
    lowerMsg.includes('undip') ||
    lowerMsg.includes('unpad') ||
    lowerMsg.includes('kedokteran') ||
    /\bui\b/.test(lowerMsg)
  ) {
    return handlePtnStrategyQuery(req);
  }

  // 6. Subtest Guide & Syllabus Queries
  if (
    lowerMsg.includes('subtes') ||
    lowerMsg.includes('materi utbk') ||
    lowerMsg.includes('penalaran umum') ||
    lowerMsg.includes('kuantitatif') ||
    lowerMsg.includes('penalaran matematika') ||
    lowerMsg.includes('literasi')
  ) {
    return handleSubtestGuideQuery(req);
  }

  // 7. General Mode-based Academic Queries
  return handleGeneralAcademicQuery(req);
}

// -------------------------------------------------------------
// Question Context Substantive Solver
// -------------------------------------------------------------
function handleSubstantiveQuestionContext(req: AiCognitiveRequest): AiCognitiveResponse {
  const { mode, questionContext, message } = req;
  const q = questionContext!;
  const subtest = q.subtestId || 'SNBT';
  const isMath =
    subtest === 'PK' ||
    subtest === 'PM' ||
    q.subtestName?.toLowerCase().includes('matematika') ||
    q.subtestName?.toLowerCase().includes('kuantitatif');
  const isLiteracy =
    subtest === 'PBM' ||
    subtest === 'PPU' ||
    subtest === 'LBI' ||
    subtest === 'LBE';

  // Format options
  const formattedOptions = q.options && q.options.length > 0
    ? q.options.map((opt, i) => {
        if (typeof opt === 'string') return `**${String.fromCharCode(65 + i)}.** ${opt}`;
        return `**${opt.id || opt.label || String.fromCharCode(65 + i)}.** ${opt.text}`;
      }).join('\n')
    : '';

  if (mode === 'clue') {
    const hintsList = q.hints && q.hints.length > 0
      ? q.hints.map((h, i) => `${i + 1}. ${h}`).join('\n')
      : `1. **Petakan Informasi:** Tentukan besaran/premis yang diketahui dan apa yang menjadi target akhir.\n2. **Eliminasi Opsi Lemah:** Periksa opsi yang bernilai tidak rasional terhadap estimasi batas nilai.\n3. **Langkah Penentu:** Temukan kaitan sebab-akibat atau formula inti untuk menyelesaikannya.`;

    return {
      mode: 'clue',
      reply: `### 💡 Panduan Nalar Kritis (${subtest} - ${q.topic || 'Analisis Konseptual'})

Pertanyaan yang sedang kita pelajari:
> "${q.questionText}"

${formattedOptions ? `\n#### Pilihan Jawaban:\n${formattedOptions}\n` : ''}

---

#### 🔍 Langkah Logika Berpikir:
${hintsList}

${isMath ? `
#### 🧮 Catatan Analisis Kuantitatif:
- Perhatikan apakah soal dapat diselesaikan dengan **substitusi batas nilai** tanpa perlu menghitung persamaan secara penuh.
- Periksa konsistensi satuan dan domain definisi variabel (apakah bilangan bulat, positif, atau riil).
` : isLiteracy ? `
#### 📖 Catatan Analisis Bacaan:
- Perhatikan apakah pertanyaan menguji informasi **tersurat** (fakta langsung) atau **tersirat** (*inference* / simpulan).
- Waspadai jebakan opsi yang mengandung kata-kata absolut (*selalu, pasti, semua*) jika wacana teks hanya menyebutkan kemungkinan (*sebagian, cenderung*).
` : `
#### 🧠 Catatan Nalar:
- Periksa relasi silogisme atau hubungan sebab-akibat antar premis secara objektif.
`}

#### 🎯 Pertanyaan Pemantik untuk Kamu:
*Manakah 1 atau 2 opsi yang menurutmu paling bertentangan dengan premis soal dan harus kita eliminasi terlebih dahulu?*`,
      suggestedFollowUps: [
        'Bantu eliminasi opsi yang paling kontradiktif',
        'Tunjukkan rumus atau konsep dasar yang dipakai',
        'Tunjukkan langkah berikutnya untuk menemukan jawaban',
      ],
      fallbackUsed: true,
      modelUsed: 'Cognitive Socratic Engine (Local)',
    };
  }

  if (mode === 'trick') {
    return {
      mode: 'trick',
      reply: `### ⚡ Trik Cepat & Shortcut (${subtest})

Soal: **"${q.questionText}"**

---

#### 1. Cara Pandang Cepat (Intuisi Peserta Berprestasi):
- Di UTBK SNBT, waktu ideal per butir soal adalah **45–60 detik**. 
- Metode konvensional seringkali memakan waktu > 2 menit karena menghitung seluruh variabel perantara.
- Kunci kecepatan: **identifikasi invariant** (besaran yang tidak berubah) atau amati **pola satuan/angka terakhir**.

${isMath ? `
#### 2. Trik Eliminasi & Hitung Cepat:
- **Teknik Substitusi Angka Cerdas:** Jika variabel bersifat umum, uji $x = 0$ atau $x = 1$ untuk langsung memangkas 3 opsi yang keliru.
- **Analisis Ordo Besaran:** Bandingkan rentang nilai ekstrem. Jika nilai harus berada di antara $10 < x < 20$, coret opsi di luar rentang tersebut.
` : `
#### 2. Trik Eliminasi Pilihan Ganda:
- **Prinsip Pasangan Kontras:** Jika ada 2 opsi yang polanya berlawanan langsung (misal $A$ naik vs $A$ turun), jawabannya hampir selalu berada di antara kedua opsi tersebut.
- **Coret Pilihan Outlier:** Opsi yang lingkupnya terlalu luas atau terlalu sempit dibanding 4 opsi lainnya merupakan pengecoh (*distractor*).
`}

${q.explanation ? `\n#### 3. Solusi Terarah:\n${q.explanation}` : ''}`,
      suggestedFollowUps: [
        'Bagaimana cara membuktikan rumusnya?',
        'Trik membaca wacana panjang dalam 30 detik',
        'Beri contoh soal variasi yang mirip',
      ],
      fallbackUsed: true,
      modelUsed: 'Cognitive Shortcut Engine (Local)',
    };
  }

  if (mode === 'deconstruct') {
    return {
      mode: 'deconstruct',
      reply: `### 📖 Bedah Struktur Wacana & Pengecoh (${subtest})

${q.passageTitle ? `#### Judul Wacana: *${q.passageTitle}*\n` : ''}
${q.passage ? `> "${q.passage.slice(0, 240)}${q.passage.length > 240 ? '...' : ''}"\n\n---\n` : ''}

#### 1. Dekonstruksi Ide Pokok:
- **Gagasan Utama:** Identifikasi kalimat utama paragraf (apakah terletak di awal/deduktif, akhir/induktif, atau menyebar).
- **Alur Koherensi:** Amati kata hubung transisi (*namun, oleh karena itu, selain itu*) yang menandai pergeseran argumen penulis.

#### 2. Analisis Butir Pertanyaan:
- Pertanyaan: **"${q.questionText}"**
- **Target Analisis:** Pertanyaan menguji pemahaman makna kontekstual atau hubungan kausalitas antar gagasan.
- **Waspada Distractor:** Pembuat soal kerap menyisipkan kalimat yang dikutip persis dari teks tetapi menjawab hal yang berbeda dari pertanyaan.`,
      suggestedFollowUps: [
        'Mana kalimat penentu yang menjawab soal ini?',
        'Jelaskan makna istilah sulit di dalam teks',
        'Bagaimana menyimpulkan maksud tersirat penulis?',
      ],
      fallbackUsed: true,
      modelUsed: 'Cognitive Literacy Engine (Local)',
    };
  }

  // Full Answer / Discussion Mode
  return {
    mode: 'chat',
    reply: `### 🎯 Pembahasan Lengkap & Jawaban (${subtest})

**Pertanyaan:**
> ${q.questionText}

${formattedOptions ? `\n**Pilihan Jawaban:**\n${formattedOptions}\n` : ''}

---

${q.correctAnswer ? `#### ✅ Kunci Jawaban Resmi: **${q.correctAnswer}**\n` : ''}

#### 📝 Pembahasan Langkah Demi Langkah:
${q.explanation || `Untuk menemukan jawaban yang tepat:
1. Analisis premis awal secara sistematis.
2. Terapkan prinsip dasar subtest ${subtest}.
3. Bandingkan hasil penurunan dengan seluruh opsi pilihan yang tersedia.`}

${q.hints && q.hints.length > 0 ? `\n#### 💡 Rangkuman Konsep Kunci:\n${q.hints.map(h => `- ${h}`).join('\n')}` : ''}

---
*Gunakan tombol **💡 Alur Nalar** di atas jika kamu ingin mencoba menalar butir soal berikutnya secara mandiri!*`,
    suggestedFollowUps: [
      'Jelaskan mengapa opsi lain salah',
      'Ada cara cepat untuk tipe soal ini?',
      'Beri latihan soal sejenis untuk memperkuat konsep',
    ],
    fallbackUsed: true,
    modelUsed: 'Cognitive Comprehensive Engine (Local)',
  };
}

// -------------------------------------------------------------
// Math Query Solver (Solves equations, percentages, combinatorics)
// -------------------------------------------------------------
function trySolveMathQuery(text: string): string | null {
  const clean = text.replace(/[\?]/g, '').trim();

  // 1. Linear Equation: ax + b = c or ax - b = c
  const linearRegex = /([+-]?\s*\d*)\s*x\s*([+-]\s*\d+)\s*=\s*([+-]?\s*\d+)/i;
  const matchLinear = clean.match(linearRegex);
  if (matchLinear) {
    let aStr = matchLinear[1].replace(/\s+/g, '');
    let a = aStr === '' || aStr === '+' ? 1 : aStr === '-' ? -1 : parseInt(aStr, 10);
    let b = parseInt(matchLinear[2].replace(/\s+/g, ''), 10);
    let c = parseInt(matchLinear[3].replace(/\s+/g, ''), 10);

    if (!isNaN(a) && !isNaN(b) && !isNaN(c) && a !== 0) {
      const step1 = c - b;
      const xVal = step1 / a;
      return `### 🧮 Penyelesaian Persamaan Linear

Persamaan:
$$${a === 1 ? '' : a === -1 ? '-' : a}x ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)} = ${c}$$

#### Langkah-Langkah Penyelesaian:
1. Pindahkan konstanta ke ruas kanan:
   $$${a === 1 ? '' : a === -1 ? '-' : a}x = ${c} - (${b})$$
   $$${a === 1 ? '' : a === -1 ? '-' : a}x = ${step1}$$

2. Bagi kedua ruas dengan koefisien $x$ ($a = ${a}$):
   $$x = \\frac{${step1}}{${a}}$$
   $$x = ${Number.isInteger(xVal) ? xVal : xVal.toFixed(2)}$$

**Kesimpulan:** Nilai $x = ${Number.isInteger(xVal) ? xVal : xVal.toFixed(2)}$.`;
    }
  }

  // 2. Quadratic Equation: x^2 + bx + c = 0
  const quadRegex = /x\^?2\s*([+-]\s*\d+)\s*x\s*([+-]\s*\d+)\s*=\s*0/i;
  const matchQuad = clean.match(quadRegex);
  if (matchQuad) {
    const b = parseInt(matchQuad[1].replace(/\s+/g, ''), 10);
    const c = parseInt(matchQuad[2].replace(/\s+/g, ''), 10);
    const D = b * b - 4 * c;

    if (!isNaN(b) && !isNaN(c)) {
      if (D < 0) {
        return `### 🧮 Analisis Persamaan Kuadrat
Persamaan: $$x^2 ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)}x ${c >= 0 ? '+ ' + c : '- ' + Math.abs(c)} = 0$$

Nilai Diskriminan:
$$D = b^2 - 4ac = (${b})^2 - 4(1)(${c}) = ${D}$$
Karena $D < 0$, persamaan ini **tidak memiliki akar real** (akarnya berbentuk imajiner/kompleks).`;
      }

      const sqrtD = Math.sqrt(D);
      const x1 = (-b + sqrtD) / 2;
      const x2 = (-b - sqrtD) / 2;

      return `### 🧮 Penyelesaian Persamaan Kuadrat

Persamaan:
$$x^2 ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)}x ${c >= 0 ? '+ ' + c : '- ' + Math.abs(c)} = 0$$

#### Langkah Menggunakan Rumus Kuadrat (ABC):
$$x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

1. Hitung Diskriminan ($D$):
   $$D = (${b})^2 - 4(1)(${c}) = ${b * b} - ${4 * c} = ${D}$$

2. Hitung Akar-Akar Persamaan:
   $$x_1 = \\frac{-(${b}) + \\sqrt{${D}}}{2} = ${Number.isInteger(x1) ? x1 : x1.toFixed(2)}$$
   $$x_2 = \\frac{-(${b}) - \\sqrt{${D}}}{2} = ${Number.isInteger(x2) ? x2 : x2.toFixed(2)}$$

**Himpunan Penyelesaian:**
$$\\{x_1, x_2\\} = \\{${Number.isInteger(x1) ? x1 : x1.toFixed(2)}, ${Number.isInteger(x2) ? x2 : x2.toFixed(2)}\\}$$`;
    }
  }

  // 3. Combinatorics: C(n, r) or Kombinasi
  const combRegex = /(?:kombinasi|c)\s*\(?\s*(\d+)\s*[,dan\/]\s*(\d+)\s*\)?/i;
  const matchComb = clean.match(combRegex);
  if (matchComb) {
    const n = parseInt(matchComb[1], 10);
    const r = parseInt(matchComb[2], 10);
    if (n >= r && n <= 25) {
      const calcFactorial = (num: number): number => (num <= 1 ? 1 : num * calcFactorial(num - 1));
      const res = calcFactorial(n) / (calcFactorial(r) * calcFactorial(n - r));
      return `### 🎲 Perhitungan Kombinasi $C(${n}, ${r})$

Rumus umum kombinasi:
$$C(n, r) = \\frac{n!}{r!(n - r)!}$$

#### Perhitungan:
$$C(${n}, ${r}) = \\frac{${n}!}{${r}! \\times (${n} - ${r})!} = \\frac{${n}!}{${r}! \\times ${n - r}!}$$
$$C(${n}, ${r}) = ${res}$$

**Hasil Akhir:** Terdapat **${res} cara** kombinasi yang mungkin.`;
    }
  }

  // 4. Pythagoras query
  if (clean.toLowerCase().includes('pythagoras') || clean.toLowerCase().includes('pitagoras')) {
    return `### 📐 Teorema Pythagoras & Tripel Pythagoras UTBK

Pada segitiga siku-siku dengan sisi alas $a$, tinggi $b$, dan sisi miring $c$:
$$c^2 = a^2 + b^2 \\iff c = \\sqrt{a^2 + b^2}$$

#### Tripel Pythagoras Populer di UTBK:
1. **Dasar 3 - 4 - 5** (Kelipatan: 6-8-10, 9-12-15, 12-16-20)
2. **Dasar 5 - 12 - 13** (Kelipatan: 10-24-26)
3. **Dasar 7 - 24 - 25**
4. **Dasar 8 - 15 - 17**
5. **Dasar 9 - 40 - 41**

*Tips UTBK:* Selalu uji apakah segitiga merupakan kelipatan tripel Pythagoras di atas sebelum menghitung akar kuadrat secara manual!`;
  }

  return null;
}

// -------------------------------------------------------------
// Logic & Syllogism Queries
// -------------------------------------------------------------
function handleLogicQuery(query: string): AiCognitiveResponse {
  return {
    mode: 'clue',
    reply: `### 🧠 Kaidah Logika Formal & Silogisme UTBK (Penalaran Umum)

Dalam subtest Penalaran Umum (PU), terdapat 3 pola penarikan kesimpulan yang wajib dikuasai:

#### 1. Modus Ponens (Afirmasi Anteseden)
$$\\begin{aligned}
\\text{Premis 1} &: P \\implies Q \\\\
\\text{Premis 2} &: P \\\\
\\hline
\\text{Kesimpulan} &: Q
\\end{aligned}$$
*Contoh:* Jika rajin latihan soal ($P$), maka peluang lolos PTN tinggi ($Q$). Ani rajin latihan ($P$). Kesimpulan: Peluang lolos Ani tinggi ($Q$).

#### 2. Modus Tollens (Penyangkalan Konsekuen)
$$\\begin{aligned}
\\text{Premis 1} &: P \\implies Q \\\\
\\text{Premis 2} &: \\sim Q \\\\
\\hline
\\text{Kesimpulan} &: \\sim P
\\end{aligned}$$
*Contoh:* Jika hari hujan, jalanan basah. Jalanan tidak basah ($\\sim Q$). Kesimpulan: Hari tidak hujan ($\\sim P$).

#### 3. Silogisme Hipotetis (Rantai Implikasi)
$$\\begin{aligned}
\\text{Premis 1} &: P \\implies Q \\\\
\\text{Premis 2} &: Q \\implies R \\\\
\\hline
\\text{Kesimpulan} &: P \\implies R
\\end{aligned}$$

#### 4. Hukum Ekuivalensi & De Morgan yang Sering Muncul:
- **Kontraposisi:** $P \\implies Q \\equiv \\sim Q \\implies \\sim P$
- **Negasi Implikasi:** $\\sim(P \\implies Q) \\equiv P \\land \\sim Q$
- **Hukum De Morgan:**
  $$\\sim(P \\lor Q) \\equiv \\sim P \\land \\sim Q$$
  $$\\sim(P \\land Q) \\equiv \\sim P \\lor \\sim Q$$`,
    suggestedFollowUps: [
      'Beri contoh soal silogisme HOTS dengan jawaban',
      'Bagaimana trik membedakan modus ponens dan tollens?',
      'Tips mengerjakan soal logika analitis posisi duduk',
    ],
    fallbackUsed: true,
    modelUsed: 'Cognitive Logic Engine (Local)',
  };
}

// -------------------------------------------------------------
// Indonesian Grammar & Literacy Queries
// -------------------------------------------------------------
function handleIndonesianGrammarQuery(query: string): AiCognitiveResponse {
  return {
    mode: 'deconstruct',
    reply: `### ✍️ Pedoman EYD V & Kalimat Efektif (PBM & PPU UTBK)

Materi paling sering keluar dalam subtes Pemahaman Bacaan & Menulis:

#### 1. Ciri Utama Kalimat Efektif:
1. **Memiliki Subjek dan Predikat yang Jelas:** Hindari kalimat yang diawali preposisi (*dalam, bagi, untuk, pada*) di depan subjek karena membuat kalimat kehilangan subjek.
   - *Salah:* Bagi seluruh siswa harus hadir.
   - *Benar:* Seluruh siswa harus hadir.
2. **Kesejajaran Bentuk (Paralelisme):**
   - *Salah:* Tugasnya meliputi *perencanaan*, *pelaksanaan*, dan *mengevaluasi*.
   - *Benar:* Tugasnya meliputi *perencanaan*, *pelaksanaan*, dan *pengevaluasian*.
3. **Kehematan Kata (Pleonasma):** Jangan gunakan dua kata yang bersinonim secara berdampingan (*sangat amat*, *adalah merupakan*, *agar supaya*).

#### 2. Kaidah Konjungsi Kunci:
- **Konjungsi Intrakalimat:** *sehingga, karena, sedangkan, tetapi* (DILARANG diletakkan di awal kalimat!).
- **Konjungsi Antarkalimat:** *Oleh karena itu, Selain itu, Namun demikian* (WAJIB diikuti tanda koma di awal kalimat).`,
    suggestedFollowUps: [
      'Contoh soal perbaikan kalimat tidak efektif',
      'Aturan penulisan tanda baca koma dan titik koma',
      'Perbedaan konjungsi antarkalimat dan intrakalimat',
    ],
    fallbackUsed: true,
    modelUsed: 'Cognitive Literacy Engine (Local)',
  };
}

// -------------------------------------------------------------
// PTN Strategy & Passing Grade Query
// -------------------------------------------------------------
function handlePtnStrategyQuery(req: AiCognitiveRequest): AiCognitiveResponse {
  const ptn = req.targetUniversity || 'PTN Impian';
  const major = req.targetMajor || 'Jurusan Favorit';

  return {
    mode: 'chat',
    reply: `### 🎯 Analisis Target & Peluang Lolos: ${ptn} - ${major}

Untuk menembus jurusan **${major}** di **${ptn}**, berikut peta strategi skor IRT UTBK SNBT:

#### 1. Estimasi Ambang Batas Aman Skor IRT:
| Klaster PTN | Rumpun Saintek / Tekno | Rumpun Soshum / Bisnis |
| :--- | :--- | :--- |
| **Papan Atas (UI, ITB, UGM)** | **710 – 760+** | **680 – 735+** |
| **Menengah-Atas (Unair, ITS, Undip, Unpad)** | **640 – 695** | **620 – 670** |
| **PTN Berkembang** | **550 – 620** | **530 – 600** |

#### 2. Kunci Penilaian IRT (Item Response Theory):
1. **Tidak ada sistem minus:** Jawablah SELURUH 145 soal UTBK, jangan biarkan ada yang kosong.
2. **Bobot Soal Berbeda:** Soal berkategori HOTS yang sedikit dijawab benar oleh peserta nasional akan memiliki bobot poin jauh lebih tinggi dibanding soal mudah.
3. **Keseimbangan Nilai:** Usahakan tidak ada subtest dengan skor di bawah 500, karena konsistensi profil dinilai oleh panitia seleksi PTN.

#### 3. Rekomendasi Alokasi Belajar Harian:
- **Pagi (60 mnt):** Latihan 1 subtest hitungan (PK / PM).
- **Sore (60 mnt):** Latihan subtest bacaan (PU / PBM / Literasi).
- **Malam (45 mnt):** Review buku evaluasi salah (*Error Log*) & pembuktian rumus.`,
    suggestedFollowUps: [
      'Bagaimana cara meningkatkan skor Penalaran Matematika?',
      'Tips manajemen waktu 195 menit saat ujian asli',
      'Berapa jam ideal belajar UTBK setiap hari?',
    ],
    fallbackUsed: true,
    modelUsed: 'Cognitive Advisory Engine (Local)',
  };
}

// -------------------------------------------------------------
// Subtest Guide Query
// -------------------------------------------------------------
function handleSubtestGuideQuery(req: AiCognitiveRequest): AiCognitiveResponse {
  return {
    mode: 'chat',
    reply: `### 📚 Silabus Resmi & Peta 7 Subtest SNBT UTBK 2026

UTBK SNBT terdiri atas 3 pilar utama dengan total alokasi waktu **195 menit**:

#### I. Tes Potensi Skolastik (TPS)
1. **Penalaran Umum (PU) - 30 Soal | 30 Menit:**
   - Silogisme, logika analitik, membaca data tabel/grafik, sebab-akibat.
2. **Pengetahuan Kuantitatif (PK) - 15 Soal | 20 Menit:**
   - Aljabar, geometri dasar, statistika, peluang, soal perbandingan $P$ vs $Q$.
3. **Pemahaman Bacaan & Menulis (PBM) - 20 Soal | 25 Menit:**
   - Ejaan EYD V, kalimat efektif, koherensi, konjungsi.
4. **Pengetahuan & Pemahaman Umum (PPU) - 20 Soal | 15 Menit:**
   - Makna kata kontekstual, frasa idiomatik, gagasan pokok teks.

#### II. Literasi
5. **Literasi Bahasa Indonesia - 30 Soal | 45 Menit:**
   - Evaluasi bacaan mendalam, simpulan implisit, sintesis argumen.
6. **Literasi Bahasa Inggris - 20 Soal | 30 Menit:**
   - Inference, author's purpose, tone, vocabulary in context.

#### III. Penalaran Matematika
7. **Penalaran Matematika (PM) - 20 Soal | 30 Menit:**
   - Pemodelan matematika masalah kontekstual nyata (bunga perbankan, optimasi keuntungan, rasio laju alir).`,
    suggestedFollowUps: [
      'Bagaimana cara menaklukkan soal P vs Q di PK?',
      'Tips cepat memahami bacaan literasi bahasa Inggris',
      'Latihan soal silogisme penalaran umum',
    ],
    fallbackUsed: true,
    modelUsed: 'Cognitive Syllabus Engine (Local)',
  };
}

// -------------------------------------------------------------
// General Academic Query Handler
// -------------------------------------------------------------
function handleGeneralAcademicQuery(req: AiCognitiveRequest): AiCognitiveResponse {
  const { message = '', mode } = req;

  return {
    mode,
    reply: `### 🎓 Analisis Tutor AI Cognitive

Terima kasih atas pertanyaanmu:
> *"${message}"*

#### 💡 Kerangka Nalar Akademik:
1. **Identifikasi Konsep Dasar:** Dalam persiapan UTBK SNBT, setiap masalah akademik bermula dari pemahaman definisi fundamental dan pengenalan pola soal.
2. **Langkah Penelaahan:**
   - Pastikan premis yang diberikan sudah bebas dari distractor (*pengalih perhatian*).
   - Gunakan pendekatan struktural: jika bersifat matematis, tuliskan formulanya; jika berupa teks bacaan, cari kalimat topik dan kata kunci utamanya.
3. **Evaluasi Opsi:** Selalu eliminasi pilihan yang bernilai kontradiktif atau tidak didukung bukti empiris dalam wacana.

*Silakan tanyakan soal spesifik, rumus yang ingin kamu bedah, atau klik tombol bimbingan di atas!*`,
    suggestedFollowUps: [
      'Bantu saya menyelesaikan soal matematika',
      'Bagaimana trik cepat membaca wacana panjang?',
      'Berapa target skor IRT untuk universitas saya?',
    ],
    fallbackUsed: true,
    modelUsed: 'Cognitive Academic Engine (Local)',
  };
}

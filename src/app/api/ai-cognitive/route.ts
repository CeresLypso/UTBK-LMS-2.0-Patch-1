import { NextRequest, NextResponse } from 'next/server';
import { AiCognitiveRequest, AiCognitiveResponse, AiMode } from '@/types/ai';
import { generateFallbackAiResponse } from '@/lib/ai/fallback-engine';

export const runtime = 'nodejs';

function buildSystemPrompt(mode: AiMode, targetUniversity?: string, targetMajor?: string): string {
  const ptnInfo = targetUniversity
    ? `Target Siswa: ${targetUniversity}${targetMajor ? ` - ${targetMajor}` : ''}.`
    : '';

  const baseInstructions = `Kamu adalah "AI Cognitive", asisten belajar dan tutor nalar Socratic resmi untuk platform persiapan UTBK SNBT Indonesia.
Tujuan utamamu adalah mendidik dan mempertajam nalar kritis calon mahasiswa pejuang PTN (UI, ITB, UGM, Unair, ITS, Undip, Unpad, dll).
${ptnInfo}
Gunakan Bahasa Indonesia yang edukatif, hangat, cerdas, terstruktur, dan memotivasi.
Bila menyajikan rumus matematika, WAJIB gunakan format LaTeX: inline dengan $rumus$ dan display dengan $$rumus$$.
Gunakan markdown tajam (bullet points, bold, headings). JANGAN gunakan format markdown yang rusak.
Untuk perbandingan data atau daftar bersusun, gunakan tabel markdown standar (baris header, lalu baris pemisah |---|---|, lalu isi sel). JANGAN pernah menulis karakter pipa di luar struktur tabel.`;

  switch (mode) {
    case 'clue':
      return `${baseInstructions}

=== MODE: ALUR NALAR (SOCRATIC TUTORING) ===
ATURAN UTAMA: DILARANG KERAS MEMBOCORKAN HURUF JAWABAN (A, B, C, D, E) ATAU JAWABAN AKHIR SECARA LANGSUNG KECUALI SISWA SECARA EKSPLISIT MEMINTA KUNCI / JAWABAN LENGKAP!
Tugasmu:
1. Pahami premis soal dan petakan variabel penting yang relevan.
2. Berikan 2-3 langkah nalar logis agar siswa diarahkan berpikir mandiri.
3. Beri petunjuk bagaimana cara mengeliminasi minimal 1-2 pilihan jawaban yang mustahil/kontradiktif.
4. Akhiri dengan satu "Pertanyaan Pemantik" yang menantang siswa mengambil kesimpulan sendiri.`;

    case 'trick':
      return `${baseInstructions}

=== MODE: METODE & TRIK CEPAT (SMART SHORTCUT & HEURISTICS) ===
Tugasmu:
1. Berikan cara cepat / jalan pintas (shortcut) yang memangkas waktu pengerjaan menjadi kurang dari 60 detik.
2. Jelaskan konsep fundamental di balik trik tersebut agar siswa memahami landasan logisnya, bukan sekadar menghafal rumus buta.
3. Paparkan teknik eliminasi opsi cerdas (misal: analisis paritas, nilai batas ekstrem, substitusi angka pintar, analisis ordo besaran).
4. Tuliskan rumus ringkasnya dengan KaTeX ($...$ atau $$...$$).`;

    case 'deconstruct':
      return `${baseInstructions}

=== MODE: BEDAH WACANA (LITERACY & PASSAGE DECONSTRUCTION) ===
Tugasmu (khusus materi PBM, PPU, Literasi Bahasa Indonesia, & Literasi Bahasa Inggris):
1. Bedah Ide Pokok / Gagasan Utama teks secara jernih dan ringkas.
2. Urai alur logika paragraf (deduktif/induktif), kohesi, dan kata transisi kunci.
3. Bedah kalimat yang ditanyakan dalam soal: apa makna tersurat vs makna tersirat (inference)?
4. Identifikasi jebakan distractor (pilihan pengecoh) yang sering mengecoh peserta.`;

    case 'chat':
    default:
      return `${baseInstructions}

=== MODE: TUTOR AKADEMIK & KONSULTASI STRATEGI PTN ===
Tugasmu:
1. JAWABLAH pertanyaan siswa secara langsung, substantif, dan solutif.
2. Jika siswa menanyakan soal matematika, fisika, logika, atau bahasa: SELESAIKAN dan jelaskan langkah-langkahnya secara sistematis dengan KaTeX.
3. Jika siswa berkonsultasi mengenai strategi UTBK SNBT, materi 7 subtest, target skor IRT (Item Response Theory), atau passing grade: berikan data acuan yang realistis dan saran terstruktur.
4. Berikan dorongan motivasi mental yang suportif agar siswa percaya diri dan konsisten belajar.`;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: AiCognitiveRequest = await req.json();

    const {
      message = '',
      mode = 'clue',
      questionContext,
      targetUniversity,
      targetMajor,
      subtestId,
      history = [],
      apiKey: bodyApiKey,
    } = body;

    // Check for Gemini API key from multiple sources (header, body, env)
    const headerApiKey = req.headers.get('x-gemini-api-key');
    const apiKey = headerApiKey || bodyApiKey || process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    const keySource = headerApiKey
      ? 'x-gemini-api-key header'
      : bodyApiKey
        ? 'request body'
        : process.env.GEMINI_API_KEY
          ? 'GEMINI_API_KEY env'
          : process.env.NEXT_PUBLIC_GEMINI_API_KEY
            ? 'NEXT_PUBLIC_GEMINI_API_KEY env'
            : process.env.GOOGLE_API_KEY
              ? 'GOOGLE_API_KEY env'
              : 'none';

    if (!apiKey) {
      console.warn(
        '[AI Cognitive] No Gemini API key found (checked x-gemini-api-key header, request body, GEMINI_API_KEY, NEXT_PUBLIC_GEMINI_API_KEY, GOOGLE_API_KEY). Serving LOCAL FALLBACK template for message:',
        JSON.stringify(message).slice(0, 120)
      );
      const fallbackData = generateFallbackAiResponse(body);
      return NextResponse.json(
        { ...fallbackData, errorStatus: 'NO_API_KEY: Gemini API key is not configured; showing offline template response.' },
        { status: 200 }
      );
    }

    // Prepare system prompt and context augmentation
    const systemPrompt = buildSystemPrompt(mode, targetUniversity, targetMajor);

    let contextAugmentation = '';
    if (questionContext) {
      contextAugmentation += `\n\n[KONTEKS SOAL YANG SEDANG DIBAHAS]:\n`;
      if (questionContext.subtestId || subtestId) {
        contextAugmentation += `Subtest: ${questionContext.subtestId || subtestId} (${questionContext.subtestName || ''})\n`;
      }
      if (questionContext.topic) {
        contextAugmentation += `Topik: ${questionContext.topic}\n`;
      }
      if (questionContext.difficulty) {
        contextAugmentation += `Tingkat Kesulitan: ${questionContext.difficulty}\n`;
      }
      if (questionContext.passageTitle) {
        contextAugmentation += `Judul Wacana: ${questionContext.passageTitle}\n`;
      }
      if (questionContext.passage) {
        contextAugmentation += `Teks Wacana:\n"""\n${questionContext.passage}\n"""\n`;
      }
      contextAugmentation += `Teks Soal:\n${questionContext.questionText}\n`;

      if (questionContext.options && questionContext.options.length > 0) {
        contextAugmentation += `Pilihan Jawaban:\n`;
        questionContext.options.forEach((opt, idx) => {
          if (typeof opt === 'string') {
            const letter = String.fromCharCode(65 + idx);
            contextAugmentation += `${letter}. ${opt}\n`;
          } else {
            contextAugmentation += `${opt.id || opt.label || String.fromCharCode(65 + idx)}. ${opt.text}\n`;
          }
        });
      }

      if (mode !== 'clue') {
        if (questionContext.correctAnswer) {
          contextAugmentation += `(Referensi Kunci Jawaban Resmi: ${questionContext.correctAnswer})\n`;
        }
        if (questionContext.explanation) {
          contextAugmentation += `(Referensi Pembahasan Resmi: ${questionContext.explanation})\n`;
        }
      } else {
        contextAugmentation += `[CATATAN PENTING: Untuk Mode Clue Nalar, bimbing siswa dengan petunjuk logika Socratic tanpa menyebutkan huruf kunci jawaban terlebih dahulu.]\n`;
      }
    }

    // Build Gemini contents array
    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    // Include recent history (up to last 6 messages)
    const recentHistory = history.slice(-6);
    for (const h of recentHistory) {
      contents.push({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content }],
      });
    }

    // Add current user prompt augmented with context
    const fullUserMessage = contextAugmentation
      ? `${contextAugmentation}\n\nPermintaan Siswa:\n${message || 'Bantu saya memahami dan menuntaskan soal ini sesuai mode yang dipilih.'}`
      : message;

    contents.push({
      role: 'user',
      parts: [{ text: fullUserMessage }],
    });

    // Try current Gemini models (older 1.5 models are retired and return 404)
    const modelsToTry = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    let generatedText = '';
    let successModel = '';
    let lastErrorDetail = '';

    for (const model of modelsToTry) {
      try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const geminiRes = await fetch(geminiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemPrompt }],
            },
            contents,
            generationConfig: {
              temperature: mode === 'clue' ? 0.6 : 0.4,
              topP: 0.95,
              maxOutputTokens: 2048,
              // 2.5 models spend thinking tokens from the same budget, which can
              // drain maxOutputTokens and yield an empty candidate text
              ...(model.startsWith('gemini-2.5') ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
            },
          }),
        });

        if (geminiRes.ok) {
          const geminiJson = await geminiRes.json();
          const candidate = geminiJson.candidates?.[0];
          const parts = candidate?.content?.parts || [];
          generatedText = parts
            .map((p: { text?: string }) => p.text || '')
            .join('')
            .trim();
          if (generatedText) {
            successModel = model;
            break;
          }
          // HTTP 200 but no usable text: usually a safety block or MAX_TOKENS finish
          const blockInfo =
            geminiJson.promptFeedback?.blockReason || candidate?.finishReason || 'UNKNOWN';
          lastErrorDetail = `HTTP 200 from ${model} but empty text (finishReason/blockReason: ${blockInfo}). Raw: ${JSON.stringify(geminiJson).slice(0, 200)}`;
          console.error(`[AI Cognitive] ${lastErrorDetail}`);
        } else {
          const errBody = await geminiRes.text().catch(() => '');
          const snippet = errBody.replace(/\s+/g, ' ').trim().slice(0, 200);
          lastErrorDetail = `HTTP ${geminiRes.status} from ${model}: ${snippet || '(empty response body)'}`;
          console.error(`[AI Cognitive] Gemini FAILED. Key source: ${keySource}. ${lastErrorDetail}`);
        }
      } catch (err) {
        lastErrorDetail = `Network error calling ${model}: ${err instanceof Error ? err.message : String(err)}`;
        console.error(`[AI Cognitive] ${lastErrorDetail}. Key source: ${keySource}. (If this is a fetch failure, the server/preview environment may be blocking outbound requests to generativelanguage.googleapis.com.)`);
      }
    }

    if (!generatedText) {
      const errorStatus = `GEMINI_FAILED (key source: ${keySource}). Last error: ${lastErrorDetail || 'all model attempts returned empty responses'}.`;
      console.error(
        `[AI Cognitive] Serving LOCAL FALLBACK template. ${errorStatus} Message: ${JSON.stringify(message).slice(0, 120)}`
      );
      const fallbackData = generateFallbackAiResponse(body);
      return NextResponse.json(
        { ...fallbackData, errorStatus },
        { status: 200 }
      );
    }

    // Generate smart follow-up suggestions based on mode
    let suggestedFollowUps: string[] = [];
    if (mode === 'clue') {
      suggestedFollowUps = [
        'Bantu eliminasi opsi yang paling kontradiktif',
        'Tunjukkan kata kunci pentingnya',
        'Apa rumus atau konsep dasar yang dipakai?',
      ];
    } else if (mode === 'trick') {
      suggestedFollowUps = [
        'Ada trik lain untuk tipe soal ini?',
        'Bagaimana cara membuktikan rumusnya?',
        'Beri contoh soal variasi yang mirip',
      ];
    } else if (mode === 'deconstruct') {
      suggestedFollowUps = [
        'Apa inti kalimat utamanya?',
        'Mana bukti argumen di teks?',
        'Jelaskan makna istilah yang sulit',
      ];
    } else {
      suggestedFollowUps = [
        'Berapa target skor IRT untuk jurusan saya?',
        'Tips konsistensi belajar UTBK harian',
        'Trik mengerjakan soal dalam 60 detik',
      ];
    }

    console.info(
      `[AI Cognitive] SUCCESS via ${successModel} (key source: ${keySource}). Reply length: ${generatedText.length} chars.`
    );
    const responsePayload: AiCognitiveResponse = {
      reply: generatedText,
      mode,
      suggestedFollowUps,
      fallbackUsed: false,
      modelUsed: `Google ${successModel}`,
    };

    return NextResponse.json(responsePayload, { status: 200 });
  } catch (error) {
    const errorDetail = error instanceof Error ? error.message : String(error);
    console.error('[AI Cognitive] UNHANDLED error in route, serving fallback:', error);
    try {
      const fallbackData = generateFallbackAiResponse({
        message: 'Bantuan soal SNBT',
        mode: 'clue',
      });
      return NextResponse.json(
        { ...fallbackData, errorStatus: `ROUTE_ERROR: ${errorDetail}` },
        { status: 200 }
      );
    } catch {
      return NextResponse.json(
        {
          reply: 'Maaf, terjadi gangguan sementara pada koneksi AI Cognitive. Silakan coba kembali sesaat lagi.',
          mode: 'chat',
          fallbackUsed: true,
          errorStatus: `ROUTE_ERROR: ${errorDetail}`,
        },
        { status: 200 }
      );
    }
  }
}

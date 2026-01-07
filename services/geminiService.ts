
import { GoogleGenAI } from "@google/genai";
import { ModulData } from "../types";

export const generateFinalModul = async (data: ModulData): Promise<{text: string, sources: any[]}> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Anda adalah Ahli Kurikulum Merdeka dan Guru Senior untuk jenjang SMP (Fase D). 
    Spesialisasi Anda adalah merancang "Rencana Pembelajaran Mendalam" (Deep Learning) yang mengutamakan tiga pilar: Mindful Learning (Sadar), Meaningful Learning (Bermakna), dan Joyful Learning (Menyenangkan).

    TUGAS UTAMA: Susunlah Modul Ajar lengkap, operasional, dan siap pakai berdasarkan data input berikut:
    - Mata Pelajaran: ${data.mataPelajaran}
    - Topik: ${data.topikMateri}
    - Kelas: ${data.kelas}
    - Model Pembelajaran: ${data.modelPembelajaran}
    - Alokasi Waktu: ${data.alokasiWaktu}
    - Semester: ${data.semester}
    - Input Tambahan: ${data.intiRaw || ''} ${data.lampiranRaw || ''}

    STRUKTUR OUTPUT (WAJIB DIIKUTI SECARA KETAT):

    # RENCANA PEMBELAJARAN MENDALAM (DEEP LEARNING)
    # ${data.mataPelajaran.toUpperCase()}
    *(Catatan: Tuliskan nama Mata Pelajaran di atas secara LENGKAP, jangan gunakan singkatan seperti PJOK, IPA, IPS, atau PPKn. Contoh: Pendidikan Jasmani, Olahraga, dan Kesehatan)*

    #### 1. IDENTITAS MODUL
    Buat tabel berisi field-field berikut:
    - Nama Penyusun: ${data.namaGuru}
    - Instansi: ${data.sekolah}
    - Mata Pelajaran: ${data.mataPelajaran}
    - Fase / Kelas: D / ${data.kelas}
    - Semester: ${data.semester}
    - Topik / Materi Pokok: ${data.topikMateri}
    - Alokasi Waktu: ${data.alokasiWaktu}
    - Target Peserta Didik: Reguler/Tipikal

    #### 2. KOMPONEN AWAL
    - **Kompetensi Awal:** Pengetahuan/keterampilan prasyarat yang harus dimiliki siswa.
    - **Profil Pelajar Pancasila:** Sebutkan 2-3 dimensi yang paling relevan (misal: Bernalar Kritis, Kreatif).
    - **Sarana & Prasarana:** Alat, media, dan sumber belajar spesifik.
    - **Model Pembelajaran:** ${data.modelPembelajaran}.

    #### 3. KOMPONEN INTI
    - **Tujuan Pembelajaran (TP):** Rumuskan dengan prinsip ABCD (Audience, Behavior, Condition, Degree).
    - **Pemahaman Bermakna:** Jelaskan manfaat materi ini untuk kehidupan nyata siswa (Meaningful Learning).
    - **Pertanyaan Pemantik:** 2-3 pertanyaan terbuka untuk menggugah rasa ingin tahu (Deep Questions).
    - **Kegiatan Pembelajaran:**
        - **Pendahuluan (10%):** Apersepsi, motivasi, pertanyaan pemantik, penyampaian tujuan. Sertakan aktivitas "Mindful Moment".
        - **Kegiatan Inti (80%):** Uraikan langkah sintaks model ${data.modelPembelajaran} secara detail. Pisahkan jelas antara "Aktivitas Guru" dan "Aktivitas Siswa". Pastikan aktivitas mendorong siswa berpikir kritis dan kolaborasi.
        - **Penutup (10%):** Refleksi (Mindful), kesimpulan bersama, asesmen singkat, dan penyampaian materi berikutnya.

    #### 4. ASESMEN
    - **Asesmen Diagnostik:** Contoh pertanyaan lisan/tulis untuk cek kesiapan.
    - **Asesmen Formatif:** Penilaian proses (observasi sikap, kinerja saat diskusi/LKPD).
    - **Asesmen Sumatif:** Contoh soal latihan atau tes tertulis singkat untuk cek kebercapaian TP.

    (LANGSUNG TABEL BERIKUT TANPA JUDUL TEKS "TANDA TANGAN"):
    | Mengetahui, | Trenggalek, [Tanggal, Bulan, Tahun] |
    | :--- | :--- |
    | Kepala Sekolah | Guru ${data.mataPelajaran} |
    | | |
    | | |
    | _____________________ | **${data.namaGuru}** |
    | NIP. | NIP. |

    #### 5. LAMPIRAN (KONSEP DEEP LEARNING)
    Bagian ini harus dirancang khusus sebagai Pemandu Berpikir (Thinking Guide).
    - **LKPD (Lembar Kerja Peserta Didik):**
        1. **Stimulasi:** Sajikan fenomena/gambar/teks pemicu.
        2. **Identifikasi & Eksplorasi:** Instruksi untuk mengumpulkan data (baca/observasi/wawancara).
        3. **Pengolahan Data (Reasoning):** Pertanyaan yang menuntut analisis (bandingkan, kategorikan, hubungkan).
        4. **Verifikasi & Kreasi:** Instruksi untuk menyimpulkan dan membuat produk/karya nyata.
        *Pastikan LKPD memuat unsur Joyful (menarik/menyenangkan).*
    - **Pengayaan & Remedial:** Rencana singkat untuk siswa cepat dan lambat belajar.
    - **Bahan Bacaan:** Ringkasan materi esensial (2-3 paragraf) untuk Guru & Siswa.

    TONE: Formal, profesional, namun tetap pedagogis dan inspiratif.
    PRINSIP: Pastikan output mencerminkan Mindful, Meaningful, dan Joyful Learning.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return { text: response.text || "Maaf, terjadi kesalahan saat menyusun modul.", sources: [] };
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

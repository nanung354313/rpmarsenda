
import React, { useState, useEffect, useRef } from 'react';
import { Phase, ModulData, Message } from './types';
import { generateFinalModul } from './services/geminiService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [phase, setPhase] = useState<Phase>(Phase.START);
  const [formData, setFormData] = useState<ModulData>({
    namaGuru: '', 
    sekolah: '', 
    tahunAjaran: '2026/2027', 
    semester: '1 (Ganjil)',
    mataPelajaran: 'Bahasa Indonesia', 
    kelas: '7', 
    topikMateri: '', 
    alokasiWaktu: '1 Pertemuan (2 x 40 Menit)', 
    modelPembelajaran: 'Problem Based Learning (PBL)',
    tujuanPembelajaran: '', pertanyaanPemantik: '', kegiatanInti: '', jenisAsesmen: '',
    alatBahan: '', topikLKPD: ''
  });
  const [currentInput, setCurrentInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [finalDoc, setFinalDoc] = useState('');
  const [showPreviewOnMobile, setShowPreviewOnMobile] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const previewContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Handle borderless signature tables after markdown rendering
  useEffect(() => {
    if (finalDoc && previewContentRef.current) {
      const tables = previewContentRef.current.querySelectorAll('table');
      tables.forEach(table => {
        const text = table.textContent || '';
        if (text.includes('Mengetahui') || text.includes('Kepala Sekolah') || text.includes('NIP.')) {
          table.classList.add('signature-table');
          table.style.border = 'none';
          table.querySelectorAll('td, th, tr').forEach(cell => {
            (cell as HTMLElement).style.border = 'none';
            (cell as HTMLElement).style.backgroundColor = 'transparent';
          });
        }
      });
    }
  }, [finalDoc, showPreviewOnMobile]);

  useEffect(() => {
    if (phase === Phase.START) {
      resetToStart();
    }
  }, []);

  const resetToStart = () => {
    setMessages([]);
    addAssistantMessage("Selamat datang Bapak/Ibu Guru! 🌟\n\nLengkapi **Identitas Modul** di bawah untuk mulai menyusun modul secara otomatis.");
    setPhase(Phase.IDENTITY);
    setFinalDoc('');
    setShowPreviewOnMobile(false);
  };

  const addAssistantMessage = (content: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'assistant',
      content,
      timestamp: new Date()
    }]);
  };

  const addUserMessage = (content: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date()
    }]);
  };

  const updateFormData = (field: keyof ModulData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleIdentitySubmit = () => {
    const requiredFields: (keyof ModulData)[] = ['namaGuru', 'sekolah', 'mataPelajaran', 'topikMateri'];
    const missing = requiredFields.filter(f => !formData[f]);
    
    if (missing.length > 0) {
      alert("Mohon lengkapi field wajib.");
      return;
    }

    addUserMessage(`Identitas Selesai: ${formData.topikMateri}`);
    addAssistantMessage("**TAHAP 2: KOMPONEN INTI**\nJelaskan singkat: TP, Pertanyaan Pemantik, Kegiatan Inti, & Asesmen.");
    setPhase(Phase.CORE_COMPONENTS);
  };

  const handleGenerateFullModul = async () => {
    const requiredFields: (keyof ModulData)[] = ['namaGuru', 'sekolah', 'mataPelajaran', 'topikMateri'];
    if (requiredFields.some(f => !formData[f])) {
      alert("Lengkapi data identitas terlebih dahulu.");
      return;
    }

    setIsProcessing(true);
    addAssistantMessage("Sedang menyusun modul lengkap menggunakan kecerdasan buatan... ⏳");
    
    try {
      const result = await generateFinalModul(formData);
      setFinalDoc(result.text);
      setPhase(Phase.FINISHED);
      setShowPreviewOnMobile(true);
      addAssistantMessage("Modul Ajar berhasil disusun! ✨");
    } catch (error: any) {
      console.error("Generation error:", error);
      addAssistantMessage("Terjadi kesalahan sistem saat menyusun materi. Silakan coba lagi.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNextStep = async () => {
    if (!currentInput.trim()) return;
    const input = currentInput;
    addUserMessage(input);
    setCurrentInput('');

    if (phase === Phase.CORE_COMPONENTS) {
      setFormData(prev => ({ ...prev, intiRaw: input }));
      addAssistantMessage("**TAHAP 3: LAMPIRAN**\nSebutkan Alat & Bahan serta fokus LKPD.");
      setPhase(Phase.APPENDICES);
    } else if (phase === Phase.APPENDICES) {
      setFormData(prev => ({ ...prev, lampiranRaw: input }));
      handleGenerateFullModul();
    }
  };

  const handlePrint = () => {
    const content = document.getElementById('modul-content-body')?.innerHTML;
    if (!content) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<html><head><title>Print</title><style>body{font-family:sans-serif;padding:20px;}table{width:100%;border-collapse:collapse;margin-bottom:20px;}th,td{border:1px solid black;padding:8px;}.signature-table, .signature-table td, .signature-table th, .signature-table tr{border:none !important; background: transparent !important;}</style></head><body>${content}</body></html>`);
    printWindow.document.close();
    printWindow.print();
  };

  const exportToDoc = () => {
    const content = document.getElementById('modul-content-body')?.innerHTML;
    if (!content) return;
    const blob = new Blob(['\ufeff', `<html><head><style>table{border-collapse:collapse; width:100%;} th,td{border:1px solid black; padding:5px;} .signature-table, .signature-table td, .signature-table th, .signature-table tr{border:none !important;}</style></head><body>${content}</body></html>`], { type: 'application/msword' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Modul_${formData.topikMateri}.doc`;
    link.click();
  };

  const inputClass = "w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600 focus:bg-white outline-none transition-all text-sm font-semibold";
  const selectClass = "w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-600 focus:bg-white outline-none transition-all text-sm font-bold cursor-pointer";
  const labelClass = "text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block";

  return (
    <div className="flex flex-col h-full w-full bg-white overflow-hidden animate-app-screen">
      <header className="bg-indigo-700 text-white pt-[var(--sat,10px)] pb-4 px-5 flex justify-between items-center shadow-md z-40 relative">
        <div className="flex items-center gap-3" onClick={resetToStart}>
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-black tracking-tight uppercase">Modul Generator</h1>
            <p className="text-[8px] font-bold opacity-70 tracking-widest uppercase">SMP Fase D</p>
          </div>
        </div>
        
        {phase === Phase.FINISHED && (
          <div className="flex gap-2">
            <button 
              onClick={() => setShowPreviewOnMobile(!showPreviewOnMobile)} 
              className="bg-white/20 p-2 rounded-xl active:scale-90 transition-transform"
            >
              {showPreviewOnMobile ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              )}
            </button>
          </div>
        )}
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        <div className={`flex flex-col w-full h-full transition-transform duration-300 ease-in-out absolute inset-0 z-10 ${showPreviewOnMobile ? '-translate-x-full' : 'translate-x-0'}`}>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] p-4 rounded-2xl text-sm shadow-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 rounded-tl-none'}`}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                </div>
              </div>
            ))}

            {phase === Phase.IDENTITY && (
              <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xl space-y-6 mb-10">
                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Nama Guru</label>
                    <input type="text" className={inputClass} placeholder="Ketik nama..." value={formData.namaGuru} onChange={(e) => updateFormData('namaGuru', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Nama Sekolah</label>
                    <input type="text" className={inputClass} placeholder="Ketik SMP..." value={formData.sekolah} onChange={(e) => updateFormData('sekolah', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Mata Pelajaran (Lengkap)</label>
                    <select className={selectClass} value={formData.mataPelajaran} onChange={(e) => updateFormData('mataPelajaran', e.target.value)}>
                      <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                      <option value="Matematika">Matematika</option>
                      <option value="Ilmu Pengetahuan Alam">Ilmu Pengetahuan Alam</option>
                      <option value="Ilmu Pengetahuan Sosial">Ilmu Pengetahuan Sosial</option>
                      <option value="Bahasa Inggris">Bahasa Inggris</option>
                      <option value="Informatika">Informatika</option>
                      <option value="Pendidikan Pancasila">Pendidikan Pancasila</option>
                      <option value="Pendidikan Agama & Budi Pekerti">Pendidikan Agama & Budi Pekerti</option>
                      <option value="Pendidikan Jasmani, Olahraga, dan Kesehatan">Pendidikan Jasmani, Olahraga, dan Kesehatan</option>
                      <option value="Seni Budaya">Seni Budaya</option>
                      <option value="Prakarya">Prakarya</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Kelas</label>
                      <select className={selectClass} value={formData.kelas} onChange={(e) => updateFormData('kelas', e.target.value)}>
                        <option value="7">Kelas 7</option>
                        <option value="8">Kelas 8</option>
                        <option value="9">Kelas 9</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Semester</label>
                      <select className={selectClass} value={formData.semester} onChange={(e) => updateFormData('semester', e.target.value)}>
                        <option value="1 (Ganjil)">Ganjil</option>
                        <option value="2 (Genap)">Genap</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Model Pembelajaran</label>
                    <select className={selectClass} value={formData.modelPembelajaran} onChange={(e) => updateFormData('modelPembelajaran', e.target.value)}>
                      <option value="Problem Based Learning (PBL)">Problem Based Learning (PBL)</option>
                      <option value="Project Based Learning (PjBL)">Project Based Learning (PjBL)</option>
                      <option value="Discovery Learning">Discovery Learning</option>
                      <option value="Inquiry Learning">Inquiry Learning</option>
                      <option value="Kontekstual">Kontekstual</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Alokasi Waktu</label>
                    <select className={selectClass} value={formData.alokasiWaktu} onChange={(e) => updateFormData('alokasiWaktu', e.target.value)}>
                      <option value="1 Pertemuan (2 x 40 Menit)">1 Pertemuan (2x40m)</option>
                      <option value="2 Pertemuan (4 x 40 Menit)">2 Pertemuan (4x40m)</option>
                      <option value="3 Pertemuan (6 x 40 Menit)">3 Pertemuan (6x40m)</option>
                      <option value="4 Pertemuan (8 x 40 Menit)">4 Pertemuan (8x40m)</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Topik / Materi Pokok</label>
                    <input type="text" placeholder="Contoh: Ekosistem Laut..." className={inputClass} value={formData.topikMateri} onChange={(e) => updateFormData('topikMateri', e.target.value)} />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button 
                    onClick={handleIdentitySubmit} 
                    disabled={isProcessing}
                    className="flex-1 bg-slate-100 text-indigo-700 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all disabled:opacity-50"
                  >
                    Manual
                  </button>
                  <button 
                    onClick={handleGenerateFullModul} 
                    disabled={!formData.topikMateri || isProcessing}
                    className="flex-[2] bg-indigo-700 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Menyusun...</span>
                      </>
                    ) : (
                      "Auto Buat"
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {(phase === Phase.CORE_COMPONENTS || phase === Phase.APPENDICES) && (
            <div className="p-4 bg-white border-t border-slate-100 pb-[calc(1.5rem+var(--sab,0px))]">
              <div className="flex items-center gap-2">
                <input 
                  type="text"
                  value={currentInput} 
                  onChange={e => setCurrentInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleNextStep()}
                  placeholder="Ketik detail materi..." 
                  className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-600 outline-none" 
                />
                <button 
                  onClick={handleNextStep} 
                  className="bg-indigo-700 text-white p-4 rounded-2xl active:scale-90 shadow-md transition-transform"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={`w-full h-full transition-transform duration-300 ease-in-out absolute inset-0 z-20 bg-white flex flex-col ${showPreviewOnMobile ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50 pt-[calc(0.5rem+var(--sat,0px))]">
            <button onClick={() => setShowPreviewOnMobile(false)} className="text-indigo-700 text-[10px] font-black uppercase flex items-center gap-1 active:opacity-50 transition-opacity">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg> Chat
            </button>
            <div className="flex gap-2">
              <button onClick={exportToDoc} className="bg-white px-3 py-2 rounded-xl text-[10px] font-bold border border-slate-200 shadow-sm active:bg-slate-50">DOC</button>
              <button onClick={handlePrint} className="bg-indigo-700 text-white px-3 py-2 rounded-xl text-[10px] font-bold shadow-sm active:opacity-90">CETAK</button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-5 overscroll-contain" id="modul-content-body" style={{ WebkitOverflowScrolling: 'touch' }} ref={previewContentRef}>
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{finalDoc}</ReactMarkdown>
            </div>
          </div>

          <div className="p-4 bg-slate-50 flex gap-2 pb-[calc(1.5rem+var(--sab,0px))] border-t border-slate-100">
            <button onClick={resetToStart} className="flex-1 bg-white border border-slate-200 py-3 rounded-xl text-[10px] font-black text-slate-500 uppercase active:bg-slate-50">Baru</button>
            <button onClick={handleGenerateFullModul} className="flex-1 bg-amber-500 py-3 rounded-xl text-[10px] font-black text-white uppercase shadow-md active:scale-95 transition-transform">Regen</button>
          </div>
        </div>
      </div>

      {isProcessing && (
        <div className="fixed inset-0 bg-indigo-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-10 text-center">
          <div className="bg-white rounded-[2rem] p-8 shadow-2xl space-y-4 max-w-xs w-full animate-app-screen">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <div>
              <p className="text-indigo-900 font-black uppercase text-[10px] tracking-widest">AI Sedang Menyusun</p>
              <p className="text-slate-400 text-[8px] mt-1 font-bold">Mohon tunggu sebentar...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

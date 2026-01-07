
export enum Phase {
  START = 0,
  IDENTITY = 1,
  CORE_COMPONENTS = 2,
  APPENDICES = 3,
  GENERATING = 4,
  FINISHED = 5
}

export interface ModulData {
  namaGuru?: string;
  sekolah?: string;
  tahunAjaran?: string;
  semester?: string;
  mataPelajaran?: string;
  kelas?: string;
  topikMateri?: string;
  alokasiWaktu?: string;
  modelPembelajaran?: string;
  tujuanPembelajaran?: string;
  pertanyaanPemantik?: string;
  kegiatanInti?: string;
  jenisAsesmen?: string;
  alatBahan?: string;
  topikLKPD?: string;
  // Fields for storing raw input from chat steps
  identitasRaw?: string;
  intiRaw?: string;
  lampiranRaw?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

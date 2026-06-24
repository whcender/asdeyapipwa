export type JobStatus = "devam_ediyor" | "tamamlandi" | "tahsil_edildi" | "iptal";

export interface Customer {
  id: string;
  adSoyad: string;
  telefon: string;
  adres: string;
  not: string;
  createdAt: string;
}

export interface Job {
  id: string;
  musteriId: string;
  musteriAd: string;
  telefon: string;
  adres: string;
  isTipi: string;
  toplamTutar: number;
  alinanKapora: number;
  odenenToplam: number;
  kalanTutar: number;
  durum: JobStatus;
  isTarihi: string;
  not: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  isId: string;
  musteriAd: string;
  tutar: number;
  tarih: string;
  aciklama: string;
  createdAt: string;
}

export interface AppData { customers: Customer[]; jobs: Job[]; payments: Payment[] }
export type NewJobInput = Pick<Job, "musteriAd" | "telefon" | "adres" | "isTipi" | "toplamTutar" | "alinanKapora" | "isTarihi" | "not">;
export type NewPaymentInput = Pick<Payment, "isId" | "tutar" | "tarih" | "aciklama">;

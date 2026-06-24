import type { JobStatus } from "./types";

export const money = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
export const dateTR = (value: string) => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T12:00:00`));
export const today = () => new Date().toISOString().slice(0, 10);
export const statusLabel: Record<JobStatus, string> = {
  devam_ediyor: "Devam Ediyor",
  tamamlandi: "Tamamlandı",
  tahsil_edildi: "Tahsil Edildi",
  iptal: "İptal",
};
export const statusStyle: Record<JobStatus, string> = {
  devam_ediyor: "bg-amber-50 text-amber-700",
  tamamlandi: "bg-violet-50 text-violet-700",
  tahsil_edildi: "bg-emerald-50 text-emerald-700",
  iptal: "bg-slate-100 text-slate-500",
};

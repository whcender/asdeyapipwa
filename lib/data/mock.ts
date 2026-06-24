import type { AppData } from "../types";

const iso = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
};

export const mockData: AppData = {
  customers: [
    { id: "c1", adSoyad: "Mehmet Yılmaz", telefon: "0532 410 22 18", adres: "Kadıköy, İstanbul", not: "Mutfak dolabı", createdAt: new Date().toISOString() },
    { id: "c2", adSoyad: "Ayşe Demir", telefon: "0544 318 07 42", adres: "Ataşehir, İstanbul", not: "", createdAt: new Date().toISOString() },
    { id: "c3", adSoyad: "Kerem Arslan", telefon: "0507 625 19 30", adres: "Ümraniye, İstanbul", not: "", createdAt: new Date().toISOString() },
  ],
  jobs: [
    { id: "j1", musteriId: "c1", musteriAd: "Mehmet Yılmaz", telefon: "0532 410 22 18", adres: "Kadıköy, İstanbul", isTipi: "Mutfak Dolabı", toplamTutar: 85000, alinanKapora: 25000, odenenToplam: 45000, kalanTutar: 40000, durum: "devam_ediyor", isTarihi: iso(3), not: "Mat beyaz kapak, siyah kulp", createdAt: new Date().toISOString() },
    { id: "j2", musteriId: "c2", musteriAd: "Ayşe Demir", telefon: "0544 318 07 42", adres: "Ataşehir, İstanbul", isTipi: "Banyo Yenileme", toplamTutar: 62000, alinanKapora: 20000, odenenToplam: 62000, kalanTutar: 0, durum: "tahsil_edildi", isTarihi: iso(12), not: "", createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: "j3", musteriId: "c3", musteriAd: "Kerem Arslan", telefon: "0507 625 19 30", adres: "Ümraniye, İstanbul", isTipi: "Parke Döşeme", toplamTutar: 38000, alinanKapora: 10000, odenenToplam: 10000, kalanTutar: 28000, durum: "tamamlandi", isTarihi: iso(18), not: "Ödeme bekleniyor", createdAt: new Date(Date.now() - 172800000).toISOString() },
  ],
  payments: [
    { id: "p1", isId: "j1", musteriAd: "Mehmet Yılmaz", tutar: 25000, tarih: iso(3), aciklama: "Kapora", createdAt: new Date().toISOString() },
    { id: "p2", isId: "j1", musteriAd: "Mehmet Yılmaz", tutar: 20000, tarih: iso(1), aciklama: "Ara ödeme", createdAt: new Date().toISOString() },
    { id: "p3", isId: "j2", musteriAd: "Ayşe Demir", tutar: 20000, tarih: iso(12), aciklama: "Kapora", createdAt: new Date().toISOString() },
    { id: "p4", isId: "j2", musteriAd: "Ayşe Demir", tutar: 42000, tarih: iso(2), aciklama: "Kalan ödeme", createdAt: new Date().toISOString() },
    { id: "p5", isId: "j3", musteriAd: "Kerem Arslan", tutar: 10000, tarih: iso(18), aciklama: "Kapora", createdAt: new Date().toISOString() },
  ],
};

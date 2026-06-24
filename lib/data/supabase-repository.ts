import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AppData, Customer, Job, NewPaymentInput, Payment } from "../types";
import type { DataRepository } from "./repository";

const customerToRow = (c: Customer) => ({ id: c.id, ad_soyad: c.adSoyad, telefon: c.telefon, adres: c.adres, notlar: c.not, created_at: c.createdAt });
const jobToRow = (j: Job) => ({ id: j.id, musteri_id: j.musteriId, musteri_ad: j.musteriAd, telefon: j.telefon, adres: j.adres, is_tipi: j.isTipi, toplam_tutar: j.toplamTutar, alinan_kapora: j.alinanKapora, odenen_toplam: j.odenenToplam, kalan_tutar: j.kalanTutar, durum: j.durum, is_tarihi: j.isTarihi, notlar: j.not, created_at: j.createdAt });
const paymentToRow = (p: Payment) => ({ id: p.id, is_id: p.isId, musteri_ad: p.musteriAd, tutar: p.tutar, tarih: p.tarih, aciklama: p.aciklama, created_at: p.createdAt });
const rowToCustomer = (r: any): Customer => ({ id: r.id, adSoyad: r.ad_soyad, telefon: r.telefon, adres: r.adres, not: r.notlar || "", createdAt: r.created_at });
const rowToJob = (r: any): Job => ({ id: r.id, musteriId: r.musteri_id, musteriAd: r.musteri_ad, telefon: r.telefon, adres: r.adres || "", isTipi: r.is_tipi?.trim() || "Belirtilmedi", toplamTutar: Number(r.toplam_tutar), alinanKapora: Number(r.alinan_kapora), odenenToplam: Number(r.odenen_toplam), kalanTutar: Number(r.kalan_tutar), durum: r.durum, isTarihi: r.is_tarihi, not: r.notlar || "", createdAt: r.created_at });
const rowToPayment = (r: any): Payment => ({ id: r.id, isId: r.is_id, musteriAd: r.musteri_ad, tutar: Number(r.tutar), tarih: r.tarih, aciklama: r.aciklama || "", createdAt: r.created_at });

export class SupabaseRepository implements DataRepository {
  private client: SupabaseClient;
  constructor(url: string, key: string) { this.client = createClient(url, key); }
  async getAll(): Promise<AppData> {
    const [customers, jobs, payments] = await Promise.all([
      this.client.from("customers").select("*").order("created_at", { ascending: false }),
      this.client.from("jobs").select("*").order("created_at", { ascending: false }),
      this.client.from("payments").select("*").order("tarih", { ascending: false }),
    ]);
    const error = customers.error || jobs.error || payments.error; if (error) throw error;
    return { customers: (customers.data || []).map(rowToCustomer), jobs: (jobs.data || []).map(rowToJob), payments: (payments.data || []).map(rowToPayment) };
  }
  async createCustomer(customer: Customer) { const { error } = await this.client.from("customers").insert(customerToRow(customer)); if (error) throw error; return customer; }
  async deleteCustomer(customerId: string) { const { error } = await this.client.from("customers").delete().eq("id", customerId); if (error) throw error; }
  async createJob(job: Job) { const { error } = await this.client.from("jobs").insert(jobToRow(job)); if (error) throw error; return job; }
  async updateJob(job: Job) { const { error } = await this.client.from("jobs").update(jobToRow(job)).eq("id", job.id); if (error) throw error; return job; }
  async deleteJob(jobId: string) { const { error } = await this.client.from("jobs").delete().eq("id", jobId); if (error) throw error; }
  async addPayment(payment: Payment, input: NewPaymentInput) {
    const { data, error } = await this.client.rpc("add_payment", { payment_row: paymentToRow(payment) });
    if (error) throw error;
    return { payment, job: rowToJob(data) };
  }
}

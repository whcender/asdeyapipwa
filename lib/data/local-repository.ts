import type { AppData, Customer, Job, NewPaymentInput, Payment } from "../types";
import type { DataRepository } from "./repository";
import { mockData } from "./mock";

const KEY = "asde-takip-data-v1";
const cloneMock = () => JSON.parse(JSON.stringify(mockData)) as AppData;

export class LocalRepository implements DataRepository {
  private read(): AppData {
    if (typeof window === "undefined") return cloneMock();
    const stored = localStorage.getItem(KEY);
    if (!stored) { const initial = cloneMock(); this.write(initial); return initial; }
    try { return JSON.parse(stored) as AppData; } catch { const initial = cloneMock(); this.write(initial); return initial; }
  }
  private write(data: AppData) { if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(data)); }
  async getAll() { return this.read(); }
  async createCustomer(customer: Customer) { const data = this.read(); data.customers.unshift(customer); this.write(data); return customer; }
  async deleteCustomer(customerId: string) {
    const data = this.read();
    if (data.jobs.some((job) => job.musteriId === customerId)) throw new Error("Bu müşteriye bağlı iş var, önce işleri silmelisin.");
    data.customers = data.customers.filter((item) => item.id !== customerId);
    this.write(data);
  }
  async createJob(job: Job) { const data = this.read(); data.jobs.unshift(job); this.write(data); return job; }
  async updateJob(job: Job) { const data = this.read(); data.jobs = data.jobs.map((item) => item.id === job.id ? job : item); this.write(data); return job; }
  async deleteJob(jobId: string) {
    const data = this.read();
    data.jobs = data.jobs.filter((item) => item.id !== jobId);
    data.payments = data.payments.filter((item) => item.isId !== jobId);
    this.write(data);
  }
  async addPayment(payment: Payment, input: NewPaymentInput) {
    const data = this.read();
    const current = data.jobs.find((item) => item.id === input.isId);
    if (!current) throw new Error("İş bulunamadı");
    if (input.tutar <= 0 || input.tutar > current.kalanTutar) throw new Error("Ödeme tutarı kalan tutardan fazla olamaz.");
    const odenenToplam = current.odenenToplam + input.tutar;
    const kalanTutar = Math.max(0, current.toplamTutar - odenenToplam);
    const job = { ...current, odenenToplam, kalanTutar, durum: kalanTutar === 0 ? "tahsil_edildi" as const : current.durum };
    data.payments.unshift(payment); data.jobs = data.jobs.map((item) => item.id === job.id ? job : item); this.write(data);
    return { payment, job };
  }
}

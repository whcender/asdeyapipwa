"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getRepository } from "./data";
import type { AppData, Job, NewJobInput, NewPaymentInput, Payment } from "./types";

const empty: AppData = { customers: [], jobs: [], payments: [] };
const repository = getRepository();
const uid = () => typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;

interface Store extends AppData {
  ready: boolean;
  deleteCustomer(customerId: string): Promise<void>;
  createJob(input: NewJobInput): Promise<Job>;
  updateJob(job: Job): Promise<void>;
  deleteJob(jobId: string): Promise<void>;
  addPayment(input: NewPaymentInput): Promise<Payment>;
}
const Context = createContext<Store | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(empty);
  const [ready, setReady] = useState(false);
  useEffect(() => { repository.getAll().then(setData).finally(() => setReady(true)); }, []);

  const deleteCustomer = useCallback(async (customerId: string) => {
    if (data.jobs.some((job) => job.musteriId === customerId)) {
      throw new Error("Bu müşteriye bağlı iş var, önce işleri silmelisin.");
    }
    await repository.deleteCustomer(customerId);
    setData((current) => ({ ...current, customers: current.customers.filter((item) => item.id !== customerId) }));
  }, [data.jobs]);

  const createJob = useCallback(async (input: NewJobInput) => {
    const now = new Date().toISOString();
    const normalizedInput = { ...input, isTipi: input.isTipi.trim() || "Belirtilmedi" };
    let customer = data.customers.find((item) => item.telefon.replace(/\D/g, "") === input.telefon.replace(/\D/g, "") && input.telefon);
    if (!customer) {
      customer = { id: uid(), adSoyad: input.musteriAd, telefon: input.telefon, adres: input.adres, not: "", createdAt: now };
      await repository.createCustomer(customer);
    }
    const paid = Math.min(input.alinanKapora, input.toplamTutar);
    let job: Job = { id: uid(), musteriId: customer.id, ...normalizedInput, alinanKapora: paid, odenenToplam: 0, kalanTutar: input.toplamTutar, durum: "devam_ediyor", createdAt: now };
    await repository.createJob(job);
    let payment: Payment | undefined;
    if (paid > 0) {
      payment = { id: uid(), isId: job.id, musteriAd: job.musteriAd, tutar: paid, tarih: job.isTarihi, aciklama: "Kapora", createdAt: now };
      const result = await repository.addPayment(payment, { isId: job.id, tutar: paid, tarih: job.isTarihi, aciklama: "Kapora" });
      job = result.job;
    }
    setData((current) => ({ customers: current.customers.some((c) => c.id === customer!.id) ? current.customers : [customer!, ...current.customers], jobs: [job, ...current.jobs], payments: payment ? [payment, ...current.payments] : current.payments }));
    return job;
  }, [data.customers]);

  const updateJob = useCallback(async (job: Job) => {
    const normalized = { ...job, isTipi: job.isTipi.trim() || "Belirtilmedi", kalanTutar: Math.max(0, job.toplamTutar - job.odenenToplam), durum: job.toplamTutar - job.odenenToplam <= 0 ? "tahsil_edildi" as const : job.durum };
    await repository.updateJob(normalized);
    setData((current) => ({ ...current, jobs: current.jobs.map((item) => item.id === normalized.id ? normalized : item) }));
  }, []);

  const deleteJob = useCallback(async (jobId: string) => {
    await repository.deleteJob(jobId);
    setData((current) => ({ ...current, jobs: current.jobs.filter((item) => item.id !== jobId), payments: current.payments.filter((item) => item.isId !== jobId) }));
  }, []);

  const addPayment = useCallback(async (input: NewPaymentInput) => {
    const job = data.jobs.find((item) => item.id === input.isId); if (!job) throw new Error("İş bulunamadı");
    const payment: Payment = { id: uid(), isId: job.id, musteriAd: job.musteriAd, tutar: input.tutar, tarih: input.tarih, aciklama: input.aciklama, createdAt: new Date().toISOString() };
    const result = await repository.addPayment(payment, input);
    setData((current) => ({ ...current, payments: [payment, ...current.payments], jobs: current.jobs.map((item) => item.id === result.job.id ? result.job : item) }));
    return payment;
  }, [data.jobs]);

  const value = useMemo(() => ({ ...data, ready, deleteCustomer, createJob, updateJob, deleteJob, addPayment }), [data, ready, deleteCustomer, createJob, updateJob, deleteJob, addPayment]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAppStore() { const value = useContext(Context); if (!value) throw new Error("Store bulunamadı"); return value; }

"use client";

import { useMemo, useState } from "react";
import { Banknote, Save } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { today } from "@/lib/format";
import type { Job, JobStatus, NewJobInput } from "@/lib/types";
import { MoneyInput } from "./money-input";

const parseMoney = (value: FormDataEntryValue | null) => Number(String(value || "0"));

export function JobForm({ onSaved, editing }: { onSaved: (job: Job) => void; editing?: Job }) {
  const { createJob, updateJob } = useAppStore();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      if (editing) {
        const total = parseMoney(form.get("toplamTutar"));
        const job: Job = { ...editing, musteriAd: String(form.get("musteriAd")), telefon: String(form.get("telefon")), adres: String(form.get("adres")), isTipi: String(form.get("isTipi")).trim() || "Belirtilmedi", toplamTutar: total, kalanTutar: Math.max(0, total - editing.odenenToplam), isTarihi: String(form.get("isTarihi")) || today(), not: String(form.get("not")), durum: String(form.get("durum")) as JobStatus };
        if (total < editing.odenenToplam) throw new Error("Toplam tutar, ödenen toplamdan düşük olamaz.");
        await updateJob(job); onSaved(job);
      } else {
        const input: NewJobInput = { musteriAd: String(form.get("musteriAd")), telefon: String(form.get("telefon")), adres: String(form.get("adres")), isTipi: String(form.get("isTipi")).trim() || "Belirtilmedi", toplamTutar: parseMoney(form.get("toplamTutar")), alinanKapora: parseMoney(form.get("alinanKapora")), isTarihi: String(form.get("isTarihi")) || today(), not: String(form.get("not")) };
        if (input.toplamTutar <= 0) throw new Error("Toplam tutar 0'dan büyük olmalı.");
        if (input.alinanKapora > input.toplamTutar) throw new Error("Kapora toplam tutardan fazla olamaz.");
        onSaved(await createJob(input));
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Kayıt sırasında bir hata oluştu."); } finally { setSaving(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Müşteri adı" name="musteriAd" required defaultValue={editing?.musteriAd} placeholder="Ad soyad" />
      <Field label="Telefon" name="telefon" defaultValue={editing?.telefon} placeholder="05xx xxx xx xx" inputMode="tel" />
      <Field label="Adres" name="adres" defaultValue={editing?.adres} placeholder="İş adresi" />
      <Field label="İş tipi" name="isTipi" defaultValue={editing?.isTipi === "Belirtilmedi" ? "" : editing?.isTipi} placeholder="Örn. Mutfak dolabı" />
      <div className="grid grid-cols-2 gap-3">
        <MoneyInput label="Toplam tutar" name="toplamTutar" required defaultValue={editing?.toplamTutar} />
        {!editing && <MoneyInput label="Alınan kapora" name="alinanKapora" />}
      </div>
      <Field label="İş tarihi" name="isTarihi" type="date" defaultValue={editing?.isTarihi || today()} />
      {editing && <label><span className="label">Durum</span><select name="durum" defaultValue={editing.durum} className="field"><option value="devam_ediyor">Devam Ediyor</option><option value="tamamlandi">Tamamlandı</option><option value="tahsil_edildi">Tahsil Edildi</option><option value="iptal">İptal</option></select></label>}
      <label><span className="label">Not</span><textarea name="not" defaultValue={editing?.not} className="field min-h-24 resize-none" placeholder="İşle ilgili notlar" /></label>
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      <button disabled={saving} className="primary w-full"><Save size={19} />{saving ? "Kaydediliyor..." : editing ? "Değişiklikleri Kaydet" : "İşi Kaydet"}</button>
    </form>
  );
}

export function PaymentForm({ selectedJobId, onSaved }: { selectedJobId?: string; onSaved: () => void }) {
  const { jobs, addPayment } = useAppStore();
  const eligible = useMemo(() => jobs.filter((job) => job.kalanTutar > 0 && job.durum !== "iptal"), [jobs]);
  const [jobId, setJobId] = useState(selectedJobId || eligible[0]?.id || "");
  const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  const job = jobs.find((item) => item.id === jobId);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); const form = new FormData(event.currentTarget);
    try { await addPayment({ isId: String(form.get("isId")), tutar: parseMoney(form.get("tutar")), tarih: String(form.get("tarih")), aciklama: String(form.get("aciklama")) }); onSaved(); }
    catch (e) { setError(e instanceof Error ? e.message : "Ödeme kaydedilemedi."); } finally { setSaving(false); }
  }
  if (!eligible.length) return <div className="rounded-2xl bg-emerald-50 p-5 text-center text-sm font-semibold text-emerald-700">Bekleyen tahsilat bulunmuyor.</div>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <label><span className="label">İş seç</span><select name="isId" value={jobId} onChange={(e) => setJobId(e.target.value)} className="field">{eligible.map((item) => <option key={item.id} value={item.id}>{item.musteriAd} · {item.isTipi.trim() || "Belirtilmedi"}</option>)}</select></label>
      {job && <div className="flex items-center justify-between rounded-2xl bg-blue-50 p-4 text-sm"><span className="text-slate-600">Kalan tahsilat</span><strong className="text-brand-700">{new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(job.kalanTutar)}</strong></div>}
      <MoneyInput label="Gelen ödeme tutarı" name="tutar" required max={job?.kalanTutar} />
      <Field label="Tarih" name="tarih" type="date" required defaultValue={today()} />
      <Field label="Açıklama" name="aciklama" placeholder="Örn. Ara ödeme" />
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      <button disabled={saving} className="primary w-full"><Banknote size={19} />{saving ? "Kaydediliyor..." : "Ödemeyi Kaydet"}</button>
    </form>
  );
}

function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="block"><span className="label">{label}</span><input {...props} className="field" /></label>;
}

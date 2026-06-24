"use client";

import { useEffect, useMemo, useState } from "react";
import { Banknote, BriefcaseBusiness, CalendarDays, Check, ChevronRight, CircleDollarSign, Clock3, Home, LogOut, MapPin, PackageOpen, Pencil, Phone, Plus, Search, Settings, Trash2, TrendingUp, UserRound, UsersRound, WalletCards } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { authSession, getAuthRepository } from "@/lib/auth-repository";
import { dateTR, money, statusLabel, statusStyle } from "@/lib/format";
import type { Job, JobStatus } from "@/lib/types";
import { EmptyState, Modal, PageHeader } from "./ui";
import { JobForm, PaymentForm } from "./forms";

type Tab = "home" | "jobs" | "customers" | "payments" | "settings";
type Overlay = "new-job" | "new-payment" | "edit-job" | null;
const displayJobType = (value: string) => value.trim() || "Belirtilmedi";
const authRepository = getAuthRepository();

export function AsdeApp() {
  const store = useAppStore();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [currentUser, setCurrentUser] = useState("");
  const [tab, setTab] = useState<Tab>("home");
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);

  useEffect(() => { const username = authSession.getUsername(); setCurrentUser(username || ""); setAuthenticated(Boolean(username)); }, []);
  if (authenticated === null || !store.ready) return <Splash />;
  if (!authenticated) return <Login onLogin={(remember, username) => { authSession.start(username, remember); setCurrentUser(username); setAuthenticated(true); }} />;

  const selectedJob = store.jobs.find((job) => job.id === selectedJobId);
  const logout = () => { authSession.clear(); setCurrentUser(""); setAuthenticated(false); setTab("home"); };
  return (
    <div className="mx-auto min-h-[100dvh] max-w-lg bg-[#f6f8fb] shadow-2xl shadow-slate-200/50">
      <main className="safe-top min-h-[100dvh] px-4 pb-28">
        {selectedJob ? <JobDetail job={selectedJob} payments={store.payments.filter((p) => p.isId === selectedJob.id)} back={() => setSelectedJobId(null)} addPayment={() => setOverlay("new-payment")} edit={() => setOverlay("edit-job")} deleteJob={async () => {
          if (!window.confirm("Bu işi silmek istediğine emin misin? Bu işlem geri alınamaz.")) return;
          try {
            await store.deleteJob(selectedJob.id);
            setSelectedJobId(null);
            setTab("jobs");
          } catch {
            window.alert("İş silinemedi. Lütfen tekrar deneyin.");
          }
        }} /> : (
          <>
            {tab === "home" && <Dashboard jobs={store.jobs} payments={store.payments} openJob={setSelectedJobId} newJob={() => setOverlay("new-job")} />}
            {tab === "jobs" && <Jobs jobs={store.jobs} openJob={setSelectedJobId} newJob={() => setOverlay("new-job")} />}
            {tab === "customers" && <Customers />}
            {tab === "payments" && <Payments />}
            {tab === "settings" && <SettingsPage username={currentUser} logout={logout} />}
          </>
        )}
      </main>
      {!selectedJob && <BottomNav tab={tab} setTab={setTab} />}
      {overlay === "new-job" && <Modal title="Yeni İş Ekle" onClose={() => setOverlay(null)}><JobForm onSaved={(job) => { setOverlay(null); setSelectedJobId(job.id); }} /></Modal>}
      {overlay === "new-payment" && <Modal title="Ödeme Ekle" onClose={() => setOverlay(null)}><PaymentForm selectedJobId={selectedJob?.id} onSaved={() => setOverlay(null)} /></Modal>}
      {overlay === "edit-job" && selectedJob && <Modal title="İşi Düzenle" onClose={() => setOverlay(null)}><JobForm editing={selectedJob} onSaved={() => setOverlay(null)} /></Modal>}
    </div>
  );
}

function Splash() { return <div className="grid min-h-[100dvh] place-items-center bg-brand-500"><div className="text-center text-white"><Logo /><p className="mt-4 text-sm font-semibold opacity-80">İşler yolunda.</p></div></div>; }

function Logo() { return <div className="mx-auto grid h-20 w-20 place-items-center rounded-[26px] bg-white text-4xl font-black text-brand-500 shadow-xl shadow-blue-900/20">A</div>; }

function Login({ onLogin }: { onLogin: (remember: boolean, username: string) => void }) {
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setChecking(true); const form = new FormData(e.currentTarget);
    const username = String(form.get("username")).trim();
    const password = String(form.get("password"));
    try {
      if (await authRepository.checkLogin(username, password)) onLogin(form.get("remember") === "on", username);
      else setError("Kullanıcı adı veya şifre hatalı.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Giriş doğrulanamadı.");
    } finally { setChecking(false); }
  }
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-gradient-to-b from-brand-500 to-brand-700 p-5 safe-top safe-bottom">
      <div className="w-full max-w-sm rounded-[36px] bg-white p-7 shadow-2xl shadow-blue-950/25">
        <div className="mb-8 text-center"><Logo /><h1 className="mt-5 text-3xl font-black tracking-tight">Asde Takip</h1><p className="mt-2 text-sm text-slate-500">İşlerinizi kolayca takip edin</p></div>
        <form onSubmit={submit} className="space-y-4">
          <label><span className="label">Kullanıcı adı</span><input name="username" autoCapitalize="none" autoComplete="username" className="field" placeholder="Kullanıcı adınız" /></label>
          <label><span className="label">Şifre</span><input name="password" type="password" autoComplete="current-password" className="field" placeholder="••••••••" /></label>
          <label className="flex cursor-pointer items-center gap-3 py-1 text-sm font-semibold text-slate-600"><input name="remember" type="checkbox" className="h-5 w-5 rounded border-slate-300 accent-brand-500" /> Beni hatırla</label>
          {error && <p className="rounded-2xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
          <button disabled={checking} className="primary w-full disabled:opacity-60">{checking ? "Kontrol ediliyor..." : "Giriş Yap"} {!checking && <ChevronRight size={19} />}</button>
        </form>
      </div>
    </main>
  );
}

function Dashboard({ jobs, payments, openJob, newJob }: { jobs: Job[]; payments: ReturnType<typeof useAppStore>["payments"]; openJob: (id: string) => void; newJob: () => void }) {
  const now = new Date(); const month = now.getMonth(); const year = now.getFullYear();
  const inMonth = (value: string) => { const d = new Date(`${value}T12:00:00`); return d.getMonth() === month && d.getFullYear() === year; };
  const activeJobs = jobs.filter((j) => j.durum !== "iptal");
  const monthRevenue = activeJobs.filter((j) => inMonth(j.isTarihi)).reduce((sum, j) => sum + j.toplamTutar, 0);
  const monthPaid = payments.filter((p) => inMonth(p.tarih)).reduce((sum, p) => sum + p.tutar, 0);
  const waiting = activeJobs.reduce((sum, j) => sum + j.kalanTutar, 0);
  const total = activeJobs.reduce((sum, j) => sum + j.toplamTutar, 0);
  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><div><p className="text-sm font-semibold text-brand-600">Merhaba, admin 👋</p><h1 className="mt-1 text-3xl font-black tracking-tight">Genel Bakış</h1></div><div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500 font-black text-white shadow-lg shadow-blue-200">A</div></div>
      <div className="grid grid-cols-2 gap-3">
        <Metric icon={<TrendingUp size={19} />} label="Bu ay ciro" value={monthRevenue} color="blue" />
        <Metric icon={<Check size={19} />} label="Bu ay tahsil" value={monthPaid} color="green" />
        <Metric icon={<Clock3 size={19} />} label="Bekleyen" value={waiting} color="amber" />
        <Metric icon={<WalletCards size={19} />} label="Toplam ciro" value={total} color="violet" />
      </div>
      <button onClick={newJob} className="primary my-6 w-full py-4 text-base"><Plus size={22} strokeWidth={2.5} /> Yeni İş Ekle</button>
      <SectionTitle title="Son Eklenen İşler" action="Tümünü gör" />
      <div className="space-y-3">{jobs.slice(0, 4).map((job) => <JobCard key={job.id} job={job} onClick={() => openJob(job.id)} />)}{!jobs.length && <EmptyState text="Henüz iş eklenmemiş." />}</div>
    </div>
  );
}

function Metric({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: "blue" | "green" | "amber" | "violet" }) {
  const styles = { blue: "bg-blue-50 text-blue-600", green: "bg-emerald-50 text-emerald-600", amber: "bg-amber-50 text-amber-600", violet: "bg-violet-50 text-violet-600" };
  return <div className="card p-4"><div className={`mb-4 grid h-9 w-9 place-items-center rounded-xl ${styles[color]}`}>{icon}</div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 truncate text-lg font-black tracking-tight text-slate-900">{money.format(value)}</p></div>;
}

function Jobs({ jobs, openJob, newJob }: { jobs: Job[]; openJob: (id: string) => void; newJob: () => void }) {
  const [query, setQuery] = useState(""); const [filter, setFilter] = useState<"all" | JobStatus>("all");
  const filtered = jobs.filter((job) => (filter === "all" || job.durum === filter) && `${job.musteriAd} ${displayJobType(job.isTipi)}`.toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")));
  const filters: [typeof filter, string][] = [["all", "Tümü"], ["devam_ediyor", "Devam Eden"], ["tamamlandi", "Tamamlanan"], ["tahsil_edildi", "Tahsil Edildi"]];
  return <div><PageHeader title="İşler" subtitle={`${jobs.length} iş kaydı`} action={<button onClick={newJob} className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-blue-200"><Plus /></button>} /><SearchBox value={query} onChange={setQuery} placeholder="Müşteri veya iş ara" /><div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">{filters.map(([value, label]) => <button key={value} onClick={() => setFilter(value)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${filter === value ? "bg-brand-500 text-white" : "bg-white text-slate-600 shadow-sm"}`}>{label}</button>)}</div><div className="space-y-3">{filtered.map((job) => <JobCard key={job.id} job={job} onClick={() => openJob(job.id)} />)}{!filtered.length && <EmptyState text="Aramanıza uygun iş bulunamadı." />}</div></div>;
}

function JobCard({ job, onClick }: { job: Job; onClick: () => void }) {
  return <button onClick={onClick} className="card w-full p-4 text-left transition active:scale-[.99]"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-extrabold text-slate-900">{job.musteriAd}</h3><p className="mt-1 truncate text-sm text-slate-500">{displayJobType(job.isTipi)}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle[job.durum]}`}>{statusLabel[job.durum]}</span></div><div className="my-3 h-px bg-slate-100" /><div className="flex items-end justify-between"><div className="flex items-center gap-1.5 text-xs font-medium text-slate-400"><CalendarDays size={14} />{dateTR(job.isTarihi)}</div><div className="text-right"><p className="text-[11px] font-semibold text-slate-400">Kalan</p><p className={`text-sm font-black ${job.kalanTutar ? "text-amber-600" : "text-emerald-600"}`}>{money.format(job.kalanTutar)}</p></div></div></button>;
}

function JobDetail({ job, payments, back, addPayment, edit, deleteJob }: { job: Job; payments: ReturnType<typeof useAppStore>["payments"]; back: () => void; addPayment: () => void; edit: () => void; deleteJob: () => Promise<void> }) {
  const [deleting, setDeleting] = useState(false);
  const handleDelete = async () => { setDeleting(true); try { await deleteJob(); } finally { setDeleting(false); } };
  return <div><PageHeader title="İş Detayı" subtitle={displayJobType(job.isTipi)} back={back} action={<button onClick={edit} className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm" aria-label="Düzenle"><Pencil size={19} /></button>} />
    <section className="card mb-4 overflow-hidden p-5"><div className="mb-4 flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><UserRound /></div><div><h2 className="font-extrabold">{job.musteriAd}</h2><a href={`tel:${job.telefon}`} className="mt-1 block text-sm font-semibold text-brand-600">{job.telefon}</a></div></div>{job.adres && <p className="flex gap-2 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-500"><MapPin className="mt-0.5 shrink-0" size={17} />{job.adres}</p>}</section>
    <section className="card mb-4 p-5"><div className="mb-5 flex items-center justify-between"><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle[job.durum]}`}>{statusLabel[job.durum]}</span><span className="text-xs font-semibold text-slate-400">{dateTR(job.isTarihi)}</span></div><MoneyRow label="Toplam tutar" value={job.toplamTutar} strong /><MoneyRow label="Alınan kapora" value={job.alinanKapora} /><MoneyRow label="Ödenen toplam" value={job.odenenToplam} positive /><div className="my-3 h-px bg-slate-100" /><MoneyRow label="Kalan tutar" value={job.kalanTutar} strong warning={job.kalanTutar > 0} /></section>
    {job.not && <section className="card mb-4 p-5"><h3 className="mb-2 text-sm font-extrabold">Not</h3><p className="text-sm leading-6 text-slate-600">{job.not}</p></section>}
    <button onClick={addPayment} disabled={job.kalanTutar === 0 || job.durum === "iptal"} className="primary mb-6 w-full disabled:bg-slate-300 disabled:shadow-none"><Plus size={19} />{job.kalanTutar === 0 ? "Tahsilat Tamamlandı" : "Ödeme Ekle"}</button>
    <SectionTitle title="Ödemeler" action={`${payments.length} kayıt`} /><div className="space-y-3">{payments.sort((a, b) => b.tarih.localeCompare(a.tarih)).map((p) => <PaymentRow key={p.id} payment={p} />)}{!payments.length && <EmptyState text="Henüz ödeme eklenmemiş." />}</div>
    <button onClick={handleDelete} disabled={deleting} className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 font-bold text-red-600 transition active:scale-[.98] disabled:opacity-60"><Trash2 size={19} />{deleting ? "Siliniyor..." : "İşi Sil"}</button>
  </div>;
}

function MoneyRow({ label, value, strong, positive, warning }: { label: string; value: number; strong?: boolean; positive?: boolean; warning?: boolean }) { return <div className="flex items-center justify-between py-1.5"><span className={`${strong ? "font-bold text-slate-800" : "text-sm text-slate-500"}`}>{label}</span><span className={`${strong ? "text-lg font-black" : "text-sm font-bold"} ${warning ? "text-amber-600" : positive ? "text-emerald-600" : "text-slate-800"}`}>{money.format(value)}</span></div>; }

function Customers() {
  const { customers, jobs, deleteCustomer } = useAppStore(); const [query, setQuery] = useState("");
  const filtered = customers.filter((c) => `${c.adSoyad} ${c.telefon}`.toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")));
  const removeCustomer = async (customerId: string) => {
    if (!window.confirm("Bu müşteriyi silmek istediğine emin misin? Bu müşteriye bağlı işler ve ödemeler de silinebilir.")) return;
    try { await deleteCustomer(customerId); }
    catch (error) { window.alert(error instanceof Error ? error.message : "Müşteri silinemedi."); }
  };
  return <div><PageHeader title="Müşteriler" subtitle={`${customers.length} müşteri`} /><SearchBox value={query} onChange={setQuery} placeholder="Ad veya telefon ara" /><div className="space-y-3">{filtered.map((c) => <div key={c.id} className="card p-4"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-50 font-black text-brand-600">{c.adSoyad.charAt(0)}</div><div className="min-w-0 flex-1"><h3 className="truncate font-extrabold">{c.adSoyad}</h3>{c.telefon && <a href={`tel:${c.telefon}`} className="mt-0.5 flex items-center gap-1 text-sm text-brand-600"><Phone size={13} />{c.telefon}</a>}</div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">{jobs.filter((j) => j.musteriId === c.id).length} iş</span></div>{c.adres && <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">{c.adres}</p>}<button onClick={() => removeCustomer(c.id)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm font-bold text-red-600"><Trash2 size={16} />Müşteriyi Sil</button></div>)}{!filtered.length && <EmptyState text="Müşteri bulunamadı." />}</div></div>;
}

function Payments() { const { payments } = useAppStore(); const sorted = [...payments].sort((a, b) => b.tarih.localeCompare(a.tarih)); return <div><PageHeader title="Ödemeler" subtitle={`${payments.length} ödeme kaydı`} /><div className="card mb-5 flex items-center justify-between bg-gradient-to-br from-brand-500 to-brand-700 p-5 text-white"><div><p className="text-xs font-semibold text-blue-100">Toplam tahsil edilen</p><p className="mt-1 text-2xl font-black">{money.format(payments.reduce((sum, p) => sum + p.tutar, 0))}</p></div><div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><Banknote /></div></div><div className="space-y-3">{sorted.map((p) => <PaymentRow key={p.id} payment={p} />)}{!sorted.length && <EmptyState text="Henüz ödeme bulunmuyor." />}</div></div>; }

function PaymentRow({ payment }: { payment: ReturnType<typeof useAppStore>["payments"][number] }) { return <div className="card flex items-center gap-3 p-4"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><CircleDollarSign size={21} /></div><div className="min-w-0 flex-1"><h3 className="truncate text-sm font-extrabold">{payment.musteriAd}</h3><p className="mt-0.5 truncate text-xs text-slate-500">{payment.aciklama || "Ödeme"} · {dateTR(payment.tarih)}</p></div><strong className="text-sm text-emerald-600">+{money.format(payment.tutar)}</strong></div>; }

function SettingsPage({ username, logout }: { username: string; logout: () => void }) { return <div><PageHeader title="Ayarlar" subtitle="Uygulama tercihleri" /><section className="card mb-4 p-5"><p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">Hesap</p><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><UserRound /></div><div><h3 className="font-extrabold">{username}</h3><p className="text-sm text-slate-500">Asde Takip kullanıcısı</p></div></div></section><section className="card mb-6 p-5"><p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">PWA Kurulumu</p><div className="flex gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-brand-600"><PackageOpen size={19} /></div><p className="text-sm leading-6 text-slate-600">iPhone’da uygulamayı kurmak için <strong>Safari → Paylaş → Ana Ekrana Ekle</strong> adımlarını izleyin.</p></div></section><button onClick={logout} className="secondary w-full text-red-600"><LogOut size={19} /> Çıkış Yap</button><p className="mt-6 text-center text-xs text-slate-400">Asde Takip · v1.0</p></div>; }

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) { return <label className="relative mb-4 block"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} /><input value={value} onChange={(e) => onChange(e.target.value)} className="field bg-white pl-11" placeholder={placeholder} /></label>; }
function SectionTitle({ title, action }: { title: string; action: string }) { return <div className="mb-3 flex items-center justify-between"><h2 className="text-base font-extrabold">{title}</h2><span className="text-xs font-bold text-brand-600">{action}</span></div>; }

function BottomNav({ tab, setTab }: { tab: Tab; setTab: (tab: Tab) => void }) {
  const items: [Tab, string, React.ReactNode][] = [["home", "Ana Sayfa", <Home key="h" />], ["jobs", "İşler", <BriefcaseBusiness key="j" />], ["customers", "Müşteriler", <UsersRound key="c" />], ["payments", "Ödemeler", <Banknote key="p" />], ["settings", "Ayarlar", <Settings key="s" />]];
  return <nav className="safe-bottom fixed bottom-0 left-1/2 z-40 flex w-full max-w-lg -translate-x-1/2 border-t border-slate-100 bg-white/95 px-2 pt-2 shadow-[0_-8px_30px_rgba(15,23,42,.06)] backdrop-blur-xl">{items.map(([value, label, icon]) => <button key={value} onClick={() => setTab(value)} className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-1 text-[10px] font-bold transition ${tab === value ? "text-brand-600" : "text-slate-400"}`}><span className={`grid h-8 w-10 place-items-center rounded-xl [&>svg]:h-5 [&>svg]:w-5 ${tab === value ? "bg-brand-50" : ""}`}>{icon}</span><span className="truncate">{label}</span></button>)}</nav>;
}

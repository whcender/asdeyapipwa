"use client";

import { ChevronLeft, X } from "lucide-react";

export function PageHeader({ title, subtitle, back, action }: { title: string; subtitle?: string; back?: () => void; action?: React.ReactNode }) {
  return (
    <header className="mb-6 flex items-center gap-3">
      {back && <button onClick={back} className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white shadow-sm" aria-label="Geri"><ChevronLeft size={22} /></button>}
      <div className="min-w-0 flex-1"><h1 className="truncate text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>{subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}</div>
      {action}
    </header>
  );
}

export function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/30 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <div className="max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-t-[32px] bg-white p-5 pb-8 shadow-2xl sm:rounded-[32px]">
        <div className="mb-6 flex items-center justify-between"><h2 className="text-xl font-extrabold">{title}</h2><button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-slate-100" aria-label="Kapat"><X size={20} /></button></div>
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ text }: { text: string }) { return <div className="card px-5 py-12 text-center text-sm text-slate-500">{text}</div>; }

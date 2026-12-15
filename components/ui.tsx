import type { ReactNode } from "react";
import { stockStatus, type Product } from "@/lib/store";

export const inputCls =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100";
export const labelCls = "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
export const btnPrimary =
  "inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200";
export const btnSecondary =
  "inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";
export const btnDanger =
  "inline-flex items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-zinc-900 dark:hover:bg-red-950";
export const cardCls =
  "rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

export function formatMoney(value: number): string {
  return `Rs ${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function todayInputValue(): string {
  return new Date().toISOString().slice(0, 10);
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}

export function Messages({ ok, error }: { ok?: string; error?: string }) {
  return (
    <>
      {ok ? (
        <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
          {ok}
        </div>
      ) : null}
      {error ? (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </div>
      ) : null}
    </>
  );
}

export function DbBanner({ error }: { error: string }) {
  if (!error) return null;
  return (
    <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
      <p className="font-semibold">Database not connected</p>
      <p className="mt-1 break-words">{error}</p>
      <p className="mt-2">
        Fix: edit <code className="rounded bg-amber-100 px-1 dark:bg-amber-900">.env.local</code> in the project
        root, replace <code className="rounded bg-amber-100 px-1 dark:bg-amber-900">&lt;db_password&gt;</code> with
        your real MongoDB Atlas password, allow your IP in Atlas → Network Access, then restart with{" "}
        <code className="rounded bg-amber-100 px-1 dark:bg-amber-900">npm run dev</code>. Test anytime with{" "}
        <code className="rounded bg-amber-100 px-1 dark:bg-amber-900">npm run db:check</code>.
      </p>
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={cardCls}>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-50">{value}</p>
      {hint ? <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{hint}</p> : null}
    </div>
  );
}

export function StockBadge({ product }: { product: Product }) {
  const status = stockStatus(product);
  const styles =
    status === "out"
      ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
      : status === "low"
        ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
        : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
  const text =
    status === "out" ? "Out of stock" : status === "low" ? `Low (${product.stock} left)` : `In stock (${product.stock})`;

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}>{text}</span>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={`${cardCls} text-center`}>
      <p className="font-medium text-zinc-900 dark:text-zinc-50">{title}</p>
      {children ? <div className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">{children}</div> : null}
    </div>
  );
}

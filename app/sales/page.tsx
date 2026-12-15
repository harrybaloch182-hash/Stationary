import Link from "next/link";
import { connection } from "next/server";
import { deleteSaleAction } from "@/lib/actions";
import {
  DbBanner,
  EmptyState,
  Messages,
  PageHeader,
  StatCard,
  btnDanger,
  btnPrimary,
  cardCls,
  formatDate,
  formatMoney,
} from "@/components/ui";
import { errorMessage, listSales, type Sale } from "@/lib/store";

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  await connection();

  let sales: Sale[] = [];
  let dbError = "";
  try {
    sales = await listSales(500);
  } catch (e) {
    dbError = errorMessage(e);
  }

  const revenue = sales.reduce((s, sale) => s + sale.total, 0);
  const profit = sales.reduce((s, sale) => s + sale.profit, 0);
  const units = sales.reduce((s, sale) => s + sale.quantity, 0);

  return (
    <>
      <PageHeader title="Sold / Sales" subtitle="Every sale ever recorded — cancel a sale to restore its stock">
        <Link href="/sell" className={btnPrimary}>Sell a product</Link>
      </PageHeader>

      <Messages ok={ok} error={error} />
      <DbBanner error={dbError} />

      {!dbError ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="Total revenue" value={formatMoney(revenue)} />
          <StatCard label="Total profit" value={formatMoney(profit)} />
          <StatCard label="Units sold" value={units.toLocaleString()} hint={`${sales.length} sales`} />
        </div>
      ) : null}

      {sales.length === 0 && !dbError ? (
        <EmptyState title="Nothing sold yet">
          <p className="mb-4">Record your first sale from the Sell page.</p>
          <Link href="/sell" className={btnPrimary}>Go to Sell</Link>
        </EmptyState>
      ) : null}

      {sales.length > 0 ? (
        <div className={`${cardCls} overflow-x-auto p-0`}>
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Qty</th>
                <th className="px-4 py-3 font-medium">Cost / Sell</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Profit</th>
                <th className="px-4 py-3 font-medium">Customer / Date</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-50">{sale.productName}</td>
                  <td className="px-4 py-3">{sale.quantity}</td>
                  <td className="px-4 py-3">{formatMoney(sale.purchasePrice)} / {formatMoney(sale.sellPrice)}</td>
                  <td className="px-4 py-3 font-medium">{formatMoney(sale.total)}</td>
                  <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400">{formatMoney(sale.profit)}</td>
                  <td className="px-4 py-3 text-zinc-500">{sale.customer || "—"} · {formatDate(sale.date)}</td>
                  <td className="px-4 py-3">
                    <form action={deleteSaleAction.bind(null, sale.id)}>
                      <button type="submit" className={btnDanger}>Cancel sale</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}

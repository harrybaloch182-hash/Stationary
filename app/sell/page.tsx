import Link from "next/link";
import { connection } from "next/server";
import { recordSaleAction } from "@/lib/actions";
import {
  DbBanner,
  EmptyState,
  Messages,
  PageHeader,
  btnPrimary,
  cardCls,
  formatDate,
  formatMoney,
  inputCls,
  labelCls,
  todayInputValue,
} from "@/components/ui";
import { errorMessage, listProducts, listSales, type Product, type Sale } from "@/lib/store";

export default async function SellPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; ok?: string; error?: string }>;
}) {
  const { product: selectedProduct, ok, error } = await searchParams;
  await connection();

  let products: Product[] = [];
  let sales: Sale[] = [];
  let dbError = "";
  try {
    [products, sales] = await Promise.all([listProducts(), listSales(10)]);
  } catch (e) {
    dbError = errorMessage(e);
  }

  const selected = products.find((p) => p.id === selectedProduct);

  return (
    <>
      <PageHeader title="Sell" subtitle="Record a sale — stock decreases automatically and profit is tracked" />
      <Messages ok={ok} error={error} />
      <DbBanner error={dbError} />

      {products.length === 0 && !dbError ? (
        <EmptyState title="Add a product first">
          <p className="mb-4">You can only sell products that exist in your inventory.</p>
          <Link href="/products/new" className={btnPrimary}>Add product</Link>
        </EmptyState>
      ) : (
        <form action={recordSaleAction} className={`${cardCls} mb-8 grid gap-4 sm:grid-cols-2`}>
          <div className="sm:col-span-2">
            <label htmlFor="productId" className={labelCls}>Product *</label>
            <select id="productId" name="productId" required defaultValue={selectedProduct ?? ""} className={inputCls}>
              <option value="" disabled>Select a product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                  {p.name} ({p.sku}) — {p.stock} in stock · sell {formatMoney(p.sellPrice)}
                </option>
              ))}
            </select>
            {selected ? (
              <p className="mt-1 text-xs text-zinc-500">
                Selected: {selected.name} · stock {selected.stock} · cost {formatMoney(selected.purchasePrice)} · sell {formatMoney(selected.sellPrice)}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="quantity" className={labelCls}>Quantity sold *</label>
            <input id="quantity" name="quantity" type="number" min="1" step="1" required placeholder="5" className={inputCls} />
          </div>
          <div>
            <label htmlFor="sellPrice" className={labelCls}>Sell price per unit (Rs) *</label>
            <input
              id="sellPrice"
              name="sellPrice"
              type="number"
              min="0"
              step="0.01"
              required
              defaultValue={selected?.sellPrice ?? ""}
              placeholder={selected ? String(selected.sellPrice) : "120"}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="customer" className={labelCls}>Customer (optional)</label>
            <input id="customer" name="customer" placeholder="e.g. Walk-in customer / school name" className={inputCls} />
          </div>
          <div>
            <label htmlFor="date" className={labelCls}>Date</label>
            <input id="date" name="date" type="date" defaultValue={todayInputValue()} className={inputCls} />
          </div>
          <div className="flex items-end">
            <button type="submit" className={btnPrimary}>Record sale</button>
          </div>
        </form>
      )}

      <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Latest sales</h2>
      {sales.length === 0 ? (
        <EmptyState title="No sales yet" />
      ) : (
        <div className={`${cardCls} overflow-x-auto p-0`}>
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Qty</th>
                <th className="px-4 py-3 font-medium">Sell price</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Profit</th>
                <th className="px-4 py-3 font-medium">Customer / Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-50">{sale.productName}</td>
                  <td className="px-4 py-3">{sale.quantity}</td>
                  <td className="px-4 py-3">{formatMoney(sale.sellPrice)}</td>
                  <td className="px-4 py-3 font-medium">{formatMoney(sale.total)}</td>
                  <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400">{formatMoney(sale.profit)}</td>
                  <td className="px-4 py-3 text-zinc-500">{sale.customer || "—"} · {formatDate(sale.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Link href="/sales" className="mt-4 inline-block text-sm font-medium text-zinc-900 underline dark:text-zinc-100">
        View all sold items
      </Link>
    </>
  );
}

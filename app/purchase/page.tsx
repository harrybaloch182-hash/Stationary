import Link from "next/link";
import { connection } from "next/server";
import { deletePurchaseAction, recordPurchaseAction } from "@/lib/actions";
import {
  DbBanner,
  EmptyState,
  Messages,
  PageHeader,
  btnDanger,
  btnPrimary,
  cardCls,
  formatDate,
  formatMoney,
  inputCls,
  labelCls,
  todayInputValue,
} from "@/components/ui";
import { errorMessage, listProducts, listPurchases, type Product, type Purchase } from "@/lib/store";

export default async function PurchasePage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; ok?: string; error?: string }>;
}) {
  const { product: selectedProduct, ok, error } = await searchParams;
  await connection();

  let products: Product[] = [];
  let purchases: Purchase[] = [];
  let dbError = "";
  try {
    [products, purchases] = await Promise.all([listProducts(), listPurchases()]);
  } catch (e) {
    dbError = errorMessage(e);
  }

  const selected = products.find((p) => p.id === selectedProduct);

  return (
    <>
      <PageHeader title="Purchase (Stock In)" subtitle="Record stock bought from a supplier — stock increases automatically" />
      <Messages ok={ok} error={error} />
      <DbBanner error={dbError} />

      {products.length === 0 && !dbError ? (
        <EmptyState title="Add a product first">
          <p className="mb-4">Purchases are recorded against a product.</p>
          <Link href="/products/new" className={btnPrimary}>Add product</Link>
        </EmptyState>
      ) : (
        <form action={recordPurchaseAction} className={`${cardCls} mb-8 grid gap-4 sm:grid-cols-2`}>
          <div className="sm:col-span-2">
            <label htmlFor="productId" className={labelCls}>Product *</label>
            <select id="productId" name="productId" required defaultValue={selectedProduct ?? ""} className={inputCls}>
              <option value="" disabled>Select a product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — currently {p.stock} in stock
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="quantity" className={labelCls}>Quantity bought *</label>
            <input id="quantity" name="quantity" type="number" min="1" step="1" required placeholder="50" className={inputCls} />
          </div>
          <div>
            <label htmlFor="purchasePrice" className={labelCls}>Purchase price per unit (Rs) *</label>
            <input
              id="purchasePrice"
              name="purchasePrice"
              type="number"
              min="0"
              step="0.01"
              required
              defaultValue={selected?.purchasePrice ?? ""}
              placeholder={selected ? String(selected.purchasePrice) : "80"}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="supplier" className={labelCls}>Supplier</label>
            <input id="supplier" name="supplier" placeholder="e.g. City Stationery Wholesale" className={inputCls} />
          </div>
          <div>
            <label htmlFor="date" className={labelCls}>Date</label>
            <input id="date" name="date" type="date" defaultValue={todayInputValue()} className={inputCls} />
          </div>
          <div className="flex items-end">
            <button type="submit" className={btnPrimary}>Record purchase & add stock</button>
          </div>
        </form>
      )}

      <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Purchase history</h2>
      {purchases.length === 0 ? (
        <EmptyState title="No purchases recorded yet" />
      ) : (
        <div className={`${cardCls} overflow-x-auto p-0`}>
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Qty</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Supplier / Date</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {purchases.map((purchase) => (
                <tr key={purchase.id}>
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-50">{purchase.productName}</td>
                  <td className="px-4 py-3">{purchase.quantity}</td>
                  <td className="px-4 py-3">{formatMoney(purchase.purchasePrice)}</td>
                  <td className="px-4 py-3 font-medium">{formatMoney(purchase.total)}</td>
                  <td className="px-4 py-3 text-zinc-500">{purchase.supplier || "—"} · {formatDate(purchase.date)}</td>
                  <td className="px-4 py-3">
                    <form action={deletePurchaseAction.bind(null, purchase.id)}>
                      <button type="submit" className={btnDanger}>Cancel purchase</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

import Link from "next/link";
import { connection } from "next/server";
import {
  DbBanner,
  EmptyState,
  Messages,
  PageHeader,
  StatCard,
  StockBadge,
  btnPrimary,
  btnSecondary,
  cardCls,
  formatMoney,
  inputCls,
} from "@/components/ui";
import { errorMessage, listCategories, listProducts, type Category, type Product } from "@/lib/store";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; status?: string; ok?: string; error?: string }>;
}) {
  const { q, category, status, ok, error } = await searchParams;
  await connection();

  let products: Product[] = [];
  let categories: Category[] = [];
  let dbError = "";
  try {
    [products, categories] = await Promise.all([
      listProducts({ q, categoryId: category || undefined }),
      listCategories(),
    ]);
  } catch (e) {
    dbError = errorMessage(e);
  }

  const filtered = products.filter((p) => {
    if (status === "out") return p.stock <= 0;
    if (status === "low") return p.stock > 0 && p.stock <= p.reorderLevel;
    if (status === "in") return p.stock > p.reorderLevel;
    return true;
  });

  const totalUnits = filtered.reduce((s, p) => s + p.stock, 0);
  const costValue = filtered.reduce((s, p) => s + p.stock * p.purchasePrice, 0);
  const sellValue = filtered.reduce((s, p) => s + p.stock * p.sellPrice, 0);

  return (
    <>
      <PageHeader title="Inventory" subtitle="Live stock of every product stored in your shop">
        <Link href="/purchase" className={btnPrimary}>Record purchase</Link>
        <Link href="/products/new" className={btnSecondary}>Add product</Link>
      </PageHeader>

      <Messages ok={ok} error={error} />
      <DbBanner error={dbError} />

      {!dbError ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="Products shown" value={String(filtered.length)} hint="After current filters" />
          <StatCard label="Units in stock" value={totalUnits.toLocaleString()} hint={`Cost value ${formatMoney(costValue)}`} />
          <StatCard label="Potential sell value" value={formatMoney(sellValue)} />
        </div>
      ) : null}

      <form method="get" className={`${cardCls} mb-6 flex flex-wrap items-end gap-3`}>
        <div className="min-w-52 flex-1">
          <label htmlFor="q" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Search</label>
          <input id="q" name="q" defaultValue={q ?? ""} placeholder="Name or SKU..." className={inputCls} />
        </div>
        <div className="min-w-44 flex-1">
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Category</label>
          <select id="category" name="category" defaultValue={category ?? ""} className={inputCls}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="min-w-40 flex-1">
          <label htmlFor="status" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Status</label>
          <select id="status" name="status" defaultValue={status ?? ""} className={inputCls}>
            <option value="">All statuses</option>
            <option value="in">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
        </div>
        <button type="submit" className={btnPrimary}>Filter</button>
        <Link href="/inventory" className={btnSecondary}>Clear</Link>
      </form>

      {filtered.length === 0 && !dbError ? (
        <EmptyState title="No inventory items match" />
      ) : null}

      {filtered.length > 0 ? (
        <div className={`${cardCls} overflow-x-auto p-0`}>
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Cost / Sell</th>
                <th className="px-4 py-3 font-medium">Stock value (cost)</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-zinc-900 dark:text-zinc-50">{product.name}</p>
                    <p className="text-xs text-zinc-500">{product.sku} · per {product.unit} · alert at {product.reorderLevel}</p>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{product.categoryName}</td>
                  <td className="px-4 py-3 font-medium">{product.stock}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{formatMoney(product.purchasePrice)} / {formatMoney(product.sellPrice)}</td>
                  <td className="px-4 py-3">{formatMoney(product.stock * product.purchasePrice)}</td>
                  <td className="px-4 py-3"><StockBadge product={product} /></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/purchase?product=${product.id}`} className={btnSecondary + " px-3 py-1.5 text-xs"}>Purchase</Link>
                      <Link href={`/sell?product=${product.id}`} className={btnSecondary + " px-3 py-1.5 text-xs"}>Sell</Link>
                      <Link href={`/products/${product.id}/edit`} className={btnSecondary + " px-3 py-1.5 text-xs"}>Edit</Link>
                    </div>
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

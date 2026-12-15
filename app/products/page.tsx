import Link from "next/link";
import { connection } from "next/server";
import { deleteProductAction, seedStarterDataAction } from "@/lib/actions";
import {
  DbBanner,
  EmptyState,
  Messages,
  PageHeader,
  StockBadge,
  btnDanger,
  btnPrimary,
  btnSecondary,
  cardCls,
  formatMoney,
  inputCls,
} from "@/components/ui";
import { errorMessage, listCategories, listProducts, type Category, type Product } from "@/lib/store";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; ok?: string; error?: string }>;
}) {
  const { q, category, ok, error } = await searchParams;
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

  return (
    <>
      <PageHeader title="Products" subtitle="All products in your shop — add, edit, sell or restock">
        <Link href="/products/new" className={btnPrimary}>Add product</Link>
        <Link href="/categories" className={btnSecondary}>Categories</Link>
      </PageHeader>

      <Messages ok={ok} error={error} />
      <DbBanner error={dbError} />

      <form method="get" className={`${cardCls} mb-6 flex flex-wrap items-end gap-3`}>
        <div className="min-w-56 flex-1">
          <label htmlFor="q" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Search</label>
          <input id="q" name="q" defaultValue={q ?? ""} placeholder="Search name or SKU..." className={inputCls} />
        </div>
        <div className="min-w-48 flex-1">
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Category</label>
          <select id="category" name="category" defaultValue={category ?? ""} className={inputCls}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <button type="submit" className={btnPrimary}>Search</button>
        <Link href="/products" className={btnSecondary}>Clear</Link>
      </form>

      {!dbError && products.length === 0 ? (
        <EmptyState title={q || category ? "No products match your search" : "No products yet"}>
          <p className="mb-4">Add your own product or load starter stationery products.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <form action={seedStarterDataAction}>
              <button type="submit" className={btnPrimary}>Load starter data</button>
            </form>
            <Link href="/products/new" className={btnSecondary}>Add product</Link>
          </div>
        </EmptyState>
      ) : null}

      {products.length > 0 ? (
        <div className={`${cardCls} overflow-x-auto p-0`}>
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Cost / Sell</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-zinc-900 dark:text-zinc-50">{product.name}</p>
                    <p className="text-xs text-zinc-500">{product.sku} · per {product.unit}</p>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{product.categoryName}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">
                    {formatMoney(product.purchasePrice)} / <span className="font-medium text-zinc-900 dark:text-zinc-50">{formatMoney(product.sellPrice)}</span>
                  </td>
                  <td className="px-4 py-3"><StockBadge product={product} /></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/sell?product=${product.id}`} className={btnSecondary + " px-3 py-1.5 text-xs"}>Sell</Link>
                      <Link href={`/purchase?product=${product.id}`} className={btnSecondary + " px-3 py-1.5 text-xs"}>Purchase</Link>
                      <Link href={`/products/${product.id}/edit`} className={btnSecondary + " px-3 py-1.5 text-xs"}>Edit</Link>
                      <form action={deleteProductAction.bind(null, product.id)}>
                        <button type="submit" className={btnDanger}>Delete</button>
                      </form>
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

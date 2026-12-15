import Link from "next/link";
import { connection } from "next/server";
import { createCategoryAction, deleteCategoryAction, seedStarterDataAction } from "@/lib/actions";
import {
  DbBanner,
  EmptyState,
  Messages,
  PageHeader,
  btnDanger,
  btnPrimary,
  cardCls,
  formatMoney,
  inputCls,
} from "@/components/ui";
import { errorMessage, listCategories, listProducts, type Category, type Product } from "@/lib/store";

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  await connection();

  let categories: Category[] = [];
  let products: Product[] = [];
  let dbError = "";
  try {
    [categories, products] = await Promise.all([listCategories(), listProducts()]);
  } catch (e) {
    dbError = errorMessage(e);
  }

  return (
    <>
      <PageHeader title="Categories" subtitle="Organise products into categories like Pens, Notebooks, Paper..." />
      <Messages ok={ok} error={error} />
      <DbBanner error={dbError} />

      <form action={createCategoryAction} className={`${cardCls} mb-6 flex flex-wrap items-end gap-3`}>
        <div className="min-w-56 flex-1">
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">New category name</label>
          <input id="name" name="name" required placeholder="e.g. Art Supplies" className={inputCls} />
        </div>
        <button type="submit" className={btnPrimary}>Add category</button>
      </form>

      {!dbError && categories.length === 0 ? (
        <EmptyState title="No categories yet">
          <p className="mb-4">Create categories above, or load the starter stationery categories.</p>
          <form action={seedStarterDataAction}>
            <button type="submit" className={btnPrimary}>Load starter data</button>
          </form>
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const items = products.filter((p) => p.categoryId === category.id);
            return (
              <div key={category.id} className={cardCls}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">{category.name}</h2>
                    <p className="mt-1 text-sm text-zinc-500">
                      {items.length} products · {items.reduce((s, p) => s + p.stock, 0)} units ·{" "}
                      {formatMoney(items.reduce((s, p) => s + p.stock * p.purchasePrice, 0))} stock value
                    </p>
                  </div>
                  <form action={deleteCategoryAction.bind(null, category.id)}>
                    <button type="submit" className={btnDanger}>Delete</button>
                  </form>
                </div>
                <Link
                  href={`/products?category=${category.id}`}
                  className="mt-4 inline-block text-sm font-medium text-zinc-900 underline dark:text-zinc-100"
                >
                  View products
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

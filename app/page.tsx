import Link from "next/link";
import { connection } from "next/server";
import { seedStarterDataAction } from "@/lib/actions";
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
  formatDate,
  formatMoney,
} from "@/components/ui";
import { errorMessage, getDashboard, type DashboardData } from "@/lib/store";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  await connection();

  let data: DashboardData | null = null;
  let dbError = "";
  try {
    data = await getDashboard();
  } catch (e) {
    dbError = errorMessage(e);
  }

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Your stationery shop at a glance">
        <Link href="/sell" className={btnPrimary}>Sell a product</Link>
        <Link href="/purchase" className={btnSecondary}>Record purchase</Link>
        <Link href="/products/new" className={btnSecondary}>Add product</Link>
      </PageHeader>

      <Messages ok={ok} error={error} />
      <DbBanner error={dbError} />

      {data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total products" value={String(data.totalProducts)} hint={`${data.categories.length} categories`} />
            <StatCard label="Units in stock" value={data.totalUnits.toLocaleString()} hint={`Cost value ${formatMoney(data.inventoryCostValue)}`} />
            <StatCard label="Sales revenue" value={formatMoney(data.totalSalesRevenue)} hint={`Profit ${formatMoney(data.totalSalesProfit)}`} />
            <StatCard label="Purchases cost" value={formatMoney(data.totalPurchaseCost)} hint={`Sell value of stock ${formatMoney(data.inventorySellValue)}`} />
          </div>

          {data.totalProducts === 0 ? (
            <div className="mt-6">
              <EmptyState title="No products yet — get started in one click">
                <p className="mb-4">Load starter categories and products (pens, notebooks, paper, art & school supplies), or add your own.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <form action={seedStarterDataAction}>
                    <button type="submit" className={btnPrimary}>Load starter data</button>
                  </form>
                  <Link href="/products/new" className={btnSecondary}>Add your first product</Link>
                </div>
              </EmptyState>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <section className={cardCls}>
                <h2 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-50">Low stock & out of stock</h2>
                {data.lowStockProducts.length === 0 && data.outOfStockProducts.length === 0 ? (
                  <p className="text-sm text-zinc-500">Everything is well stocked.</p>
                ) : (
                  <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {[...data.outOfStockProducts, ...data.lowStockProducts].map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                        <div>
                          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{p.name}</p>
                          <p className="text-xs text-zinc-500">{p.sku} · {p.categoryName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StockBadge product={p} />
                          <Link href={`/purchase?product=${p.id}`} className="text-xs font-medium text-zinc-900 underline dark:text-zinc-100">
                            Restock
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className={cardCls}>
                <h2 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-50">Recent sales</h2>
                {data.sales.length === 0 ? (
                  <p className="text-sm text-zinc-500">No sales recorded yet. <Link href="/sell" className="underline">Sell a product</Link></p>
                ) : (
                  <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {data.sales.slice(0, 5).map((sale) => (
                      <li key={sale.id} className="flex items-center justify-between gap-3 py-3">
                        <div>
                          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                            {sale.quantity} x {sale.productName}
                          </p>
                          <p className="text-xs text-zinc-500">{formatDate(sale.date)}{sale.customer ? ` · ${sale.customer}` : ""}</p>
                        </div>
                        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">+{formatMoney(sale.total)}</p>
                      </li>
                    ))}
                  </ul>
                )}
                <Link href="/sales" className="mt-3 inline-block text-sm font-medium text-zinc-900 underline dark:text-zinc-100">
                  View all sold items
                </Link>
              </section>

              <section className={cardCls}>
                <h2 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-50">Products by category</h2>
                <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {data.categories.map((category) => {
                    const items = data!.products.filter((p) => p.categoryId === category.id);
                    return (
                      <li key={category.id} className="flex items-center justify-between py-3 text-sm">
                        <span className="text-zinc-800 dark:text-zinc-200">{category.name}</span>
                        <span className="text-zinc-500">
                          {items.length} products · {items.reduce((s, p) => s + p.stock, 0)} units
                        </span>
                      </li>
                    );
                  })}
                  {data.categories.length === 0 ? <li className="py-3 text-sm text-zinc-500">No categories yet.</li> : null}
                </ul>
              </section>

              <section className={cardCls}>
                <h2 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-50">Recent purchases</h2>
                {data.purchases.length === 0 ? (
                  <p className="text-sm text-zinc-500">No purchases recorded yet. <Link href="/purchase" className="underline">Record a purchase</Link></p>
                ) : (
                  <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {data.purchases.slice(0, 5).map((purchase) => (
                      <li key={purchase.id} className="flex items-center justify-between gap-3 py-3">
                        <div>
                          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                            {purchase.quantity} x {purchase.productName}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {formatDate(purchase.date)}{purchase.supplier ? ` · ${purchase.supplier}` : ""}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">-{formatMoney(purchase.total)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}
        </>
      ) : null}
    </>
  );
}

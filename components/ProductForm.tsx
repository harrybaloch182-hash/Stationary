import { btnPrimary, btnSecondary, cardCls, inputCls, labelCls } from "@/components/ui";
import type { Category, Product } from "@/lib/store";
import Link from "next/link";

export default function ProductForm({
  categories,
  product,
  action,
  submitLabel,
}: {
  categories: Category[];
  product?: Product;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}) {
  return (
    <form action={action} className={`${cardCls} grid gap-4 sm:grid-cols-2`}>
      <div className="sm:col-span-2">
        <label htmlFor="name" className={labelCls}>Product name *</label>
        <input id="name" name="name" required defaultValue={product?.name ?? ""} placeholder="e.g. Ball Pen Blue (Pack of 10)" className={inputCls} />
      </div>

      <div>
        <label htmlFor="sku" className={labelCls}>SKU *</label>
        <input id="sku" name="sku" required defaultValue={product?.sku ?? ""} placeholder="e.g. PEN-001" className={inputCls} />
      </div>

      <div>
        <label htmlFor="categoryId" className={labelCls}>Category *</label>
        <select id="categoryId" name="categoryId" required defaultValue={product?.categoryId ?? ""} className={inputCls}>
          <option value="" disabled>Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        {categories.length === 0 ? (
          <p className="mt-1 text-xs text-amber-600">
            No categories yet — <Link href="/categories" className="underline">add a category first</Link>.
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="purchasePrice" className={labelCls}>Purchase price (Rs) *</label>
        <input id="purchasePrice" name="purchasePrice" type="number" min="0" step="0.01" required defaultValue={product?.purchasePrice ?? ""} placeholder="80" className={inputCls} />
      </div>

      <div>
        <label htmlFor="sellPrice" className={labelCls}>Sell price (Rs) *</label>
        <input id="sellPrice" name="sellPrice" type="number" min="0" step="0.01" required defaultValue={product?.sellPrice ?? ""} placeholder="120" className={inputCls} />
      </div>

      <div>
        <label htmlFor="stock" className={labelCls}>Opening stock *</label>
        <input id="stock" name="stock" type="number" min="0" step="1" required defaultValue={product?.stock ?? 0} className={inputCls} />
      </div>

      <div>
        <label htmlFor="reorderLevel" className={labelCls}>Low-stock alert at *</label>
        <input id="reorderLevel" name="reorderLevel" type="number" min="0" step="1" required defaultValue={product?.reorderLevel ?? 10} className={inputCls} />
      </div>

      <div>
        <label htmlFor="unit" className={labelCls}>Unit</label>
        <select id="unit" name="unit" defaultValue={product?.unit ?? "pc"} className={inputCls}>
          <option value="pc">Piece (pc)</option>
          <option value="pack">Pack</option>
          <option value="box">Box</option>
          <option value="ream">Ream</option>
          <option value="set">Set</option>
          <option value="dozen">Dozen</option>
        </select>
      </div>

      <div className="flex items-end gap-2">
        <button type="submit" className={btnPrimary}>{submitLabel}</button>
        <Link href="/products" className={btnSecondary}>Cancel</Link>
      </div>
    </form>
  );
}

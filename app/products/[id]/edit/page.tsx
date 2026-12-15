import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProductForm from "@/components/ProductForm";
import { updateProductAction } from "@/lib/actions";
import { DbBanner, Messages, PageHeader } from "@/components/ui";
import { errorMessage, getProduct, listCategories, type Category, type Product } from "@/lib/store";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  await connection();

  let product: Product | null = null;
  let categories: Category[] = [];
  let dbError = "";
  try {
    [product, categories] = await Promise.all([getProduct(id), listCategories()]);
  } catch (e) {
    dbError = errorMessage(e);
  }

  if (!dbError && !product) notFound();

  return (
    <>
      <PageHeader title="Edit product" subtitle={product ? product.name : ""} />
      <Messages error={error} />
      <DbBanner error={dbError} />
      {product ? (
        <ProductForm
          categories={categories}
          product={product}
          action={updateProductAction.bind(null, product.id)}
          submitLabel="Save changes"
        />
      ) : null}
    </>
  );
}

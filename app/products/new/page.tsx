import ProductForm from "@/components/ProductForm";
import { connection } from "next/server";
import { createProductAction } from "@/lib/actions";
import { DbBanner, Messages, PageHeader } from "@/components/ui";
import { errorMessage, listCategories, type Category } from "@/lib/store";

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  await connection();

  let categories: Category[] = [];
  let dbError = "";
  try {
    categories = await listCategories();
  } catch (e) {
    dbError = errorMessage(e);
  }

  return (
    <>
      <PageHeader title="Add product" subtitle="Add a new stationery item to your inventory" />
      <Messages error={error} />
      <DbBanner error={dbError} />
      <ProductForm categories={categories} action={createProductAction} submitLabel="Add product" />
    </>
  );
}

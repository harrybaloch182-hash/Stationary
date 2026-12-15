"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  deletePurchase,
  deleteSale,
  errorMessage,
  recordPurchase,
  recordSale,
  seedStarterData,
  updateProduct,
  type ProductInput,
} from "./store";

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function isRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function formNumber(formData: FormData, key: string): number {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : 0;
}

function productInputFrom(formData: FormData): ProductInput {
  return {
    name: formString(formData, "name"),
    sku: formString(formData, "sku"),
    categoryId: formString(formData, "categoryId"),
    purchasePrice: formNumber(formData, "purchasePrice"),
    sellPrice: formNumber(formData, "sellPrice"),
    stock: Math.trunc(formNumber(formData, "stock")),
    reorderLevel: Math.trunc(formNumber(formData, "reorderLevel")),
    unit: formString(formData, "unit") || "pc",
  };
}

export async function createCategoryAction(formData: FormData) {
  try {
    await createCategory(formString(formData, "name"));
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail("/categories", errorMessage(error));
  }
  revalidateAll();
  redirect("/categories?ok=Category added");
}

export async function deleteCategoryAction(id: string) {
  try {
    await deleteCategory(id);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail("/categories", errorMessage(error));
  }
  revalidateAll();
  redirect("/categories?ok=Category deleted");
}

export async function createProductAction(formData: FormData) {
  try {
    const product = await createProduct(productInputFrom(formData));
    revalidateAll();
    redirect(`/products?ok=${encodeURIComponent(`Product added: ${product.name}`)}`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail("/products/new", errorMessage(error));
  }
}

export async function updateProductAction(id: string, formData: FormData) {
  try {
    const product = await updateProduct(id, productInputFrom(formData));
    revalidateAll();
    redirect(`/products?ok=${encodeURIComponent(`Product updated: ${product.name}`)}`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail(`/products/${id}/edit`, errorMessage(error));
  }
}

export async function deleteProductAction(id: string) {
  try {
    await deleteProduct(id);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail("/products", errorMessage(error));
  }
  revalidateAll();
  redirect("/products?ok=Product deleted");
}

export async function recordPurchaseAction(formData: FormData) {
  try {
    const purchase = await recordPurchase({
      productId: formString(formData, "productId"),
      quantity: Math.trunc(formNumber(formData, "quantity")),
      purchasePrice: formNumber(formData, "purchasePrice"),
      supplier: formString(formData, "supplier"),
      date: formString(formData, "date"),
    });
    revalidateAll();
    redirect(
      `/purchase?ok=${encodeURIComponent(
        `Purchased ${purchase.quantity} x ${purchase.productName} for ${purchase.total}`
      )}`
    );
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail("/purchase", errorMessage(error));
  }
}

export async function deletePurchaseAction(id: string) {
  try {
    await deletePurchase(id);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail("/purchase", errorMessage(error));
  }
  revalidateAll();
  redirect("/purchase?ok=Purchase cancelled and stock adjusted");
}

export async function recordSaleAction(formData: FormData) {
  try {
    const sale = await recordSale({
      productId: formString(formData, "productId"),
      quantity: Math.trunc(formNumber(formData, "quantity")),
      sellPrice: formNumber(formData, "sellPrice"),
      customer: formString(formData, "customer"),
      date: formString(formData, "date"),
    });
    revalidateAll();
    redirect(
      `/sell?ok=${encodeURIComponent(
        `Sold ${sale.quantity} x ${sale.productName} for Rs ${sale.total.toLocaleString()}`
      )}`
    );
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail("/sell", errorMessage(error));
  }
}

export async function deleteSaleAction(id: string) {
  try {
    await deleteSale(id);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail("/sales", errorMessage(error));
  }
  revalidateAll();
  redirect("/sales?ok=Sale cancelled and stock restored");
}

export async function seedStarterDataAction() {
  try {
    const result = await seedStarterData();
    revalidateAll();
    redirect(
      `/?ok=${encodeURIComponent(
        `Starter data loaded: ${result.categories} categories, ${result.products} products added`
      )}`
    );
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail("/", errorMessage(error));
  }
}

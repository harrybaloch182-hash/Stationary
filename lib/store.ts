import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export interface Category {
  id: string;
  name: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  purchasePrice: number;
  sellPrice: number;
  stock: number;
  reorderLevel: number;
  unit: string;
  createdAt: string;
  updatedAt: string;
}

export interface Purchase {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  purchasePrice: number;
  total: number;
  supplier: string;
  date: string;
  createdAt: string;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  sellPrice: number;
  purchasePrice: number;
  total: number;
  profit: number;
  customer: string;
  date: string;
  createdAt: string;
}

export interface ProductInput {
  name: string;
  sku: string;
  categoryId: string;
  purchasePrice: number;
  sellPrice: number;
  stock: number;
  reorderLevel: number;
  unit: string;
}

interface CategoryDoc {
  _id: ObjectId;
  name: string;
  createdAt: Date;
}

interface ProductDoc {
  _id: ObjectId;
  name: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  purchasePrice: number;
  sellPrice: number;
  stock: number;
  reorderLevel: number;
  unit: string;
  createdAt: Date;
  updatedAt: Date;
}

interface PurchaseDoc {
  _id: ObjectId;
  productId: string;
  productName: string;
  quantity: number;
  purchasePrice: number;
  total: number;
  supplier: string;
  date: string;
  createdAt: Date;
}

interface SaleDoc {
  _id: ObjectId;
  productId: string;
  productName: string;
  quantity: number;
  sellPrice: number;
  purchasePrice: number;
  total: number;
  profit: number;
  customer: string;
  date: string;
  createdAt: Date;
}

export function isDbConfigured(): boolean {
  const uri = process.env.MONGODB_URI;
  return Boolean(uri) && !uri!.includes("<db_password>");
}

export function assertDbConfigured(): void {
  if (!isDbConfigured()) {
    throw new Error(
      "Database is not connected yet: replace <db_password> in .env.local with your real MongoDB Atlas password, then restart the app."
    );
  }
}

function toCategory(doc: CategoryDoc): Category {
  return { id: doc._id.toHexString(), name: doc.name, createdAt: doc.createdAt.toISOString() };
}

function toProduct(doc: ProductDoc, categoryName?: string): Product {
  return {
    id: doc._id.toHexString(),
    name: doc.name,
    sku: doc.sku,
    categoryId: doc.categoryId,
    categoryName: categoryName ?? doc.categoryName ?? "",
    purchasePrice: doc.purchasePrice,
    sellPrice: doc.sellPrice,
    stock: doc.stock,
    reorderLevel: doc.reorderLevel,
    unit: doc.unit || "pc",
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function toPurchase(doc: PurchaseDoc): Purchase {
  return {
    id: doc._id.toHexString(),
    productId: doc.productId,
    productName: doc.productName,
    quantity: doc.quantity,
    purchasePrice: doc.purchasePrice,
    total: doc.total,
    supplier: doc.supplier ?? "",
    date: doc.date,
    createdAt: doc.createdAt.toISOString(),
  };
}

function toSale(doc: SaleDoc): Sale {
  return {
    id: doc._id.toHexString(),
    productId: doc.productId,
    productName: doc.productName,
    quantity: doc.quantity,
    sellPrice: doc.sellPrice,
    purchasePrice: doc.purchasePrice ?? 0,
    total: doc.total,
    profit: doc.profit ?? 0,
    customer: doc.customer ?? "",
    date: doc.date,
    createdAt: doc.createdAt.toISOString(),
  };
}

function parseId(id: string): ObjectId {
  if (!ObjectId.isValid(id)) throw new Error("Invalid id.");
  return new ObjectId(id);
}

export function stockStatus(product: Product): "out" | "low" | "in" {
  if (product.stock <= 0) return "out";
  if (product.stock <= product.reorderLevel) return "low";
  return "in";
}

export async function listCategories(): Promise<Category[]> {
  assertDbConfigured();
  const db = await getDb();
  const docs = await db
    .collection<CategoryDoc>("categories")
    .find({})
    .sort({ name: 1 })
    .toArray();
  return docs.map(toCategory);
}

export async function listProducts(filter?: {
  q?: string;
  categoryId?: string;
}): Promise<Product[]> {
  assertDbConfigured();
  const db = await getDb();
  const [docs, categories] = await Promise.all([
    db.collection<ProductDoc>("products").find({}).sort({ name: 1 }).toArray(),
    db.collection<CategoryDoc>("categories").find({}).toArray(),
  ]);

  const categoryById = new Map(categories.map((c) => [c._id.toHexString(), c.name]));
  let products = docs.map((d) => toProduct(d, categoryById.get(d.categoryId)));

  if (filter?.categoryId) {
    products = products.filter((p) => p.categoryId === filter.categoryId);
  }
  if (filter?.q) {
    const q = filter.q.trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
    );
  }
  return products;
}

export async function getProduct(id: string): Promise<Product | null> {
  assertDbConfigured();
  const db = await getDb();
  const doc = await db
    .collection<ProductDoc>("products")
    .findOne({ _id: parseId(id) });
  if (!doc) return null;
  const category = await db
    .collection<CategoryDoc>("categories")
    .findOne({ _id: ObjectId.isValid(doc.categoryId) ? new ObjectId(doc.categoryId) : new ObjectId() });
  return toProduct(doc, category?.name);
}

export async function listPurchases(limit = 100): Promise<Purchase[]> {
  assertDbConfigured();
  const db = await getDb();
  const docs = await db
    .collection<PurchaseDoc>("purchases")
    .find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
  return docs.map(toPurchase);
}

export async function listSales(limit = 100): Promise<Sale[]> {
  assertDbConfigured();
  const db = await getDb();
  const docs = await db
    .collection<SaleDoc>("sales")
    .find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
  return docs.map(toSale);
}

export interface DashboardData {
  products: Product[];
  categories: Category[];
  purchases: Purchase[];
  sales: Sale[];
  totalProducts: number;
  totalUnits: number;
  inventoryCostValue: number;
  inventorySellValue: number;
  totalSalesRevenue: number;
  totalSalesProfit: number;
  totalPurchaseCost: number;
  lowStockProducts: Product[];
  outOfStockProducts: Product[];
}

export async function getDashboard(): Promise<DashboardData> {
  const [products, categories, purchases, sales] = await Promise.all([
    listProducts(),
    listCategories(),
    listPurchases(1000),
    listSales(1000),
  ]);

  return {
    products,
    categories,
    purchases,
    sales,
    totalProducts: products.length,
    totalUnits: products.reduce((sum, p) => sum + p.stock, 0),
    inventoryCostValue: products.reduce((sum, p) => sum + p.stock * p.purchasePrice, 0),
    inventorySellValue: products.reduce((sum, p) => sum + p.stock * p.sellPrice, 0),
    totalSalesRevenue: sales.reduce((sum, s) => sum + s.total, 0),
    totalSalesProfit: sales.reduce((sum, s) => sum + s.profit, 0),
    totalPurchaseCost: purchases.reduce((sum, p) => sum + p.total, 0),
    lowStockProducts: products.filter((p) => stockStatus(p) === "low"),
    outOfStockProducts: products.filter((p) => stockStatus(p) === "out"),
  };
}

export async function createCategory(name: string): Promise<Category> {
  assertDbConfigured();
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Category name is required.");
  const db = await getDb();

  const existing = await db.collection<CategoryDoc>("categories").find({}).toArray();
  if (existing.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
    throw new Error("A category with this name already exists.");
  }

  const doc: Omit<CategoryDoc, "_id"> = { name: trimmed, createdAt: new Date() };
  const result = await db.collection<Omit<CategoryDoc, "_id">>("categories").insertOne(doc);
  return toCategory({ ...doc, _id: result.insertedId });
}

export async function deleteCategory(id: string): Promise<void> {
  assertDbConfigured();
  const db = await getDb();
  const productCount = await db
    .collection<ProductDoc>("products")
    .countDocuments({ categoryId: id });
  if (productCount > 0) {
    throw new Error(
      `Cannot delete: ${productCount} product(s) are in this category. Move or delete them first.`
    );
  }
  await db.collection<CategoryDoc>("categories").deleteOne({ _id: parseId(id) });
}

async function resolveCategoryName(db: Awaited<ReturnType<typeof getDb>>, categoryId: string): Promise<string> {
  if (!categoryId) throw new Error("Please select a category.");
  const category = await db
    .collection<CategoryDoc>("categories")
    .findOne({ _id: parseId(categoryId) });
  if (!category) throw new Error("Selected category was not found.");
  return category.name;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  assertDbConfigured();
  if (!input.name.trim()) throw new Error("Product name is required.");
  const db = await getDb();
  const categoryName = await resolveCategoryName(db, input.categoryId);

  const existing = await db
    .collection<ProductDoc>("products")
    .findOne({ sku: input.sku.trim() });
  if (existing) throw new Error(`SKU "${input.sku.trim()}" is already used by ${existing.name}.`);

  const now = new Date();
  const doc = {
    name: input.name.trim(),
    sku: input.sku.trim(),
    categoryId: input.categoryId,
    categoryName,
    purchasePrice: input.purchasePrice,
    sellPrice: input.sellPrice,
    stock: input.stock,
    reorderLevel: input.reorderLevel,
    unit: input.unit.trim() || "pc",
    createdAt: now,
    updatedAt: now,
  } satisfies Omit<ProductDoc, "_id">;

  const result = await db.collection<Omit<ProductDoc, "_id">>("products").insertOne(doc);
  return toProduct({ ...doc, _id: result.insertedId }, categoryName);
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product> {
  assertDbConfigured();
  if (!input.name.trim()) throw new Error("Product name is required.");
  const db = await getDb();
  const categoryName = await resolveCategoryName(db, input.categoryId);

  const duplicate = await db
    .collection<ProductDoc>("products")
    .findOne({ sku: input.sku.trim(), _id: { $ne: parseId(id) } });
  if (duplicate) throw new Error(`SKU "${input.sku.trim()}" is already used by ${duplicate.name}.`);

  const result = await db.collection<ProductDoc>("products").findOneAndUpdate(
    { _id: parseId(id) },
    {
      $set: {
        name: input.name.trim(),
        sku: input.sku.trim(),
        categoryId: input.categoryId,
        categoryName,
        purchasePrice: input.purchasePrice,
        sellPrice: input.sellPrice,
        stock: input.stock,
        reorderLevel: input.reorderLevel,
        unit: input.unit.trim() || "pc",
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );
  if (!result) throw new Error("Product not found.");
  return toProduct(result, categoryName);
}

export async function deleteProduct(id: string): Promise<void> {
  assertDbConfigured();
  const db = await getDb();
  await db.collection<ProductDoc>("products").deleteOne({ _id: parseId(id) });
}

export async function recordPurchase(input: {
  productId: string;
  quantity: number;
  purchasePrice: number;
  supplier: string;
  date: string;
}): Promise<Purchase> {
  assertDbConfigured();
  if (input.quantity <= 0) throw new Error("Quantity must be greater than 0.");
  if (input.purchasePrice < 0) throw new Error("Purchase price cannot be negative.");
  const db = await getDb();

  const product = await db.collection<ProductDoc>("products").findOneAndUpdate(
    { _id: parseId(input.productId) },
    { $inc: { stock: input.quantity }, $set: { updatedAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!product) throw new Error("Product not found.");

  const doc = {
    productId: input.productId,
    productName: product.name,
    quantity: input.quantity,
    purchasePrice: input.purchasePrice,
    total: input.quantity * input.purchasePrice,
    supplier: input.supplier.trim(),
    date: input.date || new Date().toISOString().slice(0, 10),
    createdAt: new Date(),
  } satisfies Omit<PurchaseDoc, "_id">;

  const result = await db.collection<Omit<PurchaseDoc, "_id">>("purchases").insertOne(doc);
  return toPurchase({ ...doc, _id: result.insertedId });
}

export async function deletePurchase(id: string): Promise<void> {
  assertDbConfigured();
  const db = await getDb();
  const purchase = await db.collection<PurchaseDoc>("purchases").findOne({ _id: parseId(id) });
  if (!purchase) return;

  const product = await db
    .collection<ProductDoc>("products")
    .findOne({ _id: parseId(purchase.productId) });
  if (product && product.stock < purchase.quantity) {
    throw new Error(
      "Cannot cancel this purchase: stock is lower than the purchased quantity (some may already be sold)."
    );
  }

  if (product) {
    await db
      .collection<ProductDoc>("products")
      .updateOne(
        { _id: product._id },
        { $inc: { stock: -purchase.quantity }, $set: { updatedAt: new Date() } }
      );
  }
  await db.collection<PurchaseDoc>("purchases").deleteOne({ _id: purchase._id });
}

export async function recordSale(input: {
  productId: string;
  quantity: number;
  sellPrice: number;
  customer: string;
  date: string;
}): Promise<Sale> {
  assertDbConfigured();
  if (input.quantity <= 0) throw new Error("Quantity must be greater than 0.");
  if (input.sellPrice < 0) throw new Error("Sell price cannot be negative.");
  const db = await getDb();

  const product = await db.collection<ProductDoc>("products").findOneAndUpdate(
    { _id: parseId(input.productId), stock: { $gte: input.quantity } },
    { $inc: { stock: -input.quantity }, $set: { updatedAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!product) {
    const existing = await db
      .collection<ProductDoc>("products")
      .findOne({ _id: parseId(input.productId) });
    if (!existing) throw new Error("Product not found.");
    throw new Error(
      `Not enough stock for ${existing.name}. Available: ${existing.stock}, requested: ${input.quantity}.`
    );
  }

  const total = input.quantity * input.sellPrice;
  const doc = {
    productId: input.productId,
    productName: product.name,
    quantity: input.quantity,
    sellPrice: input.sellPrice,
    purchasePrice: product.purchasePrice,
    total,
    profit: (input.sellPrice - product.purchasePrice) * input.quantity,
    customer: input.customer.trim(),
    date: input.date || new Date().toISOString().slice(0, 10),
    createdAt: new Date(),
  } satisfies Omit<SaleDoc, "_id">;

  const result = await db.collection<Omit<SaleDoc, "_id">>("sales").insertOne(doc);
  return toSale({ ...doc, _id: result.insertedId });
}

export async function deleteSale(id: string): Promise<void> {
  assertDbConfigured();
  const db = await getDb();
  const sale = await db.collection<SaleDoc>("sales").findOne({ _id: parseId(id) });
  if (!sale) return;

  const product = await db
    .collection<ProductDoc>("products")
    .findOne({ _id: parseId(sale.productId) });
  if (product) {
    await db
      .collection<ProductDoc>("products")
      .updateOne(
        { _id: product._id },
        { $inc: { stock: sale.quantity }, $set: { updatedAt: new Date() } }
      );
  }
  await db.collection<SaleDoc>("sales").deleteOne({ _id: sale._id });
}

const STARTER_CATEGORIES = [
  "Pens & Pencils",
  "Notebooks & Diaries",
  "Paper & Files",
  "Art Supplies",
  "School Supplies",
  "Office Supplies",
];

const STARTER_PRODUCTS: Array<{
  name: string;
  sku: string;
  category: string;
  purchasePrice: number;
  sellPrice: number;
  stock: number;
  reorderLevel: number;
  unit: string;
}> = [
  { name: "Ball Pen Blue (Pack of 10)", sku: "PEN-001", category: "Pens & Pencils", purchasePrice: 80, sellPrice: 120, stock: 150, reorderLevel: 20, unit: "pack" },
  { name: "Pencil HB (Pack of 12)", sku: "PEN-002", category: "Pens & Pencils", purchasePrice: 60, sellPrice: 100, stock: 200, reorderLevel: 30, unit: "pack" },
  { name: "A4 Register 200 Pages", sku: "NB-001", category: "Notebooks & Diaries", purchasePrice: 180, sellPrice: 250, stock: 60, reorderLevel: 10, unit: "pc" },
  { name: "Spiral Notebook", sku: "NB-002", category: "Notebooks & Diaries", purchasePrice: 120, sellPrice: 180, stock: 85, reorderLevel: 15, unit: "pc" },
  { name: "A4 Copier Paper 500 Sheets", sku: "PP-001", category: "Paper & Files", purchasePrice: 450, sellPrice: 550, stock: 40, reorderLevel: 10, unit: "ream" },
  { name: "File Folder (Pack of 10)", sku: "PP-002", category: "Paper & Files", purchasePrice: 100, sellPrice: 150, stock: 30, reorderLevel: 10, unit: "pack" },
  { name: "Watercolour Set - 12 Shades", sku: "ART-001", category: "Art Supplies", purchasePrice: 300, sellPrice: 450, stock: 25, reorderLevel: 5, unit: "pc" },
  { name: "Sketch Pencils Set", sku: "ART-002", category: "Art Supplies", purchasePrice: 250, sellPrice: 350, stock: 18, reorderLevel: 5, unit: "set" },
  { name: "Geometry Box", sku: "SS-001", category: "School Supplies", purchasePrice: 150, sellPrice: 220, stock: 45, reorderLevel: 10, unit: "pc" },
  { name: "School Bag", sku: "SS-002", category: "School Supplies", purchasePrice: 800, sellPrice: 1200, stock: 12, reorderLevel: 3, unit: "pc" },
  { name: "Stapler", sku: "OFF-001", category: "Office Supplies", purchasePrice: 220, sellPrice: 320, stock: 20, reorderLevel: 5, unit: "pc" },
  { name: "Sticky Notes", sku: "OFF-002", category: "Office Supplies", purchasePrice: 90, sellPrice: 140, stock: 70, reorderLevel: 15, unit: "pack" },
];

export async function seedStarterData(): Promise<{ categories: number; products: number }> {
  assertDbConfigured();
  const db = await getDb();
  let categoryCount = 0;
  let productCount = 0;

  const categoryIdByName = new Map<string, string>();
  const existingCategories = await db.collection<CategoryDoc>("categories").find({}).toArray();
  for (const category of existingCategories) {
    categoryIdByName.set(category.name.toLowerCase(), category._id.toHexString());
  }

  for (const name of STARTER_CATEGORIES) {
    if (!categoryIdByName.has(name.toLowerCase())) {
      const result = await db
        .collection<Omit<CategoryDoc, "_id">>("categories")
        .insertOne({ name, createdAt: new Date() });
      categoryIdByName.set(name.toLowerCase(), result.insertedId.toHexString());
      categoryCount += 1;
    }
  }

  for (const item of STARTER_PRODUCTS) {
    const existing = await db.collection<ProductDoc>("products").findOne({ sku: item.sku });
    if (!existing) {
      const now = new Date();
      await db.collection<Omit<ProductDoc, "_id">>("products").insertOne({
        name: item.name,
        sku: item.sku,
        categoryId: categoryIdByName.get(item.category.toLowerCase())!,
        categoryName: item.category,
        purchasePrice: item.purchasePrice,
        sellPrice: item.sellPrice,
        stock: item.stock,
        reorderLevel: item.reorderLevel,
        unit: item.unit,
        createdAt: now,
        updatedAt: now,
      });
      productCount += 1;
    }
  }

  return { categories: categoryCount, products: productCount };
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

import { readFileSync } from "node:fs";
import { MongoClient } from "mongodb";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] ??= match[2].trim();
}

if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes("<db_password>")) {
  console.error("Set your real password in .env.local first.");
  process.exit(1);
}

const CATEGORIES = [
  "Pens & Pencils",
  "Notebooks & Diaries",
  "Paper & Files",
  "Art Supplies",
  "School Supplies",
  "Office Supplies",
];

const PRODUCTS = [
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

async function connectWithRetry() {
  let lastError;
  for (let attempt = 1; attempt <= 6; attempt++) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
    });
    try {
      await client.connect();
      return client;
    } catch (error) {
      lastError = error;
      console.error(`Connect attempt ${attempt} failed: ${error.message}`);
      await client.close().catch(() => {});
    }
  }
  throw lastError;
}

const client = await connectWithRetry();
try {
  const db = client.db(process.env.MONGODB_DB ?? "stationary");
  await db.command({ ping: 1 });

  const categoryIds = new Map();
  for (const doc of await db.collection("categories").find({}).toArray()) {
    categoryIds.set(doc.name.toLowerCase(), doc._id);
  }

  let addedCategories = 0;
  for (const name of CATEGORIES) {
    if (!categoryIds.has(name.toLowerCase())) {
      const result = await db.collection("categories").insertOne({ name, createdAt: new Date() });
      categoryIds.set(name.toLowerCase(), result.insertedId);
      addedCategories++;
    }
  }

  let addedProducts = 0;
  for (const item of PRODUCTS) {
    const existing = await db.collection("products").findOne({ sku: item.sku });
    if (!existing) {
      const now = new Date();
      await db.collection("products").insertOne({
        name: item.name,
        sku: item.sku,
        categoryId: categoryIds.get(item.category.toLowerCase()).toHexString(),
        categoryName: item.category,
        purchasePrice: item.purchasePrice,
        sellPrice: item.sellPrice,
        stock: item.stock,
        reorderLevel: item.reorderLevel,
        unit: item.unit,
        createdAt: now,
        updatedAt: now,
      });
      addedProducts++;
    }
  }

  console.log(`Seed done: ${addedCategories} categories and ${addedProducts} products added to database "${db.databaseName}".`);
} finally {
  await client.close().catch(() => {});
}

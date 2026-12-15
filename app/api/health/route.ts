import { getDb } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    const collections = await db.listCollections().toArray();

    return Response.json({
      status: "connected",
      database: db.databaseName,
      collections: collections.map((collection) => collection.name),
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error);

    return Response.json(
      {
        status: "disconnected",
        error:
          error instanceof Error ? error.message : "Unknown database error",
      },
      { status: 503 }
    );
  }
}

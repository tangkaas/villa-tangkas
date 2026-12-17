import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { villaPhotos } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { and, asc, count, eq, ilike, or } from "drizzle-orm";
import { checkAdminHeader } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || "all";
    const q = (searchParams.get("q") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "24")));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (category && category !== "all") {
      conditions.push(eq(villaPhotos.category, category));
    }
    if (q) {
      conditions.push(
        or(
          ilike(villaPhotos.title, `%${q}%`),
          ilike(villaPhotos.description, `%${q}%`)
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db
      .select({ total: count() })
      .from(villaPhotos)
      .where(whereClause);

    const items = await db
      .select()
      .from(villaPhotos)
      .where(whereClause)
      .orderBy(asc(villaPhotos.sortOrder), asc(villaPhotos.id))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.error("GET /api/photos error:", error);
    return NextResponse.json({ error: "Gagal memuat galeri" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!checkAdminHeader(req)) {
    return NextResponse.json({ error: "PIN Admin tidak valid" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const category = String(body.category || "sekitar").trim();
    const description = String(body.description || "").trim();
    const facilities = String(body.facilities || "").trim();
    const imageUrl = String(body.imageUrl || "/images/hero-villa.jpg").trim();

    if (!title || !description) {
      return NextResponse.json(
        { error: "Judul dan deskripsi foto wajib diisi" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(villaPhotos)
      .values({
        title,
        category,
        description,
        facilities,
        imageUrl,
        sortOrder: Number(body.sortOrder ?? 10),
        isFeatured: Boolean(body.isFeatured),
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/photos error:", error);
    return NextResponse.json({ error: "Gagal menambah foto" }, { status: 500 });
  }
}

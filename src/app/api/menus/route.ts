import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { diningMenus } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { and, asc, count, eq, ilike, or } from "drizzle-orm";
import { checkAdminHeader } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const mealType = searchParams.get("mealType") || "all";
    const q = (searchParams.get("q") || "").trim();
    const includeHidden = searchParams.get("includeHidden") === "true";
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "24")));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (!includeHidden) {
      conditions.push(eq(diningMenus.isAvailable, true));
    }
    if (mealType && mealType !== "all") {
      conditions.push(eq(diningMenus.mealType, mealType));
    }
    if (q) {
      conditions.push(
        or(
          ilike(diningMenus.name, `%${q}%`),
          ilike(diningMenus.description, `%${q}%`),
          ilike(diningMenus.category, `%${q}%`)
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db
      .select({ total: count() })
      .from(diningMenus)
      .where(whereClause);

    const items = await db
      .select()
      .from(diningMenus)
      .where(whereClause)
      .orderBy(asc(diningMenus.id))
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
    console.error("GET /api/menus error:", error);
    return NextResponse.json({ error: "Gagal memuat menu" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!checkAdminHeader(req)) {
    return NextResponse.json({ error: "PIN Admin tidak valid" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const mealType = String(body.mealType || "breakfast").trim();
    const category = String(body.category || "Balinese").trim();
    const description = String(body.description || "").trim();
    const priceNote = String(body.priceNote || "Termasuk dalam tarif menginap").trim();
    const imageUrl = String(
      body.imageUrl ||
        (mealType === "dinner"
          ? "/images/dinner-bali.jpg"
          : "/images/breakfast-bali.jpg")
    ).trim();

    if (!name || !description) {
      return NextResponse.json(
        { error: "Nama dan deskripsi menu wajib diisi" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(diningMenus)
      .values({
        name,
        mealType,
        category,
        description,
        priceNote,
        imageUrl,
        isAvailable: body.isAvailable !== false,
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/menus error:", error);
    return NextResponse.json({ error: "Gagal menambah menu" }, { status: 500 });
  }
}

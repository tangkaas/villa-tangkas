import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { villaServices } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { and, asc, count, eq, ilike, or } from "drizzle-orm";
import { checkAdminHeader } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const serviceGroup = searchParams.get("group") || "all";
    const q = (searchParams.get("q") || "").trim();
    const includeInactive = searchParams.get("includeInactive") === "true";
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "30")));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (!includeInactive) {
      conditions.push(eq(villaServices.isActive, true));
    }
    if (serviceGroup && serviceGroup !== "all") {
      conditions.push(eq(villaServices.serviceGroup, serviceGroup));
    }
    if (q) {
      conditions.push(
        or(
          ilike(villaServices.name, `%${q}%`),
          ilike(villaServices.subtitle, `%${q}%`),
          ilike(villaServices.description, `%${q}%`)
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db
      .select({ total: count() })
      .from(villaServices)
      .where(whereClause);

    const items = await db
      .select()
      .from(villaServices)
      .where(whereClause)
      .orderBy(asc(villaServices.id))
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
    console.error("GET /api/services error:", error);
    return NextResponse.json(
      { error: "Gagal memuat layanan" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!checkAdminHeader(req)) {
    return NextResponse.json({ error: "PIN Admin tidak valid" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const serviceGroup = String(body.serviceGroup || "activity").trim();
    const subtitle = String(body.subtitle || "Layanan Villa").trim();
    const description = String(body.description || "").trim();
    const priceText = String(body.priceText || "Kontak WhatsApp untuk Harga").trim();
    const priceContactWaOnly = Boolean(body.priceContactWaOnly);
    const durationOrUnit = String(body.durationOrUnit || "Sesuai jadwal").trim();
    const locationNote = String(body.locationNote || "Bali").trim();
    const imageUrl = String(body.imageUrl || "/images/hero-villa.jpg").trim();

    if (!name || !description) {
      return NextResponse.json(
        { error: "Nama dan deskripsi layanan wajib diisi" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(villaServices)
      .values({
        name,
        serviceGroup,
        subtitle,
        description,
        priceText,
        priceContactWaOnly,
        durationOrUnit,
        locationNote,
        imageUrl,
        isActive: body.isActive !== false,
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/services error:", error);
    return NextResponse.json(
      { error: "Gagal menambah layanan" },
      { status: 500 }
    );
  }
}

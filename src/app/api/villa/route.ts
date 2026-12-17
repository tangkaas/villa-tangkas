import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  villaSettings,
  villaPhotos,
  diningMenus,
  villaServices,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { asc, eq } from "drizzle-orm";
import { checkAdminHeader } from "@/lib/admin-auth";

export async function GET() {
  try {
    await ensureSeeded();
    const [settings] = await db.select().from(villaSettings).limit(1);
    const photos = await db
      .select()
      .from(villaPhotos)
      .orderBy(asc(villaPhotos.sortOrder), asc(villaPhotos.id));
    const menus = await db
      .select()
      .from(diningMenus)
      .where(eq(diningMenus.isAvailable, true))
      .orderBy(asc(diningMenus.id));
    const services = await db
      .select()
      .from(villaServices)
      .where(eq(villaServices.isActive, true))
      .orderBy(asc(villaServices.id));

    return NextResponse.json({
      settings,
      photos,
      menus,
      services,
    });
  } catch (error) {
    console.error("GET /api/villa error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data Villa TANGKAS" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!checkAdminHeader(req)) {
    return NextResponse.json({ error: "PIN Admin tidak valid" }, { status: 401 });
  }
  try {
    await ensureSeeded();
    const body = await req.json();
    const [existing] = await db.select().from(villaSettings).limit(1);
    if (!existing) {
      return NextResponse.json(
        { error: "Pengaturan villa belum tersedia" },
        { status: 404 }
      );
    }

    const [updated] = await db
      .update(villaSettings)
      .set({
        villaName: String(body.villaName ?? existing.villaName).trim(),
        tagline: String(body.tagline ?? existing.tagline).trim(),
        heroTitle: String(body.heroTitle ?? existing.heroTitle).trim(),
        heroSubtitle: String(body.heroSubtitle ?? existing.heroSubtitle).trim(),
        aboutDescription: String(
          body.aboutDescription ?? existing.aboutDescription
        ).trim(),
        address: String(body.address ?? existing.address).trim(),
        whatsappNumber: String(
          body.whatsappNumber ?? existing.whatsappNumber
        ).trim(),
        baseRatePerNight: Number(
          body.baseRatePerNight ?? existing.baseRatePerNight
        ),
        maxGuests: Number(body.maxGuests ?? existing.maxGuests),
        bedroomsCount: Number(body.bedroomsCount ?? existing.bedroomsCount),
        bathroomsCount: Number(body.bathroomsCount ?? existing.bathroomsCount),
        updatedAt: new Date(),
      })
      .where(eq(villaSettings.id, existing.id))
      .returning();

    return NextResponse.json({ settings: updated });
  } catch (error) {
    console.error("PATCH /api/villa error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui pengaturan villa" },
      { status: 500 }
    );
  }
}

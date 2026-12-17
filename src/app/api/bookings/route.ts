import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, villaSettings } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { and, count, desc, eq, ilike, like, or } from "drizzle-orm";
import { checkAdminHeader } from "@/lib/admin-auth";
import { buildWhatsAppLink } from "@/lib/whatsapp";

/**
 * Generates sequential unique code VT-YYYYMM-XXX using MAX over the current month's prefix.
 */
async function generateNextBookingCode(): Promise<string> {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const prefix = `VT-${yyyy}${mm}-`;

  const existing = await db
    .select({ bookingCode: bookings.bookingCode })
    .from(bookings)
    .where(like(bookings.bookingCode, `${prefix}%`))
    .orderBy(desc(bookings.bookingCode))
    .limit(1);

  let nextNum = 1;
  if (existing.length > 0) {
    const tail = existing[0].bookingCode.slice(prefix.length);
    const parsed = Number.parseInt(tail, 10);
    if (!Number.isNaN(parsed)) {
      nextNum = parsed + 1;
    }
  }
  return `${prefix}${String(nextNum).padStart(3, "0")}`;
}

export async function GET(req: NextRequest) {
  if (!checkAdminHeader(req)) {
    return NextResponse.json({ error: "PIN Admin tidak valid" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "all";
    const q = (searchParams.get("q") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "10")));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (status && status !== "all") {
      conditions.push(eq(bookings.status, status));
    }
    if (q) {
      conditions.push(
        or(
          ilike(bookings.bookingCode, `%${q}%`),
          ilike(bookings.guestName, `%${q}%`),
          ilike(bookings.guestPhone, `%${q}%`),
          ilike(bookings.selectedAddons, `%${q}%`)
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db
      .select({ total: count() })
      .from(bookings)
      .where(whereClause);

    const items = await db
      .select()
      .from(bookings)
      .where(whereClause)
      .orderBy(desc(bookings.id))
      .limit(limit)
      .offset(offset);

    const [{ total: pendingCount }] = await db
      .select({ total: count() })
      .from(bookings)
      .where(eq(bookings.status, "pending_wa"));

    const [{ total: confirmedCount }] = await db
      .select({ total: count() })
      .from(bookings)
      .where(eq(bookings.status, "confirmed"));

    return NextResponse.json({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      metrics: {
        totalBookings: total,
        pendingCount,
        confirmedCount,
      },
    });
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar reservasi" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();

    const guestName = String(body.guestName || "").trim();
    const guestPhone = String(body.guestPhone || "").trim();
    const checkIn = String(body.checkIn || "Fleksibel").trim();
    const checkOut = String(body.checkOut || "Fleksibel").trim();
    const guestsCount = Math.max(1, Number(body.guestsCount || 2));
    const inquiryType = String(body.inquiryType || "Menginap").trim();
    const selectedAddons = Array.isArray(body.selectedAddons)
      ? body.selectedAddons.map((x: unknown) => String(x)).join(", ")
      : String(body.selectedAddons || "").trim();
    const notes = String(body.notes || "").trim();

    if (!guestName || !guestPhone) {
      return NextResponse.json(
        { error: "Nama lengkap dan nomor WhatsApp Anda wajib diisi" },
        { status: 400 }
      );
    }

    let created = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const code = await generateNextBookingCode();
      try {
        const [inserted] = await db
          .insert(bookings)
          .values({
            bookingCode: code,
            guestName,
            guestPhone,
            checkIn,
            checkOut,
            guestsCount,
            inquiryType,
            selectedAddons,
            notes,
            status: "pending_wa",
          })
          .returning();
        created = inserted;
        break;
      } catch (err: unknown) {
        if (attempt === 2) throw err;
      }
    }

    if (!created) {
      throw new Error("Gagal membuat kode reservasi unik");
    }

    const [settings] = await db.select().from(villaSettings).limit(1);
    const waTarget = settings?.whatsappNumber || "6281234567890";
    const villaTitle = settings?.villaName || "Villa TANGKAS";

    const lines = [
      `Halo *${villaTitle}*, saya ingin menanyakan ketersediaan & reservasi:`,
      ``,
      `• *Kode Inquiry:* ${created.bookingCode}`,
      `• *Nama Tamu:* ${guestName}`,
      `• *No. HP / WA:* ${guestPhone}`,
      `• *Keperluan:* ${inquiryType}`,
      `• *Check-in:* ${checkIn}`,
      `• *Check-out:* ${checkOut}`,
      `• *Jumlah Tamu:* ${guestsCount} orang`,
    ];

    if (selectedAddons) {
      lines.push(`• *Layanan Tambahan:* ${selectedAddons}`);
    }
    if (notes) {
      lines.push(`• *Catatan:* ${notes}`);
    }
    lines.push(``, `Mohon informasi ketersediaan dan detail harganya. Terima kasih!`);

    const whatsappUrl = buildWhatsAppLink(waTarget, lines.join("\n"));

    return NextResponse.json(
      { booking: created, whatsappUrl },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Gagal memproses permintaan reservasi" },
      { status: 500 }
    );
  }
}

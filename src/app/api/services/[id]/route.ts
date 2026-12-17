import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { villaServices } from "@/db/schema";
import { eq } from "drizzle-orm";
import { checkAdminHeader } from "@/lib/admin-auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!checkAdminHeader(req)) {
    return NextResponse.json({ error: "PIN Admin tidak valid" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }
    const body = await req.json();
    const [updated] = await db
      .update(villaServices)
      .set({
        ...(body.name !== undefined && { name: String(body.name).trim() }),
        ...(body.serviceGroup !== undefined && {
          serviceGroup: String(body.serviceGroup).trim(),
        }),
        ...(body.subtitle !== undefined && {
          subtitle: String(body.subtitle).trim(),
        }),
        ...(body.description !== undefined && {
          description: String(body.description).trim(),
        }),
        ...(body.priceText !== undefined && {
          priceText: String(body.priceText).trim(),
        }),
        ...(body.priceContactWaOnly !== undefined && {
          priceContactWaOnly: Boolean(body.priceContactWaOnly),
        }),
        ...(body.durationOrUnit !== undefined && {
          durationOrUnit: String(body.durationOrUnit).trim(),
        }),
        ...(body.locationNote !== undefined && {
          locationNote: String(body.locationNote).trim(),
        }),
        ...(body.imageUrl !== undefined && {
          imageUrl: String(body.imageUrl).trim(),
        }),
        ...(body.isActive !== undefined && {
          isActive: Boolean(body.isActive),
        }),
      })
      .where(eq(villaServices.id, numericId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Layanan tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("PATCH /api/services/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengubah layanan" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!checkAdminHeader(req)) {
    return NextResponse.json({ error: "PIN Admin tidak valid" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }
    const [deleted] = await db
      .delete(villaServices)
      .where(eq(villaServices.id, numericId))
      .returning();
    if (!deleted) {
      return NextResponse.json(
        { error: "Layanan tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/services/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus layanan" },
      { status: 500 }
    );
  }
}

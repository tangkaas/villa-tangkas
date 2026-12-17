import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { diningMenus } from "@/db/schema";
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
      .update(diningMenus)
      .set({
        ...(body.name !== undefined && { name: String(body.name).trim() }),
        ...(body.mealType !== undefined && {
          mealType: String(body.mealType).trim(),
        }),
        ...(body.category !== undefined && {
          category: String(body.category).trim(),
        }),
        ...(body.description !== undefined && {
          description: String(body.description).trim(),
        }),
        ...(body.priceNote !== undefined && {
          priceNote: String(body.priceNote).trim(),
        }),
        ...(body.imageUrl !== undefined && {
          imageUrl: String(body.imageUrl).trim(),
        }),
        ...(body.isAvailable !== undefined && {
          isAvailable: Boolean(body.isAvailable),
        }),
      })
      .where(eq(diningMenus.id, numericId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Menu tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("PATCH /api/menus/[id] error:", error);
    return NextResponse.json({ error: "Gagal mengubah menu" }, { status: 500 });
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
      .delete(diningMenus)
      .where(eq(diningMenus.id, numericId))
      .returning();
    if (!deleted) {
      return NextResponse.json({ error: "Menu tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/menus/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus menu" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { villaPhotos } from "@/db/schema";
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
      .update(villaPhotos)
      .set({
        ...(body.title !== undefined && { title: String(body.title).trim() }),
        ...(body.category !== undefined && {
          category: String(body.category).trim(),
        }),
        ...(body.description !== undefined && {
          description: String(body.description).trim(),
        }),
        ...(body.facilities !== undefined && {
          facilities: String(body.facilities).trim(),
        }),
        ...(body.imageUrl !== undefined && {
          imageUrl: String(body.imageUrl).trim(),
        }),
        ...(body.sortOrder !== undefined && {
          sortOrder: Number(body.sortOrder),
        }),
        ...(body.isFeatured !== undefined && {
          isFeatured: Boolean(body.isFeatured),
        }),
      })
      .where(eq(villaPhotos.id, numericId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Foto tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("PATCH /api/photos/[id] error:", error);
    return NextResponse.json({ error: "Gagal mengubah foto" }, { status: 500 });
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
      .delete(villaPhotos)
      .where(eq(villaPhotos.id, numericId))
      .returning();
    if (!deleted) {
      return NextResponse.json({ error: "Foto tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/photos/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus foto" }, { status: 500 });
  }
}

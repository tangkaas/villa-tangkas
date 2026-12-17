import { NextRequest, NextResponse } from "next/server";
import { isValidAdminPin } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const valid = isValidAdminPin(body?.pin);
    if (!valid) {
      return NextResponse.json(
        { valid: false, error: "PIN Admin salah" },
        { status: 401 }
      );
    }
    return NextResponse.json({ valid: true });
  } catch {
    return NextResponse.json({ valid: false }, { status: 400 });
  }
}

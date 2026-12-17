import { NextRequest } from "next/server";

/**
 * Validates simple Admin PIN passed via header `x-admin-pin`.
 * Defaults to "123456" if ADMIN_PIN env var is not configured.
 */
export function isValidAdminPin(pin: string | null | undefined): boolean {
  const expected = (process.env.ADMIN_PIN || "123456").trim();
  return Boolean(pin && pin.trim() === expected);
}

export function checkAdminHeader(req: NextRequest): boolean {
  const pin = req.headers.get("x-admin-pin");
  return isValidAdminPin(pin);
}

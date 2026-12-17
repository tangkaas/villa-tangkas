/**
 * Normalizes an Indonesian or international phone string into a WhatsApp-ready MSISDN (digits only).
 */
export function normalizeWaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits || "6281234567890";
}

/**
 * Builds a wa.me deep-link with a prefilled Indonesian inquiry message.
 */
export function buildWhatsAppLink(phone: string, message: string): string {
  const normalized = normalizeWaPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

/**
 * Formats integer Rupiah values cleanly without decimals.
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

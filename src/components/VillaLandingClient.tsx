"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type {
  VillaSettings,
  VillaPhoto,
  DiningMenu,
  VillaService,
} from "@/db/schema";
import { BrandLogo } from "./BrandLogo";
import { buildWhatsAppLink, formatRupiah } from "@/lib/whatsapp";
import {
  Search,
  Menu,
  X,
  ArrowUpRight,
  BedDouble,
  Bath,
  Users,
  Sparkles,
  Coffee,
  UtensilsCrossed,
  Bike,
  Flower2,
  Car,
  Compass,
  Mountain,
  Waves,
  MapPin,
  Clock,
  Check,
  MessageCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Images,
} from "lucide-react";

interface VillaLandingClientProps {
  settings: VillaSettings;
  photos: VillaPhoto[];
  menus: DiningMenu[];
  services: VillaService[];
}

const PHOTO_CATEGORIES = [
  { key: "all", label: "Semua Area" },
  { key: "kamar", label: "Kamar Tidur" },
  { key: "living_room", label: "Living Room" },
  { key: "bathroom", label: "Bathroom" },
  { key: "sekitar", label: "Area Sekitar & Kolam" },
];

const ADDON_OPTIONS = [
  "Paket Breakfast & Dinner",
  "Sewa Motor Harian",
  "In-Villa Balinese Spa",
  "Supir Antar-Jemput Bandara",
  "Private Tour Guide",
  "Aktivitas Mobil ATV",
  "Aktivitas Arung Jeram",
  "Snorkeling Pantai Lovina",
  "Snorkeling Amed Karangasem",
];

function getCategoryLabel(cat: string): string {
  switch (cat) {
    case "kamar":
      return "Kamar Tidur";
    case "living_room":
      return "Living Room";
    case "bathroom":
      return "Bathroom";
    case "sekitar":
      return "Sekitar Villa";
    default:
      return cat;
  }
}

function parseFacilities(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function VillaLandingClient({
  settings,
  photos,
  menus,
  services,
}: VillaLandingClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [photoFilter, setPhotoFilter] = useState("all");
  const [activeRoomModal, setActiveRoomModal] = useState<{
    category: string;
    index: number;
  } | null>(null);
  const galleryScrollRef = useRef<HTMLDivElement | null>(null);
  const [mealTab, setMealTab] = useState<"breakfast" | "dinner" | "all">(
    "breakfast"
  );

  // Floating Hero Search Bar state
  const [barExperience, setBarExperience] = useState("Menginap di Villa");
  const [barCheckIn, setBarCheckIn] = useState("");
  const [barCheckOut, setBarCheckOut] = useState("");
  const [barGuests, setBarGuests] = useState(2);

  // Reservation Modal State
  const [bookingOpen, setBookingOpen] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [inquiryType, setInquiryType] = useState("Menginap");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<{
    code: string;
    whatsappUrl: string;
  } | null>(null);

  const filteredPhotos = useMemo(() => {
    if (photoFilter === "all") return photos;
    return photos.filter((p) => p.category === photoFilter);
  }, [photos, photoFilter]);

  const photoCountByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of photos) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [photos]);

  const modalPhotos = useMemo(() => {
    if (!activeRoomModal) return [];
    return photos.filter((p) => p.category === activeRoomModal.category);
  }, [photos, activeRoomModal]);

  const currentModalPhoto =
    activeRoomModal && modalPhotos.length > 0
      ? modalPhotos[activeRoomModal.index % modalPhotos.length]
      : null;

  const modalFacilities = useMemo(() => {
    if (!activeRoomModal || modalPhotos.length === 0) return [];
    const seen = new Set<string>();
    const combined: string[] = [];
    // Prioritize active photo facilities first, then remaining room photos
    const ordered = currentModalPhoto
      ? [currentModalPhoto, ...modalPhotos.filter((p) => p.id !== currentModalPhoto.id)]
      : modalPhotos;
    for (const item of ordered) {
      for (const fac of parseFacilities(item.facilities)) {
        const key = fac.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          combined.push(fac);
        }
      }
    }
    return combined;
  }, [activeRoomModal, modalPhotos, currentModalPhoto]);

  const openRoomModal = (photo: VillaPhoto) => {
    const roomList = photos.filter((p) => p.category === photo.category);
    const idx = Math.max(
      0,
      roomList.findIndex((p) => p.id === photo.id)
    );
    setActiveRoomModal({ category: photo.category, index: idx });
  };

  const stepModalSlide = (delta: number) => {
    if (!activeRoomModal || modalPhotos.length === 0) return;
    const total = modalPhotos.length;
    const nextIdx = (activeRoomModal.index + delta + total) % total;
    setActiveRoomModal({ ...activeRoomModal, index: nextIdx });
  };

  const scrollGallery = (dir: "prev" | "next") => {
    const el = galleryScrollRef.current;
    if (!el) return;
    const step = Math.max(300, el.clientWidth * 0.78);
    el.scrollBy({
      left: dir === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  const filteredMenus = useMemo(() => {
    if (mealTab === "all") return menus;
    return menus.filter((m) => m.mealType === mealTab);
  }, [menus, mealTab]);

  const motorServices = useMemo(
    () => services.filter((s) => s.serviceGroup === "motor"),
    [services]
  );
  const spaServices = useMemo(
    () => services.filter((s) => s.serviceGroup === "spa"),
    [services]
  );
  const transportGuideServices = useMemo(
    () => services.filter((s) => s.serviceGroup === "transport_guide"),
    [services]
  );
  const activityServices = useMemo(
    () => services.filter((s) => s.serviceGroup === "activity"),
    [services]
  );

  const openDirectWa = (subject: string) => {
    const msg = `Halo *${settings.villaName}*, saya tertarik untuk menanyakan informasi dan harga mengenai: *${subject}*. Mohon bantuannya, terima kasih.`;
    const url = buildWhatsAppLink(settings.whatsappNumber, msg);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const openBookingWithPreset = (
    type: string,
    addon?: string,
    prefillNote?: string
  ) => {
    setInquiryType(type);
    if (addon && !selectedAddons.includes(addon)) {
      setSelectedAddons((prev) => [...prev, addon]);
    }
    if (prefillNote) setNotes(prefillNote);
    setBookingResult(null);
    setSubmitError(null);
    setBookingOpen(true);
  };

  const toggleAddon = (label: string) => {
    setSelectedAddons((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: guestName.trim(),
          guestPhone: guestPhone.trim(),
          checkIn: barCheckIn || "Fleksibel",
          checkOut: barCheckOut || "Fleksibel",
          guestsCount: barGuests,
          inquiryType,
          selectedAddons,
          notes: notes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Gagal menyimpan permintaan.");
        return;
      }
      setBookingResult({
        code: data.booking.bookingCode,
        whatsappUrl: data.whatsappUrl,
      });
    } catch {
      setSubmitError("Terjadi kendala jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  // Split hero title nicely so the tail renders in italic like the reference image
  const heroParts = (() => {
    const words = settings.heroTitle.trim().split(" ");
    if (words.length <= 3) {
      return { main: settings.heroTitle, italic: "" };
    }
    const splitIdx = Math.ceil(words.length / 2);
    return {
      main: words.slice(0, splitIdx).join(" "),
      italic: words.slice(splitIdx).join(" "),
    };
  })();

  return (
    <div className="relative min-h-screen bg-[#141310] text-[#F2ECE1] overflow-x-clip">
      {/* Subtle full-page architectural vertical grid lines matching reference screenshot */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 mx-auto max-w-7xl px-4 sm:px-8"
      >
        <div className="grid h-full grid-cols-2 md:grid-cols-4">
          <div className="border-x border-[#F2ECE1]/[0.05]" />
          <div className="border-r border-[#F2ECE1]/[0.05]" />
          <div className="hidden md:block border-r border-[#F2ECE1]/[0.05]" />
          <div className="hidden md:block border-r border-[#F2ECE1]/[0.05]" />
        </div>
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#F2ECE1]/12 bg-[#141310]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
          {/* Left Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-7 text-xs tracking-wide text-[#D5CEC2]">
            <a
              href="#beranda"
              className="hover:text-[#F2ECE1] transition-colors"
            >
              Beranda
            </a>
            <a
              href="#galeri"
              className="hover:text-[#F2ECE1] transition-colors"
            >
              Galeri Villa
            </a>
            <a
              href="#kuliner"
              className="hover:text-[#F2ECE1] transition-colors"
            >
              Breakfast &amp; Dinner
            </a>
            <a
              href="#layanan"
              className="hover:text-[#F2ECE1] transition-colors"
            >
              Motor &amp; Spa
            </a>
            <a
              href="#aktivitas"
              className="hover:text-[#F2ECE1] transition-colors"
            >
              Aktivitas Bali
            </a>
          </nav>

          {/* Center Emblem Logo */}
          <a href="#beranda" className="lg:mx-auto">
            <BrandLogo villaName={settings.villaName} />
          </a>

          {/* Right CTA + Mobile Menu Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => openDirectWa("Informasi & Reservasi Villa TANGKAS")}
              className="inline-flex items-center gap-2 rounded-full bg-[#EBE4D5] px-4 py-2 text-xs font-semibold text-[#141310] shadow-sm transition-all hover:bg-[#F7F2E7] hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EBE4D5] cursor-pointer"
            >
              <span>Hubungi Kami</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Buka menu navigasi"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F2ECE1]/20 text-[#F2ECE1] hover:bg-[#F2ECE1]/10 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#F2ECE1]/10 bg-[#181612] px-4 py-4 space-y-2">
            {[
              { href: "#beranda", label: "Beranda" },
              { href: "#galeri", label: "Galeri Foto Villa" },
              { href: "#kuliner", label: "Menu Breakfast & Dinner" },
              { href: "#layanan", label: "Sewa Motor & Spa" },
              { href: "#transport", label: "Supir Bandara & Tour Guide" },
              { href: "#aktivitas", label: "Aktivitas Wisata Bali" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm text-[#E2DBD0] hover:bg-[#F2ECE1]/10 transition-colors"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-[#F2ECE1]/10 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openBookingWithPreset("Menginap");
                }}
                className="rounded-full bg-[#EBE4D5] px-4 py-2 text-xs font-semibold text-[#141310]"
              >
                Form Reservasi
              </button>
              <Link
                href="/admin"
                className="text-xs text-[#9D9587] hover:text-[#F2ECE1]"
              >
                Panel Pengelola
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION (Matching reference layout) */}
      <section
        id="beranda"
        className="relative min-h-[86vh] flex flex-col justify-between overflow-hidden"
      >
        {/* Background Atmospheric Villa Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero-villa.jpg"
            alt={settings.villaName}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141310]/92 via-[#141310]/68 to-[#141310]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141310] via-transparent to-[#141310]/55" />
        </div>

        {/* Hero Copy */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-16 pb-10 sm:px-8 sm:pt-24">
          <div className="max-w-2xl space-y-6">
            {/* Eyebrow with vertical accent bar */}
            <div className="inline-flex items-center gap-3 border-l-2 border-[#EBE4D5] pl-3">
              <span className="text-xs tracking-[0.2em] uppercase text-[#E4DDD0]">
                {settings.tagline}
              </span>
            </div>

            {/* Editorial Serif Headline */}
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[4.25rem] leading-[1.06] font-normal tracking-tight text-[#F6F1E7]">
              {heroParts.main}
              {heroParts.italic && (
                <>
                  <br />
                  <span className="italic font-normal text-[#EBE4D5]">
                    {heroParts.italic}
                  </span>
                </>
              )}
            </h1>

            <p className="max-w-lg text-sm sm:text-base leading-relaxed text-[#D0C9BC]">
              {settings.heroSubtitle}
            </p>

            {/* Dual Pill CTAs matching reference */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openBookingWithPreset("Menginap")}
                className="rounded-full bg-[#EBE4D5] px-6 py-3 text-xs sm:text-sm font-semibold text-[#141310] shadow-lg transition-all hover:bg-[#F7F2E7] hover:-translate-y-0.5 cursor-pointer"
              >
                Pesan Sekarang
              </button>
              <a
                href="#galeri"
                className="rounded-full border border-[#F2ECE1]/35 bg-[#141310]/45 backdrop-blur-sm px-6 py-3 text-xs sm:text-sm font-medium text-[#F2ECE1] transition-all hover:border-[#F2ECE1]/70 hover:bg-[#141310]/70"
              >
                Jelajahi Villa
              </a>
            </div>
          </div>
        </div>

        {/* Floating Bottom Booking / Availability Bar (4 columns + Cream CTA) */}
        <div className="relative z-20 mx-auto w-full max-w-6xl px-4 pb-8 sm:px-8 sm:pb-12">
          <div className="rounded-2xl border border-[#F2ECE1]/18 bg-[#181612]/90 backdrop-blur-xl p-3 sm:p-4 shadow-2xl">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0 lg:items-center">
              {/* Col 1 */}
              <div className="lg:px-4 lg:border-r lg:border-[#F2ECE1]/12">
                <label className="block text-[11px] font-medium text-[#F2ECE1]">
                  Mau Pengalaman Apa?
                </label>
                <select
                  value={barExperience}
                  onChange={(e) => setBarExperience(e.target.value)}
                  className="mt-1 w-full bg-transparent text-xs text-[#B7AFA2] focus:outline-none cursor-pointer"
                >
                  <option value="Menginap di Villa" className="bg-[#181612]">
                    Menginap di Villa + Sarapan
                  </option>
                  <option
                    value="Menginap + Antar-Jemput & Motor"
                    className="bg-[#181612]"
                  >
                    Menginap + Transport &amp; Motor
                  </option>
                  <option
                    value="Menginap + Paket Aktivitas Bali"
                    className="bg-[#181612]"
                  >
                    Menginap + Aktivitas Bali
                  </option>
                  <option value="Aktivitas / Spa Saja" className="bg-[#181612]">
                    Layanan Spa / Aktivitas Saja
                  </option>
                </select>
              </div>

              {/* Col 2 */}
              <div className="lg:px-4 lg:border-r lg:border-[#F2ECE1]/12">
                <label className="block text-[11px] font-medium text-[#F2ECE1]">
                  Kapan Anda Tiba?
                </label>
                <input
                  type="date"
                  value={barCheckIn}
                  onChange={(e) => setBarCheckIn(e.target.value)}
                  aria-label="Tanggal Check-in"
                  className="mt-1 w-full bg-transparent text-xs text-[#B7AFA2] focus:outline-none"
                />
              </div>

              {/* Col 3 */}
              <div className="lg:px-4 lg:border-r lg:border-[#F2ECE1]/12">
                <label className="block text-[11px] font-medium text-[#F2ECE1]">
                  Kapan Anda Pulang?
                </label>
                <input
                  type="date"
                  value={barCheckOut}
                  onChange={(e) => setBarCheckOut(e.target.value)}
                  aria-label="Tanggal Check-out"
                  className="mt-1 w-full bg-transparent text-xs text-[#B7AFA2] focus:outline-none"
                />
              </div>

              {/* Col 4 */}
              <div className="lg:px-4">
                <label className="block text-[11px] font-medium text-[#F2ECE1]">
                  Berapa Orang Tamu?
                </label>
                <select
                  value={barGuests}
                  onChange={(e) => setBarGuests(Number(e.target.value))}
                  className="mt-1 w-full bg-transparent text-xs text-[#B7AFA2] focus:outline-none cursor-pointer"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                    <option key={num} value={num} className="bg-[#181612]">
                      {num} Tamu ({num <= settings.maxGuests ? "Pas" : "Ekstra"})
                    </option>
                  ))}
                </select>
              </div>

              {/* Col 5: Search / Inquiry Button */}
              <div className="lg:pl-3">
                <button
                  type="button"
                  onClick={() => openBookingWithPreset(barExperience)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EBE4D5] px-5 py-3.5 text-xs font-semibold text-[#141310] transition-all hover:bg-[#F7F2E7] cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                  <span>Cek &amp; Pesan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: RINGKASAN & SPESIFIKASI VILLA */}
      <section className="relative z-20 border-y border-[#F2ECE1]/10 bg-[#171511]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#B7AFA2]">
                Tentang {settings.villaName}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#F2ECE1] leading-tight">
                Hunian Privat yang Dirancang dengan Ketulusan &amp; Ketenangan
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#B7AFA2]">
                {settings.aboutDescription}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#D5CEC2]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#EBE4D5]" />
                  {settings.address}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#EBE4D5]" />
                  Tanpa Login • Konsultasi Langsung via WhatsApp
                </span>
              </div>
            </div>

            {/* 2x2 Architectural Spec Grid (Mobile-friendly anti-vertical-stack) */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
              <div className="rounded-2xl border border-[#F2ECE1]/12 bg-[#1D1B16] p-5 transition-all hover:border-[#F2ECE1]/25">
                <BedDouble className="h-5 w-5 text-[#EBE4D5]" />
                <p className="mt-4 font-serif text-3xl text-[#F2ECE1]">
                  {settings.bedroomsCount} Kamar
                </p>
                <p className="mt-1 text-xs text-[#B7AFA2]">
                  Kayu jati &amp; linen organik nyaman
                </p>
              </div>
              <div className="rounded-2xl border border-[#F2ECE1]/12 bg-[#1D1B16] p-5 transition-all hover:border-[#F2ECE1]/25">
                <Bath className="h-5 w-5 text-[#EBE4D5]" />
                <p className="mt-4 font-serif text-3xl text-[#F2ECE1]">
                  {settings.bathroomsCount} Bathroom
                </p>
                <p className="mt-1 text-xs text-[#B7AFA2]">
                  Semi-outdoor batu alam &amp; bathtub
                </p>
              </div>
              <div className="rounded-2xl border border-[#F2ECE1]/12 bg-[#1D1B16] p-5 transition-all hover:border-[#F2ECE1]/25">
                <Users className="h-5 w-5 text-[#EBE4D5]" />
                <p className="mt-4 font-serif text-3xl text-[#F2ECE1]">
                  Hingga {settings.maxGuests} Tamu
                </p>
                <p className="mt-1 text-xs text-[#B7AFA2]">
                  Cocok untuk keluarga &amp; retreat privat
                </p>
              </div>
              <div className="rounded-2xl border border-[#EBE4D5]/25 bg-[#221F19] p-5 transition-all hover:border-[#EBE4D5]/45">
                <Calendar className="h-5 w-5 text-[#EBE4D5]" />
                <p className="mt-4 font-serif text-2xl sm:text-3xl text-[#EBE4D5]">
                  {formatRupiah(settings.baseRatePerNight)}
                </p>
                <p className="mt-1 text-xs text-[#D5CEC2]">
                  Mulai per malam (termasuk sarapan)
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: GALERI FOTO ESTETIK VILLA */}
      <section id="galeri" className="relative z-20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3 max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#B7AFA2]">
                Galeri Ruang &amp; Suasana
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#F2ECE1]">
                Setiap Sudut <span className="italic">Villa TANGKAS</span>
              </h2>
              <p className="text-sm text-[#B7AFA2]">
                Pilih kategori ruangan di bawah untuk melihat kamar tidur, ruang
                keluarga, kamar mandi bernuansa spa, hingga suasana sekitar villa.
              </p>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
              {PHOTO_CATEGORIES.map((cat) => {
                const active = photoFilter === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setPhotoFilter(cat.key);
                      galleryScrollRef.current?.scrollTo({
                        left: 0,
                        behavior: "smooth",
                      });
                    }}
                    className={`rounded-full px-4 py-2 text-xs transition-all cursor-pointer ${
                      active
                        ? "bg-[#EBE4D5] text-[#141310] font-semibold"
                        : "border border-[#F2ECE1]/18 bg-[#1B1914] text-[#D5CEC2] hover:border-[#F2ECE1]/40"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Carousel Controls Bar */}
          <div className="mt-8 flex items-center justify-between gap-4">
            <p className="text-xs text-[#9D9587]">
              Geser atau klik kartu ruangan untuk melihat galeri foto &amp; daftar fasilitas lengkap di dalamnya.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollGallery("prev")}
                aria-label="Foto sebelumnya"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F2ECE1]/20 bg-[#1B1914] text-[#F2ECE1] transition-colors hover:bg-[#EBE4D5] hover:text-[#141310] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollGallery("next")}
                aria-label="Foto berikutnya"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F2ECE1]/20 bg-[#1B1914] text-[#F2ECE1] transition-colors hover:bg-[#EBE4D5] hover:text-[#141310] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Photo Carousel */}
          <div
            ref={galleryScrollRef}
            className="mt-5 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 scroll-smooth"
          >
            {filteredPhotos.map((photo) => {
              const facList = parseFacilities(photo.facilities);
              const totalInRoom = photoCountByCategory[photo.category] || 1;
              return (
                <article
                  key={photo.id}
                  onClick={() => openRoomModal(photo)}
                  className="group w-[86%] sm:w-[48%] lg:w-[32%] shrink-0 snap-start cursor-pointer overflow-hidden rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] transition-all hover:border-[#EBE4D5]/40 hover:-translate-y-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={photo.imageUrl}
                        alt={photo.title}
                        fill
                        sizes="(max-width: 640px) 86vw, (max-width: 1024px) 48vw, 32vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141310]/85 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 rounded-full border border-[#F2ECE1]/25 bg-[#141310]/75 backdrop-blur-md px-3 py-1 text-[10px] uppercase tracking-widest text-[#EBE4D5]">
                        {getCategoryLabel(photo.category)}
                      </span>
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-[#F2ECE1]/20 bg-[#141310]/75 backdrop-blur-md px-2.5 py-1 text-[10px] text-[#E4DDD0]">
                        <Images className="h-3 w-3 text-[#EBE4D5]" />
                        <span>{totalInRoom} Foto</span>
                      </span>
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="space-y-1.5">
                        <h3 className="font-serif text-xl text-[#F2ECE1] group-hover:text-[#EBE4D5] transition-colors">
                          {photo.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#B7AFA2]">
                          {photo.description}
                        </p>
                      </div>

                      {facList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {facList.slice(0, 4).map((fac) => (
                            <span
                              key={fac}
                              className="rounded-full border border-[#F2ECE1]/12 bg-[#141310]/80 px-2.5 py-1 text-[10px] text-[#D5CEC2]"
                            >
                              {fac}
                            </span>
                          ))}
                          {facList.length > 4 && (
                            <span className="rounded-full border border-[#EBE4D5]/25 bg-[#EBE4D5]/10 px-2.5 py-1 text-[10px] text-[#EBE4D5]">
                              +{facList.length - 4} lainnya
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-4 pt-2 border-t border-[#F2ECE1]/8 flex items-center justify-between text-[11px] font-medium text-[#EBE4D5]">
                    <span>Lihat foto &amp; isi ruangan</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: KULINER HARIAN (BREAKFAST & DINNER) */}
      <section
        id="kuliner"
        className="relative z-20 border-t border-[#F2ECE1]/10 bg-[#171511] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3 max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#B7AFA2]">
                Sajian Koki Villa
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#F2ECE1]">
                Menu <span className="italic">Breakfast &amp; Dinner</span>
              </h2>
              <p className="text-sm text-[#B7AFA2]">
                Mulai pagi Anda dengan sarapan hangat yang termasuk dalam
                kunjungan, dan nikmati makan malam privat khas Bali di tepi
                kolam.
              </p>
            </div>

            <div className="inline-flex rounded-full border border-[#F2ECE1]/15 bg-[#141310] p-1 self-start">
              <button
                type="button"
                onClick={() => setMealTab("breakfast")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs transition-all cursor-pointer ${
                  mealTab === "breakfast"
                    ? "bg-[#EBE4D5] text-[#141310] font-semibold"
                    : "text-[#D5CEC2] hover:text-[#F2ECE1]"
                }`}
              >
                <Coffee className="h-3.5 w-3.5" />
                <span>Breakfast</span>
              </button>
              <button
                type="button"
                onClick={() => setMealTab("dinner")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs transition-all cursor-pointer ${
                  mealTab === "dinner"
                    ? "bg-[#EBE4D5] text-[#141310] font-semibold"
                    : "text-[#D5CEC2] hover:text-[#F2ECE1]"
                }`}
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Dinner</span>
              </button>
              <button
                type="button"
                onClick={() => setMealTab("all")}
                className={`rounded-full px-4 py-2 text-xs transition-all cursor-pointer ${
                  mealTab === "all"
                    ? "bg-[#EBE4D5] text-[#141310] font-semibold"
                    : "text-[#D5CEC2] hover:text-[#F2ECE1]"
                }`}
              >
                Semua
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {filteredMenus.map((menu) => (
              <div
                key={menu.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#F2ECE1]/12 bg-[#1D1B16] transition-all hover:border-[#EBE4D5]/30"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={menu.imageUrl}
                    alt={menu.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D1B16] via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="rounded-full bg-[#141310]/80 backdrop-blur-md px-3 py-1 text-[10px] uppercase tracking-wider text-[#EBE4D5] border border-[#F2ECE1]/20">
                      {menu.mealType === "breakfast" ? "Breakfast" : "Dinner"}
                    </span>
                    <span className="rounded-full bg-[#EBE4D5]/90 px-3 py-1 text-[10px] font-semibold text-[#141310]">
                      {menu.category}
                    </span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-serif text-xl text-[#F2ECE1]">
                      {menu.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#B7AFA2]">
                      {menu.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#F2ECE1]/10 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#EBE4D5]">
                      {menu.priceNote}
                    </span>
                    <button
                      type="button"
                      onClick={() => openDirectWa(`Menu ${menu.name}`)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D5CEC2] hover:text-[#EBE4D5] cursor-pointer"
                    >
                      <span>Pesan</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: PENYEWAAN MOTOR & LAYANAN SPA IN-VILLA */}
      <section
        id="layanan"
        className="relative z-20 border-t border-[#F2ECE1]/10 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="max-w-xl space-y-3">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#B7AFA2]">
              Kenyamanan Ekstra Selama Menginap
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#F2ECE1]">
              Penyewaan Motor &amp; <span className="italic">In-Villa Spa</span>
            </h2>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Motor Rental Column */}
            <div className="rounded-3xl border border-[#F2ECE1]/12 bg-[#1A1814] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EBE4D5]/25 bg-[#23201A]">
                    <Bike className="h-5 w-5 text-[#EBE4D5]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl text-[#F2ECE1]">
                      Penyewaan Motor
                    </h3>
                    <p className="text-xs text-[#B7AFA2]">
                      Unit diantar langsung ke Villa TANGKAS
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {motorServices.map((motor) => (
                  <div
                    key={motor.id}
                    className="rounded-2xl border border-[#F2ECE1]/10 bg-[#141310]/70 p-5 space-y-3 transition-all hover:border-[#EBE4D5]/30"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-[#B7AFA2]">
                          {motor.subtitle}
                        </span>
                        <h4 className="font-serif text-xl text-[#F2ECE1]">
                          {motor.name}
                        </h4>
                      </div>
                      <span className="rounded-full bg-[#EBE4D5] px-3 py-1 text-xs font-semibold text-[#141310]">
                        {motor.priceText}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#B7AFA2]">
                      {motor.description}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F2ECE1]/10 text-[11px] text-[#D5CEC2]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#EBE4D5]" />
                        {motor.durationOrUnit}
                      </span>
                      <button
                        type="button"
                        onClick={() => openDirectWa(`Sewa Motor ${motor.name}`)}
                        className="inline-flex items-center gap-1 font-semibold text-[#EBE4D5] hover:underline cursor-pointer"
                      >
                        <span>Booking via WA</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* In-Villa Spa Column */}
            <div className="rounded-3xl border border-[#F2ECE1]/12 bg-[#1A1814] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EBE4D5]/25 bg-[#23201A]">
                    <Flower2 className="h-5 w-5 text-[#EBE4D5]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl text-[#F2ECE1]">
                      Layanan Spa In-Villa
                    </h3>
                    <p className="text-xs text-[#B7AFA2]">
                      Terapis berpengalaman hadir ke privasi kamar Anda
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {spaServices.map((spa) => (
                  <div
                    key={spa.id}
                    className="rounded-2xl border border-[#F2ECE1]/10 bg-[#141310]/70 p-5 space-y-3 transition-all hover:border-[#EBE4D5]/30"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-[#B7AFA2]">
                          {spa.subtitle}
                        </span>
                        <h4 className="font-serif text-xl text-[#F2ECE1]">
                          {spa.name}
                        </h4>
                      </div>
                      <span className="rounded-full bg-[#EBE4D5] px-3 py-1 text-xs font-semibold text-[#141310]">
                        {spa.priceText}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#B7AFA2]">
                      {spa.description}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F2ECE1]/10 text-[11px] text-[#D5CEC2]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#EBE4D5]" />
                        {spa.durationOrUnit}
                      </span>
                      <button
                        type="button"
                        onClick={() => openDirectWa(`Spa ${spa.name}`)}
                        className="inline-flex items-center gap-1 font-semibold text-[#EBE4D5] hover:underline cursor-pointer"
                      >
                        <span>Jadwalkan via WA</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: SUPIR ANTAR-JEMPUT BANDARA & TOUR GUIDE */}
      <section
        id="transport"
        className="relative z-20 border-t border-[#F2ECE1]/10 bg-[#171511] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#B7AFA2]">
              Pendampingan Perjalanan &amp; Bandara
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#F2ECE1]">
              Supir Bandara &amp;{" "}
              <span className="italic">Private Tour Guide</span>
            </h2>
            <p className="text-sm text-[#B7AFA2]">
              Layanan antar-jemput bandara bersifat terpisah di luar tarif kamar
              villa, dan Anda juga dapat meminta Tour Guide pribadi. Hubungi
              WhatsApp kami untuk info tarif terbaru.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {transportGuideServices.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border border-[#F2ECE1]/14 bg-[#1E1C17] p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EBE4D5]/25 bg-[#141310]">
                      {idx === 0 ? (
                        <Car className="h-5 w-5 text-[#EBE4D5]" />
                      ) : (
                        <Compass className="h-5 w-5 text-[#EBE4D5]" />
                      )}
                    </div>
                    <span className="rounded-full border border-[#EBE4D5]/30 bg-[#EBE4D5]/10 px-3.5 py-1 text-[11px] font-medium text-[#EBE4D5]">
                      {item.priceText}
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-widest text-[#B7AFA2]">
                      {item.subtitle}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-[#F2ECE1]">
                      {item.name}
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-[#B7AFA2]">
                    {item.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-[#D5CEC2] pt-2">
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#EBE4D5]" />
                      <span>{item.durationOrUnit}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#EBE4D5]" />
                      <span>{item.locationNote}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openDirectWa(item.name)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#EBE4D5] px-5 py-3 text-xs font-semibold text-[#141310] transition-all hover:bg-[#F7F2E7] cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Tanya Tarif via WhatsApp</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: AKTIVITAS PETUALANGAN BALI (ATV, ARUNG JERAM, LOVINA, AMED) */}
      <section
        id="aktivitas"
        className="relative z-20 border-t border-[#F2ECE1]/10 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#B7AFA2]">
                Eksplorasi Alam &amp; Laut Bali
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#F2ECE1]">
                Aktivitas &amp; <span className="italic">Petualangan Pilihan</span>
              </h2>
              <p className="text-sm text-[#B7AFA2]">
                Dari jalur off-road hutan hingga snorkeling di Pantai Lovina dan
                Amed Karangasem. Konsultasikan jadwal dan harga paket langsung
                ke WhatsApp kami.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openBookingWithPreset(
                  "Aktivitas Bali",
                  "Aktivitas Mobil ATV",
                  "Saya ingin bertanya paket aktivitas Bali."
                )
              }
              className="self-start rounded-full border border-[#F2ECE1]/30 px-5 py-2.5 text-xs font-medium text-[#F2ECE1] hover:bg-[#F2ECE1]/10 transition-colors cursor-pointer"
            >
              Gabung Paket Menginap + Aktivitas
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {activityServices.map((act) => {
              const isMarine =
                act.name.toLowerCase().includes("snorkeling") ||
                act.name.toLowerCase().includes("lovina") ||
                act.name.toLowerCase().includes("amed");
              return (
                <article
                  key={act.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] p-6 space-y-5 transition-all hover:border-[#EBE4D5]/35 hover:-translate-y-1"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EBE4D5]/20 bg-[#23201A]">
                        {isMarine ? (
                          <Waves className="h-5 w-5 text-[#EBE4D5]" />
                        ) : (
                          <Mountain className="h-5 w-5 text-[#EBE4D5]" />
                        )}
                      </div>
                      <span className="rounded-full border border-[#F2ECE1]/15 bg-[#141310] px-3 py-1 text-[10px] text-[#EBE4D5]">
                        Harga via WA
                      </span>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-[#B7AFA2]">
                        {act.subtitle}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl text-[#F2ECE1] leading-snug">
                        {act.name}
                      </h3>
                    </div>

                    <p className="text-xs leading-relaxed text-[#B7AFA2]">
                      {act.description}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-[#F2ECE1]/10 text-[11px] text-[#D5CEC2]">
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#EBE4D5] shrink-0" />
                        <span>{act.durationOrUnit}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#EBE4D5] shrink-0" />
                        <span>{act.locationNote}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDirectWa(act.name)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#EBE4D5]/35 bg-[#221F19] px-4 py-2.5 text-xs font-semibold text-[#EBE4D5] transition-all hover:bg-[#EBE4D5] hover:text-[#141310] cursor-pointer"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Kontak WA untuk Harga</span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="relative z-20 border-t border-[#F2ECE1]/10 bg-[#171511] py-16">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-8 space-y-6">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#B7AFA2]">
            Siap Beristirahat di Bali?
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#F2ECE1]">
            Rencanakan Liburan Anda di{" "}
            <span className="italic">{settings.villaName}</span>
          </h2>
          <p className="mx-auto max-w-xl text-sm text-[#B7AFA2]">
            Tidak perlu login atau buat akun. Isi detail singkat rencana
            menginap Anda atau hubungi tim kami langsung melalui WhatsApp.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openBookingWithPreset("Menginap")}
              className="rounded-full bg-[#EBE4D5] px-7 py-3.5 text-xs sm:text-sm font-semibold text-[#141310] hover:bg-[#F7F2E7] transition-all cursor-pointer"
            >
              Isi Form Reservasi Cepat
            </button>
            <button
              type="button"
              onClick={() => openDirectWa("Konsultasi Menginap Villa TANGKAS")}
              className="inline-flex items-center gap-2 rounded-full border border-[#F2ECE1]/30 px-7 py-3.5 text-xs sm:text-sm font-medium text-[#F2ECE1] hover:bg-[#F2ECE1]/10 transition-all cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat WhatsApp Langsung</span>
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-20 border-t border-[#F2ECE1]/10 bg-[#11100D] py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <BrandLogo villaName={settings.villaName} compact />
            <p className="text-xs text-[#8E877B]">{settings.address}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#B7AFA2]">
            <a href="#galeri" className="hover:text-[#F2ECE1]">
              Galeri
            </a>
            <a href="#kuliner" className="hover:text-[#F2ECE1]">
              Breakfast &amp; Dinner
            </a>
            <a href="#layanan" className="hover:text-[#F2ECE1]">
              Motor &amp; Spa
            </a>
            <a href="#transport" className="hover:text-[#F2ECE1]">
              Supir &amp; Guide
            </a>
            <a href="#aktivitas" className="hover:text-[#F2ECE1]">
              Aktivitas
            </a>
            <Link
              href="/admin"
              className="rounded-full border border-[#F2ECE1]/15 px-3 py-1 text-[11px] text-[#9D9587] hover:text-[#F2ECE1] hover:border-[#F2ECE1]/35 transition-colors"
            >
              Panel Admin
            </Link>
          </div>
        </div>
      </footer>

      {/* POP-UP CAROUSEL MODAL FOR ROOM GALLERY & FACILITIES */}
      {activeRoomModal && currentModalPhoto && (
        <div
          onClick={() => setActiveRoomModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-6 w-full max-w-4xl overflow-hidden rounded-3xl border border-[#F2ECE1]/20 bg-[#181612] shadow-2xl"
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between border-b border-[#F2ECE1]/12 px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-[#EBE4D5]/30 bg-[#EBE4D5]/10 px-3 py-1 text-[10px] uppercase tracking-widest text-[#EBE4D5]">
                  {getCategoryLabel(activeRoomModal.category)}
                </span>
                <span className="text-xs text-[#B7AFA2]">
                  Foto {(activeRoomModal.index % modalPhotos.length) + 1} dari{" "}
                  {modalPhotos.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoomModal(null)}
                aria-label="Tutup pop-up ruangan"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F2ECE1]/20 bg-[#141310]/80 text-[#F2ECE1] hover:bg-[#EBE4D5] hover:text-[#141310] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Carousel Image Stage */}
            <div className="relative aspect-[16/9] sm:aspect-[16/10] w-full overflow-hidden bg-black">
              <Image
                src={currentModalPhoto.imageUrl}
                alt={currentModalPhoto.title}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#181612] via-[#181612]/35 to-transparent" />

              {modalPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepModalSlide(-1)}
                    aria-label="Slide foto sebelumnya"
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[#F2ECE1]/25 bg-[#141310]/75 text-[#F2ECE1] backdrop-blur-md transition-all hover:bg-[#EBE4D5] hover:text-[#141310] cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepModalSlide(1)}
                    aria-label="Slide foto berikutnya"
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[#F2ECE1]/25 bg-[#141310]/75 text-[#F2ECE1] backdrop-blur-md transition-all hover:bg-[#EBE4D5] hover:text-[#141310] cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {modalPhotos.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto px-5 pt-3 sm:px-6">
                {modalPhotos.map((thumb, idx) => {
                  const isSelected =
                    idx === activeRoomModal.index % modalPhotos.length;
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() =>
                        setActiveRoomModal({
                          ...activeRoomModal,
                          index: idx,
                        })
                      }
                      className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#EBE4D5] ring-2 ring-[#EBE4D5]/40"
                          : "border-[#F2ECE1]/15 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={thumb.imageUrl}
                        alt={thumb.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Room Details & Facilities List */}
            <div className="p-5 sm:p-6 space-y-5">
              <div className="space-y-1.5">
                <h3 className="font-serif text-2xl sm:text-3xl text-[#F2ECE1]">
                  {currentModalPhoto.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#B7AFA2]">
                  {currentModalPhoto.description}
                </p>
              </div>

              {modalFacilities.length > 0 && (
                <div className="rounded-2xl border border-[#F2ECE1]/12 bg-[#141310]/80 p-4 sm:p-5 space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#EBE4D5] font-medium">
                    Fasilitas &amp; Isi di {getCategoryLabel(activeRoomModal.category)}
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {modalFacilities.map((fac) => (
                      <div
                        key={fac}
                        className="flex items-center gap-2 text-xs text-[#E4DDD0]"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EBE4D5]/15 text-[#EBE4D5]">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{fac}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    openDirectWa(
                      `Informasi Ruangan ${getCategoryLabel(activeRoomModal.category)} (${currentModalPhoto.title})`
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[#EBE4D5] px-5 py-2.5 text-xs font-semibold text-[#141310] hover:bg-[#F7F2E7] transition-all cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Tanya Ruangan Ini via WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRoomModal(null)}
                  className="rounded-full border border-[#F2ECE1]/20 px-4 py-2 text-xs text-[#D5CEC2] hover:bg-[#F2ECE1]/10 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RESERVATION MODAL (SAVES TO NEON + OPENS WHATSAPP) */}
      {bookingOpen && (
        <div
          onClick={() => setBookingOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-8 w-full max-w-xl rounded-3xl border border-[#F2ECE1]/20 bg-[#181612] p-6 sm:p-8 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setBookingOpen(false)}
              aria-label="Tutup form reservasi"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#F2ECE1]/20 text-[#D5CEC2] hover:bg-[#F2ECE1]/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {bookingResult ? (
              <div className="space-y-5 py-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EBE4D5]/15 border border-[#EBE4D5]/35">
                  <Check className="h-7 w-7 text-[#EBE4D5]" />
                </div>
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-widest text-[#B7AFA2]">
                    Permintaan Tercatat
                  </p>
                  <h3 className="font-serif text-3xl text-[#F2ECE1]">
                    Kode Inquiry: {bookingResult.code}
                  </h3>
                  <p className="text-sm text-[#B7AFA2]">
                    Data rencana menginap Anda sudah kami simpan. Klik tombol di
                    bawah untuk langsung mengirim detail ini ke WhatsApp tim{" "}
                    {settings.villaName}.
                  </p>
                </div>
                <div className="flex flex-col gap-3 pt-2">
                  <a
                    href={bookingResult.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#EBE4D5] px-6 py-3.5 text-sm font-semibold text-[#141310] hover:bg-[#F7F2E7] transition-all"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Lanjutkan ke WhatsApp Sekarang</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setBookingOpen(false)}
                    className="text-xs text-[#9D9587] hover:text-[#F2ECE1] py-2 cursor-pointer"
                  >
                    Tutup Jendela
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-5">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#B7AFA2]">
                    Tanpa Login • Langsung Terhubung WhatsApp
                  </p>
                  <h3 className="mt-1 font-serif text-3xl text-[#F2ECE1]">
                    Formulir Reservasi Villa
                  </h3>
                </div>

                {submitError && (
                  <div className="rounded-xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-xs text-red-200">
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#D5CEC2] mb-1.5">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Contoh: Made Pratama"
                      className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1] placeholder:text-[#6B6459] focus:border-[#EBE4D5] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#D5CEC2] mb-1.5">
                      Nomor WhatsApp Aktif *
                    </label>
                    <input
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1] placeholder:text-[#6B6459] focus:border-[#EBE4D5] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs text-[#D5CEC2] mb-1.5">
                      Check-in
                    </label>
                    <input
                      type="date"
                      value={barCheckIn}
                      onChange={(e) => setBarCheckIn(e.target.value)}
                      className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3 py-2.5 text-xs text-[#F2ECE1] focus:border-[#EBE4D5] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#D5CEC2] mb-1.5">
                      Check-out
                    </label>
                    <input
                      type="date"
                      value={barCheckOut}
                      onChange={(e) => setBarCheckOut(e.target.value)}
                      className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3 py-2.5 text-xs text-[#F2ECE1] focus:border-[#EBE4D5] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#D5CEC2] mb-1.5">
                      Jumlah Tamu
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={barGuests}
                      onChange={(e) => setBarGuests(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1] focus:border-[#EBE4D5] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#D5CEC2] mb-2">
                    Layanan Tambahan yang Diminati (Opsional)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ADDON_OPTIONS.map((opt) => {
                      const active = selectedAddons.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => toggleAddon(opt)}
                          className={`rounded-full px-3 py-1.5 text-[11px] transition-all cursor-pointer ${
                            active
                              ? "bg-[#EBE4D5] text-[#141310] font-semibold"
                              : "border border-[#F2ECE1]/18 bg-[#141310] text-[#B7AFA2] hover:border-[#F2ECE1]/40"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#D5CEC2] mb-1.5">
                    Catatan Khusus / Permintaan Menu &amp; Jam Penjemputan
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Minta jemput di Bandara Ngurah Rai pukul 14.00, pesan Dinner Seafood..."
                    className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1] placeholder:text-[#6B6459] focus:border-[#EBE4D5] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#EBE4D5] px-6 py-3.5 text-sm font-semibold text-[#141310] hover:bg-[#F7F2E7] disabled:opacity-50 transition-all cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Menyimpan & Menyiapkan WhatsApp..."
                      : "Simpan & Lanjut ke WhatsApp"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

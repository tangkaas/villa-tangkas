"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { BrandLogo } from "./BrandLogo";
import type {
  Booking,
  DiningMenu,
  VillaPhoto,
  VillaService,
  VillaSettings,
} from "@/db/schema";
import { formatRupiah } from "@/lib/whatsapp";
import {
  ArrowLeft,
  Check,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

type AdminTab = "bookings" | "photos" | "menus" | "services" | "settings";

interface BookingsPayload {
  items: Booking[];
  total: number;
  page: number;
  totalPages: number;
  metrics: {
    totalBookings: number;
    pendingCount: number;
    confirmedCount: number;
  };
}

export function AdminDashboardClient() {
  const [pin, setPin] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("bookings");
  const [toast, setToast] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Client-side in-memory cache per tab
  const cacheRef = useRef<Partial<Record<AdminTab, unknown>>>({});

  // Bookings state
  const [bookingsData, setBookingsData] = useState<BookingsPayload | null>(
    null
  );
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("all");
  const [bookingPage, setBookingPage] = useState(1);

  // Photos state
  const [photos, setPhotos] = useState<VillaPhoto[]>([]);
  const [newPhoto, setNewPhoto] = useState({
    title: "",
    category: "kamar",
    description: "",
    facilities: "",
    imageUrl: "/images/room-master.jpg",
  });
  const [editingPhotoId, setEditingPhotoId] = useState<number | null>(null);
  const [editingFacilities, setEditingFacilities] = useState("");

  // Menus state
  const [menus, setMenus] = useState<DiningMenu[]>([]);
  const [newMenu, setNewMenu] = useState({
    name: "",
    mealType: "breakfast",
    category: "Balinese",
    description: "",
    priceNote: "Termasuk dalam tarif menginap",
    imageUrl: "/images/breakfast-bali.jpg",
  });

  // Services state
  const [services, setServices] = useState<VillaService[]>([]);
  const [newService, setNewService] = useState({
    name: "",
    serviceGroup: "activity",
    subtitle: "Aktivitas Bali",
    description: "",
    priceText: "Kontak WhatsApp untuk Harga",
    priceContactWaOnly: true,
    durationOrUnit: "Half-day",
    locationNote: "Bali",
  });

  // Settings state
  const [settings, setSettings] = useState<VillaSettings | null>(null);
  const [saving, setSaving] = useState(false);

  const notify = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const authHeaders = useCallback(
    () => ({
      "Content-Type": "application/json",
      "x-admin-pin": pin,
    }),
    [pin]
  );

  const loadBookings = useCallback(
    async (force = false) => {
      const cacheKey = `${bookingSearch}|${bookingStatus}|${bookingPage}`;
      if (
        !force &&
        cacheRef.current.bookings &&
        (cacheRef.current.bookings as { key: string; data: BookingsPayload })
          .key === cacheKey
      ) {
        setBookingsData(
          (cacheRef.current.bookings as { key: string; data: BookingsPayload })
            .data
        );
        return;
      }
      const params = new URLSearchParams({
        q: bookingSearch,
        status: bookingStatus,
        page: String(bookingPage),
        limit: "8",
      });
      const res = await fetch(`/api/bookings?${params.toString()}`, {
        headers: { "x-admin-pin": pin },
      });
      if (res.ok) {
        const data: BookingsPayload = await res.json();
        cacheRef.current.bookings = { key: cacheKey, data };
        setBookingsData(data);
      }
    },
    [bookingPage, bookingSearch, bookingStatus, pin]
  );

  const loadPhotos = useCallback(async (force = false) => {
    if (!force && cacheRef.current.photos) {
      setPhotos(cacheRef.current.photos as VillaPhoto[]);
      return;
    }
    const res = await fetch("/api/photos?limit=50");
    if (res.ok) {
      const data = await res.json();
      cacheRef.current.photos = data.items;
      setPhotos(data.items);
    }
  }, []);

  const loadMenus = useCallback(async (force = false) => {
    if (!force && cacheRef.current.menus) {
      setMenus(cacheRef.current.menus as DiningMenu[]);
      return;
    }
    const res = await fetch("/api/menus?includeHidden=true&limit=50");
    if (res.ok) {
      const data = await res.json();
      cacheRef.current.menus = data.items;
      setMenus(data.items);
    }
  }, []);

  const loadServices = useCallback(async (force = false) => {
    if (!force && cacheRef.current.services) {
      setServices(cacheRef.current.services as VillaService[]);
      return;
    }
    const res = await fetch("/api/services?includeInactive=true&limit=50");
    if (res.ok) {
      const data = await res.json();
      cacheRef.current.services = data.items;
      setServices(data.items);
    }
  }, []);

  const loadSettings = useCallback(async (force = false) => {
    if (!force && cacheRef.current.settings) {
      setSettings(cacheRef.current.settings as VillaSettings);
      return;
    }
    const res = await fetch("/api/villa");
    if (res.ok) {
      const data = await res.json();
      cacheRef.current.settings = data.settings;
      setSettings(data.settings);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    if (activeTab === "bookings") void loadBookings();
    if (activeTab === "photos") void loadPhotos();
    if (activeTab === "menus") void loadMenus();
    if (activeTab === "services") void loadServices();
    if (activeTab === "settings") void loadSettings();
  }, [
    authenticated,
    activeTab,
    loadBookings,
    loadPhotos,
    loadMenus,
    loadServices,
    loadSettings,
  ]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (!res.ok) {
        setAuthError("PIN Admin salah. Default awal: 123456");
        return;
      }
      setAuthenticated(true);
    } catch {
      setAuthError("Gagal memeriksa PIN.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRefreshCurrent = () => {
    delete cacheRef.current[activeTab];
    if (activeTab === "bookings") void loadBookings(true);
    if (activeTab === "photos") void loadPhotos(true);
    if (activeTab === "menus") void loadMenus(true);
    if (activeTab === "services") void loadServices(true);
    if (activeTab === "settings") void loadSettings(true);
    notify("ok", "Data diperbarui dari database Neon");
  };

  const updateBookingStatus = async (id: number, status: string) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      delete cacheRef.current.bookings;
      await loadBookings(true);
      notify("ok", "Status reservasi diperbarui");
    } else {
      notify("err", "Gagal memperbarui status");
    }
  };

  const deleteBooking = async (id: number) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (res.ok) {
      delete cacheRef.current.bookings;
      await loadBookings(true);
      notify("ok", "Data reservasi dihapus");
    }
  };

  const addPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/photos", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(newPhoto),
      });
      if (res.ok) {
        const { item } = await res.json();
        setPhotos((prev) => [...prev, item]);
        delete cacheRef.current.photos;
        setNewPhoto({
          title: "",
          category: "kamar",
          description: "",
          facilities: "",
          imageUrl: "/images/room-master.jpg",
        });
        notify("ok", "Foto galeri ditambahkan");
      } else {
        notify("err", "Gagal menambah foto");
      }
    } finally {
      setSaving(false);
    }
  };

  const savePhotoFacilities = async (id: number) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/photos/${id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ facilities: editingFacilities }),
      });
      if (res.ok) {
        const { item } = await res.json();
        setPhotos((prev) => prev.map((p) => (p.id === id ? item : p)));
        delete cacheRef.current.photos;
        setEditingPhotoId(null);
        notify("ok", "Fasilitas ruangan diperbarui");
      } else {
        notify("err", "Gagal memperbarui fasilitas");
      }
    } finally {
      setSaving(false);
    }
  };

  const deletePhoto = async (id: number) => {
    const res = await fetch(`/api/photos/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      delete cacheRef.current.photos;
      notify("ok", "Foto dihapus");
    }
  };

  const addMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/menus", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(newMenu),
      });
      if (res.ok) {
        const { item } = await res.json();
        setMenus((prev) => [...prev, item]);
        delete cacheRef.current.menus;
        setNewMenu({
          name: "",
          mealType: "breakfast",
          category: "Balinese",
          description: "",
          priceNote: "Termasuk dalam tarif menginap",
          imageUrl: "/images/breakfast-bali.jpg",
        });
        notify("ok", "Menu kuliner ditambahkan");
      } else {
        notify("err", "Gagal menambah menu");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteMenu = async (id: number) => {
    const res = await fetch(`/api/menus/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (res.ok) {
      setMenus((prev) => prev.filter((m) => m.id !== id));
      delete cacheRef.current.menus;
      notify("ok", "Menu dihapus");
    }
  };

  const addService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(newService),
      });
      if (res.ok) {
        const { item } = await res.json();
        setServices((prev) => [...prev, item]);
        delete cacheRef.current.services;
        setNewService({
          name: "",
          serviceGroup: "activity",
          subtitle: "Aktivitas Bali",
          description: "",
          priceText: "Kontak WhatsApp untuk Harga",
          priceContactWaOnly: true,
          durationOrUnit: "Half-day",
          locationNote: "Bali",
        });
        notify("ok", "Layanan / aktivitas ditambahkan");
      } else {
        notify("err", "Gagal menambah layanan");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteService = async (id: number) => {
    const res = await fetch(`/api/services/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== id));
      delete cacheRef.current.services;
      notify("ok", "Layanan dihapus");
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/villa", {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings);
        cacheRef.current.settings = data.settings;
        notify("ok", "Pengaturan & nomor WhatsApp berhasil disimpan");
      } else {
        notify("err", "Gagal menyimpan pengaturan");
      }
    } finally {
      setSaving(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#141310] p-4 text-[#F2ECE1]">
        <div className="w-full max-w-md rounded-3xl border border-[#F2ECE1]/15 bg-[#1B1914] p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <BrandLogo compact />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#B7AFA2] hover:text-[#F2ECE1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Ke Landing Page</span>
            </Link>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#B7AFA2]">
              <Lock className="h-3.5 w-3.5 text-[#EBE4D5]" />
              <span>Panel Pengelola Villa</span>
            </div>
            <h1 className="font-serif text-3xl text-[#F2ECE1]">
              Masuk ke Admin TANGKAS
            </h1>
            <p className="text-xs text-[#B7AFA2]">
              Masukkan PIN Admin untuk mengelola galeri, menu breakfast/dinner,
              layanan motor/spa, aktivitas, nomor WhatsApp, dan reservasi tamu.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-xs text-red-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-[#D5CEC2] mb-1.5">
                PIN Pengelola
              </label>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN (default: 123456)"
                className="w-full rounded-xl border border-[#F2ECE1]/20 bg-[#141310] px-4 py-3 text-sm text-[#F2ECE1] focus:border-[#EBE4D5] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-[#EBE4D5] py-3 text-sm font-semibold text-[#141310] hover:bg-[#F7F2E7] transition-all cursor-pointer"
            >
              {authLoading ? "Memverifikasi..." : "Buka Dashboard Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#141310] text-[#F2ECE1]">
      {/* Custom Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full border border-[#F2ECE1]/20 bg-[#221F19] px-4 py-2.5 text-xs shadow-xl">
          {toast.type === "ok" ? (
            <Check className="h-4 w-4 text-emerald-400" />
          ) : (
            <X className="h-4 w-4 text-red-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-[#F2ECE1]/12 bg-[#181612]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo compact />
            <span className="hidden sm:inline-block rounded-full border border-[#EBE4D5]/25 px-3 py-1 text-[10px] uppercase tracking-widest text-[#EBE4D5]">
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRefreshCurrent}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F2ECE1]/20 px-3.5 py-2 text-xs text-[#D5CEC2] hover:bg-[#F2ECE1]/10 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh Data</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EBE4D5] px-4 py-2 text-xs font-semibold text-[#141310] hover:bg-[#F7F2E7]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Lihat Website</span>
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-8">
          {(
            [
              { id: "bookings", label: "Reservasi Masuk" },
              { id: "photos", label: "Galeri Villa" },
              { id: "menus", label: "Menu Breakfast & Dinner" },
              { id: "services", label: "Motor, Spa, Transport & Aktivitas" },
              { id: "settings", label: "Pengaturan & Nomor WA" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#EBE4D5] text-[#141310] font-semibold"
                  : "text-[#B7AFA2] hover:bg-[#F2ECE1]/10 hover:text-[#F2ECE1]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 space-y-8">
        {/* TAB 1: BOOKINGS */}
        {activeTab === "bookings" && (
          <div className="space-y-6">
            {/* 3-Column Metrics Grid (Anti-Vertical-Stack) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] p-5">
                <p className="text-xs text-[#B7AFA2]">Total Inquiry (Filter)</p>
                <p className="mt-2 font-serif text-3xl text-[#F2ECE1]">
                  {bookingsData?.metrics.totalBookings ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] p-5">
                <p className="text-xs text-[#B7AFA2]">Menunggu Follow-up WA</p>
                <p className="mt-2 font-serif text-3xl text-[#EBE4D5]">
                  {bookingsData?.metrics.pendingCount ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] p-5">
                <p className="text-xs text-[#B7AFA2]">Terkonfirmasi</p>
                <p className="mt-2 font-serif text-3xl text-emerald-300">
                  {bookingsData?.metrics.confirmedCount ?? 0}
                </p>
              </div>
            </div>

            {/* Search & Status Filter */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#8E877B]" />
                <input
                  type="text"
                  value={bookingSearch}
                  onChange={(e) => {
                    setBookingSearch(e.target.value);
                    setBookingPage(1);
                  }}
                  placeholder="Cari kode VT-..., nama tamu, atau nomor HP..."
                  className="w-full rounded-full border border-[#F2ECE1]/18 bg-[#1A1814] pl-10 pr-4 py-2 text-xs text-[#F2ECE1] focus:border-[#EBE4D5] focus:outline-none"
                />
              </div>
              <select
                value={bookingStatus}
                onChange={(e) => {
                  setBookingStatus(e.target.value);
                  setBookingPage(1);
                }}
                className="rounded-full border border-[#F2ECE1]/18 bg-[#1A1814] px-4 py-2 text-xs text-[#F2ECE1] focus:outline-none"
              >
                <option value="all">Semua Status</option>
                <option value="pending_wa">Menunggu WA</option>
                <option value="confirmed">Terkonfirmasi</option>
                <option value="completed">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </div>

            {/* Responsive Table */}
            <div className="overflow-x-auto rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814]">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-[#F2ECE1]/10 text-[11px] uppercase tracking-wider text-[#B7AFA2]">
                  <tr>
                    <th className="px-4 py-3.5">Kode &amp; Tamu</th>
                    <th className="px-4 py-3.5">Jadwal</th>
                    <th className="px-4 py-3.5">Layanan / Catatan</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE1]/10">
                  {(!bookingsData || bookingsData.items.length === 0) && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-10 text-center text-xs text-[#8E877B]"
                      >
                        Belum ada data reservasi yang cocok.
                      </td>
                    </tr>
                  )}
                  {bookingsData?.items.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F2ECE1]/[0.03]">
                      <td className="px-4 py-4 align-top">
                        <p className="font-mono text-xs text-[#EBE4D5]">
                          {b.bookingCode}
                        </p>
                        <p className="font-medium text-[#F2ECE1] mt-0.5">
                          {b.guestName}
                        </p>
                        <p className="text-xs text-[#B7AFA2]">{b.guestPhone}</p>
                      </td>
                      <td className="px-4 py-4 align-top text-xs text-[#D5CEC2]">
                        <p>In: {b.checkIn}</p>
                        <p>Out: {b.checkOut}</p>
                        <p className="text-[#9D9587]">{b.guestsCount} tamu</p>
                      </td>
                      <td className="px-4 py-4 align-top text-xs text-[#B7AFA2] max-w-xs">
                        <p className="text-[#F2ECE1] font-medium">
                          {b.inquiryType}
                        </p>
                        {b.selectedAddons && (
                          <p className="mt-1">{b.selectedAddons}</p>
                        )}
                        {b.notes && (
                          <p className="mt-1 italic text-[#9D9587]">
                            &ldquo;{b.notes}&rdquo;
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 align-top">
                        <select
                          value={b.status}
                          onChange={(e) =>
                            void updateBookingStatus(b.id, e.target.value)
                          }
                          className="rounded-lg border border-[#F2ECE1]/20 bg-[#141310] px-2.5 py-1.5 text-xs text-[#F2ECE1]"
                        >
                          <option value="pending_wa">Menunggu WA</option>
                          <option value="confirmed">Terkonfirmasi</option>
                          <option value="completed">Selesai</option>
                          <option value="cancelled">Dibatalkan</option>
                        </select>
                      </td>
                      <td className="px-4 py-4 align-top text-right">
                        <button
                          type="button"
                          onClick={() => void deleteBooking(b.id)}
                          aria-label="Hapus reservasi"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/20 text-red-300 hover:bg-red-950/50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {bookingsData && bookingsData.totalPages > 1 && (
              <div className="flex items-center justify-between text-xs text-[#B7AFA2]">
                <span>
                  Halaman {bookingsData.page} dari {bookingsData.totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={bookingPage <= 1}
                    onClick={() => setBookingPage((p) => p - 1)}
                    className="rounded-full border border-[#F2ECE1]/20 px-3 py-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={bookingPage >= bookingsData.totalPages}
                    onClick={() => setBookingPage((p) => p + 1)}
                    className="rounded-full border border-[#F2ECE1]/20 px-3 py-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PHOTOS */}
        {activeTab === "photos" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={addPhoto}
              className="lg:col-span-4 rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] p-6 space-y-4 self-start"
            >
              <h2 className="font-serif text-2xl text-[#F2ECE1]">
                Tambah Foto Ruangan
              </h2>
              <input
                type="text"
                required
                placeholder="Judul foto (mis. Kamar Suite Timur)"
                value={newPhoto.title}
                onChange={(e) =>
                  setNewPhoto({ ...newPhoto, title: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <select
                value={newPhoto.category}
                onChange={(e) =>
                  setNewPhoto({ ...newPhoto, category: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              >
                <option value="kamar">Kamar Tidur</option>
                <option value="living_room">Living Room</option>
                <option value="bathroom">Bathroom</option>
                <option value="sekitar">Area Sekitar &amp; Kolam</option>
              </select>
              <select
                value={newPhoto.imageUrl}
                onChange={(e) =>
                  setNewPhoto({ ...newPhoto, imageUrl: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              >
                <option value="/images/room-master.jpg">
                  Preset: Kamar Utama Jati
                </option>
                <option value="/images/living-room.jpg">
                  Preset: Living Room Terbuka
                </option>
                <option value="/images/bathroom-spa.jpg">
                  Preset: Bathroom Batu Alam
                </option>
                <option value="/images/hero-villa.jpg">
                  Preset: Kolam &amp; Eksterior Villa
                </option>
              </select>
              <textarea
                rows={3}
                required
                placeholder="Deskripsi suasana ruangan..."
                value={newPhoto.description}
                onChange={(e) =>
                  setNewPhoto({ ...newPhoto, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <input
                type="text"
                placeholder="Isi ruangan / fasilitas (pisahkan koma: Smart TV, AC, Sofa)"
                value={newPhoto.facilities}
                onChange={(e) =>
                  setNewPhoto({ ...newPhoto, facilities: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#EBE4D5] py-2.5 text-xs font-semibold text-[#141310] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Simpan Foto</span>
              </button>
            </form>

            <div className="lg:col-span-8 grid gap-4 sm:grid-cols-2">
              {photos.map((p) => (
                <div
                  key={p.id}
                  className="overflow-hidden rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814]"
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    <Image
                      src={p.imageUrl}
                      alt={p.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 400px"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-[#B7AFA2]">
                          {p.category}
                        </span>
                        <h3 className="font-serif text-lg text-[#F2ECE1]">
                          {p.title}
                        </h3>
                        <p className="text-xs text-[#B7AFA2] mt-1">
                          {p.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deletePhoto(p.id)}
                        className="rounded-lg border border-red-400/20 p-2 text-red-300 hover:bg-red-950/50 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {editingPhotoId === p.id ? (
                      <div className="space-y-2 pt-2 border-t border-[#F2ECE1]/10">
                        <input
                          type="text"
                          value={editingFacilities}
                          onChange={(e) => setEditingFacilities(e.target.value)}
                          placeholder="Contoh: Smart TV, AC, Sofa, Wi-Fi"
                          className="w-full rounded-lg border border-[#F2ECE1]/20 bg-[#141310] px-3 py-1.5 text-xs text-[#F2ECE1]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void savePhotoFacilities(p.id)}
                            className="rounded-full bg-[#EBE4D5] px-3 py-1 text-[11px] font-semibold text-[#141310] cursor-pointer"
                          >
                            Simpan Fasilitas
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPhotoId(null)}
                            className="rounded-full border border-[#F2ECE1]/20 px-3 py-1 text-[11px] text-[#B7AFA2] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-[#F2ECE1]/10 flex items-center justify-between gap-2">
                        <p className="text-[11px] text-[#D5CEC2] truncate">
                          {p.facilities || "Belum ada daftar fasilitas"}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPhotoId(p.id);
                            setEditingFacilities(p.facilities || "");
                          }}
                          className="shrink-0 text-[11px] text-[#EBE4D5] hover:underline cursor-pointer"
                        >
                          Edit Fasilitas
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: MENUS */}
        {activeTab === "menus" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={addMenu}
              className="lg:col-span-4 rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] p-6 space-y-4 self-start"
            >
              <h2 className="font-serif text-2xl text-[#F2ECE1]">
                Tambah Menu Kuliner
              </h2>
              <input
                type="text"
                required
                placeholder="Nama hidangan"
                value={newMenu.name}
                onChange={(e) =>
                  setNewMenu({ ...newMenu, name: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newMenu.mealType}
                  onChange={(e) =>
                    setNewMenu({
                      ...newMenu,
                      mealType: e.target.value,
                      imageUrl:
                        e.target.value === "dinner"
                          ? "/images/dinner-bali.jpg"
                          : "/images/breakfast-bali.jpg",
                    })
                  }
                  className="rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3 py-2.5 text-xs text-[#F2ECE1]"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="dinner">Dinner</option>
                </select>
                <input
                  type="text"
                  value={newMenu.category}
                  onChange={(e) =>
                    setNewMenu({ ...newMenu, category: e.target.value })
                  }
                  placeholder="Kategori (Balinese)"
                  className="rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3 py-2.5 text-xs text-[#F2ECE1]"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Catatan harga / inklusi"
                value={newMenu.priceNote}
                onChange={(e) =>
                  setNewMenu({ ...newMenu, priceNote: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <textarea
                rows={3}
                required
                placeholder="Deskripsi komposisi hidangan..."
                value={newMenu.description}
                onChange={(e) =>
                  setNewMenu({ ...newMenu, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#EBE4D5] py-2.5 text-xs font-semibold text-[#141310] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Simpan Menu</span>
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {menus.map((m) => (
                <div
                  key={m.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#EBE4D5]">
                      <span>{m.mealType}</span>
                      <span>•</span>
                      <span>{m.category}</span>
                    </div>
                    <h3 className="font-serif text-xl text-[#F2ECE1]">
                      {m.name}
                    </h3>
                    <p className="text-xs text-[#B7AFA2]">{m.description}</p>
                    <p className="text-xs font-medium text-[#EBE4D5] pt-1">
                      {m.priceNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteMenu(m.id)}
                    className="rounded-lg border border-red-400/20 p-2 text-red-300 hover:bg-red-950/50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SERVICES */}
        {activeTab === "services" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={addService}
              className="lg:col-span-4 rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] p-6 space-y-4 self-start"
            >
              <h2 className="font-serif text-2xl text-[#F2ECE1]">
                Tambah Layanan / Aktivitas
              </h2>
              <input
                type="text"
                required
                placeholder="Nama layanan / aktivitas"
                value={newService.name}
                onChange={(e) =>
                  setNewService({ ...newService, name: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <select
                value={newService.serviceGroup}
                onChange={(e) =>
                  setNewService({ ...newService, serviceGroup: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              >
                <option value="motor">Sewa Motor</option>
                <option value="spa">Layanan Spa</option>
                <option value="transport_guide">
                  Supir Bandara / Tour Guide
                </option>
                <option value="activity">Aktivitas Wisata Bali</option>
              </select>
              <input
                type="text"
                required
                placeholder="Label harga (mis. Rp 120.000 / hari atau Kontak WA)"
                value={newService.priceText}
                onChange={(e) =>
                  setNewService({ ...newService, priceText: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <input
                type="text"
                required
                placeholder="Durasi / Unit"
                value={newService.durationOrUnit}
                onChange={(e) =>
                  setNewService({
                    ...newService,
                    durationOrUnit: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <input
                type="text"
                required
                placeholder="Lokasi / Cakupan"
                value={newService.locationNote}
                onChange={(e) =>
                  setNewService({ ...newService, locationNote: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <textarea
                rows={3}
                required
                placeholder="Deskripsi layanan..."
                value={newService.description}
                onChange={(e) =>
                  setNewService({ ...newService, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#EBE4D5] py-2.5 text-xs font-semibold text-[#141310] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Simpan Layanan</span>
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-[#F2ECE1]/12 bg-[#1A1814] p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-widest text-[#EBE4D5]">
                      <span>{s.serviceGroup}</span>
                      <span>•</span>
                      <span>{s.priceText}</span>
                    </div>
                    <h3 className="font-serif text-xl text-[#F2ECE1]">
                      {s.name}
                    </h3>
                    <p className="text-xs text-[#B7AFA2]">{s.description}</p>
                    <p className="text-[11px] text-[#9D9587] pt-1">
                      {s.durationOrUnit} — {s.locationNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteService(s.id)}
                    className="rounded-lg border border-red-400/20 p-2 text-red-300 hover:bg-red-950/50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {activeTab === "settings" && settings && (
          <form
            onSubmit={saveSettings}
            className="max-w-3xl rounded-3xl border border-[#F2ECE1]/12 bg-[#1A1814] p-6 sm:p-8 space-y-5"
          >
            <div>
              <h2 className="font-serif text-3xl text-[#F2ECE1]">
                Pengaturan Profil &amp; WhatsApp Villa
              </h2>
              <p className="text-xs text-[#B7AFA2] mt-1">
                Ubah nomor WhatsApp resmi penerima pesan tamu, tarif mulai per
                malam, dan teks utama halaman depan.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#D5CEC2] mb-1">
                  Nama Villa
                </label>
                <input
                  type="text"
                  value={settings.villaName}
                  onChange={(e) =>
                    setSettings({ ...settings, villaName: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#D5CEC2] mb-1">
                  Nomor WhatsApp Tujuan (Format 628xxx)
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#D5CEC2] mb-1">
                  Tagline Atas Hero
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) =>
                    setSettings({ ...settings, tagline: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#D5CEC2] mb-1">
                  Tarif Mulai / Malam (IDR) —{" "}
                  {formatRupiah(settings.baseRatePerNight)}
                </label>
                <input
                  type="number"
                  value={settings.baseRatePerNight}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      baseRatePerNight: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#D5CEC2] mb-1">
                Judul Besar Hero
              </label>
              <input
                type="text"
                value={settings.heroTitle}
                onChange={(e) =>
                  setSettings({ ...settings, heroTitle: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#D5CEC2] mb-1">
                Subjudul Hero
              </label>
              <textarea
                rows={2}
                value={settings.heroSubtitle}
                onChange={(e) =>
                  setSettings({ ...settings, heroSubtitle: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#D5CEC2] mb-1">
                Deskripsi Lengkap Villa
              </label>
              <textarea
                rows={3}
                value={settings.aboutDescription}
                onChange={(e) =>
                  setSettings({ ...settings, aboutDescription: e.target.value })
                }
                className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-xs text-[#F2ECE1]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs text-[#D5CEC2] mb-1">
                  Jumlah Kamar
                </label>
                <input
                  type="number"
                  value={settings.bedroomsCount}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bedroomsCount: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#D5CEC2] mb-1">
                  Jumlah Bathroom
                </label>
                <input
                  type="number"
                  value={settings.bathroomsCount}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bathroomsCount: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#D5CEC2] mb-1">
                  Maksimal Tamu
                </label>
                <input
                  type="number"
                  value={settings.maxGuests}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      maxGuests: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#F2ECE1]/18 bg-[#141310] px-3.5 py-2.5 text-sm text-[#F2ECE1]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#EBE4D5] px-6 py-3 text-xs font-semibold text-[#141310] hover:bg-[#F7F2E7] cursor-pointer"
            >
              {saving ? "Menyimpan..." : "Simpan Pengaturan ke Neon"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const villaSettings = pgTable("villa_settings", {
  id: serial("id").primaryKey(),
  villaName: text("villa_name").notNull(),
  tagline: text("tagline").notNull(),
  heroTitle: text("hero_title").notNull(),
  heroSubtitle: text("hero_subtitle").notNull(),
  aboutDescription: text("about_description").notNull(),
  address: text("address").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  baseRatePerNight: integer("base_rate_per_night").notNull(),
  maxGuests: integer("max_guests").notNull(),
  bedroomsCount: integer("bedrooms_count").notNull(),
  bathroomsCount: integer("bathrooms_count").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const villaPhotos = pgTable("villa_photos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(), // "kamar" | "living_room" | "bathroom" | "sekitar"
  description: text("description").notNull(),
  facilities: text("facilities").default("").notNull(),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isFeatured: boolean("is_featured").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const diningMenus = pgTable("dining_menus", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  mealType: text("meal_type").notNull(), // "breakfast" | "dinner"
  category: text("category").notNull(), // "Balinese" | "Continental" | "Vegetarian" | "Seafood" | "Dessert"
  description: text("description").notNull(),
  priceNote: text("price_note").notNull(),
  imageUrl: text("image_url").notNull(),
  isAvailable: boolean("is_available").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const villaServices = pgTable("villa_services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  serviceGroup: text("service_group").notNull(), // "motor" | "spa" | "transport_guide" | "activity"
  subtitle: text("subtitle").notNull(),
  description: text("description").notNull(),
  priceText: text("price_text").notNull(),
  priceContactWaOnly: boolean("price_contact_wa_only").default(false).notNull(),
  durationOrUnit: text("duration_or_unit").notNull(),
  locationNote: text("location_note").notNull(),
  imageUrl: text("image_url").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  bookingCode: text("booking_code").notNull().unique(),
  guestName: text("guest_name").notNull(),
  guestPhone: text("guest_phone").notNull(),
  checkIn: text("check_in").notNull(),
  checkOut: text("check_out").notNull(),
  guestsCount: integer("guests_count").default(2).notNull(),
  inquiryType: text("inquiry_type").notNull(), // "Menginap" | "Paket Lengkap" | "Aktivitas" | "Transport"
  selectedAddons: text("selected_addons").default("").notNull(),
  notes: text("notes").default("").notNull(),
  status: text("status").default("pending_wa").notNull(), // "pending_wa" | "confirmed" | "completed" | "cancelled"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type VillaSettings = typeof villaSettings.$inferSelect;
export type VillaPhoto = typeof villaPhotos.$inferSelect;
export type DiningMenu = typeof diningMenus.$inferSelect;
export type VillaService = typeof villaServices.$inferSelect;
export type Booking = typeof bookings.$inferSelect;

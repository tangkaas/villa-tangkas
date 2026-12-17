import { db } from "./index";
import {
  villaSettings,
  villaPhotos,
  diningMenus,
  villaServices,
} from "./schema";
import { count, eq } from "drizzle-orm";

let seedPromise: Promise<void> | null = null;

/**
 * Idempotent database seeder for Villa TANGKAS.
 * Inserts initial realistic Balinese villa data only when tables are empty.
 */
export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = runSeed().catch((err) => {
    seedPromise = null;
    throw err;
  });
  return seedPromise;
}

async function runSeed() {
  const [{ total: settingsCount }] = await db
    .select({ total: count() })
    .from(villaSettings);

  if (settingsCount === 0) {
    await db.insert(villaSettings).values({
      villaName: "Villa TANGKAS",
      tagline: "Tempat Ketenangan Berbicara",
      heroTitle: "Temukan Tempat yang Terasa Seperti Bernapas",
      heroSubtitle:
        "Setiap sudut Villa TANGKAS dirancang untuk privasi, karakter kayu jati hangat, dan ketenangan Bali yang langsung terasa sejak Anda tiba.",
      aboutDescription:
        "Villa TANGKAS menghadirkan pengalaman menginap privat di tengah rimbun tropis Bali. Dirancang untuk keluarga maupun pasangan yang mendambakan keheningan, kenyamanan kamar luas, sajian kuliner harian, hingga layanan wisata lengkap dalam satu pintu.",
      address: "Bali Utara & Karangasem Sanctuary, Bali, Indonesia",
      whatsappNumber: "6281234567890",
      baseRatePerNight: 1850000,
      maxGuests: 6,
      bedroomsCount: 3,
      bathroomsCount: 3,
    });
  }

  const [{ total: photosCount }] = await db
    .select({ total: count() })
    .from(villaPhotos);

  const defaultFacilitiesByCategory: Record<string, string> = {
    kamar:
      "Kasur King-Size Linen Organik, AC Senyap, Lemari Kayu Jati, Meja & Lampu Baca Amber, Smart TV, Teras Taman Privat, Wi-Fi Cepat",
    living_room:
      "Smart TV 55\", AC & Kipas Angin, Sofa Linen L-Shape, Meja Kayu Jati Solid, Wi-Fi Cepat, Sound System Hangat, Akses Langsung Kolam",
    bathroom:
      "Bathtub Batu Vulkanik, Rain Shower Air Panas, Wastafel Batu Alam, Handuk Katun Tebal, Sabun & Sampo Herbal Organik, Hairdryer",
    sekitar:
      "Kolam Renang Infinity Privat, Kursi Santai (Sun Lounger), Taman Tropis Rimbun, Area Parkir Motor & Mobil, Pencahayaan Lentera Malam",
  };

  if (photosCount === 0) {
    await db.insert(villaPhotos).values([
      {
        title: "Master Suite Jati & Kanopi",
        category: "kamar",
        description:
          "Kamar tidur utama berbingkai kayu jati ukir dengan kasur king-size linen organik, AC senyap, dan pintu kaca menghadap taman tropis.",
        facilities: defaultFacilitiesByCategory.kamar,
        imageUrl: "/images/room-master.jpg",
        sortOrder: 1,
        isFeatured: true,
      },
      {
        title: "Garden Breeze Bedroom",
        category: "kamar",
        description:
          "Kamar tidur tamu bernuansa hangat dengan pencahayaan amber lembut, lemari jati, dan akses langsung menuju teras kolam.",
        facilities:
          "Kasur Queen-Size, AC, Lemari Kayu Jati, Meja Kerja Minimalis, Tirai Blackout, Akses Teras Taman",
        imageUrl: "/images/hero-villa.jpg",
        sortOrder: 2,
        isFeatured: false,
      },
      {
        title: "Living Room — Open-Air Pavilion",
        category: "living_room",
        description:
          "Ruang keluarga berkonsep terbuka dengan sofa linen nyaman, Smart TV, AC, meja kayu solid, dan sirkulasi udara alami Bali.",
        facilities: defaultFacilitiesByCategory.living_room,
        imageUrl: "/images/living-room.jpg",
        sortOrder: 3,
        isFeatured: true,
      },
      {
        title: "Living Room — Lounge & Dining Area",
        category: "living_room",
        description:
          "Sudut berkumpul keluarga dengan meja makan kayu jati panjang, pencahayaan rotan hangat, dan pemandangan langsung ke kolam.",
        facilities: defaultFacilitiesByCategory.living_room,
        imageUrl: "/images/hero-villa.jpg",
        sortOrder: 4,
        isFeatured: false,
      },
      {
        title: "Living Room — Afternoon Tea & Relax Corner",
        category: "living_room",
        description:
          "Area santai sore untuk menikmati kopi Bali, menonton film di Smart TV, atau bersantai di sofa empuk berpendingin udara.",
        facilities: defaultFacilitiesByCategory.living_room,
        imageUrl: "/images/breakfast-bali.jpg",
        sortOrder: 5,
        isFeatured: false,
      },
      {
        title: "Semi-Outdoor Volcanic Stone Bathroom",
        category: "bathroom",
        description:
          "Kamar mandi bernuansa spa dengan bathtub batu alam vulkanik, rain shower kuningan hangat, dan tanaman tropis privat.",
        facilities: defaultFacilitiesByCategory.bathroom,
        imageUrl: "/images/bathroom-spa.jpg",
        sortOrder: 6,
        isFeatured: true,
      },
      {
        title: "Bathroom — Spa Vanity & Herbal Care",
        category: "bathroom",
        description:
          "Area wastafel dan ritual perawatan tubuh lengkap dengan handuk hangat, cermin kayu jati, serta aroma terapi kamboja.",
        facilities: defaultFacilitiesByCategory.bathroom,
        imageUrl: "/images/spa-in-villa.jpg",
        sortOrder: 7,
        isFeatured: false,
      },
      {
        title: "Private Infinity Pool & Courtyard",
        category: "sekitar",
        description:
          "Kolam renang privat berlapis batu alam dengan dek santai dan pencahayaan lentera senja yang tenang.",
        facilities: defaultFacilitiesByCategory.sekitar,
        imageUrl: "/images/hero-villa.jpg",
        sortOrder: 8,
        isFeatured: true,
      },
      {
        title: "Twilight Villa Sanctuary & Garden",
        category: "sekitar",
        description:
          "Fasad arsitektur Villa TANGKAS di tengah pepohonan tropis yang sejuk saat matahari terbenam.",
        facilities: defaultFacilitiesByCategory.sekitar,
        imageUrl: "/images/living-room.jpg",
        sortOrder: 9,
        isFeatured: false,
      },
    ]);
  } else {
    // Non-destructive upgrade for existing databases created prior to `facilities` column
    const existingPhotos = await db.select().from(villaPhotos);
    for (const p of existingPhotos) {
      if (!p.facilities || p.facilities.trim() === "") {
        const fallback =
          defaultFacilitiesByCategory[p.category] ||
          defaultFacilitiesByCategory.sekitar;
        await db
          .update(villaPhotos)
          .set({ facilities: fallback })
          .where(eq(villaPhotos.id, p.id));
      }
    }

    const livingCount = existingPhotos.filter(
      (p) => p.category === "living_room"
    ).length;
    if (livingCount < 2) {
      await db.insert(villaPhotos).values([
        {
          title: "Living Room — Lounge & Dining Area",
          category: "living_room",
          description:
            "Sudut berkumpul keluarga dengan meja makan kayu jati panjang, pencahayaan rotan hangat, dan pemandangan langsung ke kolam.",
          facilities: defaultFacilitiesByCategory.living_room,
          imageUrl: "/images/hero-villa.jpg",
          sortOrder: 4,
          isFeatured: false,
        },
        {
          title: "Living Room — Afternoon Tea & Relax Corner",
          category: "living_room",
          description:
            "Area santai sore untuk menikmati kopi Bali, menonton film di Smart TV, atau bersantai di sofa empuk berpendingin udara.",
          facilities: defaultFacilitiesByCategory.living_room,
          imageUrl: "/images/breakfast-bali.jpg",
          sortOrder: 5,
          isFeatured: false,
        },
      ]);
    }

    const bathCount = existingPhotos.filter(
      (p) => p.category === "bathroom"
    ).length;
    if (bathCount < 2) {
      await db.insert(villaPhotos).values([
        {
          title: "Bathroom — Spa Vanity & Herbal Care",
          category: "bathroom",
          description:
            "Area wastafel dan ritual perawatan tubuh lengkap dengan handuk hangat, cermin kayu jati, serta aroma terapi kamboja.",
          facilities: defaultFacilitiesByCategory.bathroom,
          imageUrl: "/images/spa-in-villa.jpg",
          sortOrder: 7,
          isFeatured: false,
        },
      ]);
    }
  }

  const [{ total: menusCount }] = await db
    .select({ total: count() })
    .from(diningMenus);

  if (menusCount === 0) {
    await db.insert(diningMenus).values([
      {
        name: "TANGKAS Balinese Morning Platter",
        mealType: "breakfast",
        category: "Balinese",
        description:
          "Nasi goreng rempah Bali atau bubur ayam kampung hangat, sate lilit, telur mata sapi organik, potongan buah tropis, serta kopi Bali.",
        priceNote: "Termasuk dalam tarif menginap",
        imageUrl: "/images/breakfast-bali.jpg",
        isAvailable: true,
      },
      {
        name: "Artisanal Sourdough & Poached Eggs",
        mealType: "breakfast",
        category: "Continental",
        description:
          "Roti sourdough panggang renyah, dua poached eggs, alpukat tumbuk lada hitam, tomat cherry panggang, dan jus jeruk segar.",
        priceNote: "Termasuk dalam tarif menginap",
        imageUrl: "/images/breakfast-bali.jpg",
        isAvailable: true,
      },
      {
        name: "Tropical Dragonfruit Smoothie Bowl",
        mealType: "breakfast",
        category: "Vegetarian",
        description:
          "Puree buah naga merah dan mangga harum manis, granola panggang madu hutan, biji chia, serutan kelapa muda, dan teh herbal hangat.",
        priceNote: "Termasuk dalam tarif menginap",
        imageUrl: "/images/breakfast-bali.jpg",
        isAvailable: true,
      },
      {
        name: "Jimbaran Sunset Grilled Seafood",
        mealType: "dinner",
        category: "Seafood",
        description:
          "Ikan kakap bakar bumbu manis pedas khas Jimbaran, udang jumbo, cumi bakar madu, plecing kangkung, nasi hangat, dan sambal matah.",
        priceNote: "Rp 225.000 / porsi",
        imageUrl: "/images/dinner-bali.jpg",
        isAvailable: true,
      },
      {
        name: "Authentic Bebek Betutu & Sate Lilit",
        mealType: "dinner",
        category: "Balinese",
        description:
          "Bebek panggang bumbu genep Bali selama 6 jam hingga empuk, sate lilit ikan laut, urap sayur kelapa sangrai, dan sambal embe.",
        priceNote: "Rp 185.000 / porsi",
        imageUrl: "/images/dinner-bali.jpg",
        isAvailable: true,
      },
      {
        name: "Candlelit Villa Rijsttafel for Two",
        mealType: "dinner",
        category: "Balinese",
        description:
          "Paket makan malam romantis di tepi kolam dengan 5 sajian pilihan koki, sup ayam rempah, kue tradisional Bali, dan wedang jahe serai.",
        priceNote: "Rp 420.000 / pasangan",
        imageUrl: "/images/dinner-bali.jpg",
        isAvailable: true,
      },
    ]);
  }

  const [{ total: servicesCount }] = await db
    .select({ total: count() })
    .from(villaServices);

  if (servicesCount === 0) {
    await db.insert(villaServices).values([
      {
        name: "Honda Scoopy Stylish 110cc",
        serviceGroup: "motor",
        subtitle: "Sewa Motor Harian",
        description:
          "Unit terawat siap pakai untuk menyusuri pedesaan, pantai, dan kafe sekitar villa dengan konsumsi bahan bakar irit.",
        priceText: "Rp 90.000 / hari",
        priceContactWaOnly: false,
        durationOrUnit: "24 Jam • Termasuk 2 Helm SNI & Jas Hujan",
        locationNote: "Diantar langsung ke area parkir villa",
        imageUrl: "/images/hero-villa.jpg",
        isActive: true,
      },
      {
        name: "Yamaha NMAX 155cc Connected",
        serviceGroup: "motor",
        subtitle: "Sewa Motor Touring",
        description:
          "Skutik besar nyaman untuk perjalanan berdua jarak jauh menuju Lovina, Bedugul, maupun pesisir Karangasem.",
        priceText: "Rp 145.000 / hari",
        priceContactWaOnly: false,
        durationOrUnit: "24 Jam • Termasuk 2 Helm SNI & Phone Holder",
        locationNote: "Diantar langsung ke area parkir villa",
        imageUrl: "/images/hero-villa.jpg",
        isActive: true,
      },
      {
        name: "Traditional Balinese Massage",
        serviceGroup: "spa",
        subtitle: "In-Villa Spa Treatment",
        description:
          "Pijat relaksasi tradisional Bali menggunakan minyak aromaterapi kamboja dan cendana untuk mengembalikan kesegaran tubuh.",
        priceText: "Rp 250.000 / sesi",
        priceContactWaOnly: false,
        durationOrUnit: "60 Menit • Terapis profesional datang ke villa",
        locationNote: "Kamar Privat / Gazebo Taman Villa",
        imageUrl: "/images/spa-in-villa.jpg",
        isActive: true,
      },
      {
        name: "Royal Boreh & Frangipani Flower Bath",
        serviceGroup: "spa",
        subtitle: "Signature Spa Ritual",
        description:
          "Kombinasi pijat tubuh, lulur rempah Boreh hangat penghilang pegal, dan berendam bunga kamboja di bathtub batu vulkanik.",
        priceText: "Rp 390.000 / sesi",
        priceContactWaOnly: false,
        durationOrUnit: "90 Menit • Termasuk wedang jahe hangat",
        locationNote: "Bathroom Batu Alam Villa TANGKAS",
        imageUrl: "/images/bathroom-spa.jpg",
        isActive: true,
      },
      {
        name: "Supir Antar-Jemput Bandara",
        serviceGroup: "transport_guide",
        subtitle: "Private Airport Transfer",
        description:
          "Layanan penjemputan dan pengantaran langsung dari/ke Bandara I Gusti Ngurah Rai dengan armada MPV nyaman ber-AC. Tarif terpisah di luar harga kamar villa.",
        priceText: "Tarif di luar harga kamar — Kontak WA",
        priceContactWaOnly: true,
        durationOrUnit: "One-way / Round-trip • Supir ramah & tepat waktu",
        locationNote: "Bandara Ngurah Rai ⇄ Villa TANGKAS",
        imageUrl: "/images/hero-villa.jpg",
        isActive: true,
      },
      {
        name: "Private Bali Tour Guide",
        serviceGroup: "transport_guide",
        subtitle: "Pemandu Wisata Sesuai Permintaan",
        description:
          "Butuh pemandu wisata berpengalaman yang memahami rute terbaik, spot foto tersembunyi, dan budaya lokal Bali? Tersedia sesuai permintaan tamu.",
        priceText: "Tanya Tarif via WhatsApp",
        priceContactWaOnly: true,
        durationOrUnit: "Half-day / Full-day • Bahasa Indonesia & Inggris",
        locationNote: "Rute fleksibel sesuai keinginan Anda",
        imageUrl: "/images/living-room.jpg",
        isActive: true,
      },
      {
        name: "Petualangan Mobil ATV Jungle Track",
        serviceGroup: "activity",
        subtitle: "Off-Road Bali Adventure",
        description:
          "Kendarai ATV bertenaga melewati jalur hutan bambu, lumpur alami, persawahan terasering, dan gua terowongan yang memacu adrenalin.",
        priceText: "Kontak WhatsApp untuk Harga",
        priceContactWaOnly: true,
        durationOrUnit: "± 1,5 - 2 Jam • Pilihan Single / Tandem",
        locationNote: "Trek Hutan & Sungai Bali",
        imageUrl: "/images/hero-villa.jpg",
        isActive: true,
      },
      {
        name: "Arung Jeram (White Water Rafting)",
        serviceGroup: "activity",
        subtitle: "River Rapids Expedition",
        description:
          "Susuri aliran sungai jernih melewati tebing hijau dan air terjun alami bersama pemandu profesional. Sudah termasuk peralatan keamanan & makan siang.",
        priceText: "Kontak WhatsApp untuk Harga",
        priceContactWaOnly: true,
        durationOrUnit: "± 2 Jam Pengarungan • Termasuk Lunch & Shower",
        locationNote: "Sungai Ayung / Telaga Waja, Bali",
        imageUrl: "/images/hero-villa.jpg",
        isActive: true,
      },
      {
        name: "Snorkeling Pantai Lovina",
        serviceGroup: "activity",
        subtitle: "North Bali Marine Escape",
        description:
          "Nikmati ketenangan laut Bali Utara di Pantai Lovina, menyaksikan lumba-lumba di pagi hari dilanjutkan snorkeling melihat terumbu karang yang jernih.",
        priceText: "Kontak WhatsApp untuk Harga",
        priceContactWaOnly: true,
        durationOrUnit: "Pagi Hari • Perahu Tradisional + Alat Snorkeling",
        locationNote: "Pantai Lovina, Buleleng, Bali Utara",
        imageUrl: "/images/living-room.jpg",
        isActive: true,
      },
      {
        name: "Snorkeling Amed Karangasem",
        serviceGroup: "activity",
        subtitle: "East Bali Coral Paradise",
        description:
          "Jelajahi kekayaan bawah laut pesisir timur Bali di Amed Karangasem yang terkenal dengan taman karang berwarna-warni, penyu, dan spot kapal karam.",
        priceText: "Kontak WhatsApp untuk Harga",
        priceContactWaOnly: true,
        durationOrUnit: "Half-day Trip • Peralatan Snorkeling & Pemandu Lokal",
        locationNote: "Pantai Amed, Karangasem, Bali Timur",
        imageUrl: "/images/living-room.jpg",
        isActive: true,
      },
    ]);
  }
}

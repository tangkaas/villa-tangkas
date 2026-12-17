import React, { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/db";
import {
  villaSettings,
  villaPhotos,
  diningMenus,
  villaServices,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { asc, eq } from "drizzle-orm";
import { VillaLandingClient } from "@/components/VillaLandingClient";

async function VillaDataLoader() {
  await connection();
  await ensureSeeded();

  const [settings] = await db.select().from(villaSettings).limit(1);
  const photos = await db
    .select()
    .from(villaPhotos)
    .orderBy(asc(villaPhotos.sortOrder), asc(villaPhotos.id));
  const menus = await db
    .select()
    .from(diningMenus)
    .where(eq(diningMenus.isAvailable, true))
    .orderBy(asc(diningMenus.id));
  const services = await db
    .select()
    .from(villaServices)
    .where(eq(villaServices.isActive, true))
    .orderBy(asc(villaServices.id));

  if (!settings) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#141310] text-[#F2ECE1]">
        <p className="text-sm text-[#B7AFA2]">
          Data Villa TANGKAS sedang disiapkan...
        </p>
      </div>
    );
  }

  return (
    <VillaLandingClient
      settings={settings}
      photos={photos}
      menus={menus}
      services={services}
    />
  );
}

function LandingShellFallback() {
  return (
    <div className="min-h-screen bg-[#141310] flex flex-col items-center justify-center gap-3 text-[#F2ECE1]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#EBE4D5]/25 border-t-[#EBE4D5]" />
      <p className="font-serif text-lg tracking-wider text-[#B7AFA2]">
        Menyiapkan Villa TANGKAS...
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<LandingShellFallback />}>
      <VillaDataLoader />
    </Suspense>
  );
}

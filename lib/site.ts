export const site = {
  name: "Arsip Patch ID",
  shortName: "Arsip Patch",
  tagline: "Arsip patch terjemahan Indonesia",
  description:
    "Katalog patch terjemahan bahasa Indonesia lintas platform: format patch, region ROM, hash asal, dan catatan rilis. Hanya tautan, bukan ROM.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://arsip-patch-id.vercel.app",
  nav: [
    { href: "/patch", label: "Katalog" },
    { href: "/panduan", label: "Panduan" },
    { href: "/tim", label: "Tim" },
    { href: "/tentang", label: "Tentang" },
  ],
};

export const legalNote =
  "Arsip ini hanya menyimpan tautan patch. Tidak ada ROM, ISO, atau berkas patch yang di-host di sini. Patch hanya untuk dump ROM milik sendiri.";

import type { Platform } from "@/lib/types";

export const platforms: Platform[] = [
  { slug: "gba", name: "Game Boy Advance", short: "GBA", family: "Nintendo", defaultFormat: "ips" },
  { slug: "snes", name: "Super Nintendo", short: "SNES", family: "Nintendo", defaultFormat: "bps" },
  { slug: "nds", name: "Nintendo DS", short: "NDS", family: "Nintendo", defaultFormat: "xdelta" },
  { slug: "psp", name: "PlayStation Portable", short: "PSP", family: "Sony", defaultFormat: "xdelta" },
  { slug: "ps1", name: "PlayStation", short: "PS1", family: "Sony", defaultFormat: "ppf" },
  { slug: "pc", name: "Windows / PC", short: "PC", family: "PC", defaultFormat: "other" },
];

import { z } from "zod";

/**
 * Validasi isi formulir admin. Semua nilai sudah bertipe benar karena
 * dikirim sebagai JSON dari komponen form, bukan FormData mentah.
 */

const text = (max: number, label: string) =>
  z.string().trim().max(max, `${label} terlalu panjang.`);

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} terlalu panjang.`)
    .optional()
    .transform((value) => (value ? value : undefined));

const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal harus format YYYY-MM-DD.");

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(2048, "URL terlalu panjang.")
  .refine(
    (value) => value === "" || /^https:\/\/[^\s]+$/.test(value),
    "URL harus diawali https://",
  )
  .transform((value) => (value === "" ? null : value));

const optionalSha1 = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .refine(
    (value) => value === "" || /^[A-F0-9]{40}$/.test(value),
    "SHA-1 harus 40 karakter hex.",
  )
  .transform((value) => (value === "" ? null : value));

export const projectStatusValues = [
  "released",
  "in_progress",
  "hiatus",
  "cancelled",
] as const;

export const patchFormatValues = [
  "ips",
  "bps",
  "xdelta",
  "ppf",
  "other",
] as const;

const coverageSchema = z.object({
  label: text(120, "Label cakupan").min(1, "Label cakupan wajib diisi."),
  pct: z.coerce
    .number()
    .min(0, "Persentase minimal 0.")
    .max(100, "Persentase maksimal 100."),
  note: optionalText(300, "Catatan cakupan"),
});

export const screenshotInputSchema = z.object({
  /** Kunci internal untuk mencocokkan berkas yang diunggah. */
  key: z.string().min(1),
  src: z.string().default(""),
  width: z.number().int().positive("Lebar gambar belum terbaca."),
  height: z.number().int().positive("Tinggi gambar belum terbaca."),
  alt: z
    .string()
    .trim()
    .min(4, "Alt minimal 4 karakter supaya deskriptif.")
    .max(300, "Alt terlalu panjang."),
  caption: optionalText(200, "Caption"),
});

const installSchema = z
  .object({
    tool: optionalText(200, "Nama tool"),
    steps: z.array(text(1000, "Langkah")).max(20, "Maksimal 20 langkah."),
    notes: z.array(text(1000, "Catatan")).max(20, "Maksimal 20 catatan."),
  })
  .optional();

const linkSchema = z.object({
  label: text(120, "Label tautan").min(1, "Label tautan wajib diisi."),
  url: optionalHttpsUrl,
  verified: z.boolean(),
});

const releaseSchema = z.object({
  version: text(60, "Versi").min(1, "Versi wajib diisi."),
  releasedAt: isoDate,
  format: z.enum(patchFormatValues),
  filesizeBytes: z.union([
    z.null(),
    z.coerce
      .number()
      .int()
      .min(0, "Ukuran tidak boleh negatif."),
  ]),
  baseRomRegion: text(60, "Region ROM").min(1, "Region ROM wajib diisi."),
  baseRomSha1: optionalSha1,
  summary: optionalText(1000, "Ringkasan rilis"),
  notes: z.array(text(2000, "Catatan rilis")).max(40),
  requirements: z.array(text(1000, "Kebutuhan")).max(40),
  install: installSchema,
  links: z.array(linkSchema).max(12),
});

const updateSchema = z.object({
  date: isoDate,
  title: text(200, "Judul riwayat").min(1, "Judul riwayat wajib diisi."),
  body: text(5000, "Isi riwayat"),
});

export const projectInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi.")
    .max(120, "Slug terlalu panjang.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya huruf kecil, angka, dan tanda hubung.",
    ),
  catalogNo: z
    .string()
    .trim()
    .regex(/^AP-\d{3}$/, "Nomor katalog harus format AP-000."),
  titleEn: text(300, "Judul").min(1, "Judul wajib diisi."),
  titleJp: optionalText(300, "Judul Jepang"),
  platform: z.string().trim().min(1, "Platform wajib dipilih."),
  teamSlug: z.string().trim().max(120, "Slug tim terlalu panjang."),
  teamName: optionalText(160, "Nama tim baru"),
  developer: text(200, "Developer").min(1, "Developer wajib diisi."),
  publisher: text(200, "Publisher").min(1, "Publisher wajib diisi."),
  year: z.coerce
    .number()
    .int()
    .min(1970, "Tahun minimal 1970.")
    .max(2100, "Tahun maksimal 2100."),
  genres: z.array(text(40, "Genre")).max(12, "Maksimal 12 genre."),
  status: z.enum(projectStatusValues),
  progressPct: z
    .union([z.number(), z.string()])
    .transform((value) => {
      if (typeof value === "string" && value.trim() === "") return undefined;
      return Number(String(value).replace(",", "."));
    })
    .refine(
      (value) =>
        value === undefined ||
        (Number.isFinite(value) && value >= 0 && value <= 100),
      "Progres harus antara 0 dan 100, atau kosongkan.",
    )
    .optional(),
  progressNote: optionalText(600, "Catatan progres"),
  dialogue: z
    .object({
      done: z.coerce.number().int().min(0, "Jumlah selesai minimal 0."),
      total: z.coerce.number().int().positive("Total baris harus lebih dari 0."),
      unit: text(24, "Satuan").min(1, "Satuan wajib diisi."),
    })
    .nullable(),
  summary: text(1000, "Ringkasan").min(1, "Ringkasan wajib diisi."),
  description: z
    .array(text(20000, "Paragraf"))
    .min(1, "Minimal satu paragraf.")
    .max(24, "Maksimal 24 paragraf."),
  screenshots: z.array(screenshotInputSchema).max(12, "Maksimal 12 gambar."),
  coverage: z.array(coverageSchema).max(20, "Maksimal 20 kategori."),
  featured: z.boolean(),
  isSample: z.boolean(),
  releases: z.array(releaseSchema).max(40, "Maksimal 40 rilis."),
  updates: z.array(updateSchema).max(60, "Maksimal 60 riwayat."),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;

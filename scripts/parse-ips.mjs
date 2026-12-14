#!/usr/bin/env node
/**
 * Membaca berkas patch IPS dan menulis peta blok yang diubah.
 *
 * Pemakaian:
 *   node scripts/parse-ips.mjs <patch.ips> <slug> <ukuran-rom> <keluaran.json>
 *
 * Contoh:
 *   node scripts/parse-ips.mjs "../summon-night-id/build/swordcraft-id.ips" \
 *     summon-night-swordcraft-story 8388608 \
 *     content/patch-maps/summon-night-swordcraft-story.json
 *
 * Yang disimpan hanya offset dan panjang tiap blok, bukan isi ROM.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, basename, resolve } from "node:path";

const [input, slug, romSizeArg, output] = process.argv.slice(2);

if (!input || !slug || !romSizeArg || !output) {
  console.error(
    "Pemakaian: node scripts/parse-ips.mjs <patch.ips> <slug> <ukuran-rom> <keluaran.json>",
  );
  process.exit(1);
}

const bytes = readFileSync(resolve(input));
const romSize = Number(romSizeArg);

if (!Number.isFinite(romSize) || romSize <= 0) {
  console.error("Ukuran ROM harus angka byte yang valid.");
  process.exit(1);
}

if (bytes.subarray(0, 5).toString("ascii") !== "PATCH") {
  console.error("Berkas ini tidak punya header PATCH.");
  process.exit(1);
}

const blocks = [];
let cursor = 5;

while (cursor + 3 <= bytes.length) {
  if (bytes.subarray(cursor, cursor + 3).toString("ascii") === "EOF") break;

  const offset = bytes.readUIntBE(cursor, 3);
  const length = bytes.readUIntBE(cursor + 3, 2);
  cursor += 5;

  if (length === 0) {
    const runLength = bytes.readUIntBE(cursor, 2);
    blocks.push({ offset, length: runLength });
    cursor += 3;
  } else {
    blocks.push({ offset, length });
    cursor += length;
  }
}

if (blocks.length === 0) {
  console.error("Tidak ada blok yang terbaca.");
  process.exit(1);
}

const patchedBytes = blocks.reduce((total, block) => total + block.length, 0);
const coveragePct = Number(((patchedBytes / romSize) * 100).toFixed(2));
const sorted = blocks
  .filter((block) => block.offset + block.length <= romSize)
  .sort((a, b) => a.offset - b.offset);

const map = {
  slug,
  source: basename(input),
  romSize,
  patchBytes: bytes.length,
  patchedBytes,
  coveragePct,
  blocks: sorted.map((block) => ({
    offset: block.offset,
    length: block.length,
  })),
};

const target = resolve(output);
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, `${JSON.stringify(map, null, 2)}\n`, "utf8");

console.log(
  `${sorted.length} blok, ${patchedBytes} byte diubah (${coveragePct}% dari ${romSize} byte) -> ${target}`,
);

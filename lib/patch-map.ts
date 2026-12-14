import summonNight from "@/content/patch-maps/summon-night-swordcraft-story.json";

export interface PatchBlock {
  offset: number;
  length: number;
}

export interface PatchMap {
  slug: string;
  source: string;
  romSize: number;
  patchBytes: number;
  patchedBytes: number;
  coveragePct: number;
  blocks: PatchBlock[];
}

const maps: Record<string, PatchMap> = {
  [summonNight.slug]: summonNight as PatchMap,
};

export function getPatchMap(slug: string): PatchMap | undefined {
  return maps[slug];
}

export function patchWindow(map: PatchMap) {
  const first = map.blocks[0];
  const last = map.blocks[map.blocks.length - 1];
  if (!first || !last) return { start: 0, end: 0, size: 0 };
  const start = first.offset;
  const end = last.offset + last.length;
  return { start, end, size: end - start };
}

import type { AssetClassKey } from "./content";

/** Earlier versions shipped sample entries with this id prefix; the store removes them on load. */
export const SAMPLE_PREFIX = "sample_";

export interface Holding { id: string; label: string; assetClass: AssetClassKey; amount: number }

export const isSample = (h: { id: string }) => h.id.startsWith(SAMPLE_PREFIX);

import type { AssetClassKey } from "./content";

/** Sample portfolio entries. Ids start with SAMPLE_PREFIX so the UI can label them as sample data. */
export const SAMPLE_PREFIX = "sample_";

export interface Holding { id: string; label: string; assetClass: AssetClassKey; amount: number }

export const sampleHoldings = (): Holding[] => [
  { id: `${SAMPLE_PREFIX}eq`, label: "Global equity fund (sample)", assetClass: "equities", amount: 4500 },
  { id: `${SAMPLE_PREFIX}bd`, label: "Government bond fund (sample)", assetClass: "bonds", amount: 2500 },
  { id: `${SAMPLE_PREFIX}cs`, label: "Savings account (sample)", assetClass: "cash", amount: 2000 },
  { id: `${SAMPLE_PREFIX}re`, label: "Property fund (sample)", assetClass: "real-estate", amount: 1000 },
];

export const isSample = (h: { id: string }) => h.id.startsWith(SAMPLE_PREFIX);

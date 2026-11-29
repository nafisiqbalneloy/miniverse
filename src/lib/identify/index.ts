/**
 * PHASE 2 (not built yet): identify a minifigure from a photo with an AI model.
 *
 * The rest of the app should only talk to this interface. When Phase 2 starts,
 * implement `identifyMinifig` (for example in a server action that calls a
 * vision model) and wire it to a "Scan" button on the add-figure form.
 */
export interface IdentifyResult {
  name: string;
  series: string | null;
  year: number | null;
  /** 0 to 1 */
  confidence: number;
}

export interface IdentifyInput {
  /** the photo the user took or uploaded */
  image: Blob;
}

export async function identifyMinifig(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _input: IdentifyInput,
): Promise<IdentifyResult[]> {
  throw new Error("Minifig identification is not available yet.");
}

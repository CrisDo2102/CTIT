import manifest from "@/data/imagery-manifest.json";
import type { ImageryCategory } from "./imagery-model";
export type { ImageryPhoto, ImageryCategory } from "./imagery-model";
export { isImageryFile, imageryPhotoUrl } from "./imagery-model";

/** Generated when Next starts development or builds; no runtime filesystem scan. */
export async function getImageryCategories(): Promise<ImageryCategory[]> {
  return manifest;
}

/** Route params only select an entry from the generated catalog. */
export async function getImageryCategory(name: string) {
  return (await getImageryCategories()).find((category) => category.name === name) ?? null;
}

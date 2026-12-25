import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isSafeName, isImageryFile, titleFromFilename, imageryPhotoUrl, type ImageryCategory } from "../lib/imagery-model";

// Build-time only: never import this module into an app route.
export async function scanImageryCategories(root: string): Promise<ImageryCategory[]> {
  let entries;
  try {
    entries = await readdir(root, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  const categories = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory() && isSafeName(entry.name))
      .map(async (entry): Promise<ImageryCategory> => {
        const children = await readdir(path.join(root, entry.name), { withFileTypes: true });
        const photos = children
          .filter((child) => child.isFile() && isImageryFile(child.name))
          .sort((a, b) => a.name.localeCompare(b.name, "vi", { numeric: true }))
          .map((child) => ({
            filename: child.name,
            title: titleFromFilename(child.name),
            url: imageryPhotoUrl(entry.name, child.name)
          }));

        return {
          name: entry.name,
          slug: entry.name,
          href: `/imagery/${encodeURIComponent(entry.name)}`,
          photos,
          cover: photos[0]?.url ?? null
        };
      })
  );

  return categories.sort((a, b) => a.name.localeCompare(b.name, "vi", { numeric: true }));
}


export async function writeImageryManifest(projectRoot: string): Promise<void> {
  const categories = await scanImageryCategories(path.join(projectRoot, "public", "images", "Imagery"));
  const destination = path.join(projectRoot, "data", "imagery-manifest.json");
  const content = JSON.stringify(categories, null, 2) + "\n";
  let previous = "";
  try { previous = await readFile(destination, "utf8"); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  if (previous === content) return;
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, content, "utf8");
}

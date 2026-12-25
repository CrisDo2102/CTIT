import "server-only";
import { getCourses, getInventory } from "@/lib/sheet-data";
import { withSlugs } from "@/lib/inventory";

// Proxy does not share React's request cache with the page. Keep only a small
// slug index for the same 60-second window as Sheet data, and coalesce requests.
const indexes = new Map<string, { expires: number; slugs: Promise<Set<string>> }>();
export function resetDetailIndexes(): void { indexes.clear(); }

function slugIndex(section: "courses" | "inventory"): Promise<Set<string>> {
  const cached = indexes.get(section);
  if (cached && cached.expires > Date.now()) return cached.slugs;
  const slugs = (section === "courses"
    ? getCourses().then((courses) => new Set(courses.map((course) => course.slug)))
    : getInventory().then((items) => new Set(withSlugs(items).map((item) => item.slug))))
    .catch((error) => { indexes.delete(section); throw error; });
  indexes.set(section, { expires: Date.now() + 60_000, slugs });
  return slugs;
}

export async function detailExists(section: string, encodedSlug: string): Promise<boolean> {
  let slug: string;
  try { slug = decodeURIComponent(encodedSlug); } catch { return false; }
  if (!slug || slug.includes("/") || slug.includes("\\")) return false;
  if (section === "courses" || section === "inventory") return (await slugIndex(section)).has(slug);
  return false;
}

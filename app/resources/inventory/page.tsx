import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageHero } from "@/components/PageHero";
import { InventoryExplorer } from "@/components/InventoryExplorer";
import { withSlugs } from "@/lib/inventory";
import { getInventory } from "@/lib/sheet-data";
import "./inventory-ui.css";
import { NoData } from "@/components/NoData";

export const metadata = { title: "Inventory", description: "Tra cứu vật tư, linh kiện và thiết bị của CTIT: số lượng, vị trí, trạng thái." };

export default async function InventoryPage() {
  const items = withSlugs(await getInventory());

  return (
    <>
      <Header />
      <main id="main" className="inventory-ui">
        <PageHero
          variant="compact"
          accent="resources"
          eyebrow="Resources / Inventory"
          title="Inventory"
          intro="Linh kiện, vi điều khiển, module và vật tư kỹ thuật của CTIT."
          parent={{ label: "Tài nguyên", href: "/resources" }}

        />
        <section className="section no-top">
          <div className="container">
            {items.length ? <InventoryExplorer initialItems={items} /> : <NoData what="vật tư" env="INVENTORY_SHEET_CSV_URL" />}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

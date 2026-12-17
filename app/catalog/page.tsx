import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Link from "next/link";
import { Catalog } from "@/components/catalog/Catalog";
import { reels } from "@/components/catalog/registry";

// Runs at build time, so the code shown is always the code that is running.
export default async function CatalogPage() {
  const ids = reels.flatMap((r) => r.entries.map((e) => e.id));
  const sources = Object.fromEntries(await Promise.all(
    ids.map(async (id) => [id, await readFile(join(process.cwd(), "components/catalog", `${id}.tsx`), "utf8")] as const)
  ));
  return (
    <>
      <header className="px-[5vw] pb-6 pt-8">
        <Link href="/en/" className="text-sm font-semibold text-accent">← Shivam Singh Rajput</Link>
        <h1 className="section-heading mt-6">Component catalog</h1>
        <p className="mt-3 max-w-xl text-dim">Forty effects, transitions and UX principles I saved from three reels, rebuilt as working components. Open any of them to copy the code.</p>
      </header>
      <Catalog sources={sources} />
    </>
  );
}

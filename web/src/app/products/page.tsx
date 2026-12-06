import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChevronRight } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import { getCatalogProducts, getCategories } from "@/lib/store-api";
import { publicRoutes } from "@/lib/seo";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; page?: string }> }): Promise<Metadata> {
  const { category, q, page } = await searchParams;
  const selected = (await getCategories()).find((item) => item.slug === category);
  if (q?.trim()) return { title: `Search results for “${q.trim().slice(0, 60)}” | LOG Industries`, robots: { index: false } };
  const canonical = selected ? `${publicRoutes.products}?category=${selected.slug}` : publicRoutes.products;
  return {
    title: `${selected?.name ?? "Our Products"}${page && page !== "1" ? ` – Page ${page}` : ""} | LOG Industries`,
    description: selected
      ? `Buy ${selected.name.toLowerCase()} from LOG Industries. Prices, photos and home delivery in India.`
      : "Browse smart water tank controllers, sanitizer dispensers, smartphone security locks and automatic door closers from LOG Industries.",
    alternates: { canonical },
  };
}

const sortOptions = [
  { value: "relevance", label: "Relevance" },
  { value: "price_asc", label: "Price -- Low to High" },
  { value: "price_desc", label: "Price -- High to Low" },
] as const;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string; q?: string; sort?: string }>;
}) {
  const { category: categorySlug, page: pageParam, q: rawQuery, sort: rawSort } = await searchParams;
  const searchTerm = (rawQuery ?? "").trim().slice(0, 100);
  const sort = sortOptions.find((option) => option.value === rawSort)?.value ?? "relevance";
  const categories = await getCategories();
  const selectedCategory = categories.find((category) => category.slug === categorySlug);

  if (categorySlug && !selectedCategory) notFound();

  const page = Math.max(1, Number.parseInt(pageParam || "1", 10) || 1);
  const result = await getCatalogProducts({ category: selectedCategory?.slug, q: searchTerm || undefined, page, limit: 12, sort });
  const pageCount = Math.ceil(result.count / result.limit);
  const firstShown = result.count === 0 ? 0 : (page - 1) * result.limit + 1;
  const lastShown = (page - 1) * result.limit + result.items.length;

  // Every link keeps the category, search word and sort the customer already chose.
  const hrefWith = (changes: { category?: string | null; sort?: string; page?: number }) => {
    const params = new URLSearchParams();
    const category = changes.category === undefined ? selectedCategory?.slug : changes.category;
    const nextSort = changes.sort ?? sort;
    if (category) params.set("category", category);
    if (searchTerm) params.set("q", searchTerm);
    if (nextSort !== "relevance") params.set("sort", nextSort);
    if (changes.page && changes.page > 1) params.set("page", String(changes.page));
    const query = params.toString();
    return query ? `/products?${query}` : "/products";
  };
  const chip = (active: boolean) => `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${active ? "border-[#102b43] bg-[#102b43] text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"}`;

  return (
    <main className="min-h-screen bg-white pb-10">
      <div className="mx-auto max-w-7xl px-0 sm:px-4 lg:px-6">
        <nav aria-label="Breadcrumb" className="px-4 py-3 text-xs text-slate-500 sm:px-0">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-blue-800">Home</Link></li>
            <li aria-hidden="true"><ChevronRight className="h-3 w-3" /></li>
            <li><Link href="/products" className={selectedCategory ? "hover:text-blue-800" : "font-medium text-slate-700"}>Products</Link></li>
            {selectedCategory && <><li aria-hidden="true"><ChevronRight className="h-3 w-3" /></li><li className="font-medium text-slate-700">{selectedCategory.name}</li></>}
          </ol>
        </nav>

        <div className="lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-3">
          <aside aria-label="Filters" className="hidden bg-white border border-slate-200 lg:sticky lg:top-24 lg:block lg:rounded-2xl">
            <h2 className="border-b border-slate-200 px-4 py-3 text-lg font-semibold text-slate-900">Filters</h2>
            <div className="px-4 py-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Categories</h3>
              <ul className="mt-3 space-y-1">
                <li><Link href={hrefWith({ category: null })} aria-current={!selectedCategory ? "page" : undefined} className={`block rounded px-2 py-2 text-sm ${!selectedCategory ? "bg-blue-50 font-semibold text-blue-900" : "text-slate-700 hover:bg-slate-50"}`}>All products</Link></li>
                {categories.map((category) => (
                  <li key={category.slug}><Link href={hrefWith({ category: category.slug })} aria-current={selectedCategory?.slug === category.slug ? "page" : undefined} className={`block rounded px-2 py-2 text-sm ${selectedCategory?.slug === category.slug ? "bg-blue-50 font-semibold text-blue-900" : "text-slate-700 hover:bg-slate-50"}`}>{category.name}</Link></li>
                ))}
              </ul>
            </div>
          </aside>

          <section aria-label="Product results" className="min-w-0 border-slate-200 bg-white sm:rounded-2xl sm:border">
            <div className="border-b border-slate-200 px-4 pb-0 pt-4 sm:px-5">
              <h1 className="text-lg font-semibold text-slate-900">{searchTerm ? `Results for “${searchTerm}”` : selectedCategory?.name ?? "All products"}</h1>
              <p className="mt-0.5 text-xs text-slate-500">{result.count === 0 ? "No products" : `Showing ${firstShown} – ${lastShown} of ${result.count} products`}</p>
              <div className="mt-3 flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <span className="shrink-0 pr-2 text-sm font-semibold text-slate-900">Sort By</span>
                {sortOptions.map((option) => (
                  <Link key={option.value} href={hrefWith({ sort: option.value })} aria-current={sort === option.value ? "true" : undefined} className={`shrink-0 border-b-2 px-3 py-2.5 text-sm transition ${sort === option.value ? "border-blue-700 font-semibold text-blue-700" : "border-transparent text-slate-700 hover:text-blue-700"}`}>{option.label}</Link>
                ))}
              </div>
            </div>

            <nav aria-label="Product categories" className="flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
              <Link href={hrefWith({ category: null })} aria-current={!selectedCategory ? "page" : undefined} className={chip(!selectedCategory)}>All</Link>
              {categories.map((category) => <Link key={category.slug} href={hrefWith({ category: category.slug })} aria-current={selectedCategory?.slug === category.slug ? "page" : undefined} className={chip(selectedCategory?.slug === category.slug)}>{category.name}</Link>)}
            </nav>

            {result.items.length === 0 ? (
              <div className="px-4 py-16 text-center"><p className="font-semibold text-slate-800">{searchTerm ? `No products found for “${searchTerm}”` : "No products yet."}</p>{searchTerm && <><p className="mt-1 text-sm text-slate-500">Check the spelling or try a shorter word.</p><Link href="/products" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#102b43] px-5 text-sm font-semibold text-white hover:bg-blue-900">View all products</Link></>}</div>
            ) : (
              <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:gap-4 sm:p-4 xl:grid-cols-4">
                {result.items.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            )}

            {pageCount > 1 && (
              <nav aria-label="Catalog pages" className="flex flex-wrap items-center justify-center gap-2 border-t border-slate-200 px-4 py-5">
                <span className="mr-2 text-sm text-slate-500">Page {page} of {pageCount}</span>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                  <Link key={pageNumber} href={hrefWith({ page: pageNumber })} aria-current={pageNumber === page ? "page" : undefined} className={`grid h-9 min-w-9 place-items-center rounded-full px-3 text-sm font-semibold ${pageNumber === page ? "bg-blue-700 text-white" : "text-slate-700 hover:bg-slate-100"}`}>{pageNumber}</Link>
                ))}
              </nav>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import { ArrowRight, Boxes, Headphones, PackageSearch, PhoneCall, ShieldCheck, Truck } from "lucide-react";

import { FeaturedProductCarousel } from "@/components/featured-product-carousel";
import { ProductCard } from "@/components/product-card";
import { ProductPhoto } from "@/components/product-photo";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { getCatalogProducts, getCategories } from "@/lib/store-api";
import { BASE_URL, canonicalMetadata, publicRoutes } from "@/lib/seo";

export const metadata = canonicalMetadata(publicRoutes.home);

const heroChips = [
  { icon: Truck, label: "Home delivery" },
  { icon: PhoneCall, label: "Call-confirmed orders" },
  { icon: ShieldCheck, label: "Product support" },
];

const orderSteps = ["Choose a product", "Check the details", "Call or WhatsApp to confirm", "Get delivery and support"];

const organizationId = `${BASE_URL}/#organization`;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: "LOG Industries",
      url: BASE_URL,
      logo: `${BASE_URL}/logindustries.png`,
      email: "industrieslog@gmail.com",
      telephone: "+919910252510",
      parentOrganization: { "@type": "Organization", name: "Raja Engineering Works" },
    },
    {
      "@type": "LocalBusiness",
      "@id": `${BASE_URL}/#localbusiness`,
      name: "LOG Industries",
      url: BASE_URL,
      image: `${BASE_URL}/logindustries.png`,
      email: "industrieslog@gmail.com",
      telephone: "+919910252510",
      address: {
        "@type": "PostalAddress",
        streetAddress: "172 Chand Nagar",
        addressLocality: "New Delhi",
        postalCode: "110018",
        addressCountry: "IN",
      },
      parentOrganization: { "@id": organizationId },
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      name: "LOG Industries",
      url: BASE_URL,
      inLanguage: "en-IN",
      publisher: { "@id": organizationId },
    },
  ],
};

export default async function HomePage() {
  const { items: products } = await getCatalogProducts({ limit: 100 });
  const categories = await getCategories();
  const categoryCards = categories.map((category) => {
    const inCategory = products.filter((product) => product.categorySlug === category.slug);
    return {
      ...category,
      count: inCategory.length,
      image: category.image || inCategory.find((product) => product.image)?.image || inCategory[0]?.images?.[0] || "",
    };
  });
  const featured = products.slice(0, 8);
  const aboutImage = categoryCards.find((category) => category.image)?.image ?? "";

  return (
    <main className="overflow-x-clip bg-white text-slate-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <section className="border-b border-blue-100 bg-gradient-to-br from-white via-blue-50 to-sky-100/70">
        <div className="grid items-stretch lg:grid-cols-[1.05fr_0.95fr]">
          <div className="order-1 self-center px-5 py-10 sm:px-8 lg:py-14 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-10">
            <p className="fade-up inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-800 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" /> LOG Industries · Smart hardware
            </p>
            <h1 className="fade-up mt-5 max-w-xl font-[family-name:var(--font-display)] text-5xl font-semibold leading-[1.02] tracking-tight text-[#101c2c] sm:text-6xl" style={{ animationDelay: "120ms" }}>
              Stop tank overflow. <span className="text-blue-800">Secure every entrance.</span>
            </h1>
            <p className="fade-up mt-5 max-w-lg text-base leading-7 text-slate-600" style={{ animationDelay: "240ms" }}>
              Reliable water controllers, smart locks, sanitizer dispensers, and hydraulic door closers for homes and businesses in New Delhi.
            </p>
            <div className="fade-up mt-7 flex flex-wrap gap-3" style={{ animationDelay: "360ms" }}>
              <Link href="/products" className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#102b43] px-7 text-sm font-semibold uppercase tracking-wide text-white shadow-[0_12px_24px_-12px_rgba(16,43,67,0.65)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-900">
                Shop products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="inline-flex min-h-12 items-center rounded-full border border-slate-300 bg-white/80 px-7 text-sm font-semibold uppercase tracking-wide text-slate-800 transition duration-200 hover:-translate-y-0.5 hover:border-blue-700 hover:text-blue-900">
                Talk to an expert
              </Link>
            </div>
            <ul className="fade-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: "480ms" }}>
              {heroChips.map(({ icon: Icon, label }) => (
                <li key={label} className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white/80 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm"><Icon className="h-4 w-4 text-blue-800" />{label}</li>
              ))}
            </ul>
          </div>

          <div className="fade-up relative order-2 min-h-[260px] sm:min-h-[340px] lg:min-h-[480px]" style={{ animationDelay: "200ms" }}>
            <FeaturedProductCarousel products={products} />
          </div>
        </div>
      </section>

      <section aria-labelledby="order-steps-heading" className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14">
        <h2 id="order-steps-heading" className="text-center text-xs font-bold uppercase tracking-[0.2em] text-blue-800">How ordering works</h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {orderSteps.map((step, index) => (
            <li key={step} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#102b43] text-sm font-bold text-white">{index + 1}</span>
              <span className="text-sm font-semibold text-slate-800">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-gradient-to-b from-white to-blue-50/50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal><SectionHeading eyebrow="Shop by the problem you want to solve" title="Choose the right product category" subtitle="Compare controllers, dispensers, locks, and door closers for homes, offices, shops, and public spaces." /></Reveal>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categoryCards.map((category, index) => (
              <Reveal key={category.slug} delay={index * 90}>
                <Link href={`/products?category=${category.slug}`} className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-22px_rgba(16,43,67,0.5)]">
                  <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
                    <ProductPhoto src={category.image} alt="" width={600} height={750} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                      <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold leading-tight sm:text-3xl">{category.name}</h3>
                      <p className="mt-1 text-xs font-semibold text-cyan-200">{category.count} Product{category.count === 1 ? "" : "s"}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3.5 text-sm font-semibold text-slate-800 transition group-hover:text-blue-800 sm:px-5">
                    Shop Now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 text-center"><Link href="/products" className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[#102b43] px-7 text-sm font-semibold text-[#102b43] transition hover:bg-[#102b43] hover:text-white">View All Products <ArrowRight className="h-4 w-4" /></Link></Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal><SectionHeading eyebrow="Handpicked for you" title="Popular products for everyday spaces" subtitle="Check common water-control, hygiene, security, and door-closing solutions." /></Reveal>
          {featured.length === 0 ? (
            <p className="mt-10 border border-dashed border-slate-300 px-4 py-12 text-center text-sm text-slate-500">No products yet.</p>
          ) : (
            <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {featured.map((product, index) => <Reveal key={product.id} delay={(index % 4) * 90} className="h-full"><ProductCard product={product} /></Reveal>)}
            </div>
          )}
          <Reveal className="mt-10 text-center"><Link href="/products" className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[#102b43] px-7 text-sm font-semibold text-[#102b43] transition hover:bg-[#102b43] hover:text-white">View All Products <ArrowRight className="h-4 w-4" /></Link></Reveal>
        </div>
      </section>

      <section className="bg-gradient-to-b from-blue-50/60 to-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative">
              <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-slate-100 shadow-[0_30px_60px_-30px_rgba(16,43,67,0.55)]">
                <ProductPhoto src={aboutImage} alt="LOG Industries products" width={800} height={1000} className="h-full w-full object-cover" />
              </div>
              <div className="absolute -bottom-5 left-5 rounded-2xl bg-white px-5 py-4 shadow-xl sm:left-8">
                <p className="text-2xl font-bold text-[#102b43]">{categories.length}</p>
                <p className="text-xs font-medium text-slate-500">Product ranges</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-800">About us</p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">Practical hardware for homes and businesses</h2>
            <p className="mt-5 text-base leading-7 text-slate-600">LOG Industries is a unit of Raja Engineering Works in New Delhi. We supply automatic water controllers, sanitizer dispensers, smart lock controllers, and hydraulic door closers for homes, offices, shops, and public spaces.</p>
            <p className="mt-4 text-base leading-7 text-slate-600">Browse product details, photos, and listed prices, then order for home delivery. Our team calls to confirm every order.</p>
            <dl className="mt-8 grid grid-cols-3 gap-4 text-center">
              {[
                { value: String(categories.length), label: "Product ranges" },
                { value: String(products.length), label: "Products listed" },
                { value: "Delhi", label: "Based in New Delhi" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white px-3 py-4">
                  <dt className="text-xs text-slate-500">{stat.label}</dt>
                  <dd className="mt-1 text-xl font-bold text-[#102b43]">{stat.value}</dd>
                </div>
              ))}
            </dl>
            <Link href="/about" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#102b43] px-7 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-blue-900">Learn more about us <ArrowRight className="h-4 w-4" /></Link>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-14 sm:px-8 md:grid-cols-3 lg:py-20">
        {[
          { icon: Boxes, title: `${categories.length} product collections`, body: `Browse ${categories.slice(0, 4).map((category) => category.name.toLowerCase()).join(", ")}.` },
          { icon: PackageSearch, title: "Product information", body: "See listed product images and prices before contacting the team." },
          { icon: Headphones, title: "Contact LOG Industries", body: "Call +91 99102 52510 or email industrieslog@gmail.com." },
        ].map(({ icon: Icon, title, body }, index) => (
          <Reveal key={title} delay={index * 100}>
            <div className="flex h-full gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-800"><Icon className="h-5 w-5" /></span>
              <div><h3 className="text-sm font-bold">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{body}</p></div>
            </div>
          </Reveal>
        ))}
      </section>
    </main>
  );
}

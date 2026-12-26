import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Headphones, PhoneCall, RotateCcw, Tag, Truck } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import { AddonOptions, AddonProvider, ProductPrice } from "@/components/addon-choice";
import { ProductDescription } from "@/components/product-description";
import { ProductFaqs } from "@/components/product-faqs";
import { ProductGallery } from "@/components/product-gallery";
import { ProductReviews } from "@/components/product-reviews";
import { ProductVideo } from "@/components/product-video";
import { PurchaseActions } from "@/components/purchase-actions";
import { SmartlockApp } from "@/components/smartlock-app";
import { ShortDescription } from "@/components/short-description";
import { DeliveryCheck } from "@/components/delivery-check";
import { ProductRating } from "@/components/product-rating";
import { ProductSection } from "@/components/product-section";
import { StickyBuyBar } from "@/components/sticky-buy-bar";
import { unavailableLabel } from "@/lib/availability";
import { parseDescription, plainDescription } from "@/lib/description";
import { canonicalMetadata } from "@/lib/seo";
import { getCatalogProduct, getCatalogProducts, getVerifiedReviews } from "@/lib/store-api";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);
  const canonical = `/product/${encodeURIComponent(slug)}`;
  if (!product) return canonicalMetadata(canonical);
  const description = (plainDescription(product.description ?? "").replace(/\s+/g, " ").trim() || `${product.name} from LOG Industries.`).slice(0, 160);
  const image = product.images?.[0] || product.image;
  return {
    ...canonicalMetadata(canonical),
    title: `${product.name} | LOG Industries`,
    description,
    openGraph: { type: "website", title: product.name, description, url: canonical, images: image ? [{ url: image }] : undefined },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);

  if (!product) {
    notFound();
  }

  const categorySlug = product.categorySlug ?? "";
  const { items: categoryProducts } = await getCatalogProducts({ category: categorySlug, limit: 12 });
  const relatedProducts = categoryProducts.filter((item) => item.id !== product.id).slice(0, 4);

  const image = product.images?.[0] || product.image;
  const reviews = await getVerifiedReviews(product.slug);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: plainDescription(product.description ?? "") || undefined,
    image: image || undefined,
    category: product.category,
    brand: { "@type": "Brand", name: "LOG Industries" },
    ...(reviews.length ? {
      aggregateRating: { "@type": "AggregateRating", ratingValue: Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10, reviewCount: reviews.length, bestRating: 5, worstRating: 1 },
      review: reviews.slice(0, 5).map((review) => ({
        "@type": "Review",
        name: review.title,
        reviewBody: review.body,
        datePublished: review.created_at.slice(0, 10),
        author: { "@type": "Person", name: review.customer_name },
        reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
      })),
    } : {}),
    ...(product.price != null ? { offers: { "@type": "Offer", priceCurrency: "INR", price: product.price, availability: product.availability === "coming_soon" ? "https://schema.org/PreOrder" : unavailableLabel(product) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", url: `https://www.logindustries.com/product/${product.slug}` } } : {}),
  };

  const photos = product.images?.length ? product.images : (product.image ? [product.image] : []);
  const discount = product.originalPrice != null && product.price != null && product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  const unavailable = unavailableLabel(product);
  const shortDescription = parseDescription(product.description ?? "").find((block) => block.type === "text");

  return (
    <AddonProvider key={product.slug}>
    <main className="bg-white pb-24 lg:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="py-4 text-xs text-slate-500">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-blue-800">Home</Link></li>
            <li aria-hidden="true"><ChevronRight className="h-3 w-3" /></li>
            <li><Link href="/products" className="hover:text-blue-800">Products</Link></li>
            {categorySlug && <><li aria-hidden="true"><ChevronRight className="h-3 w-3" /></li><li><Link href={`/products?category=${categorySlug}`} className="hover:text-blue-800">{product.category}</Link></li></>}
            <li aria-hidden="true"><ChevronRight className="h-3 w-3" /></li>
            <li aria-current="page" className="max-w-[16rem] truncate font-medium text-slate-700">{product.name}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ProductGallery
              images={photos}
              name={product.name}
              badge={discount > 0 && !unavailable ? <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-sm">{discount}% OFF</span> : undefined}
            />
          </div>

          <div className="min-w-0">
            <Link href={`/products?category=${categorySlug}`} className="text-xs font-bold uppercase tracking-[0.14em] text-blue-800 hover:underline">{product.category}</Link>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">{product.name}</h1>
            {product.tagline && <p className="mt-2 text-sm leading-6 text-slate-500">{product.tagline}</p>}

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
              <ProductRating slug={product.slug} />
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-slate-300" />
              {unavailable
                ? <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" />{unavailable}</span>
                : <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />In Stock{product.stock != null && <span className="font-medium text-slate-600"> · {product.stock} available</span>}</span>}
            </div>

            {discount > 0 && !unavailable && <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-900"><Tag className="h-3.5 w-3.5" />Special Offer: {discount}% OFF</p>}

            <div className="mt-4"><ProductPrice product={product} /></div>

            {shortDescription && shortDescription.type === "text" && <ShortDescription text={shortDescription.text} />}

            <AddonOptions product={product} />

            <div className="mt-6"><PurchaseActions product={product} /></div>
            {product.price == null && <p className="mt-3 rounded-xl bg-blue-50 p-3 text-xs leading-5 text-slate-600">Add it to your cart to request the current price. Checkout is available once the price is confirmed.</p>}

            <ul className="mt-6 grid gap-3 sm:grid-cols-3">
              <li className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-medium text-slate-800"><Truck className="h-4 w-4 shrink-0 text-blue-800" />Home Delivery</li>
              <li><Link href="/refund-policy" className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-medium text-slate-800 transition hover:border-blue-300"><RotateCcw className="h-4 w-4 shrink-0 text-blue-800" />Refund Policy</Link></li>
              <li><a href="tel:+919910252510" className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-medium text-slate-800 transition hover:border-blue-300"><Headphones className="h-4 w-4 shrink-0 text-blue-800" />Product Support</a></li>
            </ul>

            <div className="mt-4 flex gap-3 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3.5">
              <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-blue-800" />
              <div className="text-xs leading-5 text-slate-600">
                <p className="text-sm font-semibold text-slate-900">Secure online payment or Cash on Delivery</p>
                Pay by UPI, card, netbanking or wallet through Razorpay, or pay when your order arrives. <Link href="/shipping-policy" className="font-semibold text-blue-800 hover:underline">Read Policy</Link>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 px-4 py-4"><DeliveryCheck /></div>
          </div>
        </div>

        {product.description?.trim() && <ProductSection title="Product Description"><div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><ProductDescription description={product.description} /></div></ProductSection>}
        {!!product.faqs?.length && <ProductSection title="Questions & Answers"><div className="rounded-2xl border border-slate-200 bg-white px-5 py-2 sm:px-6"><ProductFaqs faqs={product.faqs} /></div></ProductSection>}
        {product.categorySlug === "smartphones-security-lock" && <SmartlockApp />}
        {product.videoId && <ProductSection title="Product Video"><ProductVideo videoId={product.videoId} name={product.name} /></ProductSection>}

        <ProductReviews slug={product.slug} productName={product.name} />

        {relatedProducts.length > 0 && (
          <ProductSection title="You May Also Like">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {relatedProducts.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </ProductSection>
        )}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <StickyBuyBar product={product} />
    </main>
    </AddonProvider>
  );
}

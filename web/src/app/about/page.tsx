import Link from "next/link";
import { ArrowRight, BadgeCheck, CheckCircle2, Headphones, MapPin, MessageCircle, PackageSearch, PhoneCall, Truck } from "lucide-react";

import { ProductPhoto } from "@/components/product-photo";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { getCatalogProducts, getCategories } from "@/lib/store-api";
import { canonicalMetadata, publicRoutes } from "@/lib/seo";

export const metadata = { ...canonicalMetadata(publicRoutes.about), title: "About Us | LOG Industries", description: "LOG Industries, a unit of Raja Engineering Works in New Delhi, makes smart water controllers, sanitizer dispensers, security locks and door closers." };

const values = [
  { icon: PackageSearch, title: "Clear Product Information", body: "Every product shows its photos, listed price and details before you decide." },
  { icon: Truck, title: "Home Delivery", body: "Order online and have it delivered to your door in our service area." },
  { icon: PhoneCall, title: "Confirmed by Phone", body: "Our team calls to confirm each order, so you know exactly what is coming." },
  { icon: Headphones, title: "Support You Can Reach", body: "Call, WhatsApp or email us for product questions and after-sales help." },
];

const commitments = [
  "Show product photos and prices clearly",
  "Confirm every order with a phone call",
  "Deliver to your home across our service area",
  "Stay reachable by call, WhatsApp and email",
];

const steps = [
  { label: "Step 1", title: "Browse", body: "Look through water controllers, smart locks, sanitizer dispensers and door closers." },
  { label: "Step 2", title: "Add to cart", body: "Pick the quantity and any optional add-on, then go to your cart." },
  { label: "Step 3", title: "Place your order", body: "Sign in, enter your delivery details and place the order." },
  { label: "Step 4", title: "We call to confirm", body: "Our team phones you to confirm delivery and payment. No online payment is taken." },
  { label: "Step 5", title: "Delivered to you", body: "Your order is delivered to your address, and our team stays available for support." },
];

export default async function AboutPage() {
  const [{ items: products }, categories] = await Promise.all([getCatalogProducts({ limit: 100 }), getCategories()]);
  const photos = categories.map((category) => category.image || products.find((product) => product.categorySlug === category.slug)?.image || "").filter(Boolean);
  const heroImage = photos[2] || photos[0] || "";
  const storyImage = photos[0] || "";
  const approachImage = photos[3] || photos[1] || photos[0] || "";

  const stats = [
    { value: String(products.length), label: "Products listed" },
    { value: String(categories.length), label: "Core collections" },
    { value: "New Delhi", label: "Where we are based" },
    { value: "Home", label: "Delivery to your door" },
  ];

  return (
    <main className="overflow-x-clip bg-white text-slate-900">
      <section className="bg-gradient-to-br from-white via-blue-50 to-sky-100/70">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div>
            <p className="fade-up inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-blue-800 shadow-sm"><BadgeCheck className="h-3.5 w-3.5" />Our Story</p>
            <h1 className="fade-up mt-5 font-[family-name:var(--font-display)] text-5xl font-semibold leading-[1.05] tracking-tight text-[#101c2c] sm:text-6xl" style={{ animationDelay: "120ms" }}>
              Practical Hardware for Everyday Spaces
            </h1>
            <p className="fade-up mt-5 max-w-xl text-base leading-7 text-slate-600" style={{ animationDelay: "240ms" }}>
              LOG Industries is a unit of Raja Engineering Works in New Delhi. We bring together smart water controllers, sanitizer dispensers, smartphone security locks and automatic door closers for homes, workplaces and other spaces.
            </p>
            <div className="fade-up mt-7 flex flex-wrap gap-3" style={{ animationDelay: "360ms" }}>
              <Link href="/products" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#102b43] px-6 text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(16,43,67,0.65)] transition hover:-translate-y-0.5 hover:bg-blue-900">Shop Products <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/contact" className="inline-flex min-h-12 items-center rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:border-blue-700 hover:text-blue-900">Get in Touch</Link>
            </div>
          </div>
          <div className="fade-up" style={{ animationDelay: "200ms" }}>
            <div className="aspect-[5/4] overflow-hidden rounded-3xl bg-slate-100 shadow-[0_30px_60px_-30px_rgba(16,43,67,0.55)]">
              <ProductPhoto src={heroImage} alt="LOG Industries products" width={1000} height={800} className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-100">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-5 py-12 text-center sm:px-8 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 90}>
              <dd className="font-[family-name:var(--font-display)] text-4xl font-semibold text-[#102b43] [font-variant-numeric:lining-nums] sm:text-5xl">{stat.value}</dd>
              <dt className="mt-2 text-sm text-slate-500">{stat.label}</dt>
            </Reveal>
          ))}
        </dl>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <Reveal>
          <div className="aspect-[5/4] overflow-hidden rounded-3xl bg-slate-100 shadow-[0_30px_60px_-30px_rgba(16,43,67,0.55)]">
            <ProductPhoto src={storyImage} alt="Our products" width={1000} height={800} className="h-full w-full object-cover transition duration-700 hover:scale-105" />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <h2 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">What We Offer</h2>
          <div className="mt-5 space-y-4 text-base leading-7 text-slate-600">
            <p>Our catalogue brings together automatic water-level controllers, sanitizer dispensers, smartphone security locks and automatic hydraulic door closers.</p>
            <p>Explore the <Link href="/products" className="font-semibold text-blue-800 hover:underline">product catalogue</Link> for current product details, photos and listed prices. For availability, delivery or product questions, please contact our team.</p>
            <p>We aim to make it straightforward to browse product information and get in touch with our team before placing an order.</p>
          </div>
        </Reveal>
      </section>

      <section className="bg-gradient-to-b from-blue-50/60 to-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal><SectionHeading eyebrow="Why LOG Industries" title="What You Can Expect" subtitle="These principles guide how we sell, from product information to support after delivery." /></Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, body }, index) => (
              <Reveal key={title} delay={index * 90} className="h-full">
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-22px_rgba(16,43,67,0.45)]">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-800"><Icon className="h-5 w-5" /></span>
                  <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800">Our Approach</p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">Easy to Browse, Easy to Reach</h2>
          <p className="mt-5 text-base leading-7 text-slate-600">We want choosing the right product to be simple. Every product page shows photos, the price and the details, and a real person from our team is a call or message away.</p>
          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
            <h3 className="font-bold text-slate-900">Our Commitment</h3>
            <ul className="mt-3 space-y-2.5">
              {commitments.map((item) => <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />{item}</li>)}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="aspect-[5/4] overflow-hidden rounded-3xl bg-slate-100 shadow-[0_30px_60px_-30px_rgba(16,43,67,0.55)]">
            <ProductPhoto src={approachImage} alt="LOG Industries product" width={1000} height={800} className="h-full w-full object-cover transition duration-700 hover:scale-105" />
          </div>
        </Reveal>
      </section>

      <section className="bg-gradient-to-b from-blue-50/50 to-white py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <Reveal><SectionHeading eyebrow="Simple and clear" title="How Ordering Works" subtitle="From browsing to your doorstep in five steps." /></Reveal>
          <ol className="relative mt-14 space-y-6 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-0.5 before:bg-blue-200 md:space-y-0 md:before:left-1/2 md:before:-translate-x-1/2">
            {steps.map((step, index) => (
              <li key={step.title} className="relative pl-12 md:grid md:grid-cols-2 md:gap-16 md:pl-0">
                <span aria-hidden="true" className="absolute left-0 top-6 z-10 grid h-8 w-8 place-items-center rounded-full border-4 border-white bg-blue-700 text-xs font-bold text-white shadow md:left-1/2 md:-translate-x-1/2">{index + 1}</span>
                <Reveal delay={60} className={`md:py-4 ${index % 2 === 0 ? "md:col-start-1 md:text-right" : "md:col-start-2"}`}>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
                    <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">{step.label}</span>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">{step.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0a1d30] via-[#102b43] to-[#164767] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
            <h2 className="relative font-[family-name:var(--font-display)] text-4xl font-semibold sm:text-5xl">Need help choosing a product?</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-base leading-7 text-slate-200/90">Talk to our team. We will help you pick the right controller, lock, dispenser or door closer.</p>
            <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
              <a href="tel:+919910252510" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-[#102b43] transition hover:-translate-y-0.5 hover:bg-cyan-50"><PhoneCall className="h-4 w-4" />Call +91 99102 52510</a>
              <a href="https://wa.me/919910252540" target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/40 px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10"><MessageCircle className="h-4 w-4" />WhatsApp us</a>
              <Link href="/contact" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/40 px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10">Contact page <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <p className="relative mt-6 inline-flex items-center gap-2 text-xs text-slate-300"><MapPin className="h-3.5 w-3.5" />172 Chand Nagar, New Delhi – 110018</p>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

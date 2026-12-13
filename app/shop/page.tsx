import Link from 'next/link';
import { isGraduationPreview } from '@/lib/graduation-preview';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CpaShopReview from '@/components/cpa-shop-review';
import { isCpaVisualReview } from '@/lib/cpa-shop-review';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Shop Hue visual review', robots: { index: false, follow: false } };
export default function ShopPage() {
  if (isGraduationPreview()) return <main className="min-h-screen bg-slate-950 px-5 py-16 text-white"><div className="mx-auto max-w-4xl">
    <p className="mb-3 text-sm font-bold tracking-widest text-amber-300">HUE STUDIO · DESIGN PREVIEW</p>
    <h1 className="mb-4 text-5xl font-bold">Shop Hue.</h1>
    <p className="mb-8 text-slate-300">Choose a collection to explore. Ordering is turned off.</p>
    <div className="grid gap-4 sm:grid-cols-2">
      <Link className="rounded-xl border border-amber-300 bg-slate-900 p-6 font-semibold" href="/shop/graduation">Class of 2027 Graduation Shop →</Link>
      <Link className="rounded-xl border border-sky-300 bg-slate-900 p-6 font-semibold" href="/shop/citizens-police-academy">Auburn CPA Merch Shop →</Link>
    </div>
    <section className="mt-10 rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-9" aria-labelledby="custom-shops">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-amber-300">Made for groups</p>
      <h2 id="custom-shops" className="text-2xl font-bold leading-tight sm:text-3xl">Custom shops for your team, event, or merch drop</h2>
      <p className="mt-4 max-w-prose leading-relaxed text-slate-200">Tell us what you want to offer, and we’ll build a mini shop with a private link you can share with your group. Pick an order window, usually about two weeks. Everyone orders and pays Hue directly, and we print the orders together once the shop closes. You share the link. We handle the sizes, orders, and payments.</p>
      <a className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-amber-300 px-4 py-3 font-bold text-slate-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300" href="https://www.huegraphics.cc/contact">Ask about a custom shop</a>
    </section>
  </div></main>;
  if (!isCpaVisualReview()) redirect('/');
  return <CpaShopReview />;
}

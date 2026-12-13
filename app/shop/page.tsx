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
    </div></div></main>;
  if (!isCpaVisualReview()) redirect('/');
  return <CpaShopReview />;
}

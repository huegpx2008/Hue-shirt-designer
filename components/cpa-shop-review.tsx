'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import StudioShopView from '@/components/studio-shop-view';
import { localCpaCatalog, type ShopCartSelection } from '@/lib/shop-catalog';

export default function CpaShopReview({ slug }: { slug?: string }) {
  const catalog = useMemo(() => localCpaCatalog(slug || ''), [slug]);
  const [sample, setSample] = useState<ShopCartSelection | null>(null);
  return <main className="min-h-screen bg-[#050b12] text-slate-100">
    <nav className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm">
      <Link href="/shop" className="font-black tracking-wide text-sky-200">HUE STUDIO / SHOP</Link>
      <Link href="/shop/citizens-police-academy" className="rounded-xl border border-white/20 px-4 py-2">Open Auburn CPA sample</Link>
    </nav>
    {sample && <aside className="mx-6 rounded-xl border border-sky-400/30 p-4 text-sm" role="status">
      Sample selection: {sample.quantity} × {sample.product.title}, {sample.selections['shirt-size']}. Checkout is disabled.
      <button type="button" className="ml-4 underline" onClick={() => setSample(null)}>Clear sample</button>
    </aside>}
    <StudioShopView initialStoreSlug={slug} previewCatalog={catalog} onAddToCart={setSample} onOpenCart={() => {}} />
  </main>;
}

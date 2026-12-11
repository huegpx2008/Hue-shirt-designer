import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CpaShopReview from '@/components/cpa-shop-review';
import { isCpaVisualReview } from '@/lib/cpa-shop-review';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Shop Hue visual review', robots: { index: false, follow: false } };
export default function ShopPage() {
  if (!isCpaVisualReview()) redirect('/');
  return <CpaShopReview />;
}

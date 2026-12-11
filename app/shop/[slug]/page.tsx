import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CpaShopReview from '@/components/cpa-shop-review';
import { isCpaVisualReview } from '@/lib/cpa-shop-review';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Auburn CPA shop visual review', robots: { index: false, follow: false } };
export default async function GroupStorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isCpaVisualReview() || slug !== 'citizens-police-academy') redirect('/');
  return <CpaShopReview slug={slug} />;
}

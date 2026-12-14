import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CpaShopReview from '@/components/cpa-shop-review';
import { isCpaVisualReview } from '@/lib/cpa-shop-review';

import { cpaRequestDeadline, isCpaRequestStoreEnabled } from '@/lib/server/cpa-request-config';

import { isPrivateCpaRequestReview, isCpaSandboxPreview } from '@/lib/server/cpa-request-review';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Auburn CPA shop visual review', robots: { index: false, follow: false } };
export default async function GroupStorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sandbox=isCpaSandboxPreview();
  const demo=isPrivateCpaRequestReview() || sandbox;
  const enabled=isCpaRequestStoreEnabled();
  const orderMode=demo||enabled;
  const closed=!demo&&enabled&&!cpaRequestDeadline();
  if ((!isCpaVisualReview() && !orderMode) || slug !== 'citizens-police-academy') redirect('/');
  return <CpaShopReview slug={slug} orderMode={orderMode} demo={demo} sandbox={sandbox} closed={closed} />;
}

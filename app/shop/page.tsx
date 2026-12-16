import Link from 'next/link';
import { isGraduationPreview } from '@/lib/graduation-preview';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CpaShopReview from '@/components/cpa-shop-review';
import { isCpaVisualReview } from '@/lib/cpa-shop-review';
import { cpaRequestDeadline } from '@/lib/server/cpa-request-config';
import { isPrivateCpaRequestReview, isCpaSandboxPreview } from '@/lib/server/cpa-request-review';
import { isCpaLaunchLanding } from '@/lib/server/cpa-launch-landing';
import ShopPreviewHeader from './shop-preview-header';
import s from './shop-preview.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Shop Hue | Hue Studio', robots: { index: false, follow: false } };
export default function ShopPage() {
  const graduationPreview = isGraduationPreview();
  const launch = isCpaLaunchLanding();
  const cpaOpen = Boolean(cpaRequestDeadline()) || isPrivateCpaRequestReview() || isCpaSandboxPreview();
  if (graduationPreview || launch) return <main className={s.page}>
    <ShopPreviewHeader home/>
    <div className={s.shell}>
      <header className={s.intro}>
        <div><p className={s.eyebrow}>CUSTOM PRINT · APPAREL · MERCH</p>
          <h1>Shop Hue</h1>
          <p>Explore collections made by Hue Graphics in Bethlehem, Georgia.</p>
        </div>
        <p className={s.pill}><span aria-hidden="true"/>{graduationPreview ? 'Design preview · Orders off' : 'Made in Bethlehem, GA'}</p>
      </header>
      <section className={s.collections} aria-labelledby="collections">
        <h2 id="collections">Collections</h2>
        <div className={s.cards}>
          {graduationPreview ? <Link className={s.card} href="/shop/graduation">
            <span className={s.cardIcon} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 9l9-4 9 4-9 4-9-4zm4 2v5c2.5 2 7.5 2 10 0v-5m4-2v7"/></svg></span>
            <span className={s.eyebrow}>CLASS OF 2027</span><h3>Graduation Shop</h3>
            <p>Personalize a banner or yard sign with school colors and your graduate’s photo.</p>
            <span className={s.cardAction}>Explore graduation designs <span aria-hidden="true">→</span></span>
          </Link> : <article className={s.card + ' ' + s.comingSoon} aria-labelledby="graduation-collection">
            <span className={s.eyebrow}>CLASS OF 2027</span><h3 id="graduation-collection">Graduation Shop</h3>
            <p>Personalized banners and yard signs with school colors and your graduate’s photo.</p>
            <span className={s.pill}>Coming soon</span>
          </article>}
          <Link className={s.card} href="/shop/citizens-police-academy">
            <span className={s.cardIcon} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 4 3 7l2.5 4.5L8 10v10h8V10l2.5 1.5L21 7l-5-3c-.8 1.5-2.3 2-4 2s-3.2-.5-4-2z"/></svg></span>
            <span className={s.eyebrow}>AUBURN CITIZENS POLICE ACADEMY</span><h3>CPA Merch Shop</h3>
            <p>{graduationPreview ? 'Browse apparel and embroidered hats for the Auburn CPA collection.' :
              cpaOpen ? 'Class apparel and embroidered hats. Order through Jan. 8 for local pickup on or after Jan. 19.' :
              'See the collection and pickup information.'}</p>
            <span className={s.cardAction}>{graduationPreview ? 'Explore CPA merch' :
              cpaOpen ? 'Shop CPA merch' : 'View CPA collection'} <span aria-hidden="true">→</span></span>
          </Link>
        </div>
      </section>
      <section className={s.custom} aria-labelledby="custom-shops">
        <div>
          <p className={s.eyebrow}>MADE FOR GROUPS</p>
          <h2 id="custom-shops">A custom shop for your team or event</h2>
          <p>We build your mini shop. You share the private link. Hue takes the orders and payments, then prints everything together after the order window closes.</p>
          <a className={s.action} href="https://www.huegraphics.cc/contact">Ask about a custom shop <span aria-hidden="true">→</span></a>
        </div>
        <ol className={s.steps}><li>Pick what to offer</li><li>Share your private shop link</li><li>Hue handles orders and printing</li></ol>
      </section>
    </div>
  </main>;
  if (!isCpaVisualReview()) redirect('/');
  return <CpaShopReview />;
}

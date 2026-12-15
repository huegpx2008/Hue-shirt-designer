import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { isCpaLaunchLanding } from '@/lib/server/cpa-launch-landing';
import GraduationForm from './graduation-form';
import { isGraduationPreview } from '@/lib/graduation-preview';
import s from './graduation.module.css';
import ShopPreviewHeader from '../shop-preview-header';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Class of 2027 Graduation Shop | Hue Studio', robots: { index: false, follow: false } };
export default function GraduationShop() {
  if (!isGraduationPreview()) {
    if (!isCpaLaunchLanding()) notFound();
    return <main className={s.page}>
      <ShopPreviewHeader/>
      <div className={s.wrap}>
        <header className={s.intro}>
          <div>
            <p className={s.kicker}>CLASS OF 2027</p>
            <h1>Graduation Shop</h1>
            <p>Personalized banners and yard signs are coming soon. Ordering isn’t open yet.</p>
            <p><Link href="/shop">← Back to Shop Hue</Link></p>
          </div>
          <p className={s.previewPill}>Coming soon</p>
        </header>
      </div>
    </main>;
  }
  return <main className={s.page}>
    <ShopPreviewHeader/>
    <div className={s.wrap}>
      <header className={s.intro}>
        <div>
          <p className={s.kicker}>CLASS OF 2027</p>
          <h1>Graduation Shop</h1>
          <p>Personalize a banner or yard sign. Made in Bethlehem, Georgia.</p>
        </div>
        <p className={s.previewPill}><span aria-hidden="true"/>Design preview · Orders off</p>
      </header>
      <GraduationForm />
    </div>
  </main>;
}

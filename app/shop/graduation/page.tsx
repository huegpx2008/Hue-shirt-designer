import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GraduationForm from './graduation-form';
import { isGraduationPreview } from '@/lib/graduation-preview';
import s from './graduation.module.css';
import ShopPreviewHeader from '../shop-preview-header';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Class of 2027 Graduation Shop | Hue Studio', robots: { index: false, follow: false } };
export default function GraduationShop() {
  if (!isGraduationPreview()) notFound();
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

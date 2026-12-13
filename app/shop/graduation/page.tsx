import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import GraduationForm from './graduation-form';
import { isGraduationPreview } from '@/lib/graduation-preview';
import s from './graduation.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Class of 2027 Graduation Shop', robots: { index: false, follow: false } };
export default function GraduationShop() {
  if (!isGraduationPreview()) notFound();
  return <main className={s.page}>
    <nav className={s.nav} aria-label="Shop navigation"><Link href="/shop">HUE / STUDIO</Link><Link href="/shop">← All shops</Link></nav>
    <div className={s.demo}>DESIGN PREVIEW · NOT ACCEPTING ORDERS</div>
    <div className={s.wrap}>
      <header className={s.hero}>
        <p className={s.kicker}>THE CLASS OF 2027 COLLECTION</p>
        <h1>Make their big day<br/><em>banner-worthy.</em></h1>
        <p>Personalized graduation prints, made by Hue Graphics in Bethlehem, Georgia.</p>
        <a href="#personalize" className={s.primary}>Personalize a banner ↓</a>
      </header>
      <GraduationForm />
    </div>
  </main>;
}

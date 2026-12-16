import Image from 'next/image';
import Link from 'next/link';
import s from './shop-preview.module.css';

export default function ShopPreviewHeader({ home = false }: { home?: boolean }) {
  return <nav className={s.nav} aria-label="Shop navigation">
    <div className={s.navInner}>
      <Link href="/shop" className={s.brand} aria-label="Hue Studio shops">
        <Image src="/brand/hue-graphics-mark.webp" alt="" width={36} height={36} priority/>
        <span><strong>HUE STUDIO</strong><small>HUE GRAPHICS &amp; APPAREL</small></span>
      </Link>
      {home ? <a href="https://www.huegraphics.cc/" className={s.back}>Hue Graphics ↗</a> :
        <Link href="/shop" className={s.back}>← All shops</Link>}
    </div>
  </nav>;
}

'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import styles from './cpa-shop-review.module.css';

const assets = '/cpa-preview/collection';
const products = [
  {id:'tee', name:'Class Tee', tag:'THE ORIGINAL', copy:'The classic short sleeve, with the academy crest up front and the full design on the back.', style:'Gildan 8000 · Graphite'},
  {id:'long-sleeve', name:'Long-Sleeve Tee', tag:'EXTRA COVERAGE', copy:'The class design on a long-sleeve tee for cooler days.'},
  {id:'hoodie', name:'Pullover Hoodie', tag:'LAYER UP', copy:'A pullover with a front pouch pocket and the full academy artwork.'},
  {id:'performance', name:'Performance Tee', tag:'LIGHTWEIGHT', copy:'The short-sleeve Sport-Tek performance option.', style:'Sport-Tek ST350'},
] as const;
type Product = typeof products[number];
type View = 'front' | 'back';
const dollars = (n:number) => n.toLocaleString('en-US',{style:'currency',currency:'USD'});

function ProductCard({product,index,onSample}: {product:Product;index:number;onSample:()=>void}) {
  const [view,setView]=useState<View>('front');
  return <article className={styles.card} aria-label={product.name}>
    <div className={styles.photo}>
      <img src={assets+'/'+product.id+'-'+view+'.webp'} alt={product.name+' — '+view+' view'} loading={index < 2?'eager':'lazy'} />
      <span className={styles.cardNumber}>0{index+1}</span>
    </div>
    <div className={styles.cardContent}>
      <div className={styles.views} role="group" aria-label={product.name+' photo view'}>
        {(['front','back'] as const).map(side=><button type="button" key={side} aria-pressed={view===side} onClick={()=>setView(side)}>{side==='front'?'Front':'Back'}</button>)}
      </div>
      <p className={styles.tag}>{product.tag}</p>
      <h3>{product.name}</h3>
      <p className={styles.description}>{product.copy}</p>
      {'style' in product && <p className={styles.spec}>{product.style}</p>}
      <div className={styles.cardFooter}>
        {product.id==='tee' ? <><span className={styles.price}>{dollars(20)} <small>sample price</small></span><button className={styles.choose} type="button" onClick={onSample}>Choose size <span aria-hidden="true">↗</span></button></>
          : <span className={styles.pending}>Price pending</span>}
      </div>
    </div>
  </article>;
}

export default function CpaShopReview({slug}: {slug?:string}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [size,setSize]=useState('');
  const [quantity,setQuantity]=useState(1);
  const [sample,setSample]=useState<{size:string;quantity:number}|null>(null);
  const inStore=Boolean(slug);
  return <main className={styles.page}>
    <nav className={styles.nav} aria-label="Shop navigation">
      <Link href="/shop" className={styles.wordmark}>HUE<span> / </span>STUDIO <small>SHOP</small></Link>
      {inStore ? <Link href="/shop" className={styles.navLink}>← All shops</Link> : <Link href="/shop/citizens-police-academy" className={styles.navLink}>Auburn CPA sample ↗</Link>}
    </nav>
    <div className={styles.preview}>DESIGN PREVIEW <span>·</span> NOT ACCEPTING ORDERS</div>
    <div className={styles.shell}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span />{inStore?'AUBURN, GEORGIA • GROUP STORE':'HUE STUDIO • GROUP STORES'}</p>
          <h1>{inStore?<>Auburn CPA<br/><em>Merch Shop</em></>:<>Shop Hue.<br/><em>Wear your group.</em></>}</h1>
          <p className={styles.intro}>{inStore?'The Auburn Citizens Police Academy apparel collection. Four styles, one academy design.':'Apparel collections for local groups, teams, and organizations. Each group has its own storefront.'}</p>
          {inStore ? <a className={styles.cta} href="#collection">Explore the collection <span aria-hidden="true">↓</span></a>
            : <Link className={styles.cta} href="/shop/citizens-police-academy">Preview the Auburn CPA shop <span aria-hidden="true">↗</span></Link>}
        </div>
        <div className={styles.heroArt}>
          <div className={styles.heroImage}><img src={assets+'/performance-back.webp'} alt="Back design on the Auburn CPA performance tee" fetchPriority="high" /></div>
          <div className={styles.logo}><img src={assets+'/academy-logo.webp'} alt="Auburn Citizens Police Academy artwork" /></div>
          <span className={styles.artCaption}>AUBURN CPA / COLLECTION EDITION</span>
        </div>
      </header>
      {inStore ? <section id="collection" className={styles.collection} aria-labelledby="collection-heading">
        <div className={styles.sectionHeader}><div><p className={styles.tag}>THE LINEUP / 01–04</p><h2 id="collection-heading">Find your fit.</h2></div><p>Tap Front or Back to see each side.</p></div>
        {sample && <aside className={styles.selection} role="status"><span>Sample: {sample.quantity} × Class Tee · {sample.size}. Nothing was submitted.</span><button type="button" onClick={()=>setSample(null)}>Clear sample</button></aside>}
        <div className={styles.grid}>{products.map((p,i)=><ProductCard key={p.id} product={p} index={i} onSample={()=>{setSize('');setQuantity(1);dialog.current?.showModal();}} />)}</div>
      </section> : <section className={styles.collection} aria-labelledby="stores-heading">
        <div className={styles.sectionHeader}><div><p className={styles.tag}>GROUP STORES</p><h2 id="stores-heading">A shop for your crew.</h2></div><p>The Auburn CPA shop is shown here for layout review only.</p></div>
        <Link href="/shop/citizens-police-academy" className={styles.storeCard}><img src={assets+'/academy-logo.webp'} alt="" /><div><p className={styles.tag}>UNLISTED SAMPLE</p><h3>Auburn Citizens Police Academy</h3><p>4 apparel styles</p></div><span aria-hidden="true">↗</span></Link>
      </section>}
      <footer className={styles.foot}><strong>Hue Graphics &amp; Apparel</strong><span>Visual preview only. Prices and availability are not final.</span></footer>
    </div>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="sample-title">
      <form onSubmit={(event)=>{event.preventDefault();if(!size||!Number.isInteger(quantity)||quantity<1||quantity>99)return;setSample({size,quantity});dialog.current?.close();}}>
        <div className={styles.dialogHeader}><div><p className={styles.tag}>SAMPLE SELECTION</p><h2 id="sample-title">Class Tee</h2></div><button type="button" onClick={()=>dialog.current?.close()} aria-label="Close size picker">×</button></div>
        <label>Size<select aria-label="Size" required value={size} onChange={event=>setSize(event.target.value)}><option value="">Select size</option>{['Small','Medium','Large','XL','2XL','3XL'].map(value=><option key={value}>{value}</option>)}</select></label>
        <label>Quantity<input aria-label="Quantity" type="number" min="1" max="99" required value={quantity||''} onChange={event=>setQuantity(Number(event.target.value))}/></label>
        <p>Sample total: <strong>{dollars(20 * quantity)}</strong></p>
        <button className={styles.choose} type="submit">Add sample selection</button>
      </form>
    </dialog>
  </main>;
}

'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styles from './cpa-shop-review.module.css';
import { cpaRetail as retailBySize, maxPieces, pricedCpaCart, type CartLine } from '@/lib/cpa-request-catalog';
import CpaRequestCart from './cpa-request-cart';

const assets = '/cpa-preview/collection';
const products = [
  {id:'tee', name:'Class Tee', tag:'THE ORIGINAL', copy:'The classic short sleeve, with the academy crest up front and the full design on the back.', style:'Gildan 8000 · Graphite Heather'},
  {id:'long-sleeve', name:'Long-Sleeve Tee', tag:'EXTRA COVERAGE', copy:'The class design on a long-sleeve tee for cooler days.', style:'Gildan G2400 · Sport Grey'},
  {id:'hoodie', name:'Pullover Hoodie', tag:'LAYER UP', copy:'A pullover with a front pouch pocket and the full academy artwork.', style:'Gildan 18500 · Sport Grey'},
  {id:'performance', name:'Performance Tee', tag:'LIGHTWEIGHT', copy:'The short-sleeve Sport-Tek performance option.', style:'Sport-Tek ST350 · Grey Concrete'},
] as const;
const hats = [
  {id:'cp86', name:'Port Authority Five-Panel Twill Cap', color:'Navy', style:'CP86', copy:'Structured, high-profile cap in cotton twill. The five-panel front offers room for embroidery, and the hook-and-loop strap adjusts to fit.', sizes:[['OSFA',2600]]},
  {id:'ne1020', name:'New Era 39THIRTY Stretch Mesh Cap', color:'Flag Deep Navy', style:'NE1020', copy:'Structured, mid-profile stretch-fit cap with a cotton front, ventilated polyester Spacer Mesh, and a precurved visor.', sizes:[['S/M',3300],['M/L',3300],['L/XL',3300]]},
  {id:'c928', name:'Port Authority Flexfit Wool Blend Cap', color:'Navy', style:'C928', copy:'Classic baseball-cap shape with a structured, mid-profile crown, an acrylic/wool/spandex blend, a curved bill, and a closed stretch-fit back.', sizes:[['S/M',3400],['L/XL',3400]]},
  {id:'6606', name:'YP Classics Retro Trucker Cap', color:'Navy', style:'6606', copy:'Structured, six-panel mid-profile cap with a curved visor, matching navy mesh back, and an adjustable snapback closure.', sizes:[['OSFA',3000]]},
] as const;
type Product = typeof products[number];
type Hat = typeof hats[number];
type Selection = Product | Hat;
const optionsFor = (item:Selection): ReadonlyArray<readonly [string, number]> => 'sizes' in item ? item.sizes : retailBySize[item.id];
type View = 'front' | 'back';
const sizeLabels: Record<string,string> = { XS:'Extra Small', S:'Small', M:'Medium', L:'Large', OSFA:'One size fits most' };
const sizeLabel = (size:string) => sizeLabels[size] || size;
const dollars = (n:number) => (n/100).toLocaleString('en-US',{style:'currency',currency:'USD'});

function ProductCard({product,index,onSample,closed=false}: {product:Product;index:number;onSample:()=>void;closed?:boolean}) {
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
        <span className={styles.price}><small>From </small>{dollars(retailBySize[product.id][0][1])}</span>
        <span className={styles.spec}>{retailBySize[product.id][0][0]}–{retailBySize[product.id].at(-1)?.[0]} · Adult sizes</span>
        {!closed && <button className={styles.choose} type="button" onClick={onSample}>Choose size <span aria-hidden="true">↗</span></button>}
      </div>
    </div>
  </article>;
}

function HatCard({hat,onSample,readOnly=false}: {hat:Hat;onSample:()=>void;readOnly?:boolean}) {
  const [view,setView]=useState<View>('front');
  return <article className={styles.card} aria-label={hat.name}>
    <div className={styles.photo+' '+styles.hatPhoto}>
      <img src={hat.id==='6606' ? (view==='front' ? 'https://cdn.ssactivewear.com/Images/Color/45003_f_fl.jpg' : 'https://cdn.ssactivewear.com/Images/Color/45003_b_fl.jpg') : '/cpa-preview/hats/'+hat.id+(view==='back'?'-back':'')+'.webp'} referrerPolicy="no-referrer" alt={hat.name+' in '+hat.color+' — '+view+' view of the undecorated cap'} loading="lazy" />
    </div>
    <div className={styles.cardContent}>
      <div className={styles.views} role="group" aria-label={hat.name+' photo view'}>
        {(['front','back'] as const).map(side=><button type="button" key={side} aria-pressed={view===side} onClick={()=>setView(side)}>{side==='front'?'Front':'Back'}</button>)}
      </div>
      <p className={styles.tag}>{hat.style} · {hat.color}</p>
      <h3>{hat.name}</h3>
      <p className={styles.description}>{hat.copy}</p>
      <div className={styles.cardFooter}>
        <span className={styles.price}>{dollars(hat.sizes[0][1])}</span>
        <span className={styles.spec}>{hat.sizes.map(([size])=>sizeLabel(size)).join(' · ')}</span>
        <>{readOnly?<small>Not yet available to order</small>:<button className={styles.choose} type="button" onClick={onSample}>Choose size <span aria-hidden="true">↗</span></button>}</>
      </div>
    </div>
  </article>;
}

export default function CpaShopReview({slug,orderMode=false,demo=false,sandbox=false,closed=false}: {slug?:string;orderMode?:boolean;demo?:boolean;sandbox?:boolean;closed?:boolean}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [size,setSize]=useState('');
  const [quantity,setQuantity]=useState(1);
  const [selection,setSelection]=useState<Selection|null>(null);
  const [cart,setCartState]=useState<CartLine[]>([]);
  useEffect(()=>{
    if(!orderMode)return;
    const timer=setTimeout(()=>{
      try{
        const saved=JSON.parse(sessionStorage.getItem('cpa-guest-cart')||'[]');
        if(Array.isArray(saved)&&saved.length){
          const validated=pricedCpaCart(saved);
          setCartState(validated.items.map(({productId,size,quantity})=>({productId,size,quantity})));
        }
      }catch{/* Ignore stale or unavailable browser storage. */}
    },0);
    return ()=>clearTimeout(timer);
  },[orderMode]);
  const setCart=(lines:CartLine[])=>{
    setCartState(lines);
    try{sessionStorage.setItem('cpa-guest-cart',JSON.stringify(lines));}catch{/* Keep the live cart usable. */}
  };
  const [cartLocked,setCartLocked]=useState(false);
  const [cartNote,setCartNote]=useState('');
  const [sample,setSample]=useState<{name:string;size:string;quantity:number;unitCents:number}|null>(null);
  const sizes=selection ? optionsFor(selection) : [];
  const unitCents=sizes.find(([key])=>key===size)?.[1];
  const openSizePicker=(product:Selection)=>{
    if(orderMode && (cartLocked || 'sizes' in product)) return;
    setSelection(product);
    setSize('');
    setQuantity(1);
    dialog.current?.showModal();
  };
  const inStore=Boolean(slug);
  return <main className={styles.page}>
    <nav className={styles.nav} aria-label="Shop navigation">
      <Link href="/shop" className={styles.wordmark}>HUE<span> / </span>STUDIO <small>SHOP</small></Link>
      {inStore ? (orderMode&&!closed?<a href="#cpa-cart" className={styles.navLink}>Cart ({cart.reduce((sum,line)=>sum+line.quantity,0)})</a>:<Link href="/shop" className={styles.navLink}>← All shops</Link>) : <Link href="/shop/citizens-police-academy" className={styles.navLink}>Auburn CPA sample ↗</Link>}
    </nav>
    <div className={styles.preview}>{closed?'ONLINE ORDERS CLOSED':orderMode?(demo?(sandbox?'PRIVATE HQ TEST · NO PAYMENTS OR EMAILS':'PRIVATE PREVIEW · SAMPLE ORDERS ONLY'):'ORDER ONLINE · PAYMENT LINK BY EMAIL'):<>DESIGN PREVIEW <span>·</span> NOT ACCEPTING ORDERS</>}</div>
    <div className={styles.shell}>
      {inStore && <aside className={styles.orderSchedule} aria-label="Order and pickup dates">
        <div><strong>{closed?'Online ordering is closed':'Order online through Jan. 8'}</strong><span>{closed?'Ordering ended Jan. 8, 2027.':'Friday, Jan. 8, 2027 is the last day to order.'}</span></div>
        <div><strong>Pickup starts Jan. 19</strong><span>Orders will be available on or after Jan. 19, 2027. We’ll notify you when yours is ready for pickup.</span></div>
      </aside>}
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span />{inStore?'AUBURN, GEORGIA • GROUP STORE':'HUE STUDIO • GROUP STORES'}</p>
          <h1>{inStore?<>Auburn CPA<br/><em>Merch Shop</em></>:<>Shop Hue.<br/><em>Wear your group.</em></>}</h1>
          <p className={styles.intro}>{inStore?(closed?'Ordering has closed. We’ll notify you when your order is ready for pickup.':orderMode?'Choose your class apparel, then check your email for your confirmation and payment link.':'The Auburn Citizens Police Academy apparel collection. Shop class apparel and navy caps.'):'Apparel collections for local groups, teams, and organizations. Each group has its own storefront.'}</p>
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
        {!orderMode && sample && <aside className={styles.selection} role="status"><span>Sample: {sample.quantity} × {sample.name} · {sizeLabel(sample.size)} · {dollars(sample.unitCents * sample.quantity)}. Nothing was submitted.</span><button type="button" onClick={()=>setSample(null)}>Clear sample</button></aside>}
        <div className={styles.grid}>{products.map((p,i)=><ProductCard key={p.id} product={p} index={i} closed={closed} onSample={()=>openSizePicker(p)} />)}</div>
        {orderMode && !closed && <CpaRequestCart demo={demo} sandbox={sandbox} cart={cart} setCart={setCart} locked={cartLocked} setLocked={setCartLocked} />}
        {(!orderMode || demo) && <section className={styles.collection} aria-labelledby="hats-heading">
          <div className={styles.sectionHeader}><div><p className={styles.tag}>THE LINEUP / 05–08</p><h2 id="hats-heading">Navy caps.</h2></div><p>Four styles, each shown in its navy colorway.</p></div>
          <figure className={styles.hatExample}>
            <img src="/cpa-preview/hats/academy-embroidery.webp" alt="Embroidery mockup showing a silver academy shield on the front and arched Auburn, Georgia lettering on the back of a navy cap" loading="lazy" width="1200" height="800" />
            <figcaption><p className={styles.tag}>EMBROIDERY EXAMPLE</p><p>Silver academy shield and arched Auburn, Georgia lettering. This mockup shows the design, not the exact cap or stitch placement. The photos below show each cap before embroidery.</p></figcaption>
          </figure>
          <div className={styles.grid}>{hats.map(hat=><HatCard key={hat.id} hat={hat} readOnly={orderMode} onSample={()=>openSizePicker(hat)} />)}</div>
        </section>}
      </section> : <section className={styles.collection} aria-labelledby="stores-heading">
        <div className={styles.sectionHeader}><div><p className={styles.tag}>GROUP STORES</p><h2 id="stores-heading">A shop for your crew.</h2></div><p>The Auburn CPA shop is shown here for layout review only.</p></div>
        <Link href="/shop/citizens-police-academy" className={styles.storeCard}><img src={assets+'/academy-logo.webp'} alt="" /><div><p className={styles.tag}>UNLISTED SAMPLE</p><h3>Auburn Citizens Police Academy</h3><p>4 apparel styles · 4 hat styles</p></div><span aria-hidden="true">↗</span></Link>
      </section>}
      <footer className={styles.foot}><strong>Hue Graphics &amp; Apparel</strong><span>{closed?'Wait for your ready-for-pickup notice.':sandbox?'Private test only. No payment or emails.':orderMode?'Local pickup. Full payment is due after Hue emails your invoice.':'Preview only. Ordering and payment are disabled.'}</span></footer>
    </div>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="sample-title">
      <form onSubmit={(event)=>{event.preventDefault();if(!selection||unitCents===undefined||!Number.isInteger(quantity)||quantity<1||quantity>99)return;if(orderMode && !('sizes' in selection)){
          if(cartLocked || cart.reduce((sum,line)=>sum+line.quantity,0)+quantity>maxPieces){setCartNote('The cart can hold up to 99 pieces.');return;}
          const found=cart.some(line=>line.productId===selection.id && line.size===size);
          setCart(found?cart.map(line=>line.productId===selection.id && line.size===size?{...line,quantity:line.quantity+quantity}:line):[...cart,{productId:selection.id,size,quantity}]);
          setCartNote(''); dialog.current?.close(); document.getElementById('cpa-cart')?.scrollIntoView({block:'nearest'}); return;
        }
        setSample({name:selection.name,size,quantity,unitCents});dialog.current?.close();}}>
        <div className={styles.dialogHeader}><div><p className={styles.tag}>{orderMode?'ADD TO CART':'SAMPLE SELECTION'}</p><h2 id="sample-title">{selection?.name || "Choose a size"}</h2></div><button type="button" onClick={()=>dialog.current?.close()} aria-label="Close size picker">×</button></div>
        <label>Size<select aria-label="Size" required value={size} onChange={event=>setSize(event.target.value)}><option value="">Select size</option>{sizes.map(([value,cents])=><option key={value} value={value}>{sizeLabel(value)} · {dollars(cents)}</option>)}</select></label>
        <label>Quantity<input aria-label="Quantity" type="number" min="1" max="99" required value={quantity||''} onChange={event=>setQuantity(Number(event.target.value))}/></label>
        <p>{orderMode?'Item subtotal:':'Sample total:'} <strong>{unitCents===undefined ? 'Choose a size' : dollars(unitCents * quantity)}</strong></p>
        <button className={styles.choose} type="submit">{orderMode?'Add to cart':'Add sample selection'}</button>
        {orderMode && cartNote && <p role="alert">{cartNote}</p>}
      </form>
    </dialog>
  </main>;
}

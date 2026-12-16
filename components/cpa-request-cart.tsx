'use client';
import { useRef, useState, type FormEvent } from 'react';
import { cpaCatalog,cpaUnit,cpaTax,maxPieces,type CartLine } from '@/lib/cpa-request-catalog';
import styles from './cpa-shop-review.module.css';

const money = (cents:number) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
type Sample = {number: string; contact?: {name:string;email:string;phone:string}; totalCents: number; items: {title:string;size:string;quantity:number}[]};
type Props = {demo:boolean;sandbox?:boolean;cart:CartLine[];setCart:(v:CartLine[])=>void;locked:boolean;setLocked:(b:boolean)=>void};

export default function CpaRequestCart({demo,sandbox=false,cart,setCart,locked,setLocked}:Props) {
  const [message,setMessage]=useState('');
  const [sample,setSample]=useState<Sample|null>(null);
  const [done,setDone]=useState(false);
  const [busy,setBusy]=useState(false);
  const attempt=useRef<string|null>(null);
  const running=useRef(false);
  const quantity=cart.reduce((sum,x)=>sum+x.quantity,0);
  const subtotal=cart.reduce((sum,x)=>sum+(cpaUnit(x.productId,x.size)??0)*x.quantity,0);
  const tax=cpaTax(subtotal);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(running.current || !cart.length) return;
    const data=new FormData(event.currentTarget);
    if(!attempt.current) {
      let previous:string|null=null;
      try{previous=sessionStorage.getItem('cpa-guest-request-id');}catch{/* Keep retries safe in memory. */}
      const requestId=previous ?? crypto.randomUUID();
      try{sessionStorage.setItem('cpa-guest-request-id',requestId);}catch{/* Keep retries safe in memory. */}
      attempt.current=JSON.stringify({requestId,items:cart,expectedTotalCents:subtotal+tax,
        customer:{name:data.get('name'),email:data.get('email'),phone:data.get('phone')}});
    }
    running.current=true; setBusy(true);setLocked(true);setMessage('');
    try {
      const response=await fetch('/api/shop/cpa-order-request',{method:'POST',headers:{'Content-Type':'application/json'},body:attempt.current});
      const result=await response.json();
      if(response.ok&&result.accepted===true){
        if(demo&&result.demoInvoice)setSample(result.demoInvoice as Sample);
        try{sessionStorage.removeItem('cpa-guest-request-id');}catch{/* In-memory attempt is cleared below. */}setDone(true);setCart([]);setLocked(false);attempt.current=null;return;
      }
      if([400,413,422].includes(response.status)){
        try{sessionStorage.removeItem('cpa-guest-request-id');}catch{/* In-memory attempt is cleared below. */}attempt.current=null;setLocked(false);
      }
      setMessage(typeof result.error==='string'?result.error:'Could not confirm the request. Retry this same request or contact Hue.');
    }catch{setMessage('Could not confirm the request. Retry this same request or contact Hue. Do not start a second request.');}
    finally{running.current=false;setBusy(false);}
  }
  return <section id="cpa-cart" className={styles.requestCart} aria-labelledby="cpa-cart-title">
    <p className={styles.tag}>CHECK YOUR ITEMS</p>
    <h2 id="cpa-cart-title">Your cart{quantity ? ` · ${quantity}` : ''}</h2>
    {done && !cart.length && (demo&&sample ? <div role="status"><h3>{sandbox?'Test HQ invoice':'Sample HQ invoice'} {sample.number}</h3><p>Unsent · Full amount only · Not in Order Shirts</p>
      <ul>{sample.items.map((x,i)=><li key={i}>{x.quantity} × {x.title} · {x.size}</li>)}</ul>
      <p><strong>{money(sample.totalCents)} due</strong></p>{sandbox ? <><p>Saved in the isolated HQ database. No payment link, charge, email, or production job.</p>{sample.contact&&<p>{sample.contact.name} · {sample.contact.email} · {sample.contact.phone}</p>}</> : <p>No real invoice, charge, or customer email. This is a preview of what HQ will receive.</p>}
      </div> : <p role="status"><strong>Order request received.</strong> Nothing was charged. Check your email for your order confirmation and secure link to pay the full total.</p>)}
    {!cart.length && !done && <p>Choose a style and size to add it to your cart.</p>}
    {cart.length>0 && <>
      <ul>{cart.map((x,i)=><li key={x.productId+':'+x.size}>
        <div><strong>{cpaCatalog[x.productId].name}</strong><span>{x.size} · {money(cpaUnit(x.productId,x.size)??0)} each</span></div>
        <label>Qty <input aria-label={`Quantity for ${cpaCatalog[x.productId].name} ${x.size}`} type="number" min={1} max={maxPieces-quantity+x.quantity} disabled={locked} value={x.quantity} onChange={e=>{
          const n=e.currentTarget.valueAsNumber;
          if(Number.isInteger(n)&&n>=1&&quantity-x.quantity+n<=maxPieces)setCart(cart.map((line,idx)=>i===idx?{...line,quantity:n}:line));
        }}/></label>
        <span>{money((cpaUnit(x.productId,x.size)??0)*x.quantity)}</span>
        <button type="button" disabled={locked} aria-label={`Remove ${cpaCatalog[x.productId].name} ${x.size}`} onClick={()=>setCart(cart.filter((_,j)=>j!==i))}>Remove</button>
      </li>)}</ul>
      <dl><div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div><div><dt>Sales tax</dt><dd>{money(tax)}</dd></div><div><dt>Local pickup</dt><dd>Free</dd></div><div><dt>Total due</dt><dd>{money(subtotal+tax)}</dd></div></dl>
      <form onSubmit={submit}>
        <p>{sandbox ? 'Private test only. Submit a cart with the sample contact to create an unsent invoice in the isolated HQ database. No payment or emails.' : 'No account or card needed. After you submit, check your email for your order confirmation and secure pay-in-full link. Pickup is in Bethlehem, GA.'}</p>
        <fieldset disabled={locked}><label>Name<input name="name" autoComplete="name" maxLength={120} readOnly={demo} defaultValue={demo?"Sample Guest":undefined} required/></label>
          <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} readOnly={demo} defaultValue={demo?(sandbox?"cpa-preview@example.invalid":"sample@example.invalid"):undefined} required/></label>
          <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength={40} readOnly={demo} defaultValue={demo?"+1 (404) 555-0100":undefined} required/></label></fieldset>
        <button className={styles.choose} type="submit" disabled={busy}>{busy?'Submitting…':locked?'Retry same request':'Submit order request'}</button>
        {message && <p role="alert">{message}</p>}
      </form>
    </>}
  </section>;
}

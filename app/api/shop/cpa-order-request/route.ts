import { NextResponse } from 'next/server';
import { pricedCpaCart } from '@/lib/cpa-request-catalog';
import { cpaRequestDeadline } from '@/lib/server/cpa-request-config';
import { contentLengthExceeds,enforceRateLimit,isSameOriginMutation } from '@/lib/server/request-security';
import { isPrivateCpaRequestReview, isCpaSandboxPreview } from '@/lib/server/cpa-request-review';
export const runtime='nodejs';

const reply=(data:Record<string,unknown>,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
const clean=(value:unknown,max:number)=>typeof value==='string'&&value.length<=max?value.trim():'';
const uuid=/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
function validOrigin(request:Request){
  const origin=request.headers.get('origin');
  if(!origin)return false;
  const configured=process.env.STUDIO_CPA_ORDER_ORIGIN;
  try{
    if(isPrivateCpaRequestReview()||isCpaSandboxPreview()){
      const host=process.env.VERCEL_URL;
      // Branch alias support remains same-origin; do not accept cross-origin requests.
      return host?new URL(origin).origin==='https://'+host||isSameOriginMutation(request):isSameOriginMutation(request);
    }
    if(configured){
      const site=new URL(configured);
      return site.protocol==='https:'&&new URL(origin).origin===site.origin;
    }
    if(process.env.NODE_ENV==='development'){
      const source=new URL(origin),host=request.headers.get('host');
      return source.protocol==='http:'&&['localhost','127.0.0.1'].includes(source.hostname)&&source.host===host;
    }
    return isSameOriginMutation(request);
  }catch{return false;}
}
export async function POST(request: Request){
  const demo=isPrivateCpaRequestReview();
  const sandbox=isCpaSandboxPreview();
  const closeAt=(demo||sandbox)?'2099-01-01T00:00:00.000Z':cpaRequestDeadline();
  if(!closeAt)return reply({error:'This store is not accepting requests right now.'},404);
  if(!validOrigin(request))return reply({error:'Invalid request origin.'},403);
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return reply({error:'Invalid request format.'},400);
  if(contentLengthExceeds(request,16384))return reply({error:'Request is too large.'},413);
  if(enforceRateLimit(request,'cpa-order-request',8,60_000))return reply({error:'Please wait a minute and retry this same request.'},429);
  let payload: {checkoutId:string;order:object};
  try {
    const raw=await request.text();
    if(Buffer.byteLength(raw)>16384)return reply({error:'Request is too large.'},413);
    const {requestId,expectedTotalCents,items,customer}=JSON.parse(raw);
    const name=clean(customer?.name,120),email=clean(customer?.email,254).toLowerCase(),phone=clean(customer?.phone,40);
    if(typeof requestId!=='string'||!uuid.test(requestId)||!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ||/[\x00-\x1f\x7f]/.test(name+email+phone))return reply({error:'Enter a valid name and email.'},400);
    if(!/^[+0-9(). -]+$/.test(phone)||!/^\d{10,15}$/.test(phone.replace(/\D/g,'')))return reply({error:'Enter a valid phone number.'},400);
    const priced=pricedCpaCart(items);
    if(expectedTotalCents!==priced.totalCents)return reply({error:'The total changed. Check the cart before submitting.'},422);
    if(demo){
      if(email!=='sample@example.invalid'||name!=='Sample Guest'||phone!=='+1 (404) 555-0100')return reply({error:'Use the sample contact details in this preview.'},400);
      return reply({accepted:true,demoInvoice:{number:'SAMPLE-'+requestId.slice(0,8).toUpperCase(),
        totalCents:priced.totalCents,items:priced.items.map(({title,size,quantity})=>({title,size,quantity})),
        payment:'Full amount only',status:'Unsent · not in production'}});
    }
    if(sandbox && (name!=='Sample Guest'||email!=='cpa-preview@example.invalid'||phone!=='+1 (404) 555-0100'))
      return reply({error:'Use the test contact shown in the form.'},400);
    payload={checkoutId:requestId,order:{storeSlug:'citizens-police-academy',closeAt,customer:{name,email,phone},
      fulfillment:{method:'pickup'},items:priced.items,subtotalCents:priced.subtotalCents,taxCents:priced.taxCents,
      totalCents:priced.totalCents,shippingCents:0}};
  } catch {return reply({error:'Check the sizes, quantities and contact details.'},400);}
  if(sandbox){
    try{
      const key=process.env.CPA_ISOLATED_TEST_SECRET?.trim()??'';
      const publishable=process.env.CPA_ISOLATED_TEST_PUBLISHABLE?.trim()??'';
      if(!/^[0-9a-f]{64}$/.test(key)||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishable))throw Error('Test connection not configured');
      const submitted=await fetch('https://tdgwozdhgtdnoxpnexvj.supabase.co/rest/v1/rpc/hq_cpa_preview_submit',{
        method:'POST',headers:{'Content-Type':'application/json',apikey:publishable},
        body:JSON.stringify({p_key:key,p_id:payload.checkoutId,p_order:payload.order}),
        signal:AbortSignal.timeout(10000),redirect:'error',cache:'no-store'});
      if(submitted.ok){
        const invoice=await submitted.json();
        if(typeof invoice?.number==='string'&&invoice.number.startsWith('CPA-TEST-')&&invoice.status==='unpaid')
          return reply({accepted:true,demoInvoice:invoice});
      }else if(submitted.status===400 && (await submitted.json())?.message==='Checkout details changed'){
        return reply({error:'That test request already exists with different items.'},422);
      }
    }catch{/* Preserve the retry ID without leaking sandbox internals. */}
    return reply({error:'The test invoice could not be confirmed. Retry the same cart.'},503);
  }
  try{
    const endpoint=new URL(process.env.STUDIO_CPA_HQ_REQUEST_URL??'');
    const local=process.env.NODE_ENV==='development'&&endpoint.protocol==='http:'&&endpoint.hostname==='127.0.0.1';
    const key=process.env.HQ_STUDIO_SHOP_SHARED_KEY?.trim()??'';
    if((endpoint.protocol!=='https:'&&!local)||endpoint.username||endpoint.password||endpoint.search||endpoint.hash
        ||endpoint.pathname!=='/api/integrations/studio-shop/checkout'||key.length<32)throw Error('Handoff unavailable');
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',authorization:'Bearer '+key},
      body:JSON.stringify(payload),signal:AbortSignal.timeout(10000),redirect:'error',cache:'no-store'});
    const result=await response.json();
    if(response.ok&&result.accepted===true)return reply({accepted:true});
    if(response.status===422)return reply({error:'Hue needs to verify this email address. Contact the shop before submitting again.'},422);
    if(response.status===409)return reply({error:'Hue could not confirm this request. Contact the shop before starting another.'},409);
  }catch{/* No confirmation; preserve the retry key. */}
  return reply({error:'Could not confirm the request. Retry this same request, or contact Hue before starting another.'},503);
}

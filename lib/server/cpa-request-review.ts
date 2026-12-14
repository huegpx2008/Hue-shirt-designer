// This mode never connects to a payment provider or a database.
// Vercel must leave Deployment Protection enabled for preview deployments.
export function isPrivateCpaRequestReview(){
  return process.env.VERCEL_ENV==='preview'&&process.env.VERCEL_GIT_COMMIT_REF==='review/cpa-cart-requests';
}

export function isCpaSandboxPreview() {
  return process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'review/cpa-isolated-invoice';
}
